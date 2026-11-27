import type {} from './types/express';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { prisma } from './config/database';
import { swaggerSpec } from './config/swagger';
import { apiRouter } from './routes';
import { errorHandler, notFoundHandler } from './middlewares/errorHandler';

export const app = express();

// Trust Vercel / reverse proxy headers
app.set('trust proxy', 1);

// Security & HTTP middleware
app.use(helmet());
app.use(
  cors({
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(
  rateLimit({
    windowMs: env.RATE_LIMIT_WINDOW_MS,
    max: env.RATE_LIMIT_MAX_REQUESTS,
    standardHeaders: true,
    legacyHeaders: false,
    validate: { xForwardedForHeader: false, forwardedHeader: false },
  })
);
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan(env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Root API Info
app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    service: 'Softlligence Multi-Tenant SaaS Core API',
    status: 'running',
    endpoints: {
      health: '/health',
      docs: '/api-docs',
      openapi: '/api-docs.json',
      apiBase: env.API_PREFIX,
    },
  });
});

// Health Check (verifies live PostgreSQL connection)
app.get('/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({
      success: true,
      status: 'ok',
      database: 'connected (postgresql)',
      service: 'multi-tenant-saas-core-api',
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'degraded',
      database: 'disconnected',
      error: env.NODE_ENV === 'production' ? 'Database unreachable' : String(err),
      timestamp: new Date().toISOString(),
    });
  }
});

// Interactive Swagger / OpenAPI Documentation (CDN assets ensure rendering on Vercel Serverless)
const SWAGGER_CDN = 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14';
app.get('/api-docs.json', (_req, res) => {
  res.status(200).json(swaggerSpec);
});
app.use(
  '/api-docs',
  swaggerUi.serve,
  swaggerUi.setup(swaggerSpec, {
    customCssUrl: `${SWAGGER_CDN}/swagger-ui.min.css`,
    customJs: [
      `${SWAGGER_CDN}/swagger-ui-bundle.min.js`,
      `${SWAGGER_CDN}/swagger-ui-standalone-preset.min.js`,
    ],
  })
);

// Versioned REST API
app.use(env.API_PREFIX, apiRouter);

// Centralized Error Handling
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
