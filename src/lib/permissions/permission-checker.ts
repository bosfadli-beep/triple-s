import { Role, Action } from './permission-types';
import { ACTIONS } from './permission-constants';
import { PERMISSION_MATRIX } from './permission-matrix';

export const hasPermission = (role: Role | null | undefined, action: Action): boolean => {
  if (!role) return false;

  const rolePermissions = PERMISSION_MATRIX[role];
  if (!rolePermissions) return false;

  return rolePermissions.includes(action);
};

export const canView = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.VIEW);
};

export const canCreate = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.CREATE);
};

export const canEdit = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.EDIT);
};

export const canDelete = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.DELETE);
};

export const canApprove = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.APPROVE);
};

export const canPublish = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.PUBLISH);
};

export const canExport = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.EXPORT);
};

export const canImport = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.IMPORT);
};

export const canPrint = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.PRINT);
};

export const canReview = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.REVIEW);
};

export const canGenerateAI = (role: Role | null | undefined): boolean => {
  return hasPermission(role, ACTIONS.GENERATE_AI);
};
