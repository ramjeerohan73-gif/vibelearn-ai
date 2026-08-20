import { Queue, Worker } from 'bullmq';
import { validateUploadedFile } from '../services/validationService.js';
import { extractFileContent, analyzeContent } from '../services/extractionService.js';
import { execute } from '../../config/database.js';

/**
 * Processing Queue - Handles file validation and extraction
 */
class ProcessingQueue {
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
      this.queue = new Queue('file-processing', {
        connection: this.connection,
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 2000
          },
          removeOnComplete: {
            count: 1000,
            age: 24 * 3600 // Keep for 24 hours
          },
          removeOnFail: {
            count: 5000,
            age: 7 * 24 * 3600 // Keep for 7 days
          }
        }
      });

      console.log('Processing queue initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize processing queue:', error);
      return false;
    }
  }

  /**
   * Start the worker
   */
  async startWorker() {
    try {
      this.worker = new Worker('file-processing', async (job) => {
        return await this.processJob(job);
      }, {
        connection: this.connection,
        concurrency: parseInt(process.env.PROCESSING_CONCURRENCY) || 3
      });

      this.worker.on('completed', (job) => {
        console.log(`Processing job ${job.id} completed`);
      });

      this.worker.on('failed', (job, err) => {
        console.error(`Processing job ${job?.id} failed:`, err.message);
      });

      console.log('Processing worker started');
      return true;
    } catch (error) {
      console.error('Failed to start processing worker:', error);
      return false;
    }
  }

  /**
   * Process a job
   */
  async processJob(job) {
    const { fileId, filePath, filename, userId } = job.data;

    try {
      // Update status to processing
      await execute(
        'UPDATE uploaded_files SET processing_status = $1, updated_at = datetime("now") WHERE id = $2',
        ['processing', fileId]
      );

      // Step 1: Validate file
      job.updateProgress(10);
      const validationResult = await validateUploadedFile(fileId, filePath, filename, userId);

      if (!validationResult.valid) {
        await execute(
          'UPDATE uploaded_files SET processing_status = $1, updated_at = datetime("now") WHERE id = $2',
          ['rejected', fileId]
        );
        return { success: false, reason: 'File validation failed', validationResult };
      }

      // Step 2: Extract content
      job.updateProgress(30);
      const extractionResult = await extractFileContent(fileId, filePath);

      // Step 3: Analyze content
      job.updateProgress(70);
      const analysisResult = await analyzeContent(fileId, extractionResult.text);

      // Update status to completed
      job.updateProgress(100);
      await execute(
        'UPDATE uploaded_files SET processing_status = $1, processed_at = datetime("now"), updated_at = datetime("now") WHERE id = $2',
        ['completed', fileId]
      );

      return {
        success: true,
        fileId,
        extraction: extractionResult,
        analysis: analysisResult
      };
    } catch (error) {
      console.error('Processing job error:', error);
      
      await execute(
        'UPDATE uploaded_files SET processing_status = $1, error_message = $2, updated_at = datetime("now") WHERE id = $3',
        ['failed', error.message, fileId]
      );

      throw error;
    }
  }

  /**
   * Add a job to the queue
   */
  async addJob(fileId, filePath, filename, userId, options = {}) {
    try {
      const job = await this.queue.add('process-file', {
        fileId,
        filePath,
        filename,
        userId
      }, {
        priority: options.priority || 5,
        delay: options.delay || 0,
        attempts: options.attempts || 3
      });

      console.log(`Processing job added: ${job.id}`);
      return job;
    } catch (error) {
      console.error('Failed to add processing job:', error);
      throw error;
    }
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
    console.log('Processing queue paused');
  }

  /**
   * Resume the queue
   */
  async resume() {
    await this.queue.resume();
    console.log('Processing queue resumed');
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
    console.log('Processing queue closed');
  }
}

export default new ProcessingQueue();
