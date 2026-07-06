export type FeatureState = "enabled" | "maintenance" | "disabled";

export enum FeatureModule {
  DASHBOARD = "dashboard",
  ACADEMIC = "academic",
  STUDENTS = "students",
  TEACHERS = "teachers",
  FINANCE = "finance",
  COMMUNICATIONS = "communications",
  REPORTS = "reports",
  AI_CENTER = "ai_center",
  MYEXAM = "myexam",
  ATTENDANCE = "attendance",
  LIBRARY = "library",
  ADMISSIONS = "admissions",
  PARENT_PORTAL = "parent_portal",
  SETTINGS = "settings",
  ADMINISTRATION = "administration",
  STUDENT_AFFAIRS = "student_affairs",
}

export interface FeatureConfig {
  state: FeatureState;
  description?: string;
}
