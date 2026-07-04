import { StorageFile, UploadOptions, UploadResult, ValidationOptions } from './storage-types';
import { IStorageProvider } from './storage-provider';
import { UploadService } from './upload-service';

export class StorageService {
  private provider: IStorageProvider;

  constructor(provider: IStorageProvider) {
    this.provider = provider;
  }

  /**
   * Uploads a file after validating and optionally generating a safe file name.
   * @param file The file to upload.
   * @param options The upload options.
   * @param validationOptions The validation options.
   * @returns A promise resolving to the UploadResult.
   */
  async uploadFile(
    file: StorageFile,
    options: UploadOptions,
    validationOptions?: ValidationOptions
  ): Promise<UploadResult> {
    try {
      if (validationOptions) {
        UploadService.validateFile(file, validationOptions);
      }

      // Automatically generate a safe file name if it's not already provided in a custom path
      // If a path is provided, we assume the caller handled naming.
      // Otherwise, we use the original file name as the path after making it safe.
      let finalPath = options.path;
      if (!finalPath) {
        finalPath = UploadService.generateSafeFileName(file.name);
      } else if (finalPath.endsWith('/')) {
         // if it's just a directory path, append a safe file name
         finalPath = `${finalPath}${UploadService.generateSafeFileName(file.name)}`;
      }

      const finalOptions = {
        ...options,
        path: finalPath,
      };

      return await this.provider.uploadFile(file, finalOptions);
    } catch (error) {
      return {
        url: '',
        path: '',
        error: error instanceof Error ? error : new Error(String(error)),
      };
    }
  }

  /**
   * Deletes a file from storage.
   * @param bucket The bucket where the file is stored.
   * @param path The path of the file to delete.
   * @returns A promise resolving to true if successful, false otherwise.
   */
  async deleteFile(bucket: string, path: string): Promise<boolean> {
    try {
      return await this.provider.deleteFile(bucket, path);
    } catch (error) {
      console.error('Error deleting file:', error);
      return false;
    }
  }

  /**
   * Gets a public URL for a file.
   * @param bucket The bucket where the file is stored.
   * @param path The path of the file.
   * @returns The public URL string.
   */
  getPublicUrl(bucket: string, path: string): string {
    return this.provider.getPublicUrl(bucket, path);
  }
}
