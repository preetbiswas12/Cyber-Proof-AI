import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { validateInput, SignalSchema } from '../utils/validators';
import { SignalInput, ApiResponse } from '../types/index';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export async function signalsRoutes(fastify: FastifyInstance) {
  // GET all signals
  fastify.get<{ Querystring: { locationId?: string; deviceType?: string; skip?: string; take?: string } }>(
    '/signals',
    async (request, reply) => {
      try {
        const skip = Math.max(0, parseInt(request.query.skip || '0', 10));
        const take = Math.min(100, Math.max(1, parseInt(request.query.take || '20', 10)));

        const where: any = {};
        if (request.query.locationId) {
          where.locationId = parseInt(request.query.locationId, 10);
        }
        if (request.query.deviceType) {
          where.deviceType = request.query.deviceType;
        }

        const [signals, total] = await Promise.all([
          prisma.signal.findMany({
            where,
            skip,
            take,
            include: {
              location: true,
              claim: true,
            },
            orderBy: { createdAt: 'desc' },
          }),
          prisma.signal.count({ where }),
        ]);

        return reply.send({
          success: true,
          data: {
            signals,
            pagination: { skip, take, total, hasMore: skip + take < total },
          },
          timestamp: new Date().toISOString(),
        } as ApiResponse<any>);
      } catch (error) {
        logger.error('Error fetching signals', { error });
        return reply.code(500).send({
          success: false,
          error: 'Failed to fetch signals',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // GET signal by ID
  fastify.get<{ Params: { id: string } }>('/signals/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);
      const signal = await prisma.signal.findUnique({
        where: { id },
        include: {
          location: true,
          claim: true,
        },
      });

      if (!signal) {
        return reply.code(404).send({
          success: false,
          error: 'Signal not found',
          timestamp: new Date().toISOString(),
        });
      }

      return reply.send({
        success: true,
        data: signal,
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error fetching signal', { error, id: request.params.id });
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch signal',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // POST create signal
  fastify.post<{ Body: SignalInput }>('/signals', async (request, reply) => {
    try {
      const validated = validateInput<SignalInput>(SignalSchema, request.body);

      const signal = await prisma.signal.create({
        data: validated,
        include: {
          location: true,
          claim: true,
        },
      });

      logger.info('Signal created', { signalId: signal.id, locationId: signal.locationId });
      return reply.code(201).send({
        success: true,
        data: signal,
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error creating signal', { error, body: request.body });
      return reply.code(400).send({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid signal data',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // POST bulk signals (for mobile app batch submissions)
  fastify.post<{ Body: SignalInput[] }>('/signals/bulk', async (request, reply) => {
    try {
      if (!Array.isArray(request.body)) {
        return reply.code(400).send({
          success: false,
          error: 'Body must be an array of signals',
          timestamp: new Date().toISOString(),
        });
      }

      const validatedSignals = request.body.map((signal) =>
        validateInput<SignalInput>(SignalSchema, signal)
      );

      const signals = await prisma.signal.createMany({
        data: validatedSignals,
      });

      logger.info('Bulk signals created', { count: signals.count });
      return reply.code(201).send({
        success: true,
        data: { created: signals.count },
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error creating bulk signals', { error });
      return reply.code(400).send({
        success: false,
        error: error instanceof Error ? error.message : 'Invalid signal data',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // PATCH update signal
  fastify.patch<{ Params: { id: string }; Body: Partial<SignalInput> }>(
    '/signals/:id',
    async (request, reply) => {
      try {
        const id = parseInt(request.params.id, 10);

        const signal = await prisma.signal.update({
          where: { id },
          data: request.body,
          include: {
            location: true,
            claim: true,
          },
        });

        logger.info('Signal updated', { signalId: id });
        return reply.send({
          success: true,
          data: signal,
          timestamp: new Date().toISOString(),
        } as ApiResponse<any>);
      } catch (error) {
        logger.error('Error updating signal', { error, id: request.params.id });
        return reply.code(404).send({
          success: false,
          error: 'Signal not found',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // DELETE signal
  fastify.delete<{ Params: { id: string } }>('/signals/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);

      await prisma.signal.delete({
        where: { id },
      });

      logger.info('Signal deleted', { signalId: id });
      return reply.send({
        success: true,
        data: { id },
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error deleting signal', { error, id: request.params.id });
      return reply.code(404).send({
        success: false,
        error: 'Signal not found',
        timestamp: new Date().toISOString(),
      });
    }
  });
}
