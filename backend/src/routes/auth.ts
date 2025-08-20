import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import bcrypt from 'bcryptjs';
import { loginSchema, registerSchema, LoginRequest, RegisterRequest } from '../schemas/auth';
import { AuthenticatedUser } from '../middleware/auth';

export const authRoutes: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.post<{ Body: LoginRequest }>('/login', {
    schema: {
      body: loginSchema,
    },
  }, async (request, reply) => {
    const { email, password } = request.body;

    try {
      const user = await fastify.prisma.user.findUnique({
        where: { email },
        include: { organization: true },
      });

      if (!user || !user.isActive) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      const isValid = await bcrypt.compare(password, user.passwordHash);
      if (!isValid) {
        return reply.status(401).send({ error: 'Invalid credentials' });
      }

      const tokenUser: AuthenticatedUser = {
        id: user.id,
        email: user.email,
        role: user.role,
        organizationId: user.organizationId,
      };

      const token = fastify.jwt.sign(tokenUser);

      reply.setCookie('token', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60, // 7 days
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'CREATE',
          resource: 'session',
          details: { action: 'login' },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          organization: user.organization,
        },
      };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post<{ Body: RegisterRequest }>('/register', {
    schema: {
      body: registerSchema,
    },
  }, async (request, reply) => {
    const { email, password, firstName, lastName, role, organizationName, organizationDomain } = request.body;

    try {
      const existingUser = await fastify.prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return reply.status(400).send({ error: 'User already exists' });
      }

      let organization;
      if (organizationName && organizationDomain) {
        organization = await fastify.prisma.organization.create({
          data: {
            name: organizationName,
            domain: organizationDomain,
          },
        });
      } else {
        const emailDomain = email.split('@')[1];
        organization = await fastify.prisma.organization.findFirst({
          where: { domain: emailDomain },
        });

        if (!organization) {
          return reply.status(400).send({ 
            error: 'Organization not found. Please provide organization details.' 
          });
        }
      }

      const passwordHash = await bcrypt.hash(password, 12);

      const user = await fastify.prisma.user.create({
        data: {
          email,
          passwordHash,
          firstName,
          lastName,
          role,
          organizationId: organization.id,
        },
        include: { organization: true },
      });

      await fastify.prisma.auditLog.create({
        data: {
          userId: user.id,
          action: 'CREATE',
          resource: 'user',
          details: { action: 'register' },
          ipAddress: request.ip,
          userAgent: request.headers['user-agent'],
        },
      });

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          organization: user.organization,
        },
      };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });

  fastify.post('/logout', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    reply.clearCookie('token');

    await fastify.prisma.auditLog.create({
      data: {
        userId: request.user!.id,
        action: 'DELETE',
        resource: 'session',
        details: { action: 'logout' },
        ipAddress: request.ip,
        userAgent: request.headers['user-agent'],
      },
    });

    return { message: 'Logged out successfully' };
  });

  fastify.get('/me', {
    preHandler: [fastify.authenticate],
  }, async (request, reply) => {
    try {
      const user = await fastify.prisma.user.findUnique({
        where: { id: request.user!.id },
        include: { organization: true },
      });

      if (!user) {
        return reply.status(404).send({ error: 'User not found' });
      }

      return {
        user: {
          id: user.id,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
          role: user.role,
          organization: user.organization,
        },
      };
    } catch (error) {
      fastify.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  });
};