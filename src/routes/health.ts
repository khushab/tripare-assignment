import { Router } from 'express';
import { getRedisClient } from '../config/redis';

const router = Router();

const BASE_URL = process.env.APP_URL || 'http://localhost:3000';

async function checkSupplier(name: string, path: string): Promise<{ status: 'up' | 'down'; latencyMs: number }> {
  const start = Date.now();
  try {
    const res = await fetch(`${BASE_URL}${path}`);
    return { status: res.ok ? 'up' : 'down', latencyMs: Date.now() - start };
  } catch {
    return { status: 'down', latencyMs: Date.now() - start };
  }
}

async function checkRedis(): Promise<{ status: 'up' | 'down' }> {
  try {
    const response = await getRedisClient().ping();
    return { status: response === 'PONG' ? 'up' : 'down' };
  } catch {
    return { status: 'down' };
  }
}

router.get('/health', async (_req, res) => {
  const [supplierA, supplierB, redis] = await Promise.all([
    checkSupplier('Supplier A', '/supplierA/hotels'),
    checkSupplier('Supplier B', '/supplierB/hotels'),
    checkRedis(),
  ]);

  const healthStatus = supplierA.status === 'up' && supplierB.status === 'up' && redis.status === 'up';

  res.status(healthStatus ? 200 : 503).json({
    status: healthStatus ? 'healthy' : 'unhealthy',
    services: {
      supplierA,
      supplierB,
      redis,
    },
  });
});

export default router;
