import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { requireRole } from '../middleware/auth';
import { UserRole } from '@prisma/client';

export const auditRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.get('/', {
    preHandler: [fastify.authenticate, requireRole([UserRole.AUDITOR, UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      const { 
        startDate, 
        endDate, 
        action, 
        resource, 
        userId,
        limit = '100',
        offset = '0' 
      } = request.query as any;

      const where: any = {};

      if (startDate) {
        where.timestamp = { gte: new Date(startDate) };
      }
      if (endDate) {
        where.timestamp = { ...where.timestamp, lte: new Date(endDate) };
      }
      if (action) {
        where.action = action;
      }
      if (resource) {
        where.resource = resource;
      }
      if (userId) {
        where.userId = userId;
      }

      const auditLogs = await fastify.prisma.auditLog.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
        orderBy: { timestamp: 'desc' },
        take: parseInt(limit),
        skip: parseInt(offset),
      });

      const total = await fastify.prisma.auditLog.count({ where });

      return {
        auditLogs,
        pagination: {
          total,
          limit: parseInt(limit),
          offset: parseInt(offset),
          hasMore: total > parseInt(offset) + parseInt(limit),
        },
      };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { grantId: string } }>('/grant/:grantId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      // Verify user has access to this grant
      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.grantId,
          organizationId: request.user!.organizationId,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const auditLogs = await fastify.prisma.auditLog.findMany({
        where: {
          OR: [
            { resource: 'grant', resourceId: request.params.grantId },
            { resource: 'deliverable', resourceId: { in: await getDeliverableIds(request.params.grantId) } },
            { resource: 'evidence', resourceId: { in: await getEvidenceIds(request.params.grantId) } },
            { resource: 'filing', resourceId: { in: await getFilingIds(request.params.grantId) } },
          ],
        },
        include: {
          user: {
            select: {
              email: true,
              firstName: true,
              lastName: true,
              role: true,
            },
          },
        },
        orderBy: { timestamp: 'desc' },
        take: 500,
      });

      return { auditLogs };

      async function getDeliverableIds(grantId: string): Promise<string[]> {
        const deliverables = await fastify.prisma.deliverable.findMany({
          where: { grantId },
          select: { id: true },
        });
        return deliverables.map(d => d.id);
      }

      async function getEvidenceIds(grantId: string): Promise<string[]> {
        const evidences = await fastify.prisma.evidence.findMany({
          where: { grantId },
          select: { id: true },
        });
        return evidences.map(e => e.id);
      }

      async function getFilingIds(grantId: string): Promise<string[]> {
        const filings = await fastify.prisma.filing.findMany({
          where: { grantId },
          select: { id: true },
        });
        return filings.map(f => f.id);
      }
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { grantId: string } }>('/export/:grantId', {
    preHandler: [fastify.authenticate, requireRole([UserRole.AUDITOR, UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      // Verify user has access to this grant
      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.grantId,
          organizationId: request.user!.organizationId,
        },
        include: {
          requirements: true,
          deliverables: {
            include: { evidences: true },
          },
          budgetData: true,
          filings: true,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      // Get all audit logs for this grant
      const auditLogs = await fastify.prisma.auditLog.findMany({
        where: {
          OR: [
            { resource: 'grant', resourceId: request.params.grantId },
            { resource: 'deliverable' },
            { resource: 'evidence' },
            { resource: 'filing' },
          ],
        },
        include: {
          user: true,
        },
        orderBy: { timestamp: 'asc' },
      });

      // Create comprehensive audit package
      const auditPackage = {
        grant: {
          id: grant.id,
          name: grant.name,
          agency: grant.agency,
          awardNumber: grant.awardNumber,
          awardAmount: grant.awardAmount,
          startDate: grant.startDate,
          endDate: grant.endDate,
        },
        requirements: grant.requirements,
        deliverables: grant.deliverables,
        budgetData: grant.budgetData,
        filings: grant.filings,
        auditTrail: auditLogs,
        exportMetadata: {
          exportedAt: new Date(),
          exportedBy: request.user!.id,
          totalRecords: auditLogs.length,
        },
      };

      // Log the export action
      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'DOWNLOAD',
          resource: 'audit_export',
          resourceId: request.params.grantId,
          details: { recordCount: auditLogs.length },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      // In a real implementation, this would create a ZIP file with all documents
      return { auditPackage };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};