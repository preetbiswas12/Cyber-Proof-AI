import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { validateInput, ClaimSchema } from '../utils/validators';
import { ClaimInput, ApiResponse } from '../types/index';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export async function claimsRoutes(fastify: FastifyInstance) {
  // GET all claims
  fastify.get<{ Querystring: { locationId?: string; status?: string; skip?: string; take?: string } }>(
    '/claims',
    async (request, reply) => {
      try {
        const skip = Math.max(0, parseInt(request.query.skip || '0', 10));
        const take = Math.min(100, Math.max(1, parseInt(request.query.take || '20', 10)));

        const where: any = {};
        if (request.query.locationId) {
          where.locationId = parseInt(request.query.locationId, 10);
        }
        if (request.query.status) {
          where.status = request.query.status;
        }

        const [claims, total] = await Promise.all([
          prisma.claim.findMany({
            where,
            skip,
            take,
            include: {
              location: true,
              signals: { take: 10 },
            },
            orderBy: { createdAt: 'desc' },
          }),
          prisma.claim.count({ where }),
        ]);

        return reply.send({
          success: true,
          data: {
            claims,
            pagination: { skip, take, total, hasMore: skip + take < total },
          },
          timestamp: new Date().toISOString(),
        } as ApiResponse<any>);
      } catch (error) {
        logger.error('Error fetching claims', { error });
        return reply.code(500).send({
          success: false,
          error: 'Failed to fetch claims',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // GET claim by ID
  fastify.get<{ Params: { id: string } }>('/claims/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);
      const claim = await prisma.claim.findUnique({
        where: { id },
        include: {
          location: true,
          signals: { orderBy: { createdAt: 'desc' } },
          audits: { orderBy: { createdAt: 'desc' } },
        },
      });

      if (!claim) {
        return reply.code(404).send({
          success: false,
          error: 'Claim not found',
          timestamp: new Date().toISOString(),
        });
      }

      return reply.send({
        success: true,
        data: claim,
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error fetching claim', { error, id: request.params.id });
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch claim',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // POST create claim
  fastify.post<{ Body: ClaimInput }>('/claims', async (request, reply) => {
    try {
      const validated = validateInput<ClaimInput>(ClaimSchema, request.body);

      const claim = await prisma.claim.create({
        data: validated,
        include: {
          location: true,
        },
      });

      logger.info('Claim created', { claimId: claim.id, locationId: claim.locationId });
      return reply.code(201).send({
        success: true,
        data: claim,
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error creating claim', { error, body: request.body });
      return reply.code(400).send({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid claim data',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // PATCH update claim
  fastify.patch<{ Params: { id: string }; Body: Partial<ClaimInput> }>(
    '/claims/:id',
    async (request, reply) => {
      try {
        const id = parseInt(request.params.id, 10);

        const claim = await prisma.claim.update({
          where: { id },
          data: request.body,
          include: {
            location: true,
          },
        });

        logger.info('Claim updated', { claimId: id });
        return reply.send({
          success: true,
          data: claim,
          timestamp: new Date().toISOString(),
        } as ApiResponse<any>);
      } catch (error) {
        logger.error('Error updating claim', { error, id: request.params.id });
        return reply.code(404).send({
          success: false,
          error: 'Claim not found',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // DELETE claim
  fastify.delete<{ Params: { id: string } }>('/claims/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);

      await prisma.claim.delete({
        where: { id },
      });

      logger.info('Claim deleted', { claimId: id });
      return reply.send({
        success: true,
        data: { id },
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error deleting claim', { error, id: request.params.id });
      return reply.code(404).send({
        success: false,
        error: 'Claim not found',
        timestamp: new Date().toISOString(),
      });
    }
  });
}
