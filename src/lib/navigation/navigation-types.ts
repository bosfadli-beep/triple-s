import { Role, Action } from '@/lib/permissions/permission-types';
import { FeatureModule } from '@/lib/features/feature-types';

export interface BaseNavigationNode {
  id: string;
  title: string;
  href?: string;
  icon?: string; // Optional icon name/identifier

  // Access Control
  roles?: Role[]; // Array of roles allowed to view this item
  permissions?: Action[]; // Array of permissions required to view this item
  featureModule?: FeatureModule; // Feature toggle requirement
}

export interface NavigationItem extends BaseNavigationNode {
  children?: NavigationItem[];
  isExternal?: boolean;
}

export interface QuickAction extends BaseNavigationNode {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost'; // UI style guidance
  onClick?: () => void; // Optional client-side handler
}

export interface DashboardCard extends BaseNavigationNode {
  description?: string;
  metric?: string; // A key to fetch a specific metric, or static text
  trend?: {
    value: number;
    label: string;
    isPositive: boolean;
  };
}
