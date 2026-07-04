import {
  GraduationCap,
  Wallet,
  CalendarCheck,
  BookOpenCheck,
  Users,
  UserCog,
  LucideIcon
} from "lucide-react";

export interface ReportCategory {
  title: string;
  description: string;
  icon: LucideIcon;
  href: string;
  colorClass: string;
  bgClass: string;
}

export const MockReportsService = {
  getReportCategories: (): ReportCategory[] => {
    return [
      {
        title: "Academic Reports",
        description: "View and generate students' academic performance, report cards, and grading statistics.",
        icon: GraduationCap,
        href: "/reports/academic",
        colorClass: "text-blue-600",
        bgClass: "bg-blue-50"
      },
      {
        title: "Finance Reports",
        description: "Analyze tuition payments, outstanding fees, discounts, and revenue summaries.",
        icon: Wallet,
        href: "/reports/finance",
        colorClass: "text-emerald-600",
        bgClass: "bg-emerald-50"
      },
      {
        title: "Attendance Reports",
        description: "Track daily attendance, tardiness, and absence trends for both students and staff.",
        icon: CalendarCheck,
        href: "/reports/attendance",
        colorClass: "text-amber-600",
        bgClass: "bg-amber-50"
      },
      {
        title: "MyExam Reports",
        description: "Review exam results, question item analysis, and overall assessment metrics.",
        icon: BookOpenCheck,
        href: "/reports/myexam",
        colorClass: "text-indigo-600",
        bgClass: "bg-indigo-50"
      },
      {
        title: "Student Reports",
        description: "Generate comprehensive reports on student demographics, enrollment, and history.",
        icon: Users,
        href: "/reports/students",
        colorClass: "text-purple-600",
        bgClass: "bg-purple-50"
      },
      {
        title: "Teacher Reports",
        description: "Access teacher workloads, class assignments, and performance evaluations.",
        icon: UserCog,
        href: "/reports/teachers",
        colorClass: "text-teal-600",
        bgClass: "bg-teal-50"
      }
    ];
  }
};