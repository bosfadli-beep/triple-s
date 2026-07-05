import { NavigationItem, QuickAction, DashboardCard } from './navigation-types';
import { ROLES, ACTIONS } from '@/lib/permissions/permission-constants';
import { FeatureModule } from '@/lib/features/feature-types';

export const SIDEBAR_REGISTRY: NavigationItem[] = [
  {
    id: 'dashboard',
    title: 'Dashboard',
    href: '/dashboard',
    icon: 'LayoutDashboard',
    featureModule: FeatureModule.DASHBOARD,
  },
  {
    id: 'academic',
    title: 'Academic',
    icon: 'GraduationCap',
    featureModule: FeatureModule.ACADEMIC,
    children: [
      {
        id: 'academic-calendar',
        title: 'Calendar',
        href: '/academic/calendar',
      },
      {
        id: 'academic-classes',
        title: 'Classes',
        href: '/academic/classes',
        roles: [ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.TEACHER, ROLES.HOMEROOM_TEACHER],
      }
    ],
  },
  {
    id: 'students',
    title: 'Students',
    href: '/students',
    icon: 'Users',
    featureModule: FeatureModule.STUDENTS,
    roles: [ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.TEACHER, ROLES.HOMEROOM_TEACHER, ROLES.STUDENT_AFFAIRS],
  },
  {
    id: 'teachers',
    title: 'Teachers',
    href: '/teachers',
    icon: 'UserCog',
    featureModule: FeatureModule.TEACHERS,
    roles: [ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL],
  },
  {
    id: 'finance',
    title: 'Finance',
    icon: 'Wallet',
    featureModule: FeatureModule.FINANCE,
    roles: [ROLES.SUPER_ADMIN, ROLES.FINANCE, ROLES.PRINCIPAL],
    children: [
      {
        id: 'finance-hub',
        title: 'Finance Hub',
        href: '/finance',
      },
      {
        id: 'finance-payments',
        title: 'Payments',
        href: '/finance/payments',
      }
    ]
  },
  {
    id: 'reports',
    title: 'Reports',
    href: '/reports',
    icon: 'FileBarChart',
    featureModule: FeatureModule.REPORTS,
    roles: [ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.VICE_PRINCIPAL, ROLES.FINANCE, ROLES.STUDENT_AFFAIRS],
  },
  {
    id: 'myexam',
    title: 'MyExam',
    href: '/myexam',
    children: [
      {
        id: 'myexam-question-bank',
        title: 'Question Bank',
        href: '/myexam/question-bank',
      },
      {
        id: 'myexam-assessment-sync',
        title: 'Assessment Sync',
        href: '/myexam/assessment-sync',
      }
    ],
    icon: 'BookOpenCheck',
    featureModule: FeatureModule.MYEXAM,
  },
  {
    id: 'ai-center',
    title: 'AI Center',
    href: '/ai-center',
    icon: 'Sparkles',
    featureModule: FeatureModule.AI_CENTER,
    permissions: [ACTIONS.GENERATE_AI],
  },
  {
    id: 'settings',
    title: 'Settings',
    href: '/settings',
    icon: 'Settings',
    featureModule: FeatureModule.SETTINGS,
    roles: [ROLES.SUPER_ADMIN],
  },
  {
    id: 'parent',
    title: 'Parent Portal',
    href: '/parent',
    icon: 'Users',
    featureModule: FeatureModule.PARENT_PORTAL,
    roles: [ROLES.SUPER_ADMIN, ROLES.PARENT],
  }
];

export const QUICK_ACTIONS_REGISTRY: QuickAction[] = [
  {
    id: 'quick-add-student',
    title: 'Add Student',
    href: '/students/new',
    icon: 'UserPlus',
    featureModule: FeatureModule.STUDENTS,
    roles: [ROLES.SUPER_ADMIN, ROLES.STUDENT_AFFAIRS],
    permissions: [ACTIONS.CREATE],
    variant: 'primary',
  },
  {
    id: 'quick-create-invoice',
    title: 'Create Invoice',
    href: '/finance/invoices/new',
    icon: 'Receipt',
    featureModule: FeatureModule.FINANCE,
    roles: [ROLES.SUPER_ADMIN, ROLES.FINANCE],
    permissions: [ACTIONS.CREATE],
    variant: 'outline',
  },
  {
    id: 'quick-create-exam',
    title: 'Create Exam',
    href: '/myexam/new',
    icon: 'FileSignature',
    featureModule: FeatureModule.MYEXAM,
    roles: [ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.CURRICULUM],
    permissions: [ACTIONS.CREATE],
    variant: 'outline',
  },
];

export const DASHBOARD_CARDS_REGISTRY: DashboardCard[] = [
  {
    id: 'card-total-students',
    title: 'Total Students',
    href: '/students',
    icon: 'Users',
    featureModule: FeatureModule.STUDENTS,
    description: 'Active students across all grades',
    roles: [ROLES.SUPER_ADMIN, ROLES.PRINCIPAL, ROLES.STUDENT_AFFAIRS],
  },
  {
    id: 'card-revenue',
    title: 'Monthly Revenue',
    href: '/finance',
    icon: 'CircleDollarSign',
    featureModule: FeatureModule.FINANCE,
    description: 'Total revenue this month',
    roles: [ROLES.SUPER_ADMIN, ROLES.FINANCE, ROLES.PRINCIPAL],
  },
  {
    id: 'card-active-exams',
    title: 'Active Exams',
    href: '/myexam/active',
    icon: 'Activity',
    featureModule: FeatureModule.MYEXAM,
    description: 'Exams currently in progress',
    roles: [ROLES.SUPER_ADMIN, ROLES.TEACHER, ROLES.PRINCIPAL],
  }
];
