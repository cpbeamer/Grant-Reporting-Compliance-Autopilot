import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { requireRole } from '../middleware/auth';
import { UserRole } from '@prisma/client';
import { generateDraftContent } from '../services/draftingAssistant';

export const deliverableRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post<{ Body: { grantId: string; requirementId?: string } }>('/draft', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const { grantId, requirementId } = request.body;

      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: grantId,
          organizationId: request.user!.organizationId,
        },
        include: {
          budgetData: true,
          requirements: true,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const requirement = requirementId 
        ? await fastify.prisma.requirement.findUnique({ where: { id: requirementId } })
        : null;

      const draftContent = await generateDraftContent(grant, requirement);

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'CREATE',
          resource: 'draft_content',
          resourceId: grantId,
          details: { requirementId },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { draftContent };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { grantId: string } }>('/:grantId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const deliverables = await fastify.prisma.deliverable.findMany({
        where: { grantId: request.params.grantId },
        include: {
          requirement: true,
          evidences: true,
        },
        orderBy: { dueDate: 'asc' },
      });

      return { deliverables };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.put<{ 
    Params: { id: string };
    Body: { status?: string; draftContent?: string; finalContent?: string };
  }>('/:id', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const deliverable = await fastify.prisma.deliverable.update({
        where: { id: request.params.id },
        data: request.body,
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'UPDATE',
          resource: 'deliverable',
          resourceId: request.params.id,
          details: { changes: request.body },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { deliverable };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};