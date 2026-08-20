import virusScanner from './virusScanner.js';
import promptInjectionDetector from './promptInjectionDetector.js';
import abuseDetector from './abuseDetector.js';

/**
 * Security Manager - Manages all security checks
 */
class SecurityManager {
  constructor() {
    this.scanners = {
      virus: virusScanner,
      promptInjection: promptInjectionDetector,
      abuse: abuseDetector
    };
    this.initialized = false;
  }

  /**
   * Initialize security systems
   */
  async initialize() {
    if (this.initialized) {
      console.log('Security already initialized');
      return true;
    }

    try {
      console.log('Initializing security systems...');

      // Health check all scanners
      const healthChecks = await Promise.all([
        this.scanners.virus.healthCheck(),
        this.scanners.promptInjection.healthCheck(),
        this.scanners.abuse.healthCheck()
      ]);

      console.log('Security systems initialized');
      this.initialized = true;

      return {
        success: true,
        healthChecks
      };
    } catch (error) {
      console.error('Failed to initialize security:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  /**
   * Comprehensive security check for file upload
   */
  async checkFileUpload(userId, filePath, filename, metadata = {}) {
    if (!this.initialized) {
      console.warn('Security not initialized, skipping checks');
      return {
        passed: true,
        reason: 'Security checks disabled'
      };
    }

    const checks = [];

    // Virus scan
    try {
      const virusResult = await this.scanners.virus.scanFile(filePath);
      checks.push({
        type: 'virus',
        ...virusResult
      });
    } catch (error) {
      checks.push({
        type: 'virus',
        error: error.message,
        passed: true // Allow on error to not block legitimate uploads
      });
    }

    // Prompt injection detection
    try {
      const injectionResult = await this.scanners.promptInjection.detectInFile(filePath);
      checks.push({
        type: 'prompt_injection',
        ...injectionResult,
        passed: !injectionResult.hasInjection
      });
    } catch (error) {
      checks.push({
        type: 'prompt_injection',
        error: error.message,
        passed: true
      });
    }

    // Abuse detection
    try {
      const abuseResult = await this.scanners.abuse.checkAbuse(userId, 'upload', {
        filename,
        ...metadata
      });
      checks.push({
        type: 'abuse',
        ...abuseResult,
        passed: !abuseResult.flagged
      });
    } catch (error) {
      checks.push({
        type: 'abuse',
        error: error.message,
        passed: true
      });
    }

    // Determine overall result
    const failedChecks = checks.filter(c => !c.passed);
    const passed = failedChecks.length === 0;

    return {
      passed,
      checks,
      failedChecks,
      reason: passed ? 'All security checks passed' : 'Security check failed',
      action: this.getRecommendedAction(failedChecks)
    };
  }

  /**
   * Check text content for security issues
   */
  async checkTextContent(userId, text, metadata = {}) {
    if (!this.initialized) {
      return {
        passed: true,
        reason: 'Security checks disabled'
      };
    }

    const checks = [];

    // Prompt injection detection
    try {
      const injectionResult = await this.scanners.promptInjection.detectInjection(text);
      checks.push({
        type: 'prompt_injection',
        ...injectionResult,
        passed: !injectionResult.hasInjection
      });
    } catch (error) {
      checks.push({
        type: 'prompt_injection',
        error: error.message,
        passed: true
      });
    }

    // Content abuse detection
    try {
      const abuseResult = await this.scanners.abuse.checkContentAbuse({
        content: text,
        ...metadata
      });
      checks.push({
        type: 'content_abuse',
        ...abuseResult,
        passed: !abuseResult.flagged
      });
    } catch (error) {
      checks.push({
        type: 'content_abuse',
        error: error.message,
        passed: true
      });
    }

    // Abuse detection
    try {
      const abuseResult = await this.scanners.abuse.checkAbuse(userId, 'content_check', metadata);
      checks.push({
        type: 'abuse',
        ...abuseResult,
        passed: !abuseResult.flagged
      });
    } catch (error) {
      checks.push({
        type: 'abuse',
        error: error.message,
        passed: true
      });
    }

    const failedChecks = checks.filter(c => !c.passed);
    const passed = failedChecks.length === 0;

    return {
      passed,
      checks,
      failedChecks,
      reason: passed ? 'All security checks passed' : 'Security check failed',
      action: this.getRecommendedAction(failedChecks)
    };
  }

  /**
   * Get recommended action for failed checks
   */
  getRecommendedAction(failedChecks) {
    if (failedChecks.length === 0) {
      return 'allow';
    }

    const hasVirus = failedChecks.some(c => c.type === 'virus' && !c.clean);
    const hasInjection = failedChecks.some(c => c.type === 'prompt_injection' && c.hasInjection);
    const hasAbuse = failedChecks.some(c => c.type === 'abuse' && c.flagged);

    if (hasVirus) {
      return 'block_and_report';
    }

    if (hasInjection) {
      return 'block_and_sanitize';
    }

    if (hasAbuse) {
      return 'rate_limit';
    }

    return 'warn';
  }

  /**
   * Sanitize content
   */
  sanitizeContent(text) {
    return this.scanners.promptInjection.sanitizeText(text);
  }

  /**
   * Get security statistics
   */
  async getStats(userId) {
    const stats = {};

    try {
      stats.virus = this.scanners.virus.getStats();
      stats.promptInjection = this.scanners.promptInjection.getStats();
      stats.abuse = await this.scanners.abuse.getStats(userId);
    } catch (error) {
      console.error('Failed to get security stats:', error);
    }

    return stats;
  }

  /**
   * Health check
   */
  async healthCheck() {
    const health = {};

    try {
      health.virus = await this.scanners.virus.healthCheck();
      health.promptInjection = await this.scanners.promptInjection.healthCheck();
      health.abuse = await this.scanners.abuse.healthCheck();
    } catch (error) {
      console.error('Security health check failed:', error);
    }

    return {
      initialized: this.initialized,
      scanners: health,
      overall: this.initialized ? 'healthy' : 'not initialized'
    };
  }

  /**
   * Enable/disable specific security features
   */
  setFeatureEnabled(feature, enabled) {
    if (this.scanners[feature]) {
      this.scanners[feature].enabled = enabled;
      console.log(`${feature} security ${enabled ? 'enabled' : 'disabled'}`);
    }
  }

  /**
   * Update configuration
   */
  updateConfig(config) {
    if (config.virusScanEnabled !== undefined) {
      this.scanners.virus.enabled = config.virusScanEnabled;
    }
    if (config.promptInjectionEnabled !== undefined) {
      this.scanners.promptInjection.enabled = config.promptInjectionEnabled;
    }
    if (config.abuseDetectionEnabled !== undefined) {
      this.scanners.abuse.enabled = config.abuseDetectionEnabled;
    }
    if (config.maxRequestsPerMinute !== undefined) {
      this.scanners.abuse.maxRequestsPerMinute = config.maxRequestsPerMinute;
    }
    if (config.maxFilesPerHour !== undefined) {
      this.scanners.abuse.maxFilesPerHour = config.maxFilesPerHour;
    }
  }
}

export default new SecurityManager();
