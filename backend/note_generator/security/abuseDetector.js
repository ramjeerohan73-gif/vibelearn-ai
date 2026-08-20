import { query } from '../../config/database.js';

/**
 * Abuse Detector - Detects and prevents abusive behavior
 */
export class AbuseDetector {
  constructor() {
    this.enabled = process.env.ABUSE_DETECTION_ENABLED === 'true';
    this.maxRequestsPerMinute = parseInt(process.env.ABUSE_MAX_REQUESTS_PER_MINUTE) || 30;
    this.maxFilesPerHour = parseInt(process.env.ABUSE_MAX_FILES_PER_HOUR) || 20;
    this.suspiciousKeywords = process.env.ABUSE_SUSPICIOUS_KEYWORDS?.split(',') || [];
    this.requestHistory = new Map();
    this.fileHistory = new Map();
  }

  /**
   * Check if user is abusing the system
   */
  async checkAbuse(userId, action, metadata = {}) {
    if (!this.enabled) {
      return {
        flagged: false,
        reason: 'Abuse detection disabled'
      };
    }

    const checks = [
      this.checkRateLimit(userId),
      this.checkFileUploadRate(userId),
      this.checkSuspiciousActivity(userId, metadata),
      this.checkContentAbuse(metadata)
    ];

    const results = await Promise.all(checks);
    const flaggedChecks = results.filter(r => r.flagged);

    if (flaggedChecks.length > 0) {
      return {
        flagged: true,
        reason: flaggedChecks[0].reason,
        checks: results,
        action: this.getRecommendedAction(flaggedChecks)
      };
    }

    // Record this action
    this.recordAction(userId, action);

    return {
      flagged: false,
      reason: 'No abuse detected',
      checks: results
    };
  }

  /**
   * Check rate limit
   */
  async checkRateLimit(userId) {
    const now = Date.now();
    const windowStart = now - 60000; // 1 minute window
    const userHistory = this.requestHistory.get(userId) || [];

    // Filter to requests within the window
    const recentRequests = userHistory.filter(timestamp => timestamp > windowStart);

    if (recentRequests.length >= this.maxRequestsPerMinute) {
      return {
        flagged: true,
        reason: `Rate limit exceeded: ${recentRequests.length} requests in last minute`,
        type: 'rate_limit'
      };
    }

    return {
      flagged: false,
      reason: 'Rate limit OK',
      requestCount: recentRequests.length
    };
  }

  /**
   * Check file upload rate
   */
  async checkFileUploadRate(userId) {
    const now = Date.now();
    const windowStart = now - 3600000; // 1 hour window
    const userFileHistory = this.fileHistory.get(userId) || [];

    // Filter to uploads within the window
    const recentUploads = userFileHistory.filter(timestamp => timestamp > windowStart);

    if (recentUploads.length >= this.maxFilesPerHour) {
      return {
        flagged: true,
        reason: `File upload limit exceeded: ${recentUploads.length} uploads in last hour`,
        type: 'file_rate_limit'
      };
    }

    return {
      flagged: false,
      reason: 'File upload rate OK',
      uploadCount: recentUploads.length
    };
  }

  /**
   * Check for suspicious activity patterns
   */
  async checkSuspiciousActivity(userId, metadata) {
    const suspiciousPatterns = [
      // Rapid successive uploads
      this.checkRapidUploads(userId),
      // Similar file names
      this.checkSimilarFilenames(userId, metadata.filename),
      // Unusual file sizes
      this.checkUnusualFileSizes(metadata.fileSize),
      // Time-based patterns (uploads at unusual times)
      this.checkUnusualTiming(userId)
    ];

    const results = await Promise.all(suspiciousPatterns);
    const flagged = results.filter(r => r.flagged);

    if (flagged.length > 0) {
      return {
        flagged: true,
        reason: 'Suspicious activity pattern detected',
        patterns: flagged,
        type: 'suspicious_activity'
      };
    }

    return {
      flagged: false,
      reason: 'No suspicious patterns'
    };
  }

  /**
   * Check for rapid uploads
   */
  async checkRapidUploads(userId) {
    const now = Date.now();
    const windowStart = now - 60000; // 1 minute window
    const userFileHistory = this.fileHistory.get(userId) || [];

    const recentUploads = userFileHistory.filter(timestamp => timestamp > windowStart);

    // Check if uploads are too close together (within 5 seconds)
    for (let i = 1; i < recentUploads.length; i++) {
      if (recentUploads[i] - recentUploads[i - 1] < 5000) {
        return {
          flagged: true,
          reason: 'Rapid successive uploads detected',
          type: 'rapid_uploads'
        };
      }
    }

    return {
      flagged: false,
      reason: 'Upload timing normal'
    };
  }

  /**
   * Check for similar filenames
   */
  async checkSimilarFilenames(userId, filename) {
    if (!filename) {
      return { flagged: false, reason: 'No filename provided' };
    }

    try {
      // Get user's recent uploads from database
      const result = await query(
        `SELECT original_filename, uploaded_at 
         FROM uploaded_files 
         WHERE user_id = $1 
         ORDER BY uploaded_at DESC 
         LIMIT 20`,
        [userId]
      );

      const recentFilenames = result.rows.map(row => row.original_filename);
      const currentBase = filename.replace(/\d+/g, '').toLowerCase();

      const similarCount = recentFilenames.filter(fn => {
        const fnBase = fn.replace(/\d+/g, '').toLowerCase();
        return fnBase === currentBase;
      }).length;

      if (similarCount > 5) {
        return {
          flagged: true,
          reason: `Too many similar filenames: ${similarCount} similar uploads`,
          type: 'similar_filenames'
        };
      }

      return {
        flagged: false,
        reason: 'Filename patterns normal'
      };
    } catch (error) {
      console.error('Failed to check similar filenames:', error);
      return { flagged: false, reason: 'Check failed' };
    }
  }

