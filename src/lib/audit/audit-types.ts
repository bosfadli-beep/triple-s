export type AuditModule =
  | 'AUTH'
  | 'SYSTEM'
  | 'FINANCE'
  | 'STUDENTS'
  | 'TEACHERS'
  | 'AI'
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
  | 'OTHER';
