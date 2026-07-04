import { NotificationChannel } from './notification-types';

export interface INotificationTemplate {
  /**
   * The unique identifier for this template.
   */
  id: string;

  /**
   * The channel this template is designed for.
   */
  channel: NotificationChannel;

  /**
   * The template string for the subject line (if applicable, e.g., for email).
   */
  subjectTemplate?: string;

  /**
   * The template string for the main body.
   */
  bodyTemplate: string;
}

export interface ITemplateEngine {
  /**
   * Renders a template string with the provided context data.
   *
   * @param template The template string to render.
   * @param context The data object to interpolate into the template.
   * @returns The rendered string.
   */
  render(template: string, context: Record<string, unknown>): string;
}
