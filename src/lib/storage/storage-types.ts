export interface StorageFile {
  buffer: Buffer | Blob | File;
  name: string;
  type: string; // MIME type
  size: number; // Size in bytes
}

export interface UploadOptions {
  bucket: string;
  path?: string;
  upsert?: boolean;
}

export interface UploadResult {
  url: string; // The URL to access the file (can be public or signed)
  path: string; // The internal path where the file was stored
  error?: Error;
}

export interface ValidationOptions {
  maxSizeInBytes?: number;
  allowedMimeTypes?: string[];
}

export interface IStorageProvider {
  /**
   * Uploads a file to the storage provider.
   * @param file The file to upload.
   * @param options The upload options.
   * @returns A promise resolving to an UploadResult.
   */
  uploadFile(file: StorageFile, options: UploadOptions): Promise<UploadResult>;

  /**
   * Deletes a file from the storage provider.
   * @param bucket The bucket where the file is stored.
   * @param path The path of the file to delete.
   * @returns A promise resolving to true if successful, false or throws an error otherwise.
   */
  deleteFile(bucket: string, path: string): Promise<boolean>;

  /**
   * Gets a public URL for a file.
   * @param bucket The bucket where the file is stored.
   * @param path The path of the file.
   * @returns The public URL string.
   */
  getPublicUrl(bucket: string, path: string): string;

  /**
   * Gets a signed URL for a file, typically used for private files.
   * @param bucket The bucket where the file is stored.
   * @param path The path of the file.
   * @param expiresIn The time in seconds until the signed URL expires (default: 60 seconds).
   * @returns A promise resolving to the signed URL string.
   */
  getSignedUrl(bucket: string, path: string, expiresIn?: number): Promise<string>;
}
