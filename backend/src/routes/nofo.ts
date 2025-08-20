import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { requireRole } from '../middleware/auth';
import { UserRole } from '@prisma/client';
import { parseNofoDocument } from '../services/nofoParser';

export const nofoRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post<{ Body: { fileId: string } }>('/parse', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      const { fileId } = request.body;

      const document = await fastify.prisma.nofoDocument.findUnique({
        where: { id: fileId },
      });

      if (!document) {
        return reply.status(404).send({ error: 'Document not found' });
      }

      const parsedData = await parseNofoDocument(document.filePath);

      await fastify.prisma.nofoDocument.update({
        where: { id: fileId },
        data: {
          parsedData,
          parseStatus: 'completed',
          parsedDate: new Date(),
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'UPDATE',
          resource: 'nofo_document',
          resourceId: fileId,
          details: { action: 'parse_completed' },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { requirements: parsedData.requirements };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post('/upload', {
    preHandler: [fastify.authenticate, requireRole([UserRole.GRANT_MANAGER])],
  }, async (request, reply) => {
    try {
      const data = await request.file();
      
      if (!data) {
        return reply.status(400).send({ error: 'No file uploaded' });
      }

      const allowedTypes = ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
      if (!allowedTypes.includes(data.mimetype)) {
        return reply.status(400).send({ error: 'Invalid file type. Only PDF and DOCX files are allowed.' });
      }

      // In a real app, you'd save to cloud storage (S3, etc.)
      const filePath = `uploads/${Date.now()}-${data.filename}`;
      
      const document = await fastify.prisma.nofoDocument.create({
        data: {
          fileName: data.filename,
          filePath,
          fileSize: 0, // Would be calculated when saving
          mimeType: data.mimetype,
          parseStatus: 'pending',
        },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: request.user!.id,
          action: 'UPLOAD',
          resource: 'nofo_document',
          resourceId: document.id,
          details: { fileName: data.filename },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return { document };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};