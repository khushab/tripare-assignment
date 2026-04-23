import { Router, Request, Response } from 'express';
import { hotelSearchWorkflow } from '../workflows/hotelSearch.workflow';
import { getTemporalClient, TASK_QUEUE } from '../config/temporal';
import { getRedisClient } from '../config/redis';
import { AggregatedHotel } from '../types/hotel';

const router = Router();

const CACHE_TTL = 3600; // 1 hour
const cacheKey = (city: string) => `hotels:${city}`;

// Store hotels in a Sorted Set with price as score.
// This allows ZRANGEBYSCORE to filter by price range natively in Redis
// without pulling all records into memory.
async function saveToCache(city: string, hotels: AggregatedHotel[]): Promise<void> {
  if (hotels.length === 0) return;

  const redis = getRedisClient();
  const key = cacheKey(city);

  // Build flat array: [score, member, score, member, ...]
  const pairs: (string | number)[] = [];
  for (const hotel of hotels) {
    pairs.push(hotel.price, JSON.stringify(hotel));
  }

  await redis.zadd(key, ...pairs);
  await redis.expire(key, CACHE_TTL);
}

// Fetch from Redis. Uses ZRANGEBYSCORE when price filters are provided,
// otherwise ZRANGE to get all members.
async function getFromCache(
  city: string,
  min?: number,
  max?: number
): Promise<AggregatedHotel[] | null> {
  const redis = getRedisClient();
  const key = cacheKey(city);

  const exists = await redis.exists(key);
  if (!exists) return null;

  const raw =
    min !== undefined || max !== undefined
      ? await redis.zrangebyscore(key, min ?? '-inf', max ?? '+inf')
      : await redis.zrange(key, 0, -1);

  return raw.map((item) => JSON.parse(item) as AggregatedHotel);
}

router.get('/api/hotels', async (req: Request, res: Response) => {
  const { city, minPrice, maxPrice } = req.query;

  if (!city || typeof city !== 'string') {
    console.error('Error - City is required')
    res.status(400).json({ error: '`city` query param is required' });
    return;
  }

  const min = minPrice ? Number(minPrice) : undefined;
  const max = maxPrice ? Number(maxPrice) : undefined;

  try {
    // 1. Try Redis first
    const cached = await getFromCache(city, min, max);
    if (cached) {
      console.log(`[Cache HIT] ${city}`);
      res.json(cached);
      return;
    }

    console.log(`[Cache MISS] ${city} — running Temporal workflow`);

    // 2. Cache miss — trigger Temporal workflow
    const client = await getTemporalClient();

    const hotels: AggregatedHotel[] = await client.workflow.execute(hotelSearchWorkflow, {
      taskQueue: TASK_QUEUE,
      workflowId: `hotel-search-${city}-${Date.now()}`,
      args: [city],
    });

    // 3. Save the full deduplicated list to Redis
    await saveToCache(city, hotels);

    // 4. Apply price filter on the result
    const filtered = hotels.filter((h) => {
      if (min !== undefined && h.price < min) return false;
      if (max !== undefined && h.price > max) return false;
      return true;
    });

    res.json(filtered);
  } catch (err) {
    console.error('Error - Hotel search failed:', err);
    res.status(500).json({ error: 'Failed to fetch hotels. Please try again.' });
  }
});

export default router;
