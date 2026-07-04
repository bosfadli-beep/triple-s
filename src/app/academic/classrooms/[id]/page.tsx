"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Edit, ShieldAlert, Users, User, Layers, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

type ClassroomDetail = {
  id: string;
  name: string;
  capacity: number;
  is_active: boolean;
  academic_years: { name: string } | null;
  levels: { name: string } | null;
  teachers: { full_name: string } | null;
};

export default function ClassroomDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [classroom, setClassroom] = useState<ClassroomDetail | null>(null);
  const [studentCount, setStudentCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const loadClassroom = async () => {
      try {
        const { data, error } = await supabase
          .from("classrooms")
          .select(`
            *,
            academic_years ( name ),
            levels ( name ),
            teachers:homeroom_teacher_id ( full_name )
          `)
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) {
          setClassroom(data as unknown as ClassroomDetail);

          // Also fetch student count for this classroom
          const { count } = await supabase
            .from("students")
            .select('*', { count: 'exact', head: true })
            .eq("current_classroom_id", id)
            .eq("status", "Active");

          setStudentCount(count || 0);
        }
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadClassroom();
  }, [id]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Inactive': return 'bg-slate-100 text-slate-700 border-slate-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-sd-primary" />
        </div>
      </AppLayout>
    );
  }

  if (errorMsg || !classroom) {
    return (
      <AppLayout>
        <div className="max-w-md mx-auto mt-12 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Classroom Not Found</h2>
          <p className="text-slate-500 mb-6">{errorMsg || "The classroom record you are looking for does not exist."}</p>
          <Button onClick={() => router.push('/academic/classrooms')} className="bg-sd-primary text-white">
            <ChevronLeft className="w-4 h-4 mr-2" /> Back to Directory
          </Button>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        {/* Top Actions */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/academic/classrooms')} className="text-slate-500 hover:text-slate-900 px-0 hover:bg-transparent">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Classrooms
          </Button>
          <Button onClick={() => router.push(`/academic/classrooms/${id}/edit`)} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm">
            <Edit className="w-4 h-4 mr-2" /> Edit Classroom
          </Button>
        </div>

        {/* Hero Card */}
        <Card className="border-0 shadow-sm overflow-hidden bg-white">
          <div className="h-24 bg-gradient-to-r from-sd-primary to-[#1a4b9c]"></div>
          <CardContent className="px-8 pb-8 pt-0 relative">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-12 mb-6">
              <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-sm shrink-0">
                <div className="w-full h-full rounded-xl bg-sd-primary/10 flex items-center justify-center text-3xl font-bold text-sd-primary">
                  {classroom.name}
                </div>
              </div>
              <div className="flex-1 pb-1">
                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-1">
                  <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Class {classroom.name}</h1>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(classroom.is_active ? "Active" : "Inactive")}`}>
                    {classroom.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5"><Layers className="w-4 h-4" /> Level: {classroom.levels?.name || "Unassigned"}</span>
                  <span className="hidden md:block w-1 h-1 rounded-full bg-slate-300"></span>
                  <span className="flex items-center gap-1.5"><Calendar className="w-4 h-4" /> Year: {classroom.academic_years?.name || "Unassigned"}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-6 border-t border-slate-100">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Capacity</p>
                <p className="font-medium text-slate-900 flex items-center gap-2">
                  <Users className="w-4 h-4 text-slate-400" /> {classroom.capacity} Students
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Enrolled</p>
                <p className="font-medium text-slate-900">{studentCount} Active Students</p>
              </div>
              <div className="col-span-2">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Homeroom Teacher</p>
                <p className="font-medium text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-slate-400" /> {classroom.teachers?.full_name || "Not Assigned"}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}