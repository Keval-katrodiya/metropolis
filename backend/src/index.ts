import express, { Express, Request, Response } from 'express';
import cors from 'cors';
import { userRouter } from './routes/users.js';
import { RateLimiter } from './middleware/rate-limiter.js';

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Rate limiting
const rateLimiter = new RateLimiter();
app.use(rateLimiter.middleware());

// Health check endpoint
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
  });
});

// User routes
app.use('/users', userRouter);

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not found',
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: any) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message,
  });
});

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Cache status: http://localhost:${PORT}/users/cache-status`);
  console.log(`👥 Users API: http://localhost:${PORT}/users/:id`);
  console.log(`🔄 Create user: POST http://localhost:${PORT}/users`);
  console.log(`🗑️  Clear cache: DELETE http://localhost:${PORT}/users/cache`);
});

