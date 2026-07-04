import { INotificationService, PushPayload } from './types';

export class PushNotificationService implements INotificationService<PushPayload> {
  async send(payload: PushPayload): Promise<void> {
    // Implementation for Push Notification sending will go here
  }
}
