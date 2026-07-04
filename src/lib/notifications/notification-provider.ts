import { NotificationChannel, NotificationPayload, NotificationResult } from './notification-types';

export interface INotificationProvider {
  /**
   * The notification channel supported by this provider.
   */
  readonly channel: NotificationChannel;

  /**
   * Send a notification payload using the specific provider implementation.
   *
   * @param payload The notification payload containing recipient, subject, body, etc.
   * @returns A promise that resolves to a NotificationResult.
   */
  send(payload: NotificationPayload): Promise<NotificationResult>;
}
