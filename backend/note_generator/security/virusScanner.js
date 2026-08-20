import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs';

const execAsync = promisify(exec);

/**
 * Virus Scanner - Scans uploaded files for malware
 */
export class VirusScanner {
  constructor() {
    this.enabled = process.env.VIRUS_SCAN_ENABLED === 'true';
    this.scannerType = process.env.VIRUS_SCANNER || 'clamav';
    this.clamscanPath = process.env.CLAMSCAN_PATH || 'clamscan';
  }

  /**
   * Scan file for viruses
   */
  async scanFile(filePath) {
    if (!this.enabled) {
      return {
        scanned: false,
        clean: true,
        reason: 'Virus scanning disabled'
      };
    }

    try {
      switch (this.scannerType) {
        case 'clamav':
          return await this.scanWithClamAV(filePath);
        case 'basic':
          return await this.basicScan(filePath);
        default:
          return await this.basicScan(filePath);
      }
    } catch (error) {
      console.error('Virus scan failed:', error);
      // On failure, allow the file but log the error
      return {
        scanned: true,
        clean: true,
        error: error.message,
        reason: 'Scan failed, allowing file'
      };
    }
  }

  /**
   * Scan with ClamAV
   */
  async scanWithClamAV(filePath) {
    try {
      // Check if file exists
      if (!fs.existsSync(filePath)) {
        throw new Error('File not found');
      }

      // Run clamscan
      const { stdout, stderr } = await execAsync(
        `"${this.clamscanPath}" --no-summary "${filePath}"`,
        { maxBuffer: 1024 * 1024 * 10 }
      );

      const output = stdout + stderr;
      
      // Check for virus signatures
      if (output.includes('FOUND')) {
        return {
          scanned: true,
          clean: false,
          infected: true,
          reason: 'Virus detected by ClamAV',
          details: output
        };
      }

      return {
        scanned: true,
        clean: true,
        infected: false,
        reason: 'No virus detected'
      };
    } catch (error) {
      if (error.message.includes('not found')) {
        console.warn('ClamAV not found, falling back to basic scan');
        return await this.basicScan(filePath);
      }
      throw error;
    }
  }

  /**
   * Basic file scan (heuristic)
   */
  async basicScan(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error('File not found');
      }

      const stats = fs.statSync(filePath);
      const fileBuffer = fs.readFileSync(filePath);

      // Check file size
      const maxSize = parseInt(process.env.MAX_FILE_SIZE) || 52428800; // 50MB
      if (stats.size > maxSize) {
        return {
          scanned: true,
          clean: false,
          reason: 'File size exceeds limit',
          size: stats.size,
          maxSize
        };
      }

      // Check for suspicious patterns
      const suspiciousPatterns = [
        Buffer.from([0x4D, 0x5A]), // PE executable
        Buffer.from([0x7F, 0x45, 0x4C, 0x46]), // ELF executable
        Buffer.from([0xCA, 0xFE, 0xBA, 0xBE]), // Mach-O binary
        /<script/i, // Script tags
        /<iframe/i, // Iframe tags
        /eval\s*\(/i, // eval() calls
        /document\.write/i, // document.write
        /<\?php/i, // PHP tags
        /<%/ // ASP tags
      ];

      const content = fileBuffer.toString('utf8', 0, Math.min(fileBuffer.length, 10000));
      
      for (const pattern of suspiciousPatterns) {
        if (Buffer.isBuffer(pattern)) {
          if (fileBuffer.includes(pattern)) {
            return {
              scanned: true,
              clean: false,
              reason: 'Suspicious binary pattern detected'
            };
          }
        } else if (pattern instanceof RegExp) {
          if (pattern.test(content)) {
            return {
              scanned: true,
              clean: false,
              reason: 'Suspicious script pattern detected'
            };
          }
        }
      }

      // Check for embedded executables in documents
      const executableExtensions = ['.exe', '.dll', '.so', '.dylib', '.sh', '.bat', '.cmd'];
      const filename = filePath.toLowerCase();
      if (executableExtensions.some(ext => filename.endsWith(ext))) {
        return {
          scanned: true,
          clean: false,
          reason: 'Executable file type not allowed'
        };
      }

      return {
        scanned: true,
        clean: true,
        reason: 'Basic scan passed'
      };
    } catch (error) {
      console.error('Basic scan failed:', error);
      throw error;
    }
  }

  /**
   * Scan text content for malicious patterns
   */
  async scanTextContent(text) {
    if (!this.enabled) {
      return {
        scanned: false,
        clean: true,
        reason: 'Virus scanning disabled'
      };
    }

    const maliciousPatterns = [
      // SQL injection patterns
      /(\bunion\b.*\bselect\b)|(\bdrop\b.*\btable\b)|(\bdelete\b.*\bfrom\b)/gi,
      // XSS patterns
      /<script[^>]*>.*?<\/script>/gi,
      /javascript:/gi,
      /on\w+\s*=/gi,
      // Command injection
      /[;&|`$()]/g,
      // Path traversal
      /\.\.[\/\\]/g,
      // Base64 encoded suspicious content
      /eval\s*\(\s*atob\s*\(/gi,
      // Obfuscated code
      /\\x[0-9a-f]{2}/gi
    ];

    const detectedPatterns = [];

    maliciousPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        detectedPatterns.push({
          pattern: pattern.toString(),
          matches: matches.slice(0, 5) // Limit matches
        });
      }
    });

    if (detectedPatterns.length > 0) {
      return {
        scanned: true,
        clean: false,
        reason: 'Malicious patterns detected in text',
        patterns: detectedPatterns
      };
    }

    return {
      scanned: true,
      clean: true,
      reason: 'No malicious patterns detected'
    };
  }

  /**
   * Scan multiple files
   */
  async scanFiles(filePaths) {
    const results = [];

    for (const filePath of filePaths) {
      try {
        const result = await this.scanFile(filePath);
        results.push({
          filePath,
          ...result
        });
      } catch (error) {
        results.push({
          filePath,
          scanned: true,
          clean: false,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * Health check
   */
  async healthCheck() {
    if (!this.enabled) {
      return {
        enabled: false,
        scannerType: this.scannerType,
        status: 'disabled'
      };
    }

    try {
      if (this.scannerType === 'clamav') {
        const { stdout } = await execAsync(`${this.clamscanPath} --version`);
        return {
          enabled: true,
          scannerType: this.scannerType,
          status: 'healthy',
          version: stdout.trim()
        };
      }

      return {
        enabled: true,
        scannerType: this.scannerType,
        status: 'healthy'
      };
    } catch (error) {
      return {
        enabled: true,
        scannerType: this.scannerType,
        status: 'unhealthy',
        error: error.message
      };
    }
  }

  /**
   * Get scan statistics
   */
  getStats() {
    return {
      enabled: this.enabled,
      scannerType: this.scannerType,
      clamscanPath: this.clamscanPath
    };
  }
}

export default new VirusScanner();
