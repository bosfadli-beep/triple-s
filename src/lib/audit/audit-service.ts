import { AuditLogger } from './audit-logger';
import { AuditLogEntry, AuditModule, AuditAction, CreateAuditLogDTO } from './audit-types';
import { AUDIT_EVENTS } from './audit-events';

/**
 * AuditService provides reusable methods to log system events for specific modules.
 */
export class AuditService {
  /**
   * Generic logging method
   */
  static log(dto: CreateAuditLogDTO): AuditLogEntry {
    return AuditLogger.log(dto);
  }

  /**
   * Helper for Auth events
   */
  static logAuth(userId: string | null, action: 'LOGIN' | 'LOGOUT', success: boolean, ipAddress?: string, userAgent?: string): AuditLogEntry {
    const description = action === 'LOGIN'
      ? (success ? AUDIT_EVENTS.AUTH.LOGIN_SUCCESS : AUDIT_EVENTS.AUTH.LOGIN_FAILED)
      : AUDIT_EVENTS.AUTH.LOGOUT;

    return AuditLogger.log({
      module: 'AUTH',
      action,
      userId,
      description,
      metadata: { success },
      ipAddress,
      userAgent,
    });
  }

  /**
   * Helper for generic CRUD operations
   */
  static logCrud(module: AuditModule, action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE', userId: string, description: string, resourceId?: string, metadata?: Record<string, unknown>): AuditLogEntry {
    return AuditLogger.log({
      module,
      action,
      userId,
      description,
      metadata: { ...metadata, resourceId },
    });
  }

  /**
   * Helper for Finance events
   */
  static logFinance(userId: string, action: AuditAction, description: string, amount?: number, metadata?: Record<string, unknown>): AuditLogEntry {
    return AuditLogger.log({
      module: 'FINANCE',
      action,
      userId,
      description,
      metadata: { ...metadata, amount },
    });
  }

  /**
   * Helper for Assessment events
   */
  static logAssessment(userId: string, action: AuditAction, description: string, assessmentId?: string, metadata?: Record<string, unknown>): AuditLogEntry {
    return AuditLogger.log({
      module: 'ASSESSMENT',
      action,
      userId,
      description,
      metadata: { ...metadata, assessmentId },
    });
  }

  /**
   * Helper for MyExam events
   */
  static logMyExam(userId: string, action: AuditAction, description: string, examId?: string, metadata?: Record<string, unknown>): AuditLogEntry {
    return AuditLogger.log({
      module: 'MYEXAM',
      action,
      userId,
      description,
      metadata: { ...metadata, examId },
    });
  }

  /**
   * Helper for AI events
   */
  static logAi(userId: string, action: 'GENERATE' | 'PROCESS', description: string, metadata?: Record<string, unknown>): AuditLogEntry {
    return AuditLogger.log({
      module: 'AI',
      action,
      userId,
      description,
      metadata,
    });
  }

  /**
   * Helper for Settings events
   */
  static logSettings(userId: string, action: AuditAction, description: string, metadata?: Record<string, unknown>): AuditLogEntry {
    return AuditLogger.log({
      module: 'SETTINGS',
      action,
      userId,
      description,
      metadata,
    });
  }

  /**
   * Helper for Permissions events
   */
  static logPermissions(userId: string, action: AuditAction, description: string, targetUserId?: string, metadata?: Record<string, unknown>): AuditLogEntry {
    return AuditLogger.log({
      module: 'PERMISSIONS',
      action,
      userId,
      description,
      metadata: { ...metadata, targetUserId },
    });
  }

  /**
   * Retrieve all audit logs (for viewing/testing purposes)
   */
  static getLogs(): AuditLogEntry[] {
    return AuditLogger.getLogs();
  }
}
