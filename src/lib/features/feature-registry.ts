import { FeatureModule, FeatureConfig } from "./feature-types";

export const featureRegistry: Record<FeatureModule, FeatureConfig> = {
  [FeatureModule.DASHBOARD]: { state: "enabled", description: "Dashboard module" },
  [FeatureModule.ACADEMIC]: { state: "enabled", description: "Academic management module" },
  [FeatureModule.STUDENTS]: { state: "enabled", description: "Students management module" },
  [FeatureModule.TEACHERS]: { state: "enabled", description: "Teachers management module" },
  [FeatureModule.FINANCE]: { state: "enabled", description: "Finance and billing module" },
  [FeatureModule.COMMUNICATIONS]: { state: "enabled", description: "Communications module" },
  [FeatureModule.REPORTS]: { state: "enabled", description: "Reporting module" },
  [FeatureModule.AI_CENTER]: { state: "enabled", description: "AI Center features" },
  [FeatureModule.MYEXAM]: { state: "enabled", description: "MyExam assessment module" },
  [FeatureModule.ATTENDANCE]: { state: "enabled", description: "Attendance tracking module" },
  [FeatureModule.LIBRARY]: { state: "enabled", description: "Library management module" },
  [FeatureModule.ADMISSIONS]: { state: "enabled", description: "Admissions module" },
  [FeatureModule.PARENT_PORTAL]: { state: "enabled", description: "Parent Portal access" },
  [FeatureModule.SETTINGS]: { state: "enabled", description: "System Settings" },
  [FeatureModule.ADMINISTRATION]: { state: "enabled", description: "Administration module" },
  [FeatureModule.STUDENT_AFFAIRS]: { state: "enabled", description: "Student Affairs module" },
};
