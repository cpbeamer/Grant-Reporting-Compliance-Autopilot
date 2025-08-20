import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { requireRole } from '../middleware/auth';
import { UserRole } from '@prisma/client';

export const evidenceRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post<{ Body: { grantId: string; requirementId?: string; title: string; description?: string } }>('/request', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER, UserRole.PROGRAM_OWNER])],
  }, async (request, reply) => {
    try {
      const { grantId, requirementId, title, description } = request.body;

      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: grantId,
          organizationId: request.user!.organizationId,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const evidence = await fastify.prisma.evidence.create({
        data: {
          grantId,
          title,
          description,
          status: 'REQUESTED',
          requestedBy: request.user!.id,
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'CREATE',
          resource: 'evidence',
          resourceId: evidence.id,
          details: { title, grantId },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      // In a real app, this would trigger email notifications to relevant users
      // await sendEvidenceRequestNotification(evidence);

      return { evidence };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { grantId: string } }>('/:grantId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const evidences = await fastify.prisma.evidence.findMany({
        where: { grantId: request.params.grantId },
        orderBy: { requestedDate: 'desc' },
      });

      return { evidences };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post<{ Params: { id: string } }>('/:id/upload', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const data = await request.file();
      
      if (!data) {
        return reply.status(400).send({ error: 'No file uploaded' });
      }

      const evidence = await fastify.prisma.evidence.findUnique({
        where: { id: request.params.id },
        include: { grant: true },
      });

      if (!evidence) {
        return reply.status(404).send({ error: 'Evidence request not found' });
      }

      if (evidence.grant.organizationId !== request.user!.organizationId) {
        return reply.status(403).send({ error: 'Access denied' });
      }

      // In a real app, you'd save to cloud storage
      const filePath = `evidence/${Date.now()}-${data.filename}`;

      const updatedEvidence = await fastify.prisma.evidence.update({
        where: { id: request.params.id },
        data: {
          fileName: data.filename,
          filePath,
          fileSize: 0, // Would be calculated when saving
          mimeType: data.mimetype,
          status: 'UPLOADED',
          uploadedDate: new Date(),
          uploadedBy: request.user!.id,
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'UPLOAD',
          resource: 'evidence',
          resourceId: request.params.id,
          details: { fileName: data.filename },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { evidence: updatedEvidence };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.put<{ 
    Params: { id: string };
    Body: { status: 'APPROVED' | 'REJECTED'; comments?: string };
  }>('/:id/review', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER, UserRole.AUDITOR])],
  }, async (request, reply) => {
    try {
      const { status, comments } = request.body;

      const evidence = await fastify.prisma.evidence.update({
        where: { id: request.params.id },
        data: { status },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'UPDATE',
          resource: 'evidence',
          resourceId: request.params.id,
          details: { status, comments },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { evidence };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};