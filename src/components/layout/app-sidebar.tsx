"use client";

import Link from "next/link";
import Image from "next/image";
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
  ChevronDown,
  Layers,
  Users,
  BookMarked,
  DoorOpen,
  Sparkles,
  BookOpenCheck,
  UserCog,
  Megaphone,
  Building2,
  HeartHandshake,
  MessageSquare,
} from "lucide-react";
import { useState, useEffect } from "react";
import { NavigationService } from "@/lib/navigation/navigation-service";
import { supabase } from "@/lib/supabase-client";
import { Role } from "@/lib/permissions/permission-types";

export default function AppSidebar() {
  const pathname = usePathname();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({});
  const [userRole, setUserRole] = useState<Role | undefined>(undefined);

  useEffect(() => {
    async function fetchRole() {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const { data: rolesData } = await supabase
          .from("user_roles")
          .select("roles(role_name)")
          .eq("user_id", user.id)
          .single();
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        if (rolesData && rolesData.roles && (rolesData.roles as any).role_name) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          setUserRole((rolesData.roles as any).role_name as Role);
        }
      }
    }
    fetchRole();
  }, []);

  const sidebarItems = NavigationService.getSidebar(userRole);

  const toggleGroup = (id: string) => {
    if (isCollapsed) setIsCollapsed(false);
    setOpenGroups(prev => ({...prev, [id]: !prev[id]}));
  };

  const resolveIcon = (iconName?: string) => {
     if (!iconName) return BookOpen;
     // eslint-disable-next-line @typescript-eslint/no-explicit-any
     const icons: Record<string, any> = {
        LayoutDashboard, GraduationCap, BookOpen, CalendarDays, FileEdit, BarChart3, Wallet, Settings, Layers, Users, BookMarked, DoorOpen, Sparkles, BookOpenCheck, UserCog, Megaphone, Building2, HeartHandshake, MessageSquare,
     };
     return icons[iconName] || BookOpen;
  };

  return (
    <aside
      className={`flex flex-col bg-sd-navy text-white transition-all duration-300 ease-in-out border-r border-white/10 shadow-2xl shrink-0 ${
        isCollapsed ? "w-[72px]" : "w-64"
      }`}
    >
      <div className="h-16 flex items-center px-4 border-b border-white/10 shrink-0 bg-white/5 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-sd-navy to-sd-navy-light opacity-50"></div>
        <div className={`flex items-center gap-3 relative z-10 transition-all duration-300 w-full ${isCollapsed ? "justify-center" : ""}`}>
          <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center shrink-0 border border-white/20 shadow-inner">
             <Image src="/school-logo.png" alt="SD Presiden" width={24} height={24} className="opacity-90" />
          </div>
          {!isCollapsed && (
            <div className="flex flex-col min-w-0">
              <span className="font-bold text-sm leading-tight text-white tracking-wide truncate">SD PRESIDEN</span>
              <span className="text-[10px] text-sd-gold font-medium tracking-wider uppercase truncate">Smart School</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto py-4 scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent flex flex-col gap-6">

        <div className="px-3 mb-3 text-xs font-bold text-white/40 uppercase tracking-widest">
          {!isCollapsed && "Navigation"}
        </div>
        <nav className="space-y-1">
          {sidebarItems.map(item => {
             const Icon = resolveIcon(item.icon);
             if (item.children && item.children.length > 0) {
                const isOpen = openGroups[item.id] || false;
                const isActive = pathname.startsWith(item.href || `/${item.id}`);
                return (
                  <div key={item.id}>
                    <button
                      onClick={() => toggleGroup(item.id)}
                      className={`w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all group ${
                        isActive && !isOpen && !isCollapsed
                          ? "bg-white/10 text-white"
                          : "text-white/70 hover:bg-white/10 hover:text-white"
                      }`}
                      title={isCollapsed ? item.title : undefined}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`w-5 h-5 shrink-0 transition-colors ${isActive ? "text-white" : "text-white/50 group-hover:text-white"}`} />
                        {!isCollapsed && <span className="font-medium text-sm">{item.title}</span>}
                      </div>
                      {!isCollapsed && (
                        <ChevronDown className={`w-4 h-4 transition-transform duration-200 text-white/40 ${isOpen ? "rotate-180" : ""}`} />
                      )}
                    </button>
                    <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen && !isCollapsed ? "max-h-96 opacity-100" : "max-h-0 opacity-0"}`}>
                      <div className="pl-11 pr-3 py-2 space-y-1 relative before:absolute before:left-6 before:top-2 before:bottom-2 before:w-px before:bg-white/10">
                        {item.children.map(child => {
                           const isChildActive = pathname === child.href || pathname.startsWith(child.href + '/');
                           return (
                             <Link
                               key={child.id}
                               href={child.href || "#"}
                               className={`flex items-center gap-2 px-3 py-2 text-sm rounded-md transition-all ${
                                 isChildActive ? "bg-white/15 text-white font-medium shadow-sm" : "text-white/60 hover:text-white hover:bg-white/5"
                               }`}
                             >
                               {child.title}
                             </Link>
                           );
                        })}
                      </div>
                    </div>
                  </div>
                );
             } else {
                return (
                  <Link
                    key={item.id}
                    href={item.href || "#"}
                    className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all group ${
                      pathname === item.href || pathname.startsWith(item.href + '/')
                        ? "bg-white/15 text-white shadow-sm"
                        : "text-white/70 hover:bg-white/10 hover:text-white"
                    }`}
                    title={isCollapsed ? item.title : undefined}
                  >
                    <Icon className={`w-5 h-5 shrink-0 transition-colors ${pathname === item.href || pathname.startsWith(item.href + '/') ? "text-white" : "text-white/50 group-hover:text-white"}`} />
                    {!isCollapsed && <span className="font-medium text-sm">{item.title}</span>}
                  </Link>
                );
             }
          })}
        </nav>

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
