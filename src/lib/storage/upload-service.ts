import { StorageFile, ValidationOptions } from './storage-types';

export class UploadService {
  /**
   * Generates a safe file name by replacing spaces and special characters with dashes
   * and appending a timestamp to ensure uniqueness.
   * @param originalName The original name of the file.
   * @returns A safe, unique file name.
   */
  static generateSafeFileName(originalName: string): string {
    const extensionIndex = originalName.lastIndexOf('.');
    let nameWithoutExt = originalName;
    let ext = '';

    if (extensionIndex !== -1 && extensionIndex !== 0) {
      nameWithoutExt = originalName.substring(0, extensionIndex);
      ext = originalName.substring(extensionIndex);
    }

    // Replace non-alphanumeric characters with dashes, trim dashes, and lowercase
    const safeName = nameWithoutExt
      .replace(/[^a-zA-Z0-9]/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-|-$/g, '')
      .toLowerCase();

    const timestamp = Date.now();

    // If the original name was entirely special characters, fallback to just timestamp
    if (!safeName) {
      return `${timestamp}${ext.toLowerCase()}`;
    }

    return `${safeName}-${timestamp}${ext.toLowerCase()}`;
  }

  /**
   * Validates a file against provided options (MIME types and max size).
   * @param file The file to validate.
   * @param options The validation options.
   * @throws Error if validation fails.
   */
  static validateFile(file: StorageFile, options: ValidationOptions): void {
    if (options.maxSizeInBytes && file.size > options.maxSizeInBytes) {
      const maxMb = options.maxSizeInBytes / (1024 * 1024);
      throw new Error(`File size exceeds the maximum limit of ${maxMb.toFixed(2)}MB.`);
    }

    if (options.allowedMimeTypes && options.allowedMimeTypes.length > 0) {
      if (!options.allowedMimeTypes.includes(file.type)) {
        throw new Error(`Invalid file type. Allowed types are: ${options.allowedMimeTypes.join(', ')}.`);
      }
    }
  }
}