  /**
   * Check for unusual file sizes
   */
  async checkUnusualFileSizes(fileSize) {
    if (!fileSize) {
      return { flagged: false, reason: 'No file size provided' };
    }

    // Check for extremely small files (potential probes)
    if (fileSize < 100) {
      return {
        flagged: true,
        reason: 'File size suspiciously small',
        type: 'unusual_size'
      };
    }

    // Check for extremely large files (potential DoS)
    const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 52428800;
    if (fileSize > maxSize) {
      return {
        flagged: true,
        reason: 'File size exceeds maximum',
        type: 'unusual_size'
      };
    }

    return {
      flagged: false,
      reason: 'File size normal'
    };
  }

  /**
   * Check for unusual timing patterns
   */
  async checkUnusualTiming(userId) {
    const now = new Date();
    const hour = now.getHours();

    // Flag uploads during unusual hours (2 AM - 5 AM)
    if (hour >= 2 && hour <= 5) {
      return {
        flagged: true,
        reason: 'Upload during unusual hours',
        type: 'unusual_timing'
      };
    }

    return {
      flagged: false,
      reason: 'Timing normal'
    };
  }

  /**
   * Check content for abusive patterns
   */
  async checkContentAbuse(metadata) {
    if (!metadata.content && !metadata.filename) {
      return { flagged: false, reason: 'No content to check' };
    }

    const content = metadata.content || metadata.filename || '';
    const lowerContent = content.toLowerCase();

    // Check for suspicious keywords
    const foundKeywords = this.suspiciousKeywords.filter(keyword => 
      lowerContent.includes(keyword.toLowerCase())
    );

    if (foundKeywords.length > 0) {
      return {
        flagged: true,
        reason: `Suspicious keywords detected: ${foundKeywords.join(', ')}`,
        type: 'suspicious_keywords',
        keywords: foundKeywords
      };
    }

    // Check for repeated patterns (potential automated abuse)
    const repeatedPatterns = this.checkRepeatedPatterns(content);
    if (repeatedPatterns.flagged) {
      return repeatedPatterns;
    }

    return {
      flagged: false,
      reason: 'Content appears normal'
    };
  }

  /**
   * Check for repeated patterns
   */
  checkRepeatedPatterns(content) {
    const lines = content.split('\n');
    const lineCounts = {};

    lines.forEach(line => {
      const trimmed = line.trim();
      if (trimmed.length > 10) {
        lineCounts[trimmed] = (lineCounts[trimmed] || 0) + 1;
      }
    });

    // Check if any line appears too many times
    for (const [line, count] of Object.entries(lineCounts)) {
      if (count > 10) {
        return {
          flagged: true,
          reason: 'Repeated pattern detected (potential automated abuse)',
          type: 'repeated_patterns',
          pattern: line.substring(0, 50)
        };
      }
    }

    return {
      flagged: false,
      reason: 'No repeated patterns'
    };
  }

  /**
   * Record an action
   */
  recordAction(userId, action) {
    const now = Date.now();

    if (action === 'upload') {
      const fileHistory = this.fileHistory.get(userId) || [];
      fileHistory.push(now);
      this.fileHistory.set(userId, fileHistory);
    }

    const requestHistory = this.requestHistory.get(userId) || [];
    requestHistory.push(now);
    this.requestHistory.set(userId, requestHistory);
  }

  /**
   * Get recommended action for flagged abuse
   */
  getRecommendedAction(flaggedChecks) {
    const hasRateLimit = flaggedChecks.some(c => c.type === 'rate_limit');
    const hasFileRateLimit = flaggedChecks.some(c => c.type === 'file_rate_limit');
    const hasSuspiciousActivity = flaggedChecks.some(c => c.type === 'suspicious_activity');

    if (hasRateLimit || hasFileRateLimit) {
      return 'block_temporarily';
    }

    if (hasSuspiciousActivity) {
      return 'flag_for_review';
    }

    return 'warn';
  }

  /**
   * Clean up old history
   */
  cleanupHistory() {
    const now = Date.now();
    const maxAge = 3600000; // 1 hour

    // Clean request history
    for (const [userId, timestamps] of this.requestHistory.entries()) {
      const filtered = timestamps.filter(t => now - t < maxAge);
      this.requestHistory.set(userId, filtered);
    }

    // Clean file history
    for (const [userId, timestamps] of this.fileHistory.entries()) {
      const filtered = timestamps.filter(t => now - t < maxAge);
      this.fileHistory.set(userId, filtered);
    }
  }

  /**
   * Get abuse statistics
   */
  async getStats(userId) {
    const requestHistory = this.requestHistory.get(userId) || [];
    const fileHistory = this.fileHistory.get(userId) || [];

    return {
      enabled: this.enabled,
      userStats: {
        totalRequests: requestHistory.length,
        totalUploads: fileHistory.length,
        requestRate: requestHistory.length,
        uploadRate: fileHistory.length
      },
      thresholds: {
        maxRequestsPerMinute: this.maxRequestsPerMinute,
        maxFilesPerHour: this.maxFilesPerHour
      }
    };
  }

  /**
   * Health check
   */
  async healthCheck() {
    this.cleanupHistory();

    return {
      enabled: this.enabled,
      activeUsers: this.requestHistory.size,
      thresholds: {
        maxRequestsPerMinute: this.maxRequestsPerMinute,
        maxFilesPerHour: this.maxFilesPerHour
      },
      status: 'healthy'
    };
  }
}

export default new AbuseDetector();
