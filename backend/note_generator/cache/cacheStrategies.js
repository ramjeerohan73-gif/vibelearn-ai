import cacheManager from './cacheManager.js';

/**
 * Cache Strategies - Different caching strategies for different use cases
 */
export class CacheStrategies {
  /**
   * Cache-Aside Pattern (Lazy Loading)
   * Load data on demand and cache it
   */
  static async cacheAside(key, fetchFn, ttl = 3600) {
    return await cacheManager.getOrSet(key, fetchFn, ttl);
  }

  /**
   * Write-Through Pattern
   * Write to cache and database simultaneously
   */
  static async writeThrough(key, value, ttl = 3600, dbWriteFn) {
    // Write to cache
    await cacheManager.set(key, value, ttl);
    
    // Write to database
    if (dbWriteFn) {
      await dbWriteFn(value);
    }

    return value;
  }

  /**
   * Write-Behind Pattern (Write-Back)
   * Write to cache first, then asynchronously to database
   */
  static async writeBehind(key, value, ttl = 3600, dbWriteFn) {
    // Write to cache immediately
    await cacheManager.set(key, value, ttl);

    // Write to database asynchronously
    if (dbWriteFn) {
      setImmediate(() => dbWriteFn(value).catch(error => {
        console.error('Write-beind database write failed:', error);
      }));
    }

    return value;
  }

  /**
   * Refresh-Ahead Pattern
   * Proactively refresh cache before expiration
   */
  static async refreshAhead(key, fetchFn, ttl = 3600, refreshBefore = 300) {
    const cached = await cacheManager.get(key);

    if (cached) {
      // Check if we should refresh
      const ttlRemaining = await cacheManager.client.ttl(key);
      if (ttlRemaining < refreshBefore) {
        // Refresh in background
        setImmediate(async () => {
          try {
            const freshValue = await fetchFn();
            await cacheManager.set(key, freshValue, ttl);
          } catch (error) {
            console.error('Refresh-ahead failed:', error);
          }
        });
      }
      return cached;
    }

    // Cache miss - fetch and cache
    const value = await fetchFn();
    await cacheManager.set(key, value, ttl);
    return value;
  }

  /**
   * Multi-Level Caching
   * Use in-memory cache as first level, Redis as second level
   */
  static multiLevelCache(key, fetchFn, ttl = 3600) {
    const memoryCache = new Map();
    const memoryTTL = ttl / 10; // 10% of Redis TTL

    return {
      async get() {
        // Check memory cache first
        const memoryEntry = memoryCache.get(key);
        if (memoryEntry && Date.now() - memoryEntry.timestamp < memoryTTL * 1000) {
          return memoryEntry.value;
        }

        // Check Redis cache
        const redisValue = await cacheManager.get(key);
        if (redisValue) {
          // Update memory cache
          memoryCache.set(key, { value: redisValue, timestamp: Date.now() });
          return redisValue;
        }

        // Cache miss - fetch
        const value = await fetchFn();
        await cacheManager.set(key, value, ttl);
        memoryCache.set(key, { value, timestamp: Date.now() });
        return value;
      },

      async set(value) {
        await cacheManager.set(key, value, ttl);
        memoryCache.set(key, { value, timestamp: Date.now() });
      },

      async invalidate() {
        await cacheManager.delete(key);
        memoryCache.delete(key);
      }
    };
  }

  /**
   * Cache Invalidation Strategy
   */
  static async invalidatePattern(pattern) {
    return await cacheManager.deletePattern(pattern);
  }

  /**
   * Cache Warming
   * Pre-populate cache with frequently accessed data
   */
  static async warmCache(keys, fetchFn, ttl = 3600) {
    const results = [];

    for (const key of keys) {
      try {
        const value = await fetchFn(key);
        await cacheManager.set(key, value, ttl);
        results.push({ key, success: true });
      } catch (error) {
        console.error(`Failed to warm cache for key ${key}:`, error);
        results.push({ key, success: false, error: error.message });
      }
    }

    return results;
  }

  /**
   * Cache Stampede Protection
   * Prevent multiple simultaneous requests for the same uncached key
   */
  static async cacheStampedeProtection(key, fetchFn, ttl = 3600, lockTimeout = 10) {
    const lockKey = `lock:${key}`;

    // Try to acquire lock
    const lockAcquired = await this.acquireLock(lockKey, lockTimeout);

    if (lockAcquired) {
      try {
        // We have the lock, fetch and cache
        const value = await fetchFn();
        await cacheManager.set(key, value, ttl);
        return value;
      } finally {
        await this.releaseLock(lockKey);
      }
    } else {
      // Wait a bit and try to get from cache
      await new Promise(resolve => setTimeout(resolve, 100));
      const cached = await cacheManager.get(key);
      if (cached) return cached;

      // If still not cached, fetch without lock
      return await fetchFn();
    }
  }

  /**
   * Acquire distributed lock
   */
  static async acquireLock(key, timeout = 10) {
    const result = await cacheManager.client.set(key, '1', 'NX', 'EX', timeout);
    return result === 'OK';
  }

  /**
   * Release distributed lock
   */
  static async releaseLock(key) {
    await cacheManager.client.del(key);
  }

  /**
   * Rate Limiting with Cache
   */
  static async rateLimit(userId, endpoint, limit = 30, window = 60) {
    const key = cacheManager.constructor.rateLimitKey(userId, endpoint);
    const current = await cacheManager.increment(key);

    if (current === 1) {
      // Set expiration on first request
      await cacheManager.client.expire(key, window);
    }

    return {
      allowed: current <= limit,
      current,
      limit,
      remaining: Math.max(0, limit - current),
      resetAt: Date.now() + window * 1000
    };
  }

  /**
   * Session Caching
   */
  static sessionCache(userId, data, ttl = 1800) {
    const key = cacheManager.constructor.userKey(userId);
    return cacheManager.set(key, data, ttl);
  }

  /**
   * Get Session Data
   */
  static async getSession(userId) {
    const key = cacheManager.constructor.userKey(userId);
    return await cacheManager.get(key);
  }

  /**
   * Invalidate Session
   */
  static async invalidateSession(userId) {
    const key = cacheManager.constructor.userKey(userId);
    return await cacheManager.delete(key);
  }
}

export default CacheStrategies;
