import { NotificationChannel, NotificationPayload, NotificationResult } from './notification-types';
import { INotificationProvider } from './notification-provider';

export class NotificationService {
  private providers: Map<NotificationChannel, INotificationProvider>;

  constructor() {
    this.providers = new Map();
  }

  /**
   * Registers a provider for a specific channel.
   *
   * @param provider The notification provider to register.
   */
  public registerProvider(provider: INotificationProvider): void {
    this.providers.set(provider.channel, provider);
  }

  /**
   * Unregisters the provider for a specific channel.
   *
   * @param channel The channel for which to unregister the provider.
   */
  public unregisterProvider(channel: NotificationChannel): void {
    this.providers.delete(channel);
  }

  /**
   * Sends a notification payload via a specified channel.
   *
   * @param channel The channel through which the notification should be sent.
   * @param payload The notification payload.
   * @returns A promise that resolves to a NotificationResult.
   */
  public async send(channel: NotificationChannel, payload: NotificationPayload): Promise<NotificationResult> {
    const provider = this.providers.get(channel);

    if (!provider) {
      return {
        success: false,
        channel,
        error: `No provider registered for channel: ${channel}`,
        timestamp: new Date(),
      };
    }

    try {
      return await provider.send(payload);
    } catch (error) {
      return {
        success: false,
        channel,
        error: error instanceof Error ? error : String(error),
        timestamp: new Date(),
      };
    }
  }

  /**
   * Multicasts a notification payload across multiple channels.
   *
   * @param channels An array of channels to send the notification to.
   * @param payload The notification payload.
   * @returns A promise that resolves to an array of NotificationResults.
   */
  public async multicast(channels: NotificationChannel[], payload: NotificationPayload): Promise<NotificationResult[]> {
    const promises = channels.map((channel) => this.send(channel, payload));
    return Promise.all(promises);
  }
}
