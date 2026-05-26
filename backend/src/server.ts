import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import userRoutes from './routes/users';
import recordRoutes from './routes/records';
import { configurableDelay } from './middleware/delay';
import { seedIfEmpty } from './store';

const PORT = Number(process.env.PORT || 3000);

function bootstrap(): void {
  // Initial seed of the JSON "DB" so the app has data to play with.
  seedIfEmpty();

  const app = express();

  app.use(cors());
  app.use(express.json());

  // Configurable async delay applies to every /api request.
  // Pass ?delay=2000 on any request to simulate a slow network.
  app.use('/api', configurableDelay);

  app.get('/api/health', (_req, res) => res.json({ status: 'ok', time: new Date().toISOString() }));

  app.use('/api/auth', authRoutes);
  app.use('/api/users', userRoutes);
  app.use('/api/records', recordRoutes);

  // Generic error handler
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error('[server] unhandled error:', err);
    res.status(500).json({ message: 'Internal server error' });
  });

  app.listen(PORT, () => {
    console.log(`[server] MPloyChek dummy API listening on http://localhost:${PORT}`);
    console.log('[server] Seed credentials:');
    console.log('         Admin        -> userId: admin    | password: admin123 | role: Admin');
    console.log('         General User -> userId: pranavi  | password: pass123  | role: General User');
    console.log('         General User -> userId: rohan    | password: pass123  | role: General User');
  });
}

bootstrap();
