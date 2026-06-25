"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  BookOpen,
  CalendarDays,
  FileEdit,
  BarChart3,
  Wallet,
  Brain,
  Target,
  ChevronLeft,
  ChevronRight,
  School
} from "lucide-react";
import { useState } from "react";

export default function AppSidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);

  const navItems = [
    { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { label: "Students", href: "/students", icon: GraduationCap },
    { label: "Teachers", href: "#", icon: Users },
    { label: "Academic", href: "#", icon: BookOpen },
    { label: "Attendance", href: "#", icon: CalendarDays },
    { label: "Assessment", href: "#", icon: FileEdit },
    { label: "Reports", href: "#", icon: BarChart3 },
    { label: "Finance", href: "#", icon: Wallet },
    { label: "MyExam", href: "#", icon: Brain },
    { label: "PPDB", href: "#", icon: Target },
  ];

  return (
    <aside
      className={`bg-sd-primary text-white min-h-screen transition-all duration-300 flex flex-col border-r border-sd-primary/20 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      <div className="p-6 flex items-center justify-between border-b border-white/10">
        <div className={`flex items-center gap-3 overflow-hidden ${isCollapsed ? "justify-center" : ""}`}>
          <div className="w-8 h-8 rounded bg-sd-accent flex items-center justify-center shrink-0">
            <School className="w-5 h-5 text-sd-primary" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col whitespace-nowrap">
              <span className="font-bold text-lg leading-tight tracking-tight">Triple S</span>
              <span className="text-xs text-white/70 font-medium">SD Presiden</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar">
        {!isCollapsed && (
          <div className="px-3 mb-2 text-xs font-semibold text-white/50 uppercase tracking-wider">
            Menu
          </div>
        )}
        <nav className="space-y-1">
          {navItems.map((item) => {
            const isActive = pathname.startsWith(item.href) && item.href !== "#";
            return (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
                  isActive
                    ? "bg-white/15 text-white"
                    : "text-white/70 hover:bg-white/5 hover:text-white"
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 shrink-0 ${isActive ? "text-sd-accent" : "text-white/60 group-hover:text-white/90"}`} />
                {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10">
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="w-full flex items-center justify-center p-2 rounded-lg text-white/70 hover:bg-white/5 hover:text-white transition-colors"
        >
          {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
        </button>
      </div>
    </aside>
  );
}