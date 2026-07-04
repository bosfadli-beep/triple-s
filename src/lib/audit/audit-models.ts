import { AuditAction, AuditModule } from './audit-types';

export interface AuditLogEntry {
  id: string;
  module: AuditModule;
  action: AuditAction;
  userId?: string | null;
  description: string;
  metadata?: Record<string, any> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

export interface CreateAuditLogDTO {
  module: AuditModule;
  action: AuditAction;
  userId?: string | null;
  description: string;
  metadata?: Record<string, any> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}
