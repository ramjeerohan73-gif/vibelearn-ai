import { Queue, Worker } from 'bullmq';
import { exportToPDF } from '../export/pdfExporter.js';
import { execute } from '../../config/database.js';

/**
 * Export Queue - Handles PDF exports
 */
class ExportQueue {
  constructor() {
    this.queue = null;
    this.worker = null;
    this.connection = null;
  }

  /**
   * Initialize the queue
   */
  async initialize() {
    try {
      // Create Redis connection
      const IORedis = (await import('ioredis')).default;
      this.connection = new IORedis({
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT) || 6379,
        password: process.env.REDIS_PASSWORD || undefined,
        maxRetriesPerRequest: 3,
        retryDelayOnFailover: 100
      });

      // Create queue
      this.queue = new Queue('export', {
        connection: this.connection,
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000
          },
          removeOnComplete: {
            count: 500,
            age: 12 * 3600 // Keep for 12 hours
          },
          removeOnFail: {
            count: 1000,
            age: 3 * 24 * 3600 // Keep for 3 days
          }
        }
      });

      console.log('Export queue initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize export queue:', error);
      return false;
    }
  }

  /**
   * Start the worker
   */
  async startWorker() {
    try {
      this.worker = new Worker('export', async (job) => {
        return await this.processJob(job);
      }, {
        connection: this.connection,
        concurrency: parseInt(process.env.EXPORT_CONCURRENCY) || 5
      });

      this.worker.on('completed', (job) => {
        console.log(`Export job ${job.id} completed`);
      });

      this.worker.on('failed', (job, err) => {
        console.error(`Export job ${job?.id} failed:`, err.message);
      });

      console.log('Export worker started');
      return true;
    } catch (error) {
      console.error('Failed to start export worker:', error);
      return false;
    }
  }

  /**
   * Process a job
   */
  async processJob(job) {
    const { notesId, userId, exportType } = job.data;

    try {
      job.updateProgress(10);

      // Perform export
      const result = await exportToPDF(notesId, userId);

      job.updateProgress(100);

      return {
        success: true,
        notesId,
        exportId: result.exportId,
        filePath: result.filePath,
        fileSize: result.fileSize,
        exportTime: result.exportTime
      };
    } catch (error) {
      console.error('Export job error:', error);
      throw error;
    }
  }

  /**
   * Add a job to the queue
   */
  async addJob(notesId, userId, exportType = 'pdf', options = {}) {
    try {
      const job = await this.queue.add('export-notes', {
        notesId,
        userId,
        exportType
      }, {
        priority: options.priority || 5,
        delay: options.delay || 0,
        attempts: options.attempts || 3,
        timeout: options.timeout || 60000 // 1 minute timeout
      });

      console.log(`Export job added: ${job.id}`);
      return job;
    } catch (error) {
      console.error('Failed to add export job:', error);
      throw error;
    }
  }

  /**
   * Add high priority job
   */
  async addHighPriorityJob(notesId, userId, exportType) {
    return await this.addJob(notesId, userId, exportType, { priority: 1 });
  }

  /**
   * Get job status
   */
  async getJobStatus(jobId) {
    try {
      const job = await this.queue.getJob(jobId);
      if (!job) return null;

      const state = await job.getState();
      const progress = job.progress;

      return {
        id: job.id,
        state,
        progress,
        data: job.data,
        processedOn: job.processedOn,
        finishedOn: job.finishedOn,
        failedReason: job.failedReason
      };
    } catch (error) {
      console.error('Failed to get job status:', error);
      throw error;
    }
  }

  /**
   * Get queue statistics
   */
  async getStats() {
    try {
      const waiting = await this.queue.getWaitingCount();
      const active = await this.queue.getActiveCount();
      const completed = await this.queue.getCompletedCount();
      const failed = await this.queue.getFailedCount();
      const delayed = await this.queue.getDelayedCount();

      return {
        waiting,
        active,
        completed,
        failed,
        delayed,
        total: waiting + active + completed + failed + delayed
      };
    } catch (error) {
      console.error('Failed to get queue stats:', error);
      throw error;
    }
  }

  /**
   * Pause the queue
   */
  async pause() {
    await this.queue.pause();
    console.log('Export queue paused');
  }

  /**
   * Resume the queue
   */
  async resume() {
    await this.queue.resume();
    console.log('Export queue resumed');
  }

  /**
   * Clean up
   */
  async close() {
    if (this.worker) {
      await this.worker.close();
    }
    if (this.queue) {
      await this.queue.close();
    }
    if (this.connection) {
      await this.connection.quit();
    }
    console.log('Export queue closed');
  }
}

export default new ExportQueue();
