import { getOptions } from '../utils/externalApi';
import { redis } from './redis';
import { Request, Response } from "express";

export const getOrSetCache = async <T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlSeconds = 3600
): Promise<T> => {
  const cachedData = await redis.get(key);

  if (cachedData) {
    console.log(`Cache hit for key: ${key}`);
    return JSON.parse(cachedData) as T;
  }
  console.log(`Cache miss for key: ${key}`);
  const data = await fetcher();

  await redis.set(key, JSON.stringify(data), "EX", ttlSeconds);
  return data;
};

export const fetchWithCache = async (
  key: string,
  url: string,
  res: Response,
  ttlSeconds: number
) => {
  try {
    const cached = await redis.get(key);
    if (cached) {
      console.log(`Cache hit for key: ${key}`);
      return res.json(JSON.parse(cached));
    }
    console.log(`Cache miss for key: ${key}. Fetching from external API...`);
    const response = await fetch(url, getOptions);

    if (!response.ok) {
      console.error(`[${key}] External API Error:`, response.status);
      return res.status(response.status).json({ error: "Failed to fetch data from external API" });
    }

    const result = await response.json();

    // Optional: Add response validation logic here (e.g., check for missing fields)

    // ✅ Only store if valid
    await redis.set(key, JSON.stringify(result), "EX", ttlSeconds);
    res.json(result);

  } catch (error) {
    console.error(`[${key}] Fetch Error:`, error);
    res.status(500).json({ error: "Internal server error while fetching data" });
  }
};
