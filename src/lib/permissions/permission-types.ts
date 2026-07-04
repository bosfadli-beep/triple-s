import { ROLES, ACTIONS } from './permission-constants';

export type Role = typeof ROLES[keyof typeof ROLES];
export type Action = typeof ACTIONS[keyof typeof ACTIONS];

export type PermissionMatrixType = {
  [K in Role]: Action[];
};
