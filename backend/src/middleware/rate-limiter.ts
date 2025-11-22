import { Request, Response, NextFunction } from 'express';

interface RateLimitEntry {
  tokens: number;
  lastRefill: number;
  requests: number[];
}

export class RateLimiter {
  private clients: Map<string, RateLimitEntry>;
  private maxRequests: number; // 10 per minute
  private windowMs: number; // 60 seconds
  private burstCapacity: number; // 5 requests
  private burstWindowMs: number; // 10 seconds

  constructor() {
    this.clients = new Map();
    this.maxRequests = 10;
    this.windowMs = 60000; // 1 minute
    this.burstCapacity = 5;
    this.burstWindowMs = 10000; // 10 seconds

    // Cleanup old entries every minute
    setInterval(() => {
      const now = Date.now();
      for (const [ip, entry] of this.clients.entries()) {
        if (now - entry.lastRefill > this.windowMs * 2) {
          this.clients.delete(ip);
        }
      }
    }, 60000);
  }

  middleware() {
    return (req: Request, res: Response, next: NextFunction): void => {
      const ip = req.ip || req.socket.remoteAddress || 'unknown';
      const now = Date.now();

      let entry = this.clients.get(ip);
      if (!entry) {
        entry = {
          tokens: this.maxRequests,
          lastRefill: now,
          requests: [],
        };
        this.clients.set(ip, entry);
      }

      // Refill tokens based on time passed
      const timePassed = now - entry.lastRefill;
      if (timePassed >= this.windowMs) {
        entry.tokens = this.maxRequests;
        entry.lastRefill = now;
        entry.requests = [];
      }

      // Check burst limit (5 requests in 10 seconds)
      entry.requests = entry.requests.filter(
        (timestamp) => now - timestamp < this.burstWindowMs
      );

      if (entry.requests.length >= this.burstCapacity) {
        res.status(429).json({
          error: 'Rate limit exceeded',
          message: `Too many requests. Burst limit of ${this.burstCapacity} requests per ${this.burstWindowMs / 1000} seconds exceeded.`,
          retryAfter: Math.ceil((this.burstWindowMs - (now - entry.requests[0])) / 1000),
        });
        return;
      }

      // Check overall rate limit
      if (entry.tokens <= 0) {
        const resetTime = Math.ceil((this.windowMs - timePassed) / 1000);
        res.status(429).json({
          error: 'Rate limit exceeded',
          message: `Maximum of ${this.maxRequests} requests per minute exceeded.`,
          retryAfter: resetTime,
        });
        return;
      }

      // Consume a token
      entry.tokens--;
      entry.requests.push(now);

      next();
    };
  }
}

