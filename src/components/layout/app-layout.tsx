"use client";

import AppSidebar from "./app-sidebar";
import { Bell, Search, User } from "lucide-react";
import { Input } from "@/components/ui/input";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden bg-sd-background">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-sd-border flex items-center justify-between px-8 shrink-0 z-10">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-96 hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                placeholder="Search students, teachers, or classes..."
                className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-sd-primary rounded-full h-9 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden lg:flex items-center gap-4 text-sm font-medium text-slate-600 border-r border-slate-200 pr-6">
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Year</span>
                <span className="bg-slate-100 px-2 py-1 rounded-md text-slate-700">2023/2024</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-slate-400">Sem</span>
                <span className="bg-slate-100 px-2 py-1 rounded-md text-slate-700">Ganjil</span>
              </div>
            </div>

            <button className="relative text-slate-500 hover:text-sd-primary transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-sd-secondary rounded-full border-2 border-white"></span>
            </button>

            <div className="flex items-center gap-3 pl-2">
              <div className="w-8 h-8 rounded-full bg-sd-primary/10 flex items-center justify-center text-sd-primary">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden md:flex flex-col">
                <span className="text-sm font-semibold text-slate-700 leading-tight">Admin User</span>
                <span className="text-xs text-slate-500">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}