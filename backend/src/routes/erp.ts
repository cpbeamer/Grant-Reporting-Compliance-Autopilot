import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { requireRole } from '../middleware/auth';
import { UserRole } from '@prisma/client';
import { importERPData, getBudgetData, getSpendData } from '../services/erpConnector';

export const erpRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post<{ Body: { grantId: string; provider: string; dateRange?: string } }>('/import', {
    preHandler: [fastify.authenticate, requireRole([UserRole.FINANCE_LEAD, UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      const { grantId, provider, dateRange } = request.body;

      // Verify grant exists and user has access
      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: grantId,
          organizationId: request.user!.organizationId,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const erpData = await importERPData(provider, grantId, dateRange);

      // Update budget data
      for (const budgetItem of erpData.budgetData) {
        await fastify.prisma.budgetData.upsert({
          where: {
            grantId_category: {
              grantId,
              category: budgetItem.category,
            },
          },
          update: {
            budgetAmount: budgetItem.budgetAmount,
            spentAmount: budgetItem.spentAmount,
            encumbered: budgetItem.encumbered,
            lastUpdated: new Date(),
            erpSource: provider,
            erpRecordId: budgetItem.recordId,
          },
          create: {
            grantId,
            category: budgetItem.category,
            budgetAmount: budgetItem.budgetAmount,
            spentAmount: budgetItem.spentAmount,
            encumbered: budgetItem.encumbered,
            dateRange,
            erpSource: provider,
            erpRecordId: budgetItem.recordId,
          },
        });
      }

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'UPDATE',
          resource: 'budget_data',
          resourceId: grantId,
          details: { 
            provider,
            dateRange,
            recordsImported: erpData.budgetData.length,
          },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { 
        message: 'ERP data imported successfully',
        recordsImported: erpData.budgetData.length,
      };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ Params: { grantId: string } }>('/budget/:grantId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.grantId,
          organizationId: request.user!.organizationId,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const budgetData = await getBudgetData(request.params.grantId);
      return { budgetData };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.get<{ 
    Params: { grantId: string };
    Querystring: { startDate?: string; endDate?: string };
  }>('/spend/:grantId', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const grant = await fastify.prisma.grant.findFirst({
        where: {
          id: request.params.grantId,
          organizationId: request.user!.organizationId,
        },
      });

      if (!grant) {
        return reply.status(404).send({ error: 'Grant not found' });
      }

      const spendData = await getSpendData(
        request.params.grantId,
        request.query.startDate,
        request.query.endDate
      );

      return { spendData };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};