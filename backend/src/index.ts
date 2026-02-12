import Fastify, { FastifyInstance } from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import { PrismaClient } from '@prisma/client';
import { logger } from './utils/logger';
import { locationsRoutes } from './routes/locations';
import { claimsRoutes } from './routes/claims';
import { signalsRoutes } from './routes/signals';
import { auditsRoutes } from './routes/audits';
import { aiService } from './utils/aiService';

const prisma = new PrismaClient();

let fastify: FastifyInstance;

async function build(): Promise<FastifyInstance> {
  const app = Fastify({
    logger: logger,
    requestIdLogLabel: 'requestId',
    disableRequestLogging: false,
    requestTimeout: 30000,
  });

  // Register plugins
  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, {
    origin: (process.env.CORS_ORIGIN || 'http://localhost:8081').split(','),
    credentials: true,
  });

  // Health check
  app.get('/health', async (request, reply) => {
    return { status: 'ok', timestamp: new Date().toISOString() };
  });

  // API version
  app.get('/api/version', async (request, reply) => {
    return { version: '1.0.0', name: 'Civic Proof AI Backend' };
  });

  // Register routes
  await app.register(locationsRoutes, { prefix: '/api' });
  await app.register(claimsRoutes, { prefix: '/api' });
  await app.register(signalsRoutes, { prefix: '/api' });
  await app.register(auditsRoutes, { prefix: '/api' });

  // SMS Webhook
  app.post<{ Body: { message: string; sender: string } }>(
    '/api/sms-webhook',
    async (request, reply) => {
      try {
        const { message, sender } = request.body;

        // Log the SMS
        await prisma.smsLog.create({
          data: {
            message,
            sender,
            processed: false,
          },
        });

        // Try to parse with AI
        const parsed = await aiService.parseSmsMessage(message);

        // Update log with parsed data
        if (parsed.type && parsed.type !== 'unknown') {
          await prisma.smsLog.update({
            where: { id: 1 }, // This would need the actual ID
            data: { parsed, processed: true },
          });
        }

        logger.info('SMS received and processed', { sender, parsed });
        return {
          success: true,
          parsed,
          timestamp: new Date().toISOString(),
        };
      } catch (error) {
        logger.error('Error processing SMS', { error, sender: request.body.sender });
        return reply.code(400).send({
          success: false,
          error: 'Failed to process SMS',
          timestamp: new Date().toISOString(),
        });
      }
    }
  );

  // Error handler
  app.setErrorHandler(async (error, request, reply) => {
    logger.error('Unhandled error', {
      error: error.message,
      code: error.code,
      statusCode: error.statusCode,
    });

    return reply.code(error.statusCode || 500).send({
      success: false,
      error: error.message || 'Internal server error',
      timestamp: new Date().toISOString(),
    });
  });

  return app;
}

async function start() {
  try {
    fastify = await build();

    // Connect to Prisma
    await prisma.$connect();
    logger.info('Connected to database');

    const host = process.env.HOST || '0.0.0.0';
    const port = parseInt(process.env.PORT || '3000', 10);

    await fastify.listen({ port, host });
    logger.info(`Server running at http://${host}:${port}`);
  } catch (err) {
    logger.error('Failed to start server', { error: err });
    process.exit(1);
  }
}

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await fastify.close();
  await prisma.$disconnect();
  process.exit(0);
});

process.on('SIGINT', async () => {
  logger.info('SIGINT received, shutting down gracefully');
  await fastify.close();
  await prisma.$disconnect();
  process.exit(0);
});

start();

export default fastify;
