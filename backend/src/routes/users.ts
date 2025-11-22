import { Router, Request, Response } from 'express';
import { LRUCache } from '../cache/lru-cache.js';
import { RequestQueue } from '../queue/request-queue.js';

interface User {
  id: number;
  name: string;
  email: string;
}

const mockUsers: Record<number, User> = {
  1: { id: 1, name: 'John Doe', email: 'john@example.com' },
  2: { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
  3: { id: 3, name: 'Alice Johnson', email: 'alice@example.com' },
};

const userCache = new LRUCache<User>(100, 60000); // 60 seconds TTL
const requestQueue = new RequestQueue(10);

// Simulate database call with 200ms delay
const fetchUserFromDB = async (id: number): Promise<User | null> => {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return mockUsers[id] || null;
};

export const userRouter = Router();

// GET /cache-status - Get cache statistics (must be before /:id route)
userRouter.get('/cache-status', (req: Request, res: Response): void => {
  const stats = userCache.getStats();
  res.json({
    cacheSize: stats.size,
    maxCacheSize: stats.maxSize,
    cacheHits: stats.hits,
    cacheMisses: stats.misses,
    hitRate: stats.hits + stats.misses > 0 
      ? ((stats.hits / (stats.hits + stats.misses)) * 100).toFixed(2) + '%'
      : '0%',
    avgResponseTime: `${stats.avgResponseTime.toFixed(2)}ms`,
    queueSize: requestQueue.getQueueSize(),
    activeRequests: requestQueue.getActiveCount(),
  });
});

// DELETE /cache - Clear entire cache
userRouter.delete('/cache', (req: Request, res: Response): void => {
  userCache.clear();
  res.json({
    message: 'Cache cleared successfully',
  });
});

// GET /users/:id - Retrieve user by ID
userRouter.get('/:id', async (req: Request, res: Response): Promise<void> => {
  const startTime = Date.now();
  const userId = parseInt(req.params.id, 10);

  if (isNaN(userId)) {
    res.status(400).json({
      error: 'Invalid user ID',
      message: 'User ID must be a valid number',
    });
    return;
  }

  const cacheKey = `user:${userId}`;

  // Check cache first
  const cachedUser = userCache.get(cacheKey);
  if (cachedUser) {
    const responseTime = Date.now() - startTime;
    userCache.recordResponseTime(responseTime);
    res.json({
      data: cachedUser,
      cached: true,
      responseTime: `${responseTime}ms`,
    });
    return;
  }

  try {
    // Use queue to handle concurrent requests efficiently
    const user = await requestQueue.enqueue(cacheKey, () => fetchUserFromDB(userId));

    if (!user) {
      res.status(404).json({
        error: 'User not found',
        message: `No user found with ID ${userId}`,
      });
      return;
    }

    // Cache the result
    userCache.set(cacheKey, user);

    const responseTime = Date.now() - startTime;
    userCache.recordResponseTime(responseTime);

    res.json({
      data: user,
      cached: false,
      responseTime: `${responseTime}ms`,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Internal server error',
      message: 'Failed to fetch user data',
    });
  }
});

// POST /users - Create new user
userRouter.post('/', async (req: Request, res: Response): Promise<void> => {
  const { name, email } = req.body;

  if (!name || !email) {
    res.status(400).json({
      error: 'Validation error',
      message: 'Name and email are required',
    });
    return;
  }

  // Generate new ID
  const newId = Math.max(...Object.keys(mockUsers).map(Number), 0) + 1;
  const newUser: User = {
    id: newId,
    name,
    email,
  };

  // Add to mock database
  mockUsers[newId] = newUser;

  // Add to cache
  userCache.set(`user:${newId}`, newUser);

  res.status(201).json({
    data: newUser,
    message: 'User created successfully',
  });
});


