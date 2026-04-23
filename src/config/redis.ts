import Redis from 'ioredis';

// Singleton Redis client — one connection shared across all requests
let redis: Redis | null = null;

export function getRedisClient(): Redis {
  if (redis) return redis;

  redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: Number(process.env.REDIS_PORT) || 6379,
    lazyConnect: true,
  });

  redis.on('error', (err) => console.error('Error - [Redis] Connection error:', err));

  return redis;
}
