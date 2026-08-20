import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { v4 as uuidv4 } from 'uuid';
import { encryptData, decryptData } from '../utils/encryption.js';

/**
 * Cloud Storage - Handles file storage on S3-compatible services
 */
export class CloudStorage {
  constructor() {
    this.client = null;
    this.bucketName = process.env.S3_BUCKET_NAME || 'vibelearn-storage';
    this.region = process.env.S3_REGION || 'us-east-1';
    this.encryptionEnabled = process.env.ENCRYPTION_ENABLED === 'true';
    this.initialized = false;
  }

  /**
   * Initialize S3 client
   */
  async initialize() {
    try {
      if (!process.env.S3_ACCESS_KEY_ID || !process.env.S3_SECRET_ACCESS_KEY) {
        console.warn('S3 credentials not configured, cloud storage disabled');
        return false;
      }

      this.client = new S3Client({
        region: this.region,
        credentials: {
          accessKeyId: process.env.S3_ACCESS_KEY_ID,
          secretAccessKey: process.env.S3_SECRET_ACCESS_KEY
        },
        endpoint: process.env.S3_ENDPOINT || undefined, // For MinIO or other S3-compatible services
        forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true'
      });

      // Test connection
      await this.healthCheck();
      this.initialized = true;
      console.log('Cloud storage initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize cloud storage:', error);
      return false;
    }
  }

  /**
   * Store uploaded file
   */
  async storeFile(file, metadata = {}) {
    if (!this.initialized) {
      throw new Error('Cloud storage not initialized');
    }

    try {
      const fileId = uuidv4();
      const extension = this.getExtension(file.originalname || file.name);
      const key = `uploads/${fileId}${extension}`;

      let body = file.buffer;
      
      // If encryption enabled, encrypt the file
      if (this.encryptionEnabled) {
        body = Buffer.from(encryptData(body));
      }

      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: body,
        ContentType: file.mimetype,
        Metadata: {
          originalName: file.originalname || file.name,
          fileId: fileId,
          ...metadata
        }
      });

      await this.client.send(command);

      const storageRecord = {
        fileId,
        key,
        originalName: file.originalname || file.name,
        size: file.size,
        mimeType: file.mimetype,
        storageType: 's3',
        encrypted: this.encryptionEnabled,
        bucket: this.bucketName,
        region: this.region,
        metadata: {
          ...metadata,
          uploadedAt: new Date().toISOString()
        }
      };

