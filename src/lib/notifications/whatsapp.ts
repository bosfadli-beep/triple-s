import { INotificationService, WhatsAppPayload } from './types';

export class WhatsAppService implements INotificationService<WhatsAppPayload> {
  async send(payload: WhatsAppPayload): Promise<void> {
    // Implementation for WhatsApp sending will go here
  }
}
