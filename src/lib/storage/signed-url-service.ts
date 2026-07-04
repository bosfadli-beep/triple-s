import { IStorageProvider } from './storage-provider';

export class SignedUrlService {
  private provider: IStorageProvider;

  constructor(provider: IStorageProvider) {
    this.provider = provider;
  }

  /**
   * Gets a signed URL for a file, typically used for private files.
   * @param bucket The bucket where the file is stored.
   * @param path The path of the file.
   * @param expiresIn The time in seconds until the signed URL expires (default: 60 seconds).
   * @returns A promise resolving to the signed URL string, or null if an error occurs.
   */
  async getSignedUrl(bucket: string, path: string, expiresIn: number = 60): Promise<string | null> {
    try {
      return await this.provider.getSignedUrl(bucket, path, expiresIn);
    } catch (error) {
      console.error('Error generating signed URL:', error);
      return null;
    }
  }
}
