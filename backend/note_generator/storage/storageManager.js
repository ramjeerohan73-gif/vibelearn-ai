import localStorage from './localStorage.js';
import cloudStorage from './cloudStorage.js';

/**
 * Storage Manager - Manages file storage across multiple backends
 */
class StorageManager {
  constructor() {
    this.backends = {
      local: localStorage,
      cloud: cloudStorage
    };
    this.primaryBackend = process.env.STORAGE_BACKEND || 'local';
    this.initialized = false;
  }

  /**
   * Initialize storage backends
   */
  async initialize() {
    if (this.initialized) {
      console.log('Storage already initialized');
      return true;
    }

    try {
      console.log('Initializing storage backends...');

      // Always initialize local storage
      await this.backends.local.initialize();

      // Initialize cloud storage if configured
      if (this.primaryBackend === 'cloud' || process.env.S3_ACCESS_KEY_ID) {
        const cloudInitialized = await this.backends.cloud.initialize();
        if (cloudInitialized) {
          console.log('Cloud storage initialized successfully');
        } else {
          console.warn('Cloud storage initialization failed, falling back to local');
          this.primaryBackend = 'local';
        }
      }

      this.initialized = true;
      console.log(`Storage initialized with primary backend: ${this.primaryBackend}`);
      return true;
    } catch (error) {
      console.error('Failed to initialize storage:', error);
      return false;
    }
  }

  /**
   * Get primary backend
   */
  getPrimaryBackend() {
    return this.backends[this.primaryBackend];
  }

  /**
   * Get backend by name
   */
  getBackend(name) {
    return this.backends[name];
  }

  /**
   * Switch primary backend
   */
  switchBackend(backendName) {
    if (!this.backends[backendName]) {
      throw new Error(`Unknown backend: ${backendName}`);
    }
    this.primaryBackend = backendName;
    console.log(`Switched storage backend to: ${backendName}`);
  }

  /**
   * Store file
   */
  async storeFile(file, metadata = {}, backend = null) {
    const storageBackend = backend ? this.getBackend(backend) : this.getPrimaryBackend();
    return await storageBackend.storeFile(file, metadata);
  }

  /**
   * Get file
   */
  async getFile(fileId, backend = null) {
    const storageBackend = backend ? this.getBackend(backend) : this.getPrimaryBackend();
    return await storageBackend.getFile(fileId);
  }

  /**
   * Delete file
   */
  async deleteFile(fileId, backend = null) {
    const storageBackend = backend ? this.getBackend(backend) : this.getPrimaryBackend();
    return await storageBackend.deleteFile(fileId);
  }

  /**
   * Store export
   */
  async storeExport(notesId, exportData, format = 'pdf', backend = null) {
    const storageBackend = backend ? this.getBackend(backend) : this.getPrimaryBackend();
    return await storageBackend.storeExport(notesId, exportData, format);
  }

  /**
   * Get export
   */
  async getExport(exportId, backend = null) {
    const storageBackend = backend ? this.getBackend(backend) : this.getPrimaryBackend();
    return await storageBackend.getExport(exportId);
  }

  /**
   * Delete export
   */
  async deleteExport(exportId, backend = null) {
    const storageBackend = backend ? this.getBackend(backend) : this.getPrimaryBackend();
    return await storageBackend.deleteExport(exportId);
  }

  /**
   * Generate secure URL
   */
  async generateSecureUrl(fileId, expiresIn = 3600, backend = null) {
    const storageBackend = backend ? this.getBackend(backend) : this.getPrimaryBackend();
    
    if (storageBackend.generateSecureUrl) {
      return await storageBackend.generateSecureUrl(fileId, expiresIn);
    }
    
    return null;
  }

  /**
   * Get storage statistics
   */
  async getStats() {
    const stats = {};
    
    for (const [name, backend] of Object.entries(this.backends)) {
      try {
        stats[name] = await backend.getStats();
      } catch (error) {
        stats[name] = { error: error.message };
      }
    }

    return {
      primary: this.primaryBackend,
      backends: stats
    };
  }

  /**
   * Clean up old files
   */
  async cleanupOldFiles(maxAge = 7 * 24 * 60 * 60 * 1000) {
    const results = {};
    
    for (const [name, backend] of Object.entries(this.backends)) {
      try {
        results[name] = await backend.cleanupOldFiles(maxAge);
      } catch (error) {
        results[name] = { error: error.message };
      }
    }

    return results;
  }

  /**
   * Health check
   */
  async healthCheck() {
    const health = {};
    
    for (const [name, backend] of Object.entries(this.backends)) {
      try {
        health[name] = await backend.healthCheck();
      } catch (error) {
        health[name] = { healthy: false, error: error.message };
      }
    }

    const primaryHealth = health[this.primaryBackend];
    
    return {
      primary: this.primaryBackend,
      primaryHealthy: primaryHealth?.healthy || false,
      backends: health
    };
  }

  /**
   * Store file with fallback
   */
  async storeFileWithFallback(file, metadata = {}) {
    try {
      return await this.storeFile(file, metadata);
    } catch (error) {
      console.error(`Failed to store file with ${this.primaryBackend} backend, trying fallback:`, error);
      
      // Try other backends
      for (const [name, backend] of Object.entries(this.backends)) {
        if (name !== this.primaryBackend) {
          try {
            console.log(`Trying fallback backend: ${name}`);
            return await backend.storeFile(file, metadata);
          } catch (fallbackError) {
            console.error(`Fallback backend ${name} also failed:`, fallbackError);
          }
        }
      }
      
      throw new Error('All storage backends failed');
    }
  }

  /**
   * Get file with fallback
   */
  async getFileWithFallback(fileId) {
    try {
      return await this.getFile(fileId);
    } catch (error) {
      console.error(`Failed to get file with ${this.primaryBackend} backend, trying fallback:`, error);
      
      // Try other backends
      for (const [name, backend] of Object.entries(this.backends)) {
        if (name !== this.primaryBackend) {
          try {
            console.log(`Trying fallback backend: ${name}`);
            const result = await backend.getFile(fileId);
            if (result) {
              return result;
            }
          } catch (fallbackError) {
            console.error(`Fallback backend ${name} also failed:`, fallbackError);
          }
        }
      }
      
      return null;
    }
  }

  /**
   * Migrate files from one backend to another
   */
  async migrateFiles(fromBackend, toBackend, limit = 100) {
    const source = this.getBackend(fromBackend);
    const target = this.getBackend(toBackend);

    if (!source || !target) {
      throw new Error('Invalid backend names');
    }

    try {
      const stats = await source.getStats();
      const filesToMigrate = Math.min(stats.uploadCount, limit);
      
      console.log(`Migrating ${filesToMigrate} files from ${fromBackend} to ${toBackend}`);
      
      // This is a simplified migration - in production, you'd need to track which files have been migrated
      const results = {
        migrated: 0,
        failed: 0,
        errors: []
      };

      // Implementation would depend on how you track files
      // For now, return placeholder
      return results;
    } catch (error) {
      console.error('Migration failed:', error);
      throw error;
    }
  }
}

export default new StorageManager();
