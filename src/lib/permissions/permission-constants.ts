export const ROLES = {
  SUPER_ADMIN: 'Super Admin',
  PRINCIPAL: 'Principal',
  VICE_PRINCIPAL: 'Vice Principal',
  CURRICULUM: 'Curriculum',
  STUDENT_AFFAIRS: 'Student Affairs',
  FINANCE: 'Finance',
  MARKETING: 'Marketing',
  TEACHER: 'Teacher',
  HOMEROOM_TEACHER: 'Homeroom Teacher',
  PARENT: 'Parent',
  STUDENT: 'Student',
} as const;

export const ACTIONS = {
  VIEW: 'View',
  CREATE: 'Create',
  EDIT: 'Edit',
  DELETE: 'Delete',
  APPROVE: 'Approve',
  PUBLISH: 'Publish',
  EXPORT: 'Export',
  IMPORT: 'Import',
  PRINT: 'Print',
  REVIEW: 'Review',
  GENERATE_AI: 'Generate AI',
} as const;
