export type AuditModule =
  | 'AUTH'
  | 'SYSTEM'
  | 'CRUD'
  | 'FINANCE'
  | 'ASSESSMENT'
  | 'MYEXAM'
  | 'AI'
  | 'SETTINGS'
  | 'PERMISSIONS'
  | 'UNKNOWN';

export type AuditAction =
  | 'LOGIN'
  | 'LOGOUT'
  | 'CREATE'
  | 'READ'
  | 'UPDATE'
  | 'DELETE'
  | 'GENERATE'
  | 'PROCESS'
  | 'VIEW'
  | 'MODIFY'
  | 'APPROVE'
  | 'REJECT'
  | 'OTHER';

export interface AuditLogEntry {
  id: string;
  module: AuditModule;
  action: AuditAction;
  userId?: string | null;
  description: string;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: Date;
}

export interface CreateAuditLogDTO {
  module: AuditModule;
  action: AuditAction;
  userId?: string | null;
  description: string;
  metadata?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
}
