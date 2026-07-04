import { StorageService } from './storage-service';
import { StorageFile, UploadResult, ValidationOptions } from './storage-types';

export class AvatarService {
  private storageService: StorageService;

  // Strict avatar validation: Max 2MB, common web image types
  private avatarValidation: ValidationOptions = {
    maxSizeInBytes: 2 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  };

  constructor(storageService: StorageService) {
    this.storageService = storageService;
  }

  /**
   * Uploads an avatar image for a user.
   * @param file The avatar image file to upload.
   * @param userId The ID of the user.
   * @returns A promise resolving to the UploadResult.
   */
  async uploadAvatar(file: StorageFile, userId: string): Promise<UploadResult> {
    const path = `avatars/${userId}/`;
    return this.storageService.uploadFile(file, { bucket: 'avatars', path: path, upsert: true }, this.avatarValidation);
  }
}
