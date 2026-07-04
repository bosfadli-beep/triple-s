"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Pin, Settings, BookOpen, Users, HelpCircle } from "lucide-react";
import Link from "next/link";

export default function PinnedMenu() {
  const pinnedItems = [
    { title: "Academic Settings", icon: Settings, href: "/academic/settings" },
    { title: "Gradebook", icon: BookOpen, href: "/academic/gradebook" },
    { title: "Teacher Directory", icon: Users, href: "/academic/teachers" },
    { title: "Support", icon: HelpCircle, href: "/support" },
  ];

  return (
    <Card className="border-0 shadow-sm border-t-4 border-t-slate-800">
      <CardHeader className="pb-4 border-b border-slate-100">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Pin className="w-5 h-5 text-slate-800" />
          Pinned Menu
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          {pinnedItems.map((item, i) => (
            <Link key={i} href={item.href} className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between group">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center group-hover:bg-slate-200 transition-colors">
                  <item.icon className="w-4 h-4" />
                </div>
                <span className="text-sm font-semibold text-slate-900 group-hover:text-sd-primary transition-colors">{item.title}</span>
              </div>
            </Link>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
