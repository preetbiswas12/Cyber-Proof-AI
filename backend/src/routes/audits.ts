import { FastifyInstance } from 'fastify';
import { PrismaClient } from '@prisma/client';
import { validateInput, AuditRequestSchema } from '../utils/validators';
import { AuditRequest, ApiResponse } from '../types/index';
import { aiService } from '../utils/aiService';
import { logger } from '../utils/logger';

const prisma = new PrismaClient();

export async function auditsRoutes(fastify: FastifyInstance) {
  // GET all audits
  fastify.get<{ Querystring: { locationId?: string; skip?: string; take?: string } }>(
    '/audits',
    async (request, reply) => {
      try {
        const skip = Math.max(0, parseInt(request.query.skip || '0', 10));
        const take = Math.min(100, Math.max(1, parseInt(request.query.take || '20', 10)));

        const where: any = {};
        if (request.query.locationId) {
          where.locationId = parseInt(request.query.locationId, 10);
        }

        const [audits, total] = await Promise.all([
          prisma.audit.findMany({
            where,
            skip,
            take,
            include: {
              location: true,
              claim: true,
            },
            orderBy: { createdAt: 'desc' },
          }),
          prisma.audit.count({ where }),
        ]);

        return reply.send({
          success: true,
          data: {
            audits,
            pagination: { skip, take, total, hasMore: skip + take < total },
          },
          timestamp: new Date().toISOString(),
        } as ApiResponse<any>);
      } catch (error) {
        logger.error('Error fetching audits', { error });
        return reply.code(500).send({
          success: false,
          error: 'Failed to fetch audits',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // GET audit by ID
  fastify.get<{ Params: { id: string } }>('/audits/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);
      const audit = await prisma.audit.findUnique({
        where: { id },
        include: {
          location: true,
          claim: true,
        },
      });

      if (!audit) {
        return reply.code(404).send({
          success: false,
          error: 'Audit not found',
          timestamp: new Date().toISOString(),
        });
      }

      return reply.send({
        success: true,
        data: audit,
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error fetching audit', { error, id: request.params.id });
      return reply.code(500).send({
        success: false,
        error: 'Failed to fetch audit',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // POST trigger audit analysis
  fastify.post<{ Body: AuditRequest }>('/audits/analyze', async (request, reply) => {
    try {
      const validated = validateInput<AuditRequest>(AuditRequestSchema, request.body);

      // Run AI analysis
      const analysis = await aiService.analyzeLocation(validated.locationId, validated.claimId);

      // Store audit result
      const audit = await prisma.audit.create({
        data: {
          confidence: analysis.confidence,
          reasoning: analysis.reasoning,
          aiAnalysis: JSON.stringify(analysis),
          locationId: validated.locationId,
          claimId: validated.claimId,
        },
        include: {
          location: true,
          claim: true,
        },
      });

      logger.info('Audit analysis completed', { auditId: audit.id, locationId: validated.locationId });
      return reply.code(201).send({
        success: true,
        data: {
          audit,
          analysis,
        },
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error analyzing audit', { error, body: request.body });
      return reply.code(400).send({
        success: false,
        error: error instanceof Error ? error.message : 'Failed to analyze location',
        timestamp: new Date().toISOString(),
      });
    }
  });

  // DELETE audit
  fastify.delete<{ Params: { id: string } }>('/audits/:id', async (request, reply) => {
    try {
      const id = parseInt(request.params.id, 10);

      await prisma.audit.delete({
        where: { id },
      });

      logger.info('Audit deleted', { auditId: id });
      return reply.send({
        success: true,
        data: { id },
        timestamp: new Date().toISOString(),
      } as ApiResponse<any>);
    } catch (error) {
      logger.error('Error deleting audit', { error, id: request.params.id });
      return reply.code(404).send({
        success: false,
        error: 'Audit not found',
        timestamp: new Date().toISOString(),
      });
    }
  });
}
