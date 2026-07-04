import { Role } from '@/lib/permissions/permission-types';
import { buildSidebar, buildQuickActions, buildDashboardCards } from './navigation-builder';

export const NavigationService = {
  getSidebar: (userRole?: Role) => buildSidebar(userRole),
  getQuickActions: (userRole?: Role) => buildQuickActions(userRole),
  getDashboardCards: (userRole?: Role) => buildDashboardCards(userRole),
};
