import processingQueue from './processingQueue.js';
import noteGenerationQueue from './noteGenerationQueue.js';
import exportQueue from './exportQueue.js';

/**
 * Queue Manager - Manages all background job queues
 */
class QueueManager {
  constructor() {
    this.queues = {
      processing: processingQueue,
      noteGeneration: noteGenerationQueue,
      export: exportQueue
    };
    this.initialized = false;
  }

  /**
   * Initialize all queues
   */
  async initialize() {
    if (this.initialized) {
      console.log('Queues already initialized');
      return true;
    }

    try {
      console.log('Initializing queues...');
      
      const processingInit = await this.queues.processing.initialize();
      const noteGenInit = await this.queues.noteGeneration.initialize();
      const exportInit = await this.queues.export.initialize();

      if (!processingInit || !noteGenInit || !exportInit) {
        console.error('Failed to initialize one or more queues');
        return false;
      }

      this.initialized = true;
      console.log('All queues initialized successfully');
      return true;
    } catch (error) {
      console.error('Failed to initialize queues:', error);
      return false;
    }
  }

  /**
   * Start all workers
   */
  async startWorkers() {
    if (!this.initialized) {
      console.error('Queues not initialized');
      return false;
    }

    try {
      console.log('Starting queue workers...');
      
      await this.queues.processing.startWorker();
      await this.queues.noteGeneration.startWorker();
      await this.queues.export.startWorker();

      console.log('All workers started successfully');
      return true;
    } catch (error) {
      console.error('Failed to start workers:', error);
      return false;
    }
  }

  /**
   * Get queue by name
   */
  getQueue(queueName) {
    return this.queues[queueName];
  }

  /**
   * Get all queue statistics
   */
  async getAllStats() {
    if (!this.initialized) {
      return null;
    }

    try {
      const stats = {};
      
      for (const [name, queue] of Object.entries(this.queues)) {
        stats[name] = await queue.getStats();
      }

      return stats;
    } catch (error) {
      console.error('Failed to get queue stats:', error);
      throw error;
    }
  }

  /**
   * Pause all queues
   */
  async pauseAll() {
    try {
      await this.queues.processing.pause();
      await this.queues.noteGeneration.pause();
      await this.queues.export.pause();
      console.log('All queues paused');
    } catch (error) {
      console.error('Failed to pause queues:', error);
      throw error;
    }
  }

  /**
   * Resume all queues
   */
  async resumeAll() {
    try {
      await this.queues.processing.resume();
      await this.queues.noteGeneration.resume();
      await this.queues.export.resume();
      console.log('All queues resumed');
    } catch (error) {
      console.error('Failed to resume queues:', error);
      throw error;
    }
  }

  /**
   * Close all queues
   */
  async closeAll() {
    try {
      await this.queues.processing.close();
      await this.queues.noteGeneration.close();
      await this.queues.export.close();
      this.initialized = false;
      console.log('All queues closed');
    } catch (error) {
      console.error('Failed to close queues:', error);
      throw error;
    }
  }

  /**
   * Health check for all queues
   */
  async healthCheck() {
    if (!this.initialized) {
      return {
        healthy: false,
        message: 'Queues not initialized'
      };
    }

    try {
      const stats = await this.getAllStats();
      const totalJobs = Object.values(stats).reduce((sum, s) => sum + s.total, 0);
      const failedJobs = Object.values(stats).reduce((sum, s) => sum + s.failed, 0);

      return {
        healthy: true,
        stats,
        summary: {
          totalJobs,
          failedJobs,
          failureRate: totalJobs > 0 ? (failedJobs / totalJobs * 100).toFixed(2) + '%' : '0%'
        }
      };
    } catch (error) {
      return {
        healthy: false,
        message: error.message
      };
    }
  }
}

export default new QueueManager();
