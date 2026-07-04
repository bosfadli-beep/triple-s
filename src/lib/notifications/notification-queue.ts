import { NotificationMessage } from './notification-types';

export interface INotificationQueue {
  /**
   * Enqueue a notification message to be sent later or asynchronously.
   *
   * @param message The notification message to queue.
   */
  enqueue(message: NotificationMessage): Promise<void>;

  /**
   * Process the queue, sending pending notifications.
   * This might be called periodically by a worker.
   */
  processQueue(): Promise<void>;
}
