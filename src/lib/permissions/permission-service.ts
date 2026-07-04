import { ROLES, ACTIONS } from './permission-constants';
import { PERMISSION_MATRIX } from './permission-matrix';
import {
  hasPermission,
  canView,
  canCreate,
  canEdit,
  canDelete,
  canApprove,
  canPublish,
  canExport,
  canImport,
  canPrint,
  canReview,
  canGenerateAI,
} from './permission-checker';

export const PermissionService = {
  ROLES,
  ACTIONS,
  MATRIX: PERMISSION_MATRIX,
  hasPermission,
  canView,
  canCreate,
  canEdit,
  canDelete,
  canApprove,
  canPublish,
  canExport,
  canImport,
  canPrint,
  canReview,
  canGenerateAI,
};
