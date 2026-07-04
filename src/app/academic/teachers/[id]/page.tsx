"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Edit, ShieldAlert, User as UserIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type TeacherDetail = {
  id: string;
  nik: string;
  full_name: string;
  gender: string;
  is_active: boolean;
};

export default function TeacherDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [teacher, setTeacher] = useState<TeacherDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const loadTeacher = async () => {
      try {
        const { data, error } = await supabase
          .from("teachers")
          .select("*")
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) setTeacher(data as TeacherDetail);
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadTeacher();
  }, [id]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Inactive': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'On Leave': return 'bg-amber-100 text-amber-700 border-amber-200';
      case 'Resigned': return 'bg-red-100 text-red-700 border-red-200';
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

  if (errorMsg || !teacher) {
    return (
      <AppLayout>
        <div className="max-w-md mx-auto mt-12 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Teacher Not Found</h2>
          <p className="text-slate-500 mb-6">{errorMsg || "The teacher record you are looking for does not exist."}</p>
          <Button onClick={() => router.push('/academic/teachers')} className="bg-sd-primary text-white">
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
          <Button variant="ghost" onClick={() => router.push('/academic/teachers')} className="text-slate-500 hover:text-slate-900 px-0 hover:bg-transparent">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Teachers
          </Button>
          <Button onClick={() => router.push(`/academic/teachers/${id}/edit`)} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm">
            <Edit className="w-4 h-4 mr-2" /> Edit Teacher
          </Button>
        </div>

        {/* Hero Profile Card */}
        <Card className="border-0 shadow-sm overflow-hidden bg-white">
          <div className="h-24 bg-gradient-to-r from-sd-secondary to-[#5e0a22]"></div>
          <CardContent className="px-8 pb-8 pt-0 relative">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-12 mb-6">
              <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-sm shrink-0">
                <div className="w-full h-full rounded-xl bg-sd-secondary/10 flex items-center justify-center text-3xl font-bold text-sd-secondary">
                  {teacher.full_name.charAt(0)}
                </div>
              </div>
              <div className="flex-1 pb-1">
                <div className="flex flex-col md:flex-row md:items-center gap-2 md:gap-4 mb-1">
                  <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{teacher.full_name}</h1>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(teacher.is_active ? "Active" : "Inactive")}`}>
                    {teacher.is_active ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5"><UserIcon className="w-4 h-4" /> NIK: {teacher.nik}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-sm">
          <CardHeader className="border-b border-slate-100 pb-4">
            <CardTitle className="text-lg font-semibold flex items-center gap-2">
              <UserIcon className="w-5 h-5 text-sd-primary" />
              Teacher Information
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              <div className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                <span className="text-sm font-medium text-slate-500">Full Name</span>
                <span className="col-span-2 text-sm font-medium text-slate-900">{teacher.full_name}</span>
              </div>
              <div className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                <span className="text-sm font-medium text-slate-500">NIK</span>
                <span className="col-span-2 text-sm font-medium text-slate-900 font-mono">{teacher.nik}</span>
              </div>
              <div className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                <span className="text-sm font-medium text-slate-500">Gender</span>
                <span className="col-span-2 text-sm font-medium text-slate-900">{teacher.gender === "L" ? "Male (L)" : teacher.gender === "P" ? "Female (P)" : "-"}</span>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}