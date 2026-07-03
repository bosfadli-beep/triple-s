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
  ChevronDown,
  Layers,
  Users,
  BookMarked,
  DoorOpen,
  Cpu,
  Bot,
  MessageSquare,
  Activity
} from "lucide-react";
import { useState } from "react";

export default function AppSidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [academicOpen, setAcademicOpen] = useState(true);
  const [aiOpen, setAiOpen] = useState(false);

  const isAcademicActive = pathname.startsWith("/academic");
  const isAiActive = pathname.startsWith("/ai");

  return (
    <aside
      className={`bg-sd-primary text-white h-screen transition-all duration-300 ease-in-out flex flex-col border-r border-white/10 shrink-0 z-20 shadow-xl ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-white/10 shrink-0 bg-white/5">
        <div className={`flex items-center gap-3 overflow-hidden transition-all duration-300 ${isCollapsed ? "justify-center w-full" : ""}`}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sd-accent to-[#b88c3a] flex items-center justify-center shrink-0 shadow-md">
            <School className="w-5 h-5 text-white" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col whitespace-nowrap animate-in fade-in duration-300">
              <span className="font-bold text-lg leading-none tracking-tight">Triple S</span>
              <span className="text-[10px] text-white/60 font-semibold uppercase tracking-wider mt-0.5">SD Presiden</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-6 px-3 custom-scrollbar space-y-6">

        {/* Main Section */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-3 text-xs font-bold text-white/40 uppercase tracking-widest">
              Overview
            </div>
          )}
          <nav className="space-y-1">
            <Link
              href="/dashboard"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                pathname === "/dashboard"
                  ? "bg-sd-accent/20 text-sd-accent"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
              title={isCollapsed ? "Dashboard" : undefined}
            >
              <LayoutDashboard className={`w-5 h-5 shrink-0 transition-colors ${pathname === "/dashboard" ? "text-sd-accent" : "text-white/50 group-hover:text-white"}`} />
              {!isCollapsed && <span className="font-medium text-sm">Dashboard</span>}
            </Link>
          </nav>
        </div>

        {/* Management Section */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-3 text-xs font-bold text-white/40 uppercase tracking-widest mt-6">
              Management
            </div>
          )}
          <nav className="space-y-1">
            {/* Academic Collapsible */}
            <div>
              <button
                onClick={() => {
                  if (isCollapsed) setIsCollapsed(false);
                  setAcademicOpen(!academicOpen);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group ${
                  isAcademicActive && !academicOpen && !isCollapsed
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
                title={isCollapsed ? "Academic" : undefined}
              >
                <div className="flex items-center gap-3">
                  <BookOpen className={`w-5 h-5 shrink-0 transition-colors ${isAcademicActive ? "text-white" : "text-white/50 group-hover:text-white"}`} />
                  {!isCollapsed && <span className="font-medium text-sm">Academic</span>}
                </div>
                {!isCollapsed && (
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 text-white/40 ${academicOpen ? "rotate-180" : ""}`} />
                )}
              </button>

              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${academicOpen && !isCollapsed ? "max-h-64 opacity-100" : "max-h-0 opacity-0"}`}>
                <div className="pl-11 pr-3 py-2 space-y-1 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                  <Link
                    href="/academic/levels"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/academic/levels") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Layers className="w-4 h-4" /> Levels
                  </Link>
                  <Link
                    href="/academic/teachers"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/academic/teachers") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Users className="w-4 h-4" /> Teachers
                  </Link>
                  <Link
                    href="/academic/subjects"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/academic/subjects") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <BookMarked className="w-4 h-4" /> Subjects
                  </Link>
                  <Link
                    href="/academic/classrooms"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/academic/classrooms") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <DoorOpen className="w-4 h-4" /> Classrooms
                  </Link>
                </div>
              </div>
            </div>

            <Link
              href="/students"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                pathname.startsWith("/students")
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
              title={isCollapsed ? "Students" : undefined}
            >
              <GraduationCap className={`w-5 h-5 shrink-0 transition-colors ${pathname.startsWith("/students") ? "text-white" : "text-white/50 group-hover:text-white"}`} />
              {!isCollapsed && <span className="font-medium text-sm">Students</span>}
            </Link>
          </nav>
        </div>

        {/* MyExam Section */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-3 text-xs font-bold text-white/40 uppercase tracking-widest mt-6">
              MyExam
            </div>
          )}
          <nav className="space-y-1">
            <Link
              href="/myexam/question-bank"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                pathname.startsWith("/myexam/question-bank")
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
              title={isCollapsed ? "Question Bank" : undefined}
            >
              <FileEdit className={`w-5 h-5 shrink-0 transition-colors ${pathname.startsWith("/myexam/question-bank") ? "text-white" : "text-white/50 group-hover:text-white"}`} />
              {!isCollapsed && <span className="font-medium text-sm">Question Bank</span>}
            </Link>
          </nav>
        </div>

        {/* AI Center Section */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-3 text-xs font-bold text-white/40 uppercase tracking-widest mt-6">
              AI Center
            </div>
          )}
          <nav className="space-y-1">
            <div>
              <button
                onClick={() => {
                  if (isCollapsed) setIsCollapsed(false);
                  setAiOpen(!aiOpen);
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group ${
                  isAiActive && !aiOpen && !isCollapsed
                    ? "bg-white/10 text-white"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
                title={isCollapsed ? "AI Center" : undefined}
              >
                <div className="flex items-center gap-3">
                  <Cpu className={`w-5 h-5 shrink-0 transition-colors ${isAiActive ? "text-white" : "text-white/50 group-hover:text-white"}`} />
                  {!isCollapsed && <span className="font-medium text-sm">AI Tools</span>}
                </div>
                {!isCollapsed && (
                  <ChevronDown className={`w-4 h-4 transition-transform duration-200 text-white/40 ${aiOpen ? "rotate-180" : ""}`} />
                )}
              </button>

              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${aiOpen && !isCollapsed ? "max-h-64 opacity-100" : "max-h-0 opacity-0"}`}>
                <div className="pl-11 pr-3 py-2 space-y-1 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                  <Link
                    href="/ai"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname === "/ai" ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Activity className="w-4 h-4" /> Dashboard
                  </Link>
                  <Link
                    href="/ai/prompts"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/ai/prompts") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" /> Prompts
                  </Link>
                  <Link
                    href="/ai/jobs"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/ai/jobs") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Activity className="w-4 h-4" /> Job History
                  </Link>
                  <Link
                    href="/ai/providers"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/ai/providers") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Bot className="w-4 h-4" /> Providers
                  </Link>
                  <Link
                    href="/ai/settings"
                    className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                      pathname.startsWith("/ai/settings") ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                </div>
              </div>
            </div>
          </nav>
        </div>

        {/* Operations Section */}
        <div>
          {!isCollapsed && (
            <div className="px-3 mb-3 text-xs font-bold text-white/40 uppercase tracking-widest mt-6">
              Operations
            </div>
          )}
          <nav className="space-y-1">
            {[
              { label: "Attendance", href: "/academic/attendance", icon: CalendarDays },
              { label: "Assessment", href: "/academic/assessments", icon: FileEdit },
              { label: "Finance", href: "/finance", icon: Wallet },
              { label: "Reports", href: "/reports", icon: BarChart3 },
            ].map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                  pathname.startsWith(item.href) && item.href !== '#'
                    ? "bg-white/15 text-white shadow-sm"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <item.icon className={`w-5 h-5 shrink-0 transition-colors ${pathname.startsWith(item.href) && item.href !== '#' ? "text-white" : "text-white/50 group-hover:text-white"}`} />
                {!isCollapsed && <span className="font-medium text-sm">{item.label}</span>}
              </Link>
            ))}
          </nav>
        </div>

      </div>

      <div className="p-4 border-t border-white/10 shrink-0 bg-white/5">
        <div className="space-y-2">
          {!isCollapsed && (
            <Link
              href="/settings"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group w-full ${
                pathname.startsWith("/settings")
                  ? "bg-white/15 text-white shadow-sm"
                  : "text-white/70 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Settings className={`w-5 h-5 shrink-0 transition-colors ${pathname.startsWith("/settings") ? "text-white" : "text-white/50 group-hover:text-white"}`} />
              <span className="font-medium text-sm">Settings</span>
            </Link>
          )}
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="w-full flex items-center justify-center p-2.5 rounded-lg text-white/50 hover:bg-white/10 hover:text-white transition-all group"
          >
            {isCollapsed ? <ChevronRight className="w-5 h-5 group-hover:scale-110 transition-transform" /> : <ChevronLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />}
          </button>
        </div>
      </div>
    </aside>
  );
}