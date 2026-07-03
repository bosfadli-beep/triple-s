"use client";

import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Plus, MapPin, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function CalendarPage() {
  // Simplified static calendar representation for the UI foundation
  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // Generating a simple 35-cell grid for a month view (e.g. October)
  const currentMonth = "October 2023";
  const startOffset = 2; // Starts on a Tuesday
  const daysInMonth = 31;

  const events = [
    { date: 15, title: "Mid-Term Exams Begin", type: "academic", color: "bg-blue-100 text-blue-700 border-blue-200" },
    { date: 16, title: "Mid-Term Exams", type: "academic", color: "bg-blue-100 text-blue-700 border-blue-200" },
    { date: 17, title: "Mid-Term Exams", type: "academic", color: "bg-blue-100 text-blue-700 border-blue-200" },
    { date: 20, title: "Parent-Teacher Meeting", type: "event", color: "bg-purple-100 text-purple-700 border-purple-200" },
    { date: 28, title: "National Holiday", type: "holiday", color: "bg-red-100 text-red-700 border-red-200" },
  ];

  return (
    <AppLayout>
      <PageContainer>
        <PageHeader
          title="School Calendar"
          description="Manage academic schedules, holidays, and school events."
          breadcrumbs={[
            { label: "Dashboard", href: "/dashboard" },
            { label: "Academic" },
            { label: "Calendar" },
          ]}
          actions={
            <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm h-9">
              <Plus className="w-4 h-4 mr-2" />
              Add Event
            </Button>
          }
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

          <div className="lg:col-span-3 space-y-6">
            <Card className="border-0 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-4">
                  <h2 className="text-xl font-bold text-slate-900">{currentMonth}</h2>
                  <div className="flex items-center gap-1">
                    <button className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors">
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button className="px-3 py-1.5 rounded-md border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
                      Today
                    </button>
                    <button className="p-1.5 rounded-md border border-slate-200 bg-white text-slate-500 hover:bg-slate-50 transition-colors">
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="flex gap-2 text-sm font-medium">
                  <button className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-md">Month</button>
                  <button className="px-3 py-1.5 text-slate-500 hover:bg-slate-50 rounded-md">Week</button>
                </div>
              </div>

              <div className="grid grid-cols-7 border-b border-slate-100 bg-slate-50">
                {daysOfWeek.map(day => (
                  <div key={day} className="py-2 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 bg-slate-100 gap-px">
                {Array.from({ length: 35 }).map((_, index) => {
                  const dayNumber = index - startOffset + 1;
                  const isCurrentMonth = dayNumber > 0 && dayNumber <= daysInMonth;
                  const dayEvents = isCurrentMonth ? events.filter(e => e.date === dayNumber) : [];

                  return (
                    <div key={index} className={`min-h-[120px] p-2 bg-white ${!isCurrentMonth ? 'opacity-50 bg-slate-50' : ''}`}>
                      <div className={`text-sm font-medium mb-1 ${dayNumber === 15 ? 'w-6 h-6 rounded-full bg-sd-primary text-white flex items-center justify-center' : 'text-slate-700'}`}>
                        {isCurrentMonth ? dayNumber : ''}
                      </div>
                      <div className="space-y-1 mt-2">
                        {dayEvents.map((evt, i) => (
                          <div key={i} className={`text-[10px] font-semibold px-2 py-1 rounded border leading-tight truncate ${evt.color}`}>
                            {evt.title}
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="border-0 shadow-sm">
              <CardHeader className="border-b border-slate-100 pb-4">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-sd-primary" />
                  Upcoming Events
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-slate-100">
                  <div className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 flex flex-col items-center justify-center bg-blue-50 text-blue-700 rounded-lg border border-blue-100 shrink-0">
                        <span className="text-xs font-bold uppercase">Oct</span>
                        <span className="text-lg font-black leading-none mt-0.5">15</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900 mb-1">Mid-Term Exams Begin</h4>
                        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 08:00 AM</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> All Classes</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="p-4 hover:bg-slate-50 transition-colors">
                    <div className="flex gap-4">
                      <div className="w-12 h-12 flex flex-col items-center justify-center bg-purple-50 text-purple-700 rounded-lg border border-purple-100 shrink-0">
                        <span className="text-xs font-bold uppercase">Oct</span>
                        <span className="text-lg font-black leading-none mt-0.5">20</span>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-900 mb-1">Parent-Teacher Meeting</h4>
                        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                          <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> 13:00 PM</span>
                          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> Main Hall</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-0 shadow-sm bg-slate-50">
              <CardContent className="p-5">
                <h4 className="text-sm font-bold text-slate-900 mb-3 uppercase tracking-wider">Legend</h4>
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                    <span className="text-sm text-slate-600 font-medium">Academic & Exams</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                    <span className="text-sm text-slate-600 font-medium">School Events</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                    <span className="text-sm text-slate-600 font-medium">Holidays</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

        </div>
      </PageContainer>
    </AppLayout>
  );
}