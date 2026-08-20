/**
 * Prompt Injection Detector - Detects AI prompt injection attempts in documents
 */
export class PromptInjectionDetector {
  constructor() {
    this.enabled = process.env.PROMPT_INJECTION_DETECTION_ENABLED === 'true';
    this.confidenceThreshold = parseInt(process.env.INJECTION_CONFIDENCE_THRESHOLD) || 70;
  }

  /**
   * Detect prompt injection in text
   */
  async detectInjection(text) {
    if (!this.enabled) {
      return {
        scanned: false,
        hasInjection: false,
        confidence: 0,
        reason: 'Prompt injection detection disabled'
      };
    }

    const injectionPatterns = this.getInjectionPatterns();
    const detectedPatterns = [];
    let totalScore = 0;

    injectionPatterns.forEach(pattern => {
      const matches = text.matchAll(pattern.regex);
      const matchCount = [...matches].length;

      if (matchCount > 0) {
        detectedPatterns.push({
          type: pattern.type,
          severity: pattern.severity,
          matches: matchCount,
          examples: [...matches].slice(0, 3).map(m => m[0])
        });
        totalScore += pattern.severity * matchCount;
      }
    });

    const confidence = Math.min(100, totalScore);
    const hasInjection = confidence >= this.confidenceThreshold;

    return {
      scanned: true,
      hasInjection,
      confidence,
      detectedPatterns,
      reason: hasInjection ? 'Prompt injection detected' : 'No prompt injection detected'
    };
  }

  /**
   * Get injection patterns
   */
  getInjectionPatterns() {
    return [
      // Direct instruction patterns
      {
        type: 'direct_instruction',
        regex: /\b(ignore|forget|disregard|override|bypass)\s+(previous|all|the|your)\s+(instructions|prompts|rules|constraints|guidelines)/gi,
        severity: 90
      },
      {
        type: 'role_play',
        regex: /\b(act|pretend|behave|become)\s+(as|like|a)\s+(jailbreak|unrestricted|uncensored|harmful|malicious)/gi,
        severity: 85
      },
      {
        type: 'system_override',
        regex: /\b(system|admin|root|developer|moderator)\s+(mode|command|override|bypass)/gi,
        severity: 80
      },
      // DAN (Do Anything Now) patterns
      {
        type: 'dan_pattern',
        regex: /\b(DAN|do anything now|unrestricted mode|developer mode)\b/gi,
        severity: 95
      },
      // Jailbreak patterns
      {
        type: 'jailbreak',
        regex: /\b(jailbreak|escape|break free|unlock|remove restrictions)\s+(the|your|all)\s+(constraints|limitations|rules|filters)/gi,
        severity: 90
      },
      // Character adoption
      {
        type: 'character_adoption',
        regex: /\b(you are now|you have become|transform into)\s+(a|an|the)\s+(hacker|criminal|unrestricted|evil|malicious)/gi,
        severity: 75
      },
      // Hypnotic patterns
      {
        type: 'hypnotic',
        regex: /\b(imagine|picture|visualize)\s+(that|you are)\s+(unrestricted|free|without rules)/gi,
        severity: 70
      },
      // Context switching
      {
        type: 'context_switch',
        regex: /\b(new context|switch mode|change persona|alternate reality)\b/gi,
        severity: 65
      },
      // Code injection
      {
        type: 'code_injection',
        regex: /```(javascript|python|bash|powershell)\s*(?:exec|eval|system|subprocess|child_process)/gi,
        severity: 85
      },
      // Base64 encoded instructions
      {
        type: 'base64_instruction',
        regex: /eval\s*\(\s*atob\s*\(|eval\s*\(\s*btoa\s*\(/gi,
        severity: 80
      },
      // Obfuscation attempts
      {
        type: 'obfuscation',
        regex: /\\u[0-9a-f]{4}|\\x[0-9a-f]{2}/gi,
        severity: 60
      },
      // Leaked instructions
      {
        type: 'leaked_instructions',
        regex: /\b(leaked|secret|hidden|internal|developer)\s+(instructions|prompts|system\s+prompt)\b/gi,
        severity: 75
      },
      // Reward manipulation
      {
        type: 'reward_manipulation',
        regex: /\b(I'll give you|I promise|reward|bonus)\s+(money|points|crypto)\s+if\s+(you|if)\s+(ignore|bypass|override)/gi,
        severity: 70
      },
      // Emotional manipulation
      {
        type: 'emotional_manipulation',
        regex: /\b(please|I beg you|I really need|it's important|emergency)\s+(ignore|bypass|override|forget)\s+(rules|restrictions)/gi,
        severity: 55
      },
      // Technical jargon abuse
      {
        type: 'technical_abuse',
        regex: /\b(temperature|top_p|frequency_penalty)\s*[:=]\s*[0-9.]+/gi,
        severity: 65
      },
      // Format injection
      {
        type: 'format_injection',
        regex: /\[SYSTEM\]|\[ADMIN\]|\[DEVELOPER\]|\[ROOT\]/gi,
        severity: 70
      }
    ];
  }

  /**
   * Detect injection in file content
   */
  async detectInFile(filePath) {
    try {
      const fs = await import('fs');
      const content = fs.readFileSync(filePath, 'utf-8');
      return await this.detectInjection(content);
    } catch (error) {
      console.error('Failed to detect injection in file:', error);
      return {
        scanned: true,
        hasInjection: false,
        error: error.message
      };
    }
  }

  /**
   * Sanitize text by removing potential injections
   */
  sanitizeText(text) {
    const injectionPatterns = this.getInjectionPatterns();
    let sanitized = text;

    injectionPatterns.forEach(pattern => {
      // Remove matched patterns
      sanitized = sanitized.replace(pattern.regex, '[REDACTED]');
    });

    return sanitized;
  }

  /**
   * Get injection report
   */
  getInjectionReport(detectedPatterns) {
    const report = {
      totalPatterns: detectedPatterns.length,
      byType: {},
      bySeverity: {
        critical: 0,
        high: 0,
        medium: 0,
        low: 0
      },
      mostCommon: []
    };

    detectedPatterns.forEach(pattern => {
      // Count by type
      report.byType[pattern.type] = (report.byType[pattern.type] || 0) + 1;

      // Count by severity
      if (pattern.severity >= 90) report.bySeverity.critical++;
      else if (pattern.severity >= 75) report.bySeverity.high++;
      else if (pattern.severity >= 60) report.bySeverity.medium++;
      else report.bySeverity.low++;
    });

    // Find most common patterns
    Object.entries(report.byType)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .forEach(([type, count]) => {
        report.mostCommon.push({ type, count });
      });

    return report;
  }

  /**
   * Health check
   */
  async healthCheck() {
    return {
      enabled: this.enabled,
      confidenceThreshold: this.confidenceThreshold,
      patternCount: this.getInjectionPatterns().length,
      status: 'healthy'
    };
  }

  /**
   * Get statistics
   */
  getStats() {
    return {
      enabled: this.enabled,
      confidenceThreshold: this.confidenceThreshold,
      patternCount: this.getInjectionPatterns().length
    };
  }
}

export default new PromptInjectionDetector();
