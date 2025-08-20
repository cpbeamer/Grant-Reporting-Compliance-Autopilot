import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { requireRole } from '../middleware/auth';
import { UserRole } from '@prisma/client';
import { generateReportPackage, submitToPortal } from '../services/submissionService';

export const filingRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post<{ Body: { grantId: string; deliverables: string[]; title: string; description?: string } }>('/generate', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      const { grantId, deliverables, title, description } = request.body;

      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: grantId,
          organizationId: request.user!.organizationId,
        },
        include: {
          deliverables: {
            where: { id: { in: deliverables } },
            include: { evidences: true },
          },
          budgetData: true,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const artifactIds = await generateReportPackage(grant, grant.deliverables);

      const filing = await fastify.prisma.filing.create({
        data: {
          grantId,
          title,
          description,
          status: 'READY',
          artifactIds,
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'CREATE',
          resource: 'filing',
          resourceId: filing.id,
          details: { title, deliverableCount: deliverables.length },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { filing, artifactIds };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post<{ Body: { filingId: string; portal: string } }>('/submit', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      const { filingId, portal } = request.body;

      const filing = await fastify.prisma.filing.findUnique({
        where: { id: filingId },
        include: { grant: true },
      });

      if (!filing) {
        return reply.status(404).send({ error: 'Filing not found' });
      }

      if (filing.grant.organizationId !== request.user!.organizationId) {
        return reply.status(403).send({ error: 'Access denied' });
      }

      const submissionResult = await submitToPortal(filing, portal);

      const updatedFiling = await fastify.prisma.filing.update({
        where: { id: filingId },
        data: {
          status: 'SUBMITTED',
          portal,
          submissionId: submissionResult.submissionId,
          submittedDate: new Date(),
          responseData: submissionResult,
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'SUBMIT',
          resource: 'filing',
          resourceId: filingId,
          details: { 
            portal,
            submissionId: submissionResult.submissionId,
            status: submissionResult.status,
          },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { 
        filing: updatedFiling,
        submissionId: submissionResult.submissionId,
        status: submissionResult.status,
      };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { id: string } }>('/:id', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const filing = await fastify.prisma.filing.findUnique({
        where: { id: request.params.id },
        include: {
          grant: true,
          deliverable: true,
        },
      });

      if (!filing) {
        return reply.status(404).send({ error: 'Filing not found' });
      }

      if (filing.grant.organizationId !== request.user!.organizationId) {
        return reply.status(403).send({ error: 'Access denied' });
      }

      return { filing };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { grantId: string } }>('/grant/:grantId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const filings = await fastify.prisma.filing.findMany({
        where: { grantId: request.params.grantId },
        include: { deliverable: true },
        orderBy: { createdAt: 'desc' },
      });

      return { filings };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};