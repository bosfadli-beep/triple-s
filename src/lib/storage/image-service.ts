import { StorageService } from './storage-service';
import { StorageFile, UploadResult, ValidationOptions } from './storage-types';

export class ImageService {
  private storageService: StorageService;

  // Default image validation: Max 5MB, common image types
  private defaultValidation: ValidationOptions = {
    maxSizeInBytes: 5 * 1024 * 1024,
    allowedMimeTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml'],
  };

  constructor(storageService: StorageService) {
    this.storageService = storageService;
  }

  /**
   * Uploads an image with default or custom validation.
   * @param file The image file to upload.
   * @param bucket The destination bucket.
   * @param path The optional path inside the bucket.
   * @param customValidation Optional custom validation rules.
   * @returns A promise resolving to the UploadResult.
   */
  async uploadImage(
    file: StorageFile,
    bucket: string,
    path?: string,
    customValidation?: ValidationOptions
  ): Promise<UploadResult> {
    const validation = { ...this.defaultValidation, ...customValidation };
    return this.storageService.uploadFile(file, { bucket, path, upsert: true }, validation);
  }

  async uploadStudentPhoto(file: StorageFile, studentId: string): Promise<UploadResult> {
    const path = `students/${studentId}/`;
    return this.uploadImage(file, 'photos', path);
  }

  async uploadTeacherPhoto(file: StorageFile, teacherId: string): Promise<UploadResult> {
    const path = `teachers/${teacherId}/`;
    return this.uploadImage(file, 'photos', path);
  }

  async uploadSchoolLogo(file: StorageFile): Promise<UploadResult> {
    // School logo might need stricter or different validation, using defaults for now
    return this.uploadImage(file, 'public-assets', 'school-logo/');
  }

  async uploadSignature(file: StorageFile, userId: string): Promise<UploadResult> {
    // Signatures are usually smaller and PNG for transparency
    const signatureValidation: ValidationOptions = {
      maxSizeInBytes: 2 * 1024 * 1024, // 2MB max
      allowedMimeTypes: ['image/png', 'image/svg+xml'],
    };
    const path = `signatures/${userId}/`;
    return this.uploadImage(file, 'secure-documents', path, signatureValidation);
  }
}
