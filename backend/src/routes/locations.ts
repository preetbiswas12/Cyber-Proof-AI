import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { validateInput, validateInputSafe, LocationSchema } from '../utils/validators';
import { LocationInput, ApiResponse } from '../types/index';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export async function locationsRoutes(fastify: FastifyInstance) {
  // GET all locations
  fastify.get<{ Querystring: { type?: string; skip?: string; take?: string } }>(
    '/locations',
    async (request, reply) => {
      try {
        const skip = Math.max(0, parseInt(request.query.skip || '0', 10));
        const take = Math.min(100, Math.max(1, parseInt(request.query.take || '20', 10)));

        const where = request.query.type ? { type: request.query.type } : {};
        const [locations, total] = await Promise.all([
          prisma.location.findMany({
            where,
            skip,
            take,
            include: {
              claims: { take: 1, orderBy: { createdAt: 'desc' } },
              signals: { take: 5, orderBy: { createdAt: 'desc' } },
            },
            orderBy: { createdAt: 'desc' },
          }),
          prisma.location.count({ where }),
        ]);

        return reply.send({
          success: true,
          data: {
            locations,
            pagination: {
              skip,
              take,
              total,
              hasMore: skip + take < total,
            },
          },
          timestamp: new Date().toISOString(),
        } as ApiResponse<any>);
      } catch (error) {
        logger.error('Error fetching locations', { error });
        return reply.code(500).send({
          success: false,
          error: 'Failed to fetch locations',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // GET location by ID
  fastify.get<{ Params: { id: string } }>('/locations/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);
      const location = await prisma.location.findUnique({
        where: { id },
        include: {
          claims: { orderBy: { createdAt: 'desc' } },
          signals: { take: 50, orderBy: { createdAt: 'desc' } },
          audits: { take: 10, orderBy: { createdAt: 'desc' } },
        },
      });

      if (!location) {
        return reply.code(404).send({
          success: false,
          error: 'Location not found',
          timestamp: new Date().toISOString(),
        });
      }

      return reply.send({
        success: true,
        data: location,
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error fetching location', { error, id: request.params.id });
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch location',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // POST create location
  fastify.post<{ Body: LocationInput }>('/locations', async (request, reply) => {
    try {
      const validated = validateInput<LocationInput>(LocationSchema, request.body);

      const location = await prisma.location.create({
        data: validated,
        include: {
          claims: true,
          signals: true,
        },
      });

      logger.info('Location created', { locationId: location.id });
      return reply.code(201).send({
        success: true,
        data: location,
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error creating location', { error, body: request.body });
      return reply.code(400).send({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid location data',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // PATCH update location
  fastify.patch<{ Params: { id: string }; Body: Partial<LocationInput> }>(
    '/locations/:id',
    async (request, reply) => {
      try {
        const id = parseInt(request.params.id, 10);

        const location = await prisma.location.update({
          where: { id },
          data: request.body,
          include: {
            claims: true,
            signals: true,
          },
        });

        logger.info('Location updated', { locationId: id });
        return reply.send({
          success: true,
          data: location,
          timestamp: new Date().toISOString(),
        } as ApiResponse<any>);
      } catch (error) {
        logger.error('Error updating location', { error, id: request.params.id });
        return reply.code(404).send({
          success: false,
          error: 'Location not found',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // DELETE location
  fastify.delete<{ Params: { id: string } }>('/locations/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);

      await prisma.location.delete({
        where: { id },
      });

      logger.info('Location deleted', { locationId: id });
      return reply.send({
        success: true,
        data: { id },
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error deleting location', { error, id: request.params.id });
      return reply.code(404).send({
        success: false,
        error: 'Location not found',
        timestamp: new Date().toISOString(),
      });
    }
  });
}
