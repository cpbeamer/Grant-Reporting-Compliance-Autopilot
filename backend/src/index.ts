import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import jwt from '@fastify/jwt';
import cookie from '@fastify/cookie';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

import { authRoutes } from './routes/auth';
import { grantRoutes } from './routes/grants';
import { nofoRoutes } from './routes/nofo';
import { erpRoutes } from './routes/erp';
import { deliverableRoutes } from './routes/deliverables';
import { evidenceRoutes } from './routes/evidence';
import { filingRoutes } from './routes/filings';
import { auditRoutes } from './routes/audit';
import { authMiddleware } from './middleware/auth';

dotenv.config();

const prisma = new PrismaClient();
const fastify = Fastify({ logger: true });

fastify.register(cors, {
  origin: process.env.NODE_ENV === 'production' ? false : true,
  credentials: true,
});

fastify.register(multipart);
fastify.register(cookie);
fastify.register(jwt, {
  secret: process.env.JWT_SECRET || 'fallback-secret-key',
  cookie: {
    cookieName: 'token',
    signed: false,
  },
});

fastify.decorate('prisma', prisma);
fastify.decorate('authenticate', authMiddleware);

fastify.register(authRoutes, { prefix: '/api/auth' });
fastify.register(grantRoutes, { prefix: '/api/grants' });
fastify.register(nofoRoutes, { prefix: '/api/nofo' });
fastify.register(erpRoutes, { prefix: '/api/erp' });
fastify.register(deliverableRoutes, { prefix: '/api/deliverables' });
fastify.register(evidenceRoutes, { prefix: '/api/evidence' });
fastify.register(filingRoutes, { prefix: '/api/filings' });
fastify.register(auditRoutes, { prefix: '/api/audit' });

fastify.get('/api/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

const start = async () => {
  try {
    const port = parseInt(process.env.PORT || '3001');
    await fastify.listen({ port, host: '0.0.0.0' });
    console.log(`Server running on port ${port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  await fastify.close();
});

start();