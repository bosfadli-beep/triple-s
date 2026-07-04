"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { GraduationCap, Wallet, Bell, Clock } from "lucide-react";

export default function QuickActions() {
  const quickActions = [
    { title: "Add New Student", icon: GraduationCap, href: "/students/new" },
    { title: "Record Attendance", icon: Clock, href: "#" },
    { title: "Create Invoice", icon: Wallet, href: "#" },
    { title: "Publish Announcement", icon: Bell, href: "#" },
  ];

  return (
    <Card className="border-0 shadow-sm bg-gradient-to-br from-slate-900 to-sd-primary overflow-hidden relative">
      <div className="absolute right-0 top-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -translate-y-1/2 translate-x-1/3"></div>
      <CardHeader className="pb-4 relative z-10">
        <CardTitle className="text-sm font-bold text-white/90 uppercase tracking-wider">
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-3 relative z-10">
        {quickActions.map((action, i) => (
          <button key={i} className="flex flex-col items-center justify-center p-4 rounded-xl bg-white/10 border border-white/10 hover:bg-white/20 transition-all group backdrop-blur-sm">
            <action.icon className="w-6 h-6 text-white/80 group-hover:text-white group-hover:scale-110 transition-all mb-3" />
            <span className="text-[11px] font-semibold text-white/90 text-center leading-tight">{action.title}</span>
          </button>
        ))}
      </CardContent>
    </Card>
  );
}
