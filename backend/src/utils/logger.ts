import pino from 'pino';

const isDev = process.env.NODE_ENV === 'development';

export const logger = pino(
  {
    level: process.env.LOG_LEVEL || 'info',
    redact: {
      paths: [
        'req.headers.authorization',
        'req.body.password',
        'res.headers["set-cookie"]',
      ],
      remove: true,
    },
  },
  isDev ? pino.transport({ target: 'pino-pretty' }) : undefined
);

export const createRequestLogger = (req: any) => {
  return logger.child({
    requestId: req.id,
    method: req.method,
    url: req.url,
  });
};
