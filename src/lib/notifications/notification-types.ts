export enum NotificationChannel {
  EMAIL = 'EMAIL',
  WHATSAPP = 'WHATSAPP',
  PUSH = 'PUSH',
  IN_APP = 'IN_APP',
}

export interface NotificationRecipient {
  id?: string;
  email?: string;
  phoneNumber?: string;
  pushToken?: string;
}

export interface NotificationPayload {
  recipient: NotificationRecipient;
  subject?: string;
  body: string;
  metadata?: Record<string, unknown>;
}

export interface NotificationResult {
  success: boolean;
  channel: NotificationChannel;
  messageId?: string;
  error?: Error | string;
  timestamp: Date;
}

export interface NotificationMessage {
  id: string;
  channels: NotificationChannel[];
  payload: NotificationPayload;
  scheduledAt?: Date;
}
