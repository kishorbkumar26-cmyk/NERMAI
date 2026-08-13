import rateLimit, { Store } from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { redisClient } from '../../infrastructure/redis';
import { env } from '../../config/env';

// Fallback to memory store if Redis is not required/initialized to prevent crashes during local dev
let store: Store | undefined = undefined;

if (env.REDIS_REQUIRED) {
  store = new RedisStore({
    sendCommand: (...args: string[]) => redisClient.call(args[0], ...args.slice(1)),
  });
}

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50000, // High limit to support 1000 parallel users sharing same network (NAT IP)
  standardHeaders: true, 
  legacyHeaders: false,
  store, // If undefined, express-rate-limit falls back to MemoryStore
});

export const authRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour window
  max: 5000, // High limit to support parallel logins from a single location
  message: 'Too many authentication attempts, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  store,
});

export const tokenRateLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 1000, 
  message: 'Too many token validation attempts.',
  standardHeaders: true,
  legacyHeaders: false,
  store,
});

export const examRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 200, // Support active exam interactions under shared NAT IPs
  keyGenerator: (req) => String(req.headers["user-id"] || req.headers["x-student-id"] || req.ip),
  message: { success: false, message: "Too many exam requests. Slow down." },
  standardHeaders: true,
  legacyHeaders: false,
  store,
  validate: { keyGeneratorIpFallback: false },
});

export const startTestRateLimit = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute window
  max: 20, // Prevents duplicate double-click issues but relaxes standard threshold
  keyGenerator: (req) => `${req.headers["user-id"] || req.headers["x-student-id"] || req.ip}:${req.params.testId}`,
  message: { success: false, message: "Test start rate limit exceeded. Please wait." },
  standardHeaders: true,
  legacyHeaders: false,
  store,
  validate: { keyGeneratorIpFallback: false },
});

export const answerRateLimit = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 300, // Prevents rate limiting students who save/autosave frequently
  keyGenerator: (req) => String(req.headers["user-id"] || req.headers["x-student-id"] || req.ip),
  message: { success: false, message: "Answer save rate limit exceeded. Slow down." },
  standardHeaders: true,
  legacyHeaders: false,
  store,
  validate: { keyGeneratorIpFallback: false },
});

