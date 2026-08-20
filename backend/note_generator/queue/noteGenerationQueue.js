import { Queue, Worker } from 'bullmq';
import { generateStudyNotes } from '../services/generationService.js';
import { hallucinationGuard } from '../ai/hallucinationGuard.js';
import { execute } from '../../config/database.js';

/**
 * Note Generation Queue - Handles AI note generation
 */
class NoteGenerationQueue {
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
      this.queue = new Queue('note-generation', {
        connection: this.connection,
        defaultJobOptions: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000
          },
          removeOnComplete: {
            count: 1000,
            age: 24 * 3600
          },
          removeOnFail: {
            count: 5000,
            age: 7 * 24 * 3600
          }
        }
      });

      console.log('Note generation queue initialized');
      return true;
    } catch (error) {
      console.error('Failed to initialize note generation queue:', error);
      return false;
    }
  }

  /**
   * Start the worker
   */
  async startWorker() {
    try {
      this.worker = new Worker('note-generation', async (job) => {
        return await this.processJob(job);
      }, {
        connection: this.connection,
        concurrency: parseInt(process.env.GENERATION_CONCURRENCY) || 2 // Lower concurrency for AI tasks
      });

      this.worker.on('completed', (job) => {
        console.log(`Note generation job ${job.id} completed`);
      });

      this.worker.on('failed', (job, err) => {
        console.error(`Note generation job ${job?.id} failed:`, err.message);
      });

      console.log('Note generation worker started');
      return true;
    } catch (error) {
      console.error('Failed to start note generation worker:', error);
      return false;
    }
  }

  /**
   * Process a job
   */
  async processJob(job) {
    const { fileId, userId, mode, pageCount } = job.data;

    try {
      // Update status to generating
      await execute(
        'UPDATE uploaded_files SET processing_status = $1, updated_at = datetime("now") WHERE id = $2',
        ['generating', fileId]
      );

      // Get extracted content
      job.updateProgress(10);
      const { query } = await import('../../config/database.js');
      const contentResult = await query(
        'SELECT * FROM extracted_content WHERE file_id = $1',
        [fileId]
      );

      if (contentResult.rows.length === 0) {
        throw new Error('No extracted content found');
      }

      const extractedContent = contentResult.rows[0];

      // Get classification
      job.updateProgress(20);
      const classificationResult = await query(
        'SELECT * FROM lecture_intelligence WHERE file_id = $1',
        [fileId]
      );

      if (classificationResult.rows.length === 0) {
        throw new Error('No classification found');
      }

      const classification = classificationResult.rows[0];

      // Generate notes with quality loop
      job.updateProgress(30);
      let notes;
      let qualityScore;
      let qualityAssessment;
      let regenerationCount = 0;
      const maxRegenerations = 3;

      do {
        notes = await generateStudyNotes(fileId, userId, mode, pageCount);
        qualityScore = notes.qualityScore;
        qualityAssessment = notes.qualityAssessment;

        // Check for hallucinations
        job.updateProgress(50 + (regenerationCount * 15));
        const hallucinationCheck = await hallucinationGuard.checkGrounding(
          JSON.stringify(notes.notes),
          extractedContent.raw_text
        );

        if (hallucinationCheck.has_hallucinations || qualityScore < 90) {
          regenerationCount++;
          if (regenerationCount >= maxRegenerations) {
            console.warn(`Max regeneration attempts reached for file ${fileId}`);
            break;
          }
        }
      } while (qualityScore < 90 && regenerationCount < maxRegenerations);

      // Final validation
      job.updateProgress(90);
      const validation = await hallucinationGuard.validateForOutput(
        JSON.stringify(notes.notes),
        extractedContent.raw_text
      );

      // Update status to completed
      job.updateProgress(100);
      await execute(
        'UPDATE uploaded_files SET processing_status = $1, processed_at = datetime("now"), updated_at = datetime("now") WHERE id = $2',
        ['completed', fileId]
      );

      return {
        success: true,
        fileId,
        notesId: notes.notesId,
        qualityScore,
        validation,
        regenerationCount,
        generationTime: notes.generationTime
      };
    } catch (error) {
      console.error('Note generation job error:', error);
      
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
  async addJob(fileId, userId, mode = 'summary', pageCount = 0, options = {}) {
    try {
      const job = await this.queue.add('generate-notes', {
        fileId,
        userId,
        mode,
        pageCount
      }, {
        priority: options.priority || 5,
        delay: options.delay || 0,
        attempts: options.attempts || 3,
        timeout: options.timeout || 300000 // 5 minutes timeout
      });

      console.log(`Note generation job added: ${job.id}`);
      return job;
    } catch (error) {
      console.error('Failed to add note generation job:', error);
      throw error;
    }
  }

  /**
   * Add high priority job
   */
  async addHighPriorityJob(fileId, userId, mode, pageCount) {
    return await this.addJob(fileId, userId, mode, pageCount, { priority: 1 });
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
    console.log('Note generation queue paused');
  }

  /**
   * Resume the queue
   */
  async resume() {
    await this.queue.resume();
    console.log('Note generation queue resumed');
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
    console.log('Note generation queue closed');
  }
}

export default new NoteGenerationQueue();
