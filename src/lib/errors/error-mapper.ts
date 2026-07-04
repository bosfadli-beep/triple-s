import { AppError, ErrorType } from './error-types';

/**
 * Standardizes any caught error into a known AppError.
 */
export class ErrorMapper {
  /**
   * Main mapping function to normalize unknown errors.
   */
  public static map(error: unknown): AppError {
    if (error instanceof AppError) {
      return error;
    }

    // 1. Handle Supabase Errors
    if (this.isSupabaseError(error)) {
      return this.mapSupabaseError(error);
    }

    // 2. Handle Network / Fetch Errors
    if (this.isNetworkError(error)) {
      return this.mapNetworkError(error as Error);
    }

    // 3. Handle validation errors (e.g., Zod)
    if (this.isValidationError(error)) {
      return this.mapValidationError(error);
    }

    // 4. Default Unknown Error
    return this.mapUnknownError(error);
  }

  /**
   * Determines if the error is from Supabase.
   */
  private static isSupabaseError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      ('code' in error || 'details' in error || 'hint' in error) &&
      'message' in error
    );
  }

  /**
   * Maps a Supabase error to an AppError.
   */
  private static mapSupabaseError(error: unknown): AppError {
    const err = error as Record<string, unknown>;
    // Check for auth specific supabase errors if needed
    const isAuthError = err.status === 400 || err.status === 401 || err.status === 403 || err.name === 'AuthError';

    return new AppError({
      type: isAuthError ? ErrorType.AUTHENTICATION : ErrorType.SUPABASE,
      message: (err.message as string) || 'A database error occurred.',
      code: (err.code as string) || String(err.status),
      originalError: error,
      details: { hint: err.hint, details: err.details },
    });
  }

  /**
   * Determines if the error is a Network / Fetch error.
   */
  private static isNetworkError(error: unknown): boolean {
    if (error instanceof TypeError && error.message === 'Failed to fetch') {
      return true;
    }
    if (error instanceof Error && (error.name === 'NetworkError' || error.message.includes('network'))) {
      return true;
    }
    return false;
  }

  /**
   * Maps a network error to an AppError.
   */
  private static mapNetworkError(error: Error): AppError {
    return new AppError({
      type: ErrorType.NETWORK,
      message: 'A network error occurred. Please check your connection.',
      originalError: error,
    });
  }

  /**
   * Determines if the error is a Validation error (e.g. ZodError).
   */
  private static isValidationError(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      'name' in error &&
      error.name === 'ZodError'
    );
  }

  /**
   * Maps a Validation error to an AppError.
   */
  private static mapValidationError(error: unknown): AppError {
    const err = error as Record<string, unknown>;
    return new AppError({
      type: ErrorType.VALIDATION,
      message: 'Validation failed. Please check your inputs.',
      originalError: error,
      details: { issues: err.issues || err.errors },
    });
  }

  /**
   * Maps an unknown error to an AppError.
   */
  private static mapUnknownError(error: unknown): AppError {
    const message = error instanceof Error ? error.message : 'An unexpected error occurred.';

    return new AppError({
      type: ErrorType.UNKNOWN,
      message,
      originalError: error,
    });
  }
}
