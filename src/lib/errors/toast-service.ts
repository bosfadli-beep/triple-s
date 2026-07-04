/**
 * Foundation Toast Service
 *
 * Provides a provider-independent way to display toasts.
 * Can be hooked into shadcn/ui or any other toast library in the UI layer.
 */

export interface ToastOptions {
  title?: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success' | 'warning';
  duration?: number;
}

export interface ToastProvider {
  show(options: ToastOptions): void;
}

// In-memory or console fallback implementation if no UI provider is registered
class ConsoleToastProvider implements ToastProvider {
  show(options: ToastOptions): void {
    const prefix = options.variant === 'destructive' ? '❌ ERROR'
                 : options.variant === 'success' ? '✅ SUCCESS'
                 : options.variant === 'warning' ? '⚠️ WARNING'
                 : 'ℹ️ INFO';

    console.log(`${prefix} [Toast]: ${options.title || 'Notification'}`);
    if (options.description) {
      console.log(`  └─ ${options.description}`);
    }
  }
}

class ToastService {
  private provider: ToastProvider = new ConsoleToastProvider();

  /**
   * Registers a UI-specific toast provider (e.g. using sonner or shadcn/ui).
   */
  public setProvider(provider: ToastProvider) {
    this.provider = provider;
  }

  public show(options: ToastOptions) {
    this.provider.show(options);
  }

  public error(message: string, title: string = 'Error') {
    this.show({
      title,
      description: message,
      variant: 'destructive',
    });
  }

  public success(message: string, title: string = 'Success') {
    this.show({
      title,
      description: message,
      variant: 'success',
    });
  }

  public warning(message: string, title: string = 'Warning') {
    this.show({
      title,
      description: message,
      variant: 'warning',
    });
  }

  public info(message: string, title: string = 'Info') {
    this.show({
      title,
      description: message,
      variant: 'default',
    });
  }
}

export const toastService = new ToastService();
