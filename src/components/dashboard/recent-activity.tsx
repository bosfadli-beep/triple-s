"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Activity, UserPlus, CreditCard, Layers } from "lucide-react";

export default function RecentActivity() {
  return (
    <Card className="border-0 shadow-sm">
      <CardHeader className="border-b border-slate-100 pb-4">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Activity className="w-5 h-5 text-sd-primary" />
          Recent Activities
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <UserPlus className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">New student enrolled: <span className="font-bold">Ahmad Fauzi</span></p>
                <p className="text-xs text-slate-500 mt-0.5">Assigned to Class 1A</p>
              </div>
            </div>
            <span className="text-xs text-slate-400 font-medium">10 mins ago</span>
          </div>
          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Payment received: <span className="font-bold">Rp 1,500,000</span></p>
                <p className="text-xs text-slate-500 mt-0.5">Tuition fee for Budi Santoso</p>
              </div>
            </div>
            <span className="text-xs text-slate-400 font-medium">1 hour ago</span>
          </div>
          <div className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-900">Classroom updated: <span className="font-bold">Grade 3B</span></p>
                <p className="text-xs text-slate-500 mt-0.5">Homeroom teacher changed to Siti Aminah</p>
              </div>
            </div>
            <span className="text-xs text-slate-400 font-medium">3 hours ago</span>
          </div>
        </div>
        <div className="p-3 border-t border-slate-100 text-center">
          <button className="text-sm text-sd-primary font-medium hover:underline">View all activity</button>
        </div>
      </CardContent>
    </Card>
  );
}
