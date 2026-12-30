import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { requestLogger } from './middleware/requestLogger.js';
import { healthRouter } from './routes/health.js';
import { createAuthRouter } from './routes/auth.js';
import { createCutsRouter } from './routes/cuts.js';
import { createRecipesRouter } from './routes/recipes.js';
import { createCriteriaRouter } from './routes/criteria.js';
import { createMatrixRouter } from './routes/matrix.js';
import { createSawRouter } from './routes/saw.js';
import { createHistoryRouter } from './routes/history.js';
import { createReportsRouter } from './routes/reports.js';
import { applySecurityHeaders, createCorsMiddleware } from './middleware/security.js';

export function createApp(config) {
  const app = express();
  app.disable('x-powered-by');
  if (config.nodeEnv === 'production') {
    app.set('trust proxy', 1);
  }
  app.use(applySecurityHeaders);
  app.use(requestLogger);
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/v1', createCorsMiddleware(config.frontendOrigin));
  app.use('/api/v1/health', healthRouter);
  app.use('/api/v1/auth', createAuthRouter(config));
  app.use('/api/v1/cuts', createCutsRouter(config));
  app.use('/api/v1/recipes', createRecipesRouter(config));
  app.use('/api/v1/criteria', createCriteriaRouter(config));
  app.use('/api/v1/matrix', createMatrixRouter(config));
  app.use('/api/v1/saw', createSawRouter());
  app.use('/api/v1/history', createHistoryRouter(config));
  app.use('/api/v1/reports', createReportsRouter(config));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
