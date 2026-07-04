import { StorageService } from './storage-service';
import { StorageFile, UploadResult, ValidationOptions } from './storage-types';

export class DocumentService {
  private storageService: StorageService;

  // Default document validation: Max 10MB, common document types
  private defaultValidation: ValidationOptions = {
    maxSizeInBytes: 10 * 1024 * 1024,
    allowedMimeTypes: [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'text/plain',
      'text/csv'
    ],
  };

  constructor(storageService: StorageService) {
    this.storageService = storageService;
  }

  /**
   * Uploads a document with default or custom validation.
   * @param file The document file to upload.
   * @param bucket The destination bucket.
   * @param path The optional path inside the bucket.
   * @param customValidation Optional custom validation rules.
   * @returns A promise resolving to the UploadResult.
   */
  async uploadDocument(
    file: StorageFile,
    bucket: string,
    path?: string,
    customValidation?: ValidationOptions
  ): Promise<UploadResult> {
    const validation = { ...this.defaultValidation, ...customValidation };
    return this.storageService.uploadFile(file, { bucket, path, upsert: true }, validation);
  }

  async uploadPDF(file: StorageFile, bucket: string, path?: string): Promise<UploadResult> {
    const pdfValidation: ValidationOptions = {
      maxSizeInBytes: 10 * 1024 * 1024,
      allowedMimeTypes: ['application/pdf'],
    };
    return this.uploadDocument(file, bucket, path, pdfValidation);
  }

  async uploadReportCard(file: StorageFile, studentId: string, academicYearId: string): Promise<UploadResult> {
    const path = `report-cards/${academicYearId}/${studentId}/`;
    return this.uploadPDF(file, 'secure-documents', path);
  }

  async uploadAttachment(file: StorageFile, referenceId: string): Promise<UploadResult> {
    const path = `attachments/${referenceId}/`;
    return this.uploadDocument(file, 'documents', path);
  }

  async uploadAIGeneratedFile(file: StorageFile, type: string, referenceId: string): Promise<UploadResult> {
    const path = `ai-generated/${type}/${referenceId}/`;
    return this.uploadDocument(file, 'documents', path);
  }
}
