"use client";

import AppSidebar from "./app-sidebar";
import { Bell, Search, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase-client";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeAy, setActiveAy] = useState("Loading...");
  const [activeSem, setActiveSem] = useState("Loading...");
  const [userName, setUserName] = useState("Admin User");

  useEffect(() => {
    const loadGlobals = async () => {
      try {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
          const { data: profile } = await supabase.from('profiles').select('full_name').eq('id', user.id).single();
          if (profile) setUserName(profile.full_name);
        }

        const { data: ay } = await supabase.from("academic_years").select("name").eq("is_active", true).single();
        if (ay) setActiveAy(ay.name);
        else setActiveAy("No Active Year");

        const { data: sem } = await supabase.from("semesters").select("name").eq("is_active", true).single();
        if (sem) setActiveSem(sem.name);
        else setActiveSem("No Active Sem");
      } catch (err) {
        console.error(err);
      }
    };
    loadGlobals();
  }, []);

  return (
    <div className="flex h-screen overflow-hidden bg-sd-background">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-sd-border flex items-center justify-between px-6 md:px-8 shrink-0 z-10 sticky top-0 shadow-sm shadow-slate-100/50">
          <div className="flex items-center gap-4 flex-1">
            <div className="relative w-full max-w-md hidden md:block group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 group-focus-within:text-sd-primary transition-colors" />
              <Input
                placeholder="Global search... (Press '/' to focus)"
                className="pl-9 bg-slate-50 border-slate-200 focus-visible:ring-sd-primary rounded-full h-10 text-sm transition-all focus:bg-white"
              />
            </div>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            <div className="hidden lg:flex items-center gap-3 text-sm font-medium border-r border-slate-200 pr-6 h-8">
              <div className="flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 px-2 py-1.5 rounded-md transition-colors border border-transparent hover:border-slate-200">
                <span className="text-slate-500">Year:</span>
                <span className="text-slate-900 font-semibold">{activeAy}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 ml-1" />
              </div>
              <div className="flex items-center gap-1.5 cursor-pointer hover:bg-slate-50 px-2 py-1.5 rounded-md transition-colors border border-transparent hover:border-slate-200">
                <span className="text-slate-500">Sem:</span>
                <span className="text-slate-900 font-semibold">{activeSem}</span>
                <ChevronDown className="w-3 h-3 text-slate-400 ml-1" />
              </div>
            </div>

            <button className="relative p-2 text-slate-400 hover:text-sd-primary hover:bg-slate-50 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sd-secondary rounded-full border-2 border-white"></span>
            </button>

            <div className="flex items-center gap-3 pl-2 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sd-primary to-[#1a4b9c] flex items-center justify-center text-white shadow-sm ring-2 ring-white">
                {userName.charAt(0)}
              </div>
              <div className="hidden md:flex flex-col">
                <span className="text-sm font-semibold text-slate-700 leading-tight">{userName}</span>
                <span className="text-xs text-slate-500">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-sd-background">
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}