import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { createGrantSchema, updateGrantSchema, CreateGrantRequest, UpdateGrantRequest } from '../schemas/grants';
import { requireRole } from '../middleware/auth';
import { UserRole } from '@prisma/client';

export const grantRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.get('/', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const grants = await fastify.prisma.grant.findMany({
        where: { organizationId: request.user!.organizationId },
        include: {
          _count: {
            select: {
              requirements: true,
              deliverables: true,
              evidences: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      });

      return { grants };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { id: string } }>('/:id', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.id,
          organizationId: request.user!.organizationId,
        },
        include: {
          requirements: {
            include: {
              deliverables: true,
            },
          },
          deliverables: {
            include: {
              evidences: true,
            },
          },
          budgetData: true,
          filings: true,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      return { grant };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post<{ Body: CreateGrantRequest }>('/', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER])],
    schema: {
      body: createGrantSchema,
    },
  }, async (request, reply) => {
    try {
      const grant = await fastify.prisma.grant.create({
        data: {
          ...request.body,
          organizationId: request.user!.organizationId,
          startDate: request.body.startDate ? new Date(request.body.startDate) : undefined,
          endDate: request.body.endDate ? new Date(request.body.endDate) : undefined,
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'CREATE',
          resource: 'grant',
          resourceId: grant.id,
          details: { grantName: grant.name },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { grant };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.put<{ Params: { id: string }; Body: UpdateGrantRequest }>('/:id', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER])],
    schema: {
      body: updateGrantSchema,
    },
  }, async (request, reply) => {
    try {
      const existingGrant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.id,
          organizationId: request.user!.organizationId,
        },
      });

      if (!existingGrant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const grant = await fastify.prisma.grant.update({
        where: { id: request.params.id },
        data: {
          ...request.body,
          startDate: request.body.startDate ? new Date(request.body.startDate) : undefined,
          endDate: request.body.endDate ? new Date(request.body.endDate) : undefined,
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'UPDATE',
          resource: 'grant',
          resourceId: grant.id,
          details: { changes: request.body },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { grant };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.delete<{ Params: { id: string } }>('/:id', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      const existingGrant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.id,
          organizationId: request.user!.organizationId,
        },
      });

      if (!existingGrant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      await fastify.prisma.grant.delete({
        where: { id: request.params.id },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'DELETE',
          resource: 'grant',
          resourceId: request.params.id,
          details: { grantName: existingGrant.name },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { message: 'Grant deleted successfully' };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { id: string } }>('/:id/dashboard', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.id,
          organizationId: request.user!.organizationId,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const upcomingDeliverables = await fastify.prisma.deliverable.findMany({
        where: {
          grantId: request.params.id,
          dueDate: {
            gte: new Date(),
            lte: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Next 30 days
          },
        },
        orderBy: { dueDate: 'asc' },
        take: 5,
      });

      const overdueDeliverables = await fastify.prisma.deliverable.findMany({
        where: {
          grantId: request.params.id,
          dueDate: { lt: new Date() },
          status: { not: 'SUBMITTED' },
        },
        orderBy: { dueDate: 'asc' },
      });

      const budgetSummary = await fastify.prisma.budgetData.findMany({
        where: { grantId: request.params.id },
      });

      const totalBudget = budgetSummary.reduce((sum, item) => sum + Number(item.budgetAmount), 0);
      const totalSpent = budgetSummary.reduce((sum, item) => sum + Number(item.spentAmount), 0);

      const recentFilings = await fastify.prisma.filing.findMany({
        where: { grantId: request.params.id },
        orderBy: { createdAt: 'desc' },
        take: 5,
      });

      return {
        grant,
        upcomingDeliverables,
        overdueDeliverables,
        budgetSummary: {
          total: totalBudget,
          spent: totalSpent,
          remaining: totalBudget - totalSpent,
          utilizationRate: totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0,
        },
        recentFilings,
      };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};