      return storageRecord;
    } catch (error) {
      console.error('Failed to store file in cloud:', error);
      throw error;
    }
  }

  /**
   * Get file by ID
   */
  async getFile(fileId) {
    if (!this.initialized) {
      throw new Error('Cloud storage not initialized');
    }

    try {
      // List objects to find the file
      const { ListObjectsV2Command } = await import('@aws-sdk/client-s3');
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: `uploads/${fileId}`
      });

      const response = await this.client.send(listCommand);
      
      if (!response.Contents || response.Contents.length === 0) {
        return null;
      }

      const key = response.Contents[0].Key;

      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key
      });

      const responseGet = await this.client.send(command);
      const body = await responseGet.Body.transformToByteArray();

      // If encrypted, decrypt the file
      let data = body;
      if (this.encryptionEnabled) {
        data = Buffer.from(decryptData(body));
      }

      return {
        fileId,
        key,
        data,
        size: data.length,
        exists: true
      };
    } catch (error) {
      console.error('Failed to get file from cloud:', error);
      throw error;
    }
  }

  /**
   * Delete file
   */
  async deleteFile(fileId) {
    if (!this.initialized) {
      throw new Error('Cloud storage not initialized');
    }

    try {
      // List objects to find the file
      const { ListObjectsV2Command } = await import('@aws-sdk/client-s3');
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: `uploads/${fileId}`
      });

      const response = await this.client.send(listCommand);
      
      if (!response.Contents || response.Contents.length === 0) {
        return false;
      }

      const key = response.Contents[0].Key;

      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key
      });

      await this.client.send(command);
      return true;
    } catch (error) {
      console.error('Failed to delete file from cloud:', error);
      throw error;
    }
  }

  /**
   * Store export file
   */
  async storeExport(notesId, exportData, format = 'pdf') {
    if (!this.initialized) {
      throw new Error('Cloud storage not initialized');
    }

    try {
      const exportId = uuidv4();
      const key = `exports/${exportId}.${format}`;

      let body = Buffer.isBuffer(exportData) ? exportData : Buffer.from(exportData);
      
      // If encryption enabled, encrypt the file
      if (this.encryptionEnabled) {
        body = Buffer.from(encryptData(body));
      }

      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: body,
        ContentType: this.getMimeType(format),
        Metadata: {
          exportId: exportId,
          notesId: notesId,
          format: format
        }
      });

      await this.client.send(command);

      const storageRecord = {
        exportId,
        key,
        size: body.length,
        format,
        storageType: 's3',
        notesId,
        bucket: this.bucketName,
        region: this.region,
        createdAt: new Date().toISOString()
      };

      return storageRecord;
    } catch (error) {
      console.error('Failed to store export in cloud:', error);
      throw error;
    }
  }

  /**
   * Get export file
   */
  async getExport(exportId) {
    if (!this.initialized) {
      throw new Error('Cloud storage not initialized');
    }

    try {
      // List objects to find the export
      const { ListObjectsV2Command } = await import('@aws-sdk/client-s3');
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: `exports/${exportId}`
      });

      const response = await this.client.send(listCommand);
      
      if (!response.Contents || response.Contents.length === 0) {
        return null;
      }

      const key = response.Contents[0].Key;

      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key
      });

      const responseGet = await this.client.send(command);
      const body = await responseGet.Body.transformToByteArray();

      // If encrypted, decrypt the file
      let data = body;
      if (this.encryptionEnabled) {
        data = Buffer.from(decryptData(body));
      }

      return {
        exportId,
        key,
        data,
        size: data.length,
        exists: true
      };
    } catch (error) {
      console.error('Failed to get export from cloud:', error);
      throw error;
    }
  }

  /**
   * Delete export file
   */
  async deleteExport(exportId) {
    if (!this.initialized) {
      throw new Error('Cloud storage not initialized');
    }

    try {
      // List objects to find the export
      const { ListObjectsV2Command } = await import('@aws-sdk/client-s3');
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: `exports/${exportId}`
      });

      const response = await this.client.send(listCommand);
      
      if (!response.Contents || response.Contents.length === 0) {
        return false;
      }

      const key = response.Contents[0].Key;

      const command = new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: key
      });

      await this.client.send(command);
      return true;
    } catch (error) {
      console.error('Failed to delete export from cloud:', error);
      throw error;
    }
  }

  /**
   * Generate secure URL for file
   */
  async generateSecureUrl(fileId, expiresIn = 3600) {
    if (!this.initialized) {
      throw new Error('Cloud storage not initialized');
    }

    try {
      // List objects to find the file
      const { ListObjectsV2Command } = await import('@aws-sdk/client-s3');
      const listCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: `uploads/${fileId}`
      });

      const response = await this.client.send(listCommand);
      
      if (!response.Contents || response.Contents.length === 0) {
        return null;
      }

      const key = response.Contents[0].Key;

      const command = new GetObjectCommand({
        Bucket: this.bucketName,
        Key: key
      });

      const url = await getSignedUrl(this.client, command, { expiresIn });
      return url;
    } catch (error) {
      console.error('Failed to generate secure URL:', error);
      throw error;
    }
  }

  /**
   * Get storage statistics
   */
  async getStats() {
    if (!this.initialized) {
      return {
        type: 's3',
        initialized: false
      };
    }

    try {
      const { ListObjectsV2Command } = await import('@aws-sdk/client-s3');
      
      // Count upload files
      const uploadCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: 'uploads/'
      });
      const uploadResponse = await this.client.send(uploadCommand);
      
      // Count export files
      const exportCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: 'exports/'
      });
      const exportResponse = await this.client.send(exportCommand);

      let uploadSize = 0;
      let exportSize = 0;

      if (uploadResponse.Contents) {
        uploadResponse.Contents.forEach(obj => {
          uploadSize += obj.Size || 0;
        });
      }

      if (exportResponse.Contents) {
        exportResponse.Contents.forEach(obj => {
          exportSize += obj.Size || 0;
        });
      }

      return {
        type: 's3',
        uploadCount: uploadResponse.Contents?.length || 0,
        exportCount: exportResponse.Contents?.length || 0,
        uploadSize,
        exportSize,
        totalSize: uploadSize + exportSize,
        bucket: this.bucketName,
        region: this.region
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
    if (!this.initialized) {
      return { cleanedCount: 0 };
    }

    try {
      const { ListObjectsV2Command } = await import('@aws-sdk/client-s3');
      const now = Date.now();
      let cleanedCount = 0;

      // Clean up exports
      const exportCommand = new ListObjectsV2Command({
        Bucket: this.bucketName,
        Prefix: 'exports/'
      });
      const exportResponse = await this.client.send(exportCommand);

      if (exportResponse.Contents) {
        for (const obj of exportResponse.Contents) {
          const age = now - (obj.LastModified?.getTime() || 0);
          if (age > maxAge) {
            await this.deleteExport(obj.Key.split('/')[1].split('.')[0]);
            cleanedCount++;
          }
        }
      }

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
      if (!this.client) {
        return {
          healthy: false,
          type: 's3',
          error: 'Client not initialized'
        };
      }

      // Try to access bucket
      const command = new HeadObjectCommand({
        Bucket: this.bucketName,
        Key: 'health-check'
      });

      try {
        await this.client.send(command);
      } catch (error) {
        // 404 is expected for health check file
        if (error.name !== 'NotFound') {
          throw error;
        }
      }

      return {
        healthy: true,
        type: 's3',
        bucket: this.bucketName,
        region: this.region
      };
    } catch (error) {
      return {
        healthy: false,
        type: 's3',
        error: error.message
      };
    }
  }

  /**
   * Get file extension
   */
  getExtension(filename) {
    return path.extname(filename).toLowerCase();
  }

  /**
   * Get MIME type for format
   */
  getMimeType(format) {
    const mimeTypes = {
      pdf: 'application/pdf',
      docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      txt: 'text/plain',
      json: 'application/json',
      html: 'text/html'
    };
    return mimeTypes[format] || 'application/octet-stream';
  }
}

export default new CloudStorage();
