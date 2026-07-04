import { AuditLogEntry, CreateAuditLogDTO } from './audit-models';
import { AuditAction, AuditModule } from './audit-types';

/**
 * In-memory storage for audit logs since database schema is strictly locked
 * and there is no audit table in the schema.
 */
const auditLogsStorage: AuditLogEntry[] = [];

/**
 * AuditService provides reusable methods to log system events.
 * Currently, logs are kept in-memory and printed to console for observability
 * to avoid database schema errors.
 */
export class AuditService {
  /**
   * Generic logging method
   */
  static async log(dto: CreateAuditLogDTO): Promise<AuditLogEntry> {
    const newLog: AuditLogEntry = {
      id: crypto.randomUUID(),
      createdAt: new Date(),
      ...dto,
    };

    // Store in-memory
    auditLogsStorage.push(newLog);

    // Output for observability
    console.log(`[AUDIT] ${newLog.createdAt.toISOString()} | [${newLog.module}] ${newLog.action}: ${newLog.description}`);

    return newLog;
  }

  /**
   * Helper for Login/Auth events
   */
  static async logLogin(userId: string, success: boolean, ipAddress?: string, userAgent?: string): Promise<AuditLogEntry> {
    return this.log({
      module: 'AUTH',
      action: 'LOGIN',
      userId,
      description: `User login ${success ? 'successful' : 'failed'}`,
      metadata: { success },
      ipAddress,
      userAgent,
    });
  }

  /**
   * Helper for CRUD operations
   */
  static async logCrud(module: AuditModule, action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE', userId: string, description: string, resourceId?: string, metadata?: Record<string, any>): Promise<AuditLogEntry> {
    return this.log({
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
  static async logFinance(userId: string, action: AuditAction, description: string, amount?: number, metadata?: Record<string, any>): Promise<AuditLogEntry> {
    return this.log({
      module: 'FINANCE',
      action,
      userId,
      description,
      metadata: { ...metadata, amount },
    });
  }

  /**
   * Helper for Students events
   */
  static async logStudent(userId: string, action: AuditAction, description: string, studentId?: string, metadata?: Record<string, any>): Promise<AuditLogEntry> {
    return this.log({
      module: 'STUDENTS',
      action,
      userId,
      description,
      metadata: { ...metadata, studentId },
    });
  }

  /**
   * Helper for Teachers events
   */
  static async logTeacher(userId: string, action: AuditAction, description: string, teacherId?: string, metadata?: Record<string, any>): Promise<AuditLogEntry> {
    return this.log({
      module: 'TEACHERS',
      action,
      userId,
      description,
      metadata: { ...metadata, teacherId },
    });
  }

  /**
   * Helper for AI events
   */
  static async logAi(userId: string, action: 'GENERATE' | 'PROCESS', description: string, metadata?: Record<string, any>): Promise<AuditLogEntry> {
    return this.log({
      module: 'AI',
      action,
      userId,
      description,
      metadata,
    });
  }

  /**
   * Retrieve all audit logs (for viewing/testing purposes)
   */
  static getLogs(): AuditLogEntry[] {
    return [...auditLogsStorage];
  }
}
