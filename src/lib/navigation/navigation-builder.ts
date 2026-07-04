import { NavigationItem, QuickAction, DashboardCard, BaseNavigationNode } from './navigation-types';
import { SIDEBAR_REGISTRY, QUICK_ACTIONS_REGISTRY, DASHBOARD_CARDS_REGISTRY } from './navigation-registry';
import { Role } from '@/lib/permissions/permission-types';
import { PermissionService } from '@/lib/permissions/permission-service';
import { isFeatureVisible } from '@/lib/features/feature-service';

/**
 * Core evaluation function to determine if a node is accessible.
 */
function isNodeAccessible(node: BaseNavigationNode, userRole?: Role): boolean {
  // 1. Feature Toggle Check
  if (node.featureModule && !isFeatureVisible(node.featureModule)) {
    return false;
  }

  // If no userRole is provided, we can only show nodes that don't require roles/permissions
  if (!userRole) {
     return (!node.roles || node.roles.length === 0) && (!node.permissions || node.permissions.length === 0);
  }

  // 2. Role Check
  if (node.roles && node.roles.length > 0) {
    if (!node.roles.includes(userRole)) {
      return false;
    }
  }

  // 3. Permission Check
  if (node.permissions && node.permissions.length > 0) {
    for (const permission of node.permissions) {
      if (!PermissionService.hasPermission(userRole, permission)) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Builds the sidebar navigation by evaluating accessibility and traversing children.
 */
export function buildSidebar(userRole?: Role): NavigationItem[] {
  function filterItems(items: NavigationItem[]): NavigationItem[] {
    return items
      .filter((item) => isNodeAccessible(item, userRole))
      .map((item) => {
        // If the item has children, recursively filter them
        if (item.children && item.children.length > 0) {
          const filteredChildren = filterItems(item.children);
          // Only return the item if it still has children (or is just a top-level link)
          return { ...item, children: filteredChildren };
        }
        return item;
      })
      // Optional: Filter out empty parent nodes (nodes with children property but no visible children)
      // If a parent was supposed to have children but all got filtered out, we might want to hide it
      // unless it also has its own valid href.
      .filter(item => {
        if (item.children !== undefined && item.children.length === 0 && !item.href) {
            return false;
        }
        return true;
      });
  }

  return filterItems(SIDEBAR_REGISTRY);
}

/**
 * Builds the quick actions list by evaluating accessibility.
 */
export function buildQuickActions(userRole?: Role): QuickAction[] {
  return QUICK_ACTIONS_REGISTRY.filter((action) => isNodeAccessible(action, userRole));
}

/**
 * Builds the dashboard cards list by evaluating accessibility.
 */
export function buildDashboardCards(userRole?: Role): DashboardCard[] {
  return DASHBOARD_CARDS_REGISTRY.filter((card) => isNodeAccessible(card, userRole));
}
