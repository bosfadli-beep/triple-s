export enum ErrorType {
  VALIDATION = 'VALIDATION',
  SUPABASE = 'SUPABASE',
  NETWORK = 'NETWORK',
  AUTHENTICATION = 'AUTHENTICATION',
  UNKNOWN = 'UNKNOWN',
}

export interface AppErrorOptions {
  type: ErrorType;
  message: string;
  originalError?: unknown;
  code?: string;
  details?: Record<string, unknown>;
}

export class AppError extends Error {
  public readonly type: ErrorType;
  public readonly originalError?: unknown;
  public readonly code?: string;
  public readonly details?: Record<string, unknown>;

  constructor(options: AppErrorOptions) {
    super(options.message);
    this.name = 'AppError';
    this.type = options.type;
    this.originalError = options.originalError;
    this.code = options.code;
    this.details = options.details;

    // Maintains proper stack trace for where our error was thrown (only available on V8)
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, AppError);
    }
  }

  public toJSON() {
    return {
      name: this.name,
      type: this.type,
      message: this.message,
      code: this.code,
      details: this.details,
    };
  }
}
