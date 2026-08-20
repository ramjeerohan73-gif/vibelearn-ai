/**
 * Notification Service
 * Handles browser notifications, reminders, and alerts for study planner
 */

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  requireInteraction?: boolean;
  onClick?: () => void;
}

export interface ReminderOptions {
  studyPlanId?: string;
  dayNumber?: number;
  time: string; // HH:MM format
  message: string;
  repeat: 'daily' | 'weekly' | 'once';
}

class NotificationService {
  private permission: NotificationPermission = 'default';
  private reminders: Map<string, number> = new Map();

  constructor() {
    this.init();
  }

  /**
   * Initialize notification service
   */
  private async init() {
    if ('Notification' in window) {
      this.permission = Notification.permission;
      
      if (this.permission === 'default') {
        this.permission = await Notification.requestPermission();
      }
    }
  }

  /**
   * Check if notifications are supported and permitted
   */
  isSupported(): boolean {
    return 'Notification' in window && this.permission === 'granted';
  }

  /**
   * Request notification permission
   */
  async requestPermission(): Promise<NotificationPermission> {
    if ('Notification' in window) {
      this.permission = await Notification.requestPermission();
      return this.permission;
    }
    return 'denied';
  }

  /**
   * Show a browser notification
   */
  show(options: NotificationOptions): boolean {
    if (!this.isSupported()) {
      console.warn('[NOTIFICATION] Notifications not supported or not permitted');
      return false;
    }

    try {
      const notification = new Notification(options.title, {
        body: options.body,
        icon: options.icon || '/favicon.ico',
        badge: options.badge,
        tag: options.tag,
        requireInteraction: options.requireInteraction || false
      });

      if (options.onClick) {
        notification.onclick = options.onClick;
      }

      // Auto-close after 5 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => notification.close(), 5000);
      }

      console.log('[NOTIFICATION] Notification shown:', options.title);
      return true;
    } catch (error) {
      console.error('[NOTIFICATION] Failed to show notification:', error);
      return false;
    }
  }

  /**
   * Show study reminder
   */
  showStudyReminder(options: ReminderOptions): boolean {
    const title = options.repeat === 'daily' ? '📚 Daily Study Reminder' : '📚 Study Reminder';
    const body = options.message || 'Time to continue your study plan!';
    
    return this.show({
      title,
      body,
      tag: `study-reminder-${options.studyPlanId || 'general'}`,
      requireInteraction: true,
      onClick: () => {
        window.focus();
        // Navigate to study plan if planId is provided
        if (options.studyPlanId) {
          window.location.href = `/student/study-plan/${options.studyPlanId}`;
        }
      }
    });
  }

  /**
   * Show streak reminder
   */
  showStreakReminder(streakDays: number): boolean {
    const messages = [
      "Don't break your streak! Study today to keep it going.",
      "You're on fire! Keep your streak alive!",
      `${streakDays} days strong! One more day to maintain your streak.`
    ];
    
    const message = messages[Math.min(streakDays - 1, messages.length - 1)];
    
    return this.show({
      title: `🔥 ${streakDays} Day Streak!`,
      body: message,
      tag: 'streak-reminder',
      requireInteraction: true
    });
  }

  /**
   * Show revision reminder
   */
  showRevisionReminder(dueCount: number): boolean {
    return this.show({
      title: `📝 ${dueCount} Revision${dueCount > 1 ? 's' : ''} Due`,
      body: `You have ${dueCount} revision${dueCount > 1 ? 's' : ''} due today. Review to strengthen your learning!`,
      tag: 'revision-reminder',
      requireInteraction: false
    });
  }

  /**
   * Show completion celebration
   */
  showCompletionCelebration(planTitle: string, daysCompleted: number): boolean {
    return this.show({
      title: '🎉 Great Job!',
      body: `You've completed ${daysCompleted} days of "${planTitle}"! Keep up the excellent work!`,
      tag: 'completion-celebration',
      requireInteraction: false
    });
  }

  /**
   * Show missed day alert
   */
  showMissedDayAlert(dayNumber: number): boolean {
    return this.show({
      title: '⚠️ Missed Study Day',
      body: `Day ${dayNumber} was missed. The questions have been carried forward to today.`,
      tag: 'missed-day-alert',
      requireInteraction: true
    });
  }

  /**
   * Schedule a reminder
   */
  scheduleReminder(options: ReminderOptions): string {
    const reminderId = `reminder-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    
    const [hours, minutes] = options.time.split(':').map(Number);
    const now = new Date();
    const scheduledTime = new Date();
    scheduledTime.setHours(hours, minutes, 0, 0);
    
    // If time has passed today, schedule for tomorrow
    if (scheduledTime <= now) {
      scheduledTime.setDate(scheduledTime.getDate() + 1);
    }
    
    const delay = scheduledTime.getTime() - now.getTime();
    
    const timeoutId = window.setTimeout(() => {
      this.showStudyReminder(options);
      
      // Reschedule if repeating
      if (options.repeat === 'daily') {
        this.scheduleReminder(options);
      } else if (options.repeat === 'weekly') {
        // Schedule for next week
        const nextWeek = new Date(scheduledTime);
        nextWeek.setDate(nextWeek.getDate() + 7);
        const nextDelay = nextWeek.getTime() - Date.now();
        const nextTimeoutId = window.setTimeout(() => {
          this.showStudyReminder(options);
          this.scheduleReminder(options);
        }, nextDelay);
        this.reminders.set(reminderId, nextTimeoutId);
      }
      
      // Remove current timeout
      this.reminders.delete(reminderId);
    }, delay);
    
    this.reminders.set(reminderId, timeoutId);
    
    console.log('[NOTIFICATION] Reminder scheduled:', reminderId, 'at', scheduledTime.toISOString());
    return reminderId;
  }

  /**
   * Cancel a reminder
   */
  cancelReminder(reminderId: string): boolean {
    const timeoutId = this.reminders.get(reminderId);
    if (timeoutId) {
      clearTimeout(timeoutId);
      this.reminders.delete(reminderId);
      console.log('[NOTIFICATION] Reminder cancelled:', reminderId);
      return true;
    }
    return false;
  }

  /**
   * Cancel all reminders
   */
  cancelAllReminders(): void {
    this.reminders.forEach((timeoutId, reminderId) => {
      clearTimeout(timeoutId);
    });
    this.reminders.clear();
    console.log('[NOTIFICATION] All reminders cancelled');
  }

  /**
   * Get active reminders count
   */
  getActiveRemindersCount(): number {
    return this.reminders.size;
  }

  /**
   * Show in-app alert (fallback for when browser notifications aren't available)
   */
  showAlert(title: string, message: string, type: 'info' | 'success' | 'warning' | 'error' = 'info'): void {
    // This would integrate with your existing alert/toast system
    console.log(`[ALERT ${type.toUpperCase()}] ${title}: ${message}`);
    
    // Dispatch custom event for UI components to listen to
    window.dispatchEvent(new CustomEvent('vibelearn-alert', {
      detail: { title, message, type }
    }));
  }
}

// Export singleton instance
export const notificationService = new NotificationService();

// Convenience functions
export const showNotification = (options: NotificationOptions) => notificationService.show(options);
export const showStudyReminder = (options: ReminderOptions) => notificationService.showStudyReminder(options);
export const showStreakReminder = (streakDays: number) => notificationService.showStreakReminder(streakDays);
export const showRevisionReminder = (dueCount: number) => notificationService.showRevisionReminder(dueCount);
export const showCompletionCelebration = (planTitle: string, daysCompleted: number) => 
  notificationService.showCompletionCelebration(planTitle, daysCompleted);
export const showMissedDayAlert = (dayNumber: number) => notificationService.showMissedDayAlert(dayNumber);
export const scheduleReminder = (options: ReminderOptions) => notificationService.scheduleReminder(options);
export const cancelReminder = (reminderId: string) => notificationService.cancelReminder(reminderId);
export const cancelAllReminders = () => notificationService.cancelAllReminders();
export const requestNotificationPermission = () => notificationService.requestPermission();
