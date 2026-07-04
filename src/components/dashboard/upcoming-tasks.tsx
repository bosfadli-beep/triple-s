"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar, ChevronRight, Clock, CircleCheck as CheckCircle, Bell } from "lucide-react";

export default function UpcomingTasks() {
  const events = [
    { title: "Mid-Term Examination Starts", date: "Today", time: "08:00 AM", type: "Academic", color: "bg-blue-100 text-blue-700" },
    { title: "Parent-Teacher Meeting (Grade 5)", date: "Tomorrow", time: "09:00 AM", type: "Event", color: "bg-purple-100 text-purple-700" },
    { title: "School Board Evaluation", date: "Oct 15", time: "10:00 AM", type: "Administrative", color: "bg-amber-100 text-amber-700" },
  ];

  return (
    <div className="space-y-6">
      {/* Academic Calendar / Upcoming Events */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="border-b border-slate-100 pb-4">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-5 h-5 text-sd-primary" />
              Academic Calendar & Events
            </CardTitle>
            <button className="text-sm text-sd-primary font-medium hover:underline flex items-center">
              View full calendar <ChevronRight className="w-4 h-4 ml-1" />
            </button>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {events.map((event, i) => (
              <div key={i} className="p-4 hover:bg-slate-50 transition-colors flex items-start gap-4">
                <div className="w-12 flex flex-col items-center justify-center bg-slate-100 rounded-lg p-2 shrink-0 border border-slate-200/60">
                  <span className="text-xs font-bold text-slate-500 uppercase">{event.date.substring(0,3)}</span>
                  <span className="text-xl font-black text-slate-900">{event.date === 'Today' ? new Date().getDate() : event.date === 'Tomorrow' ? new Date().getDate()+1 : '15'}</span>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-slate-900">{event.title}</h4>
                  <div className="flex items-center gap-3 mt-1.5 text-sm text-slate-500 font-medium">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5" /> {event.time}</span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${event.color}`}>{event.type}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Pending Tasks & Payments */}
      <Card className="border-0 shadow-sm border-t-4 border-t-sd-accent">
        <CardHeader className="pb-4 border-b border-slate-100">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-sd-accent" />
            Pending Tasks
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Review Admissions</h4>
                <p className="text-xs text-slate-500 mt-0.5">12 applications waiting</p>
              </div>
              <span className="bg-red-100 text-red-700 text-xs font-bold px-2 py-1 rounded">12</span>
            </div>
            <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Pending Payments</h4>
                <p className="text-xs text-slate-500 mt-0.5">Tuition fees overdue</p>
              </div>
              <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded">15</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Announcements */}
      <Card className="border-0 shadow-sm">
        <CardHeader className="pb-4 border-b border-slate-100">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bell className="w-5 h-5 text-sd-secondary" />
            Announcements
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4 space-y-4">
          <div className="space-y-2 group cursor-pointer">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-red-100 text-red-700 px-2 py-0.5 rounded">Urgent</span>
              <span className="text-xs text-slate-400">2h ago</span>
            </div>
            <h4 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-sd-primary transition-colors">System Maintenance Scheduled for this weekend</h4>
            <p className="text-xs text-slate-500 line-clamp-2">The system will be down for 2 hours on Saturday at 02:00 AM for database upgrades.</p>
          </div>
          <div className="h-px bg-slate-100"></div>
          <div className="space-y-2 group cursor-pointer">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider bg-blue-100 text-blue-700 px-2 py-0.5 rounded">Info</span>
              <span className="text-xs text-slate-400">1d ago</span>
            </div>
            <h4 className="text-sm font-semibold text-slate-900 leading-snug group-hover:text-sd-primary transition-colors">New Grading Policy Update for Semester 2</h4>
            <p className="text-xs text-slate-500 line-clamp-2">Please review the attached document regarding the changes in the assessment criteria.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
