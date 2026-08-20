import Redis from 'ioredis';

/**
 * Cache Manager - Manages Redis caching for performance optimization
 */
export class CacheManager {
  constructor() {
    this.client = null;
    this.enabled = process.env.REDIS_CACHE_ENABLED === 'true';
    this.defaultTTL = parseInt(process.env.CACHE_DEFAULT_TTL) || 3600; // 1 hour
    this.initialized = false;
  }

  /**
   * Initialize Redis client
   */
  async initialize() {
    if (!this.enabled) {
      console.log('Redis caching disabled');
      return false;
    }

    try {
      this.client = new Redis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        db: parseInt(process.env.REDIS_CACHE_DB) || 1, // Use separate DB for cache
        maxRetriesPerRequest: 3,
        retryDelayOnFailover: 100,
        lazyConnect: true
      });

      this.client.on('error', (error) => {
        console.error('Redis cache error:', error);
      });

      this.client.on('connect', () => {
        console.log('Redis cache connected');
      });

      this.client.on('disconnect', () => {
        console.warn('Redis cache disconnected');
      });

      // Test connection
      await this.client.ping();
      this.initialized = true;
      console.log('Redis cache initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize Redis cache:', error);
      this.enabled = false;
      return false;
    }
  }

  /**
   * Get value from cache
   */
  async get(key) {
    if (!this.enabled || !this.initialized) {
      return null;
    }

    try {
      const value = await this.client.get(key);
      if (!value) return null;

      return JSON.parse(value);
    } catch (error) {
      console.error('Cache get error:', error);
      return null;
    }
  }

  /**
   * Set value in cache
   */
  async set(key, value, ttl = this.defaultTTL) {
    if (!this.enabled || !this.initialized) {
      return false;
    }

    try {
      const serialized = JSON.stringify(value);
      await this.client.set(key, serialized, 'EX', ttl);
      return true;
    } catch (error) {
      console.error('Cache set error:', error);
      return false;
    }
  }

  /**
   * Delete value from cache
   */
  async delete(key) {
    if (!this.enabled || !this.initialized) {
      return false;
    }

    try {
      await this.client.del(key);
      return true;
    } catch (error) {
      console.error('Cache delete error:', error);
      return false;
    }
  }

  /**
   * Delete multiple keys
   */
  async deleteMultiple(keys) {
    if (!this.enabled || !this.initialized || keys.length === 0) {
      return false;
    }

    try {
      await this.client.del(...keys);
      return true;
    } catch (error) {
      console.error('Cache delete multiple error:', error);
      return false;
    }
  }

  /**
   * Delete keys by pattern
   */
  async deletePattern(pattern) {
    if (!this.enabled || !this.initialized) {
      return 0;
    }

    try {
      const keys = await this.client.keys(pattern);
      if (keys.length === 0) return 0;

      await this.client.del(...keys);
      return keys.length;
    } catch (error) {
      console.error('Cache delete pattern error:', error);
      return 0;
    }
  }

  /**
   * Check if key exists
   */
  async exists(key) {
    if (!this.enabled || !this.initialized) {
      return false;
    }

    try {
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      console.error('Cache exists error:', error);
      return false;
    }
  }

  /**
   * Set value with expiration
   */
  async setex(key, seconds, value) {
    if (!this.enabled || !this.initialized) {
      return false;
    }

    try {
      const serialized = JSON.stringify(value);
      await this.client.setex(key, seconds, serialized);
      return true;
    } catch (error) {
      console.error('Cache setex error:', error);
      return false;
    }
  }

  /**
   * Get or set pattern (cache-aside)
   */
  async getOrSet(key, fetchFn, ttl = this.defaultTTL) {
    if (!this.enabled || !this.initialized) {
      return await fetchFn();
    }

    try {
      // Try to get from cache
      const cached = await this.get(key);
      if (cached !== null) {
        return cached;
      }

      // Fetch and cache
      const value = await fetchFn();
      await this.set(key, value, ttl);
      return value;
    } catch (error) {
      console.error('Cache getOrSet error:', error);
      return await fetchFn();
    }
  }

  /**
   * Increment value
   */
  async increment(key, by = 1) {
    if (!this.enabled || !this.initialized) {
      return 0;
    }

    try {
      return await this.client.incrby(key, by);
    } catch (error) {
      console.error('Cache increment error:', error);
      return 0;
    }
  }

  /**
   * Decrement value
   */
  async decrement(key, by = 1) {
    if (!this.enabled || !this.initialized) {
      return 0;
    }

    try {
      return await this.client.decrby(key, by);
    } catch (error) {
      console.error('Cache decrement error:', error);
      return 0;
    }
  }

  /**
   * Get cache statistics
   */
  async getStats() {
    if (!this.enabled || !this.initialized) {
      return {
        enabled: false,
        initialized: false
      };
    }

    try {
      const info = await this.client.info('stats');
      const dbSize = await this.client.dbsize();

      return {
        enabled: true,
        initialized: true,
        dbSize,
        info: this.parseRedisInfo(info)
      };
    } catch (error) {
      console.error('Cache stats error:', error);
      return {
        enabled: true,
        initialized: true,
        error: error.message
      };
    }
  }

  /**
   * Parse Redis INFO output
   */
  parseRedisInfo(info) {
    const lines = info.split('\n');
    const parsed = {};

    lines.forEach(line => {
      if (line.includes(':')) {
        const [key, value] = line.split(':');
        parsed[key.trim()] = value.trim();
      }
    });

    return parsed;
  }

  /**
   * Flush all cache
   */
  async flush() {
    if (!this.enabled || !this.initialized) {
      return false;
    }

    try {
      await this.client.flushdb();
      return true;
    } catch (error) {
      console.error('Cache flush error:', error);
      return false;
    }
  }

  /**
   * Health check
   */
  async healthCheck() {
    if (!this.enabled) {
      return {
        healthy: false,
        reason: 'Caching disabled'
      };
    }

    if (!this.initialized) {
      return {
        healthy: false,
        reason: 'Not initialized'
      };
    }

    try {
      await this.client.ping();
      return {
        healthy: true,
        reason: 'Connected'
      };
    } catch (error) {
      return {
        healthy: false,
        reason: error.message
      };
    }
  }

  /**
   * Close connection
   */
  async close() {
    if (this.client) {
      await this.client.quit();
      this.initialized = false;
      console.log('Redis cache closed');
    }
  }

  /**
   * Generate cache key
   */
  static generateKey(prefix, ...parts) {
    return [prefix, ...parts].join(':');
  }

  /**
   * Generate file cache key
   */
  static fileKey(fileId) {
    return this.generateKey('file', fileId);
  }

  /**
   * Generate notes cache key
   */
  static notesKey(fileId, mode) {
    return this.generateKey('notes', fileId, mode);
  }

  /**
   * Generate classification cache key
   */
  static classificationKey(fileId) {
    return this.generateKey('classification', fileId);
  }

  /**
   * Generate extraction cache key
   */
  static extractionKey(fileId) {
    return this.generateKey('extraction', fileId);
  }

  /**
   * Generate AI response cache key
   */
  static aiResponseKey(provider, prompt, model) {
    const promptHash = Buffer.from(prompt).toString('base64').substring(0, 16);
    return this.generateKey('ai', provider, model, promptHash);
  }

  /**
   * Generate user cache key
   */
  static userKey(userId) {
    return this.generateKey('user', userId);
  }

  /**
   * Generate rate limit cache key
   */
  static rateLimitKey(userId, endpoint) {
    return this.generateKey('ratelimit', userId, endpoint);
  }
}

export default new CacheManager();
