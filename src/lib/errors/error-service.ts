import { AppError } from './error-types';
import { ErrorMapper } from './error-mapper';
import { toastService } from './toast-service';
import { AuditService } from '../audit/audit-service';

export interface HandleErrorOptions {
  /**
   * Whether to show a toast message for this error.
   * Default: true
   */
  showToast?: boolean;

  /**
   * Custom message to show in the toast instead of the error's message.
   */
  customMessage?: string;

  /**
   * Whether to log the error to the audit service.
   * Default: true
   */
  logAudit?: boolean;

  /**
   * Optional context indicating where the error occurred.
   */
  context?: string;
}

class ErrorService {
  /**
   * Handles an error by mapping it, optionally showing a toast, and logging it.
   *
   * @param rawError The raw error caught in a try/catch block.
   * @param options Configuration for handling the error.
   * @returns The mapped AppError.
   */
  public handle(rawError: unknown, options: HandleErrorOptions = {}): AppError {
    const {
      showToast = true,
      logAudit = true,
      customMessage,
      context = 'System',
    } = options;

    // 1. Map to standardized AppError
    const appError = ErrorMapper.map(rawError);

    // 2. Log to Audit Service
    if (logAudit) {
      this.logToAudit(appError, context);
    }

    // 3. Show Toast notification
    if (showToast) {
      toastService.error(customMessage || appError.message, 'Error');
    }

    // 4. Log to console in development
    if (process.env.NODE_ENV !== 'production') {
      console.error(`[ErrorService] ${context}:`, appError);
    }

    return appError;
  }

  private logToAudit(appError: AppError, context: string) {
    try {
      AuditService.log({
        module: 'SYSTEM',
        action: 'OTHER',
        description: `[${context}] Error: ${appError.message}`,
        metadata: {
          type: appError.type,
          code: appError.code,
          originalError: appError.originalError,
          details: appError.details,
        },
      });
    } catch (auditLogFailedError) {
      // Prevent infinite loops if audit logging fails
      console.error('Failed to log error to audit service:', auditLogFailedError);
    }
  }
}

export const errorService = new ErrorService();
