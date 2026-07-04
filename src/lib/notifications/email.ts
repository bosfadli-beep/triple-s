import { INotificationService, EmailPayload } from './types';

export class EmailService implements INotificationService<EmailPayload> {
  async send(payload: EmailPayload): Promise<void> {
    // Implementation for email sending will go here
  }
}
