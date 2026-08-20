import cacheManager from './cacheManager.js';
import CacheStrategies from './cacheStrategies.js';

/**
 * Cache Middleware - Express middleware for caching
 */
export class CacheMiddleware {
  /**
   * Cache response middleware
   */
  static cache(ttl = 3600, keyGenerator = null) {
    return async (req, res, next) => {
      if (!cacheManager.enabled) {
        return next();
      }

      // Generate cache key
      const cacheKey = keyGenerator 
        ? keyGenerator(req)
        : CacheMiddleware.defaultKeyGenerator(req);

      try {
        // Try to get from cache
        const cached = await cacheManager.get(cacheKey);
        
        if (cached) {
          res.setHeader('X-Cache', 'HIT');
          return res.json(cached);
        }

        // Cache miss - intercept response
        const originalJson = res.json.bind(res);
        res.json = function(data) {
          // Cache the response
          cacheManager.set(cacheKey, data, ttl).catch(err => {
            console.error('Failed to cache response:', err);
          });
          
          res.setHeader('X-Cache', 'MISS');
          return originalJson(data);
        };

        next();
      } catch (error) {
        console.error('Cache middleware error:', error);
        next();
      }
    };
  }

  /**
   * Default cache key generator
   */
  static defaultKeyGenerator(req) {
    const { method, originalUrl, query } = req;
    const queryString = JSON.stringify(query);
    return CacheMiddleware.generateKey('api', method, originalUrl, queryString);
  }

  /**
   * Generate cache key
   */
  static generateKey(...parts) {
    return parts.join(':');
  }

  /**
   * Invalidate cache middleware
   */
  static invalidate(pattern) {
    return async (req, res, next) => {
      // Process the request first
      next();

      // Invalidate cache after response
      res.on('finish', async () => {
        if (res.statusCode < 400) { // Only invalidate on success
          try {
            const keyPattern = pattern || CacheMiddleware.defaultKeyGenerator(req);
            await cacheManager.deletePattern(keyPattern);
          } catch (error) {
            console.error('Cache invalidation error:', error);
          }
        }
      });
    };
  }

  /**
   * Cache by user ID
   */
  static byUser(ttl = 1800) {
    return CacheMiddleware.cache(ttl, (req) => {
      const userId = req.user?.id || req.userId || 'anonymous';
      return CacheMiddleware.generateKey('user', userId, req.originalUrl);
    });
  }

  /**
   * Cache by file ID
   */
  static byFile(ttl = 3600) {
    return CacheMiddleware.cache(ttl, (req) => {
      const fileId = req.params.fileId || req.body.fileId;
      return cacheManager.constructor.fileKey(fileId);
    });
  }

  /**
   * Cache notes by file and mode
   */
  static byNotes(ttl = 7200) {
    return CacheMiddleware.cache(ttl, (req) => {
      const fileId = req.params.fileId || req.body.fileId;
      const mode = req.params.mode || req.body.mode || 'summary';
      return cacheManager.constructor.notesKey(fileId, mode);
    });
  }

  /**
   * No-cache middleware
   */
  static noCache(req, res, next) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
    next();
  }

  /**
   * Cache headers middleware
   */
  static cacheHeaders(maxAge = 3600) {
    return (req, res, next) => {
      res.setHeader('Cache-Control', `public, max-age=${maxAge}`);
      next();
    };
  }

  /**
   * ETag middleware
   */
  static etag() {
    return (req, res, next) => {
      const originalJson = res.json.bind(res);
      
      res.json = function(data) {
        // Generate ETag
        const etag = Buffer.from(JSON.stringify(data)).toString('base64');
        res.setHeader('ETag', etag);

        // Check If-None-Match header
        const ifNoneMatch = req.get('If-None-Match');
        if (ifNoneMatch === etag) {
          return res.status(304).end();
        }

        return originalJson(data);
      };

      next();
    };
  }

  /**
   * Rate limit middleware using cache
   */
  static rateLimit(limit = 30, window = 60) {
    return async (req, res, next) => {
      if (!cacheManager.enabled) {
        return next();
      }

      const userId = req.user?.id || req.ip || 'anonymous';
      const endpoint = req.originalUrl;

      try {
        const result = await CacheStrategies.rateLimit(userId, endpoint, limit, window);

        res.setHeader('X-RateLimit-Limit', limit);
        res.setHeader('X-RateLimit-Remaining', result.remaining);
        res.setHeader('X-RateLimit-Reset', Math.floor(result.resetAt / 1000));

        if (!result.allowed) {
          return res.status(429).json({
            error: 'Too many requests',
            limit,
            window,
            resetAt: result.resetAt
          });
        }

        next();
      } catch (error) {
        console.error('Rate limit error:', error);
        next();
      }
    };
  }

  /**
   * Cache warming middleware
   */
  static warmCache(keys, fetchFn, ttl = 3600) {
    // Start warming cache in background
    setImmediate(() => {
      CacheStrategies.warmCache(keys, fetchFn, ttl).catch(error => {
        console.error('Cache warming failed:', error);
      });
    });

    return (req, res, next) => next();
  }

  /**
   * Cache statistics middleware
   */
  static stats(req, res, next) {
    return async (req, res, next) => {
      if (req.path === '/cache/stats') {
        try {
          const stats = await cacheManager.getStats();
          return res.json(stats);
        } catch (error) {
          return res.status(500).json({ error: error.message });
        }
      }
      next();
    };
  }

  /**
   * Cache health check middleware
   */
  static healthCheck(req, res, next) {
    return async (req, res, next) => {
      if (req.path === '/cache/health') {
        try {
          const health = await cacheManager.healthCheck();
          return res.json(health);
        } catch (error) {
          return res.status(500).json({ error: error.message });
        }
      }
      next();
    };
  }

  /**
   * Cache flush middleware (admin only)
   */
  static flush(req, res, next) {
    return async (req, res, next) => {
      if (req.path === '/cache/flush' && req.method === 'POST') {
        // Check admin权限
        if (req.user?.role !== 'admin') {
          return res.status(403).json({ error: 'Forbidden' });
        }

        try {
          const flushed = await cacheManager.flush();
          return res.json({ success: flushed });
        } catch (error) {
          return res.status(500).json({ error: error.message });
        }
      }
      next();
    };
  }
}

export default CacheMiddleware;
