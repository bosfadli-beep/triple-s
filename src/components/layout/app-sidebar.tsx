"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  CalendarDays,
  FileEdit,
  BarChart3,
  Wallet,
  Settings,
  ChevronLeft,
  ChevronRight,
  School,
  ChevronDown
} from "lucide-react";
import { useState } from "react";

export default function AppSidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(true);

  const isAcademicActive = pathname.startsWith("/academic");

  return (
    <aside
      className={`bg-sd-primary text-white h-screen transition-all duration-300 flex flex-col border-r border-sd-primary/20 shrink-0 ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      <div className="p-6 flex items-center justify-between border-b border-white/10 shrink-0">
        <div className={`flex items-center gap-3 overflow-hidden ${isCollapsed ? "justify-center w-full" : ""}`}>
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
          {/* Dashboard */}
          <Link
            href="/dashboard"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
              pathname === "/dashboard"
                ? "bg-white/15 text-white"
                : "text-white/70 hover:bg-white/5 hover:text-white"
            }`}
            title={isCollapsed ? "Dashboard" : undefined}
          >
            <LayoutDashboard className={`w-5 h-5 shrink-0 ${pathname === "/dashboard" ? "text-sd-accent" : "text-white/60 group-hover:text-white/90"}`} />
            {!isCollapsed && <span className="font-medium text-sm">Dashboard</span>}
          </Link>

          {/* Academic Collapsible */}
          <div>
            <button
              onClick={() => {
                if (isCollapsed) setIsCollapsed(false);
                setAcademicOpen(!academicOpen);
              }}
              className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-colors group ${
                isAcademicActive && !academicOpen
                  ? "bg-white/10 text-white"
                  : "text-white/70 hover:bg-white/5 hover:text-white"
              }`}
              title={isCollapsed ? "Academic" : undefined}
            >
              <div className="flex items-center gap-3">
                <BookOpen className={`w-5 h-5 shrink-0 ${isAcademicActive ? "text-sd-accent" : "text-white/60 group-hover:text-white/90"}`} />
                {!isCollapsed && <span className="font-medium text-sm">Academic</span>}
              </div>
              {!isCollapsed && (
                <ChevronDown className={`w-4 h-4 transition-transform ${academicOpen ? "rotate-180" : ""}`} />
              )}
            </button>

            {!isCollapsed && academicOpen && (
              <div className="pl-11 pr-3 py-1 space-y-1">
                <Link
                  href="/academic/levels"
                  className={`block px-3 py-2 text-sm rounded-md transition-colors ${
                    pathname.startsWith("/academic/levels") ? "bg-white/15 text-white font-medium" : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Levels
                </Link>
                <Link
                  href="/academic/teachers"
                  className={`block px-3 py-2 text-sm rounded-md transition-colors ${
                    pathname.startsWith("/academic/teachers") ? "bg-white/15 text-white font-medium" : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Teachers
                </Link>
                <Link
                  href="/academic/subjects"
                  className={`block px-3 py-2 text-sm rounded-md transition-colors ${
                    pathname.startsWith("/academic/subjects") ? "bg-white/15 text-white font-medium" : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Subjects
                </Link>
                <Link
                  href="/academic/classrooms"
                  className={`block px-3 py-2 text-sm rounded-md transition-colors ${
                    pathname.startsWith("/academic/classrooms") ? "bg-white/15 text-white font-medium" : "text-white/60 hover:text-white hover:bg-white/5"
                  }`}
                >
                  Classrooms
                </Link>
              </div>
            )}
          </div>

          {/* Students */}
          <Link
            href="/students"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group ${
              pathname.startsWith("/students")
                ? "bg-white/15 text-white"
                : "text-white/70 hover:bg-white/5 hover:text-white"
            }`}
            title={isCollapsed ? "Students" : undefined}
          >
            <GraduationCap className={`w-5 h-5 shrink-0 ${pathname.startsWith("/students") ? "text-sd-accent" : "text-white/60 group-hover:text-white/90"}`} />
            {!isCollapsed && <span className="font-medium text-sm">Students</span>}
          </Link>

          {/* Other Static Navs */}
          {[
            { label: "Attendance", href: "#", icon: CalendarDays },
            { label: "Assessment", href: "#", icon: FileEdit },
            { label: "Finance", href: "#", icon: Wallet },
            { label: "Reports", href: "#", icon: BarChart3 },
            { label: "Settings", href: "#", icon: Settings },
          ].map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors group text-white/70 hover:bg-white/5 hover:text-white"
              title={isCollapsed ? item.label : undefined}
            >
              <item.icon className="w-5 h-5 shrink-0 text-white/60 group-hover:text-white/90" />
              {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
            </Link>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-white/10 shrink-0">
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