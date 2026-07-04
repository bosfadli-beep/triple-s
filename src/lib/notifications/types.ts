export interface INotificationService<T> {
  send(payload: T): Promise<void>;
}

export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
}

export interface WhatsAppPayload {
  to: string;
  message: string;
}

export interface PushPayload {
  userId: string;
  title: string;
  message: string;
}
