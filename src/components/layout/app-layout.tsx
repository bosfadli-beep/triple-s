"use client";

import AppSidebar from "./app-sidebar";
import { Bell, Search, ChevronDown, Check, CircleCheck as CheckCircle2, LogOut } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase-client";

type Notification = {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
};

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [activeAy, setActiveAy] = useState("Loading...");
  const [activeSem, setActiveSem] = useState("Loading...");
  const [userName, setUserName] = useState("Admin User");
  const router = useRouter();

  // Notification State
  const [showNotifications, setShowNotifications] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const [notifications, setNotifications] = useState<Notification[]>([
    { id: "1", title: "New Enrollment", message: "Ahmad Fauzi has been assigned to Class 5A.", time: "10 mins ago", read: false },
    { id: "2", title: "System Alert", message: "Server maintenance scheduled for Saturday 2:00 AM.", time: "2 hours ago", read: false },
    { id: "3", title: "Payment Received", message: "Tuition fee for Budi Santoso verified.", time: "5 hours ago", read: true },
    { id: "4", title: "Assessment Ready", message: "Mid-term results for Science have been published.", time: "1 day ago", read: true },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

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

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const markAllAsRead = () => {
    setNotifications(notifications.map(n => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications(notifications.map(n => n.id === id ? { ...n, read: true } : n));
  };

  return (
    <div className="flex h-screen overflow-hidden bg-sd-background">
      <AppSidebar />

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-0">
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

            <div className="relative" ref={notifRef}>
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className={`relative p-2 rounded-full transition-colors ${showNotifications ? 'bg-sd-primary/10 text-sd-primary' : 'text-slate-400 hover:text-sd-primary hover:bg-slate-50'}`}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-sd-secondary rounded-full border-2 border-white"></span>
                )}
              </button>

              {/* Notifications Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-lg border border-slate-100 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                  <div className="p-4 border-b border-slate-100 flex items-center justify-between">
                    <h3 className="font-bold text-slate-900">Notifications</h3>
                    {unreadCount > 0 && (
                      <button onClick={markAllAsRead} className="text-xs text-sd-primary hover:underline font-medium">
                        Mark all as read
                      </button>
                    )}
                  </div>
                  <div className="max-h-[400px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center text-slate-500">
                        <CheckCircle2 className="w-8 h-8 text-emerald-300 mx-auto mb-2" />
                        <p className="text-sm">You&apos;re all caught up!</p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-50">
                        {notifications.map(notif => (
                          <div
                            key={notif.id}
                            className={`p-4 hover:bg-slate-50 transition-colors cursor-pointer relative ${!notif.read ? 'bg-sd-primary/[0.02]' : ''}`}
                            onClick={() => markAsRead(notif.id)}
                          >
                            {!notif.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-sd-primary rounded-r"></div>}
                            <div className="flex justify-between items-start mb-1">
                              <h4 className={`text-sm font-semibold ${!notif.read ? 'text-slate-900' : 'text-slate-700'}`}>{notif.title}</h4>
                              <span className="text-[10px] text-slate-400 whitespace-nowrap ml-2">{notif.time}</span>
                            </div>
                            <p className="text-xs text-slate-500 leading-relaxed pr-6">{notif.message}</p>
                            {!notif.read && (
                              <button
                                onClick={(e) => { e.stopPropagation(); markAsRead(notif.id); }}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-300 hover:text-emerald-500 transition-colors"
                                title="Mark as read"
                              >
                                <Check className="w-4 h-4" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  <div className="p-3 border-t border-slate-100 text-center bg-slate-50 rounded-b-xl">
                    <button className="text-xs font-semibold text-slate-600 hover:text-sd-primary transition-colors">
                      View All Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 pl-2 cursor-pointer hover:opacity-80 transition-opacity">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-sd-primary to-[#1a4b9c] flex items-center justify-center text-white shadow-sm ring-2 ring-white">
                {userName.charAt(0)}
              </div>
              <div className="hidden md:flex flex-col">
                <span className="text-sm font-semibold text-slate-700 leading-tight">{userName}</span>
                <span className="text-xs text-slate-500">Administrator</span>
              </div>
              <button
                onClick={async () => {
                  await supabase.auth.signOut();
                  router.push("/");
                }}
                className="ml-1 p-2 rounded-full text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                title="Sign out"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8 bg-sd-background relative">
          <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-2 duration-300 relative z-0">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}