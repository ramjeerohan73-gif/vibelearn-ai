import fs from 'fs';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import { encryptData, decryptData } from '../utils/encryption.js';

/**
 * Local Storage - Handles file storage on local filesystem
 */
export class LocalStorage {
  constructor() {
    this.baseDir = process.env.LOCAL_STORAGE_DIR || './storage';
    this.uploadsDir = path.join(this.baseDir, 'uploads');
    this.exportsDir = path.join(this.baseDir, 'exports');
    this.tempDir = path.join(this.baseDir, 'temp');
    this.encryptionEnabled = process.env.ENCRYPTION_ENABLED === 'true';
    this.initialize();
  }

  /**
   * Initialize storage directories
   */
  initialize() {
    const dirs = [this.baseDir, this.uploadsDir, this.exportsDir, this.tempDir];
    
    dirs.forEach(dir => {
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true });
        console.log(`Created directory: ${dir}`);
      }
    });
  }

  /**
   * Store uploaded file
   */
  async storeFile(file, metadata = {}) {
    try {
      const fileId = uuidv4();
      const extension = path.extname(file.originalname || file.name);
      const filename = `${fileId}${extension}`;
      const filepath = path.join(this.uploadsDir, filename);

      // Copy file to storage
      fs.copyFileSync(file.path, filepath);

      // If encryption enabled, encrypt the file
      if (this.encryptionEnabled) {
        await this.encryptFile(filepath);
      }

      const storageRecord = {
        fileId,
        filename,
        originalName: file.originalname || file.name,
        filepath,
        size: file.size,
        mimeType: file.mimetype,
        storageType: 'local',
        encrypted: this.encryptionEnabled,
        metadata: {
          ...metadata,
          uploadedAt: new Date().toISOString()
        }
      };

      return storageRecord;
    } catch (error) {
      console.error('Failed to store file:', error);
      throw error;
    }
  }

  /**
   * Get file by ID
   */
  async getFile(fileId) {
    try {
      const files = fs.readdirSync(this.uploadsDir);
      const filename = files.find(f => f.startsWith(fileId));

      if (!filename) {
        return null;
      }

      const filepath = path.join(this.uploadsDir, filename);
      const stats = fs.statSync(filepath);

      // If encrypted, decrypt the file
      if (this.encryptionEnabled) {
        await this.decryptFile(filepath);
      }

      return {
        fileId,
        filename,
        filepath,
        size: stats.size,
        exists: true
      };
    } catch (error) {
      console.error('Failed to get file:', error);
      throw error;
    }
  }

  /**
   * Delete file
   */
  async deleteFile(fileId) {
    try {
      const files = fs.readdirSync(this.uploadsDir);
      const filename = files.find(f => f.startsWith(fileId));

      if (filename) {
        const filepath = path.join(this.uploadsDir, filename);
        fs.unlinkSync(filepath);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to delete file:', error);
      throw error;
    }
  }

  /**
   * Store export file
   */
  async storeExport(notesId, exportData, format = 'pdf') {
    try {
      const exportId = uuidv4();
      const filename = `${exportId}.${format}`;
      const filepath = path.join(this.exportsDir, filename);

      fs.writeFileSync(filepath, exportData);

      const storageRecord = {
        exportId,
        filename,
        filepath,
        size: Buffer.byteLength(exportData),
        format,
        storageType: 'local',
        notesId,
        createdAt: new Date().toISOString()
      };

      return storageRecord;
    } catch (error) {
      console.error('Failed to store export:', error);
      throw error;
    }
  }

  /**
   * Get export file
   */
  async getExport(exportId) {
    try {
      const files = fs.readdirSync(this.exportsDir);
      const filename = files.find(f => f.startsWith(exportId));

      if (!filename) {
        return null;
      }

      const filepath = path.join(this.exportsDir, filename);
      const data = fs.readFileSync(filepath);
      const stats = fs.statSync(filepath);

      return {
        exportId,
        filename,
        filepath,
        data,
        size: stats.size,
        exists: true
      };
    } catch (error) {
      console.error('Failed to get export:', error);
      throw error;
    }
  }

  /**
   * Delete export file
   */
  async deleteExport(exportId) {
    try {
      const files = fs.readdirSync(this.exportsDir);
      const filename = files.find(f => f.startsWith(exportId));

      if (filename) {
        const filepath = path.join(this.exportsDir, filename);
        fs.unlinkSync(filepath);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Failed to delete export:', error);
      throw error;
    }
  }

  /**
   * Generate secure URL for file
   */
  generateSecureUrl(fileId, expiresIn = 3600) {
    const token = encryptData({ fileId, expiresAt: Date.now() + expiresIn * 1000 });
    return `/storage/file/${fileId}?token=${token}`;
  }

  /**
   * Validate secure URL token
   */
  validateSecureToken(token) {
    try {
      const data = decryptData(token);
      if (data.expiresAt < Date.now()) {
        return null;
      }
      return data.fileId;
    } catch (error) {
      return null;
    }
  }

  /**
   * Encrypt file
   */
  async encryptFile(filepath) {
    try {
      const data = fs.readFileSync(filepath);
      const encrypted = encryptData(data);
      fs.writeFileSync(filepath, encrypted);
    } catch (error) {
      console.error('Failed to encrypt file:', error);
      throw error;
    }
  }

  /**
   * Decrypt file
   */
  async decryptFile(filepath) {
    try {
      const data = fs.readFileSync(filepath);
      const decrypted = decryptData(data);
      fs.writeFileSync(filepath, decrypted);
    } catch (error) {
      console.error('Failed to decrypt file:', error);
      throw error;
    }
  }

  /**
   * Get storage statistics
   */
  async getStats() {
    try {
      const uploadFiles = fs.readdirSync(this.uploadsDir);
      const exportFiles = fs.readdirSync(this.exportsDir);

      let uploadSize = 0;
      let exportSize = 0;

      uploadFiles.forEach(file => {
        const filepath = path.join(this.uploadsDir, file);
        uploadSize += fs.statSync(filepath).size;
      });

      exportFiles.forEach(file => {
        const filepath = path.join(this.exportsDir, file);
        exportSize += fs.statSync(filepath).size;
      });

      return {
        type: 'local',
        uploadCount: uploadFiles.length,
        exportCount: exportFiles.length,
        uploadSize,
        exportSize,
        totalSize: uploadSize + exportSize,
        baseDir: this.baseDir
      };
    } catch (error) {
      console.error('Failed to get storage stats:', error);
      throw error;
    }
  }

  /**
   * Clean up old files
   */
  async cleanupOldFiles(maxAge = 7 * 24 * 60 * 60 * 1000) { // 7 days
    try {
      const now = Date.now();
      let cleanedCount = 0;

      // Clean up exports
      const exportFiles = fs.readdirSync(this.exportsDir);
      exportFiles.forEach(file => {
        const filepath = path.join(this.exportsDir, file);
        const stats = fs.statSync(filepath);
        const age = now - stats.mtimeMs;

        if (age > maxAge) {
          fs.unlinkSync(filepath);
          cleanedCount++;
        }
      });

      // Clean up temp files
      const tempFiles = fs.readdirSync(this.tempDir);
      tempFiles.forEach(file => {
        const filepath = path.join(this.tempDir, file);
        const stats = fs.statSync(filepath);
        const age = now - stats.mtimeMs;

        if (age > maxAge / 24) { // 7 hours for temp files
          fs.unlinkSync(filepath);
          cleanedCount++;
        }
      });

      return { cleanedCount };
    } catch (error) {
      console.error('Failed to cleanup old files:', error);
      throw error;
    }
  }

  /**
   * Health check
   */
  async healthCheck() {
    try {
      const stats = await this.getStats();
      const hasWriteAccess = fs.accessSync(this.baseDir, fs.constants.W_OK) === undefined;

      return {
        healthy: true,
        type: 'local',
        writeAccess: hasWriteAccess,
        stats
      };
    } catch (error) {
      return {
        healthy: false,
        type: 'local',
        error: error.message
      };
    }
  }
}

export default new LocalStorage();
