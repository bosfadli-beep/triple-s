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
