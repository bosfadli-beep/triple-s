import { AuditLogEntry, CreateAuditLogDTO } from './audit-types';

/**
 * In-memory storage for audit logs since database schema is strictly locked
 * and there is no audit table in the schema.
 */
const auditLogsStorage: AuditLogEntry[] = [];

/**
 * AuditLogger handles the underlying storage and console output for logs.
 */
export class AuditLogger {
  /**
   * Appends a new log entry to the in-memory array and prints it.
   */
  static log(dto: CreateAuditLogDTO): AuditLogEntry {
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
   * Retrieves all logs.
   */
  static getLogs(): AuditLogEntry[] {
    return [...auditLogsStorage];
  }
}
