"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Edit, MapPin, GraduationCap, ShieldAlert, Clock, User as UserIcon, Loader2, FileText, CheckCircle2, BarChart2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageContainer } from "@/components/shared/page-container";

type StudentDetail = {
  id: string;
  nis: string;
  nisn: string;
  full_name: string;
  gender: string;
  status: string;
  entry_date: string;
  birth_place?: string;
  birth_date?: string;
  religion?: string;
  address?: string;
  classrooms?: {
    name: string;
  } | null;
};

export default function StudentDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState("profile");

  useEffect(() => {
    const loadStudent = async () => {
      try {
        const { data, error } = await supabase
          .from("students")
          .select(`
            id,
            nis,
            nisn,
            full_name,
            gender,
            status,
            entry_date,
            birth_place,
            birth_date,
            religion,
            address,
            classrooms:current_classroom_id (
              name
            )
          `)
          .eq("id", id)
          .single();

        if (error) throw new Error(error.message);
        if (data) setStudent(data as unknown as StudentDetail);
      } catch (err: unknown) {
        setErrorMsg((err as Error).message);
      } finally {
        setLoading(false);
      }
    };
    loadStudent();
  }, [id]);

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Active': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Inactive': return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Graduated': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'Transferred': return 'bg-amber-100 text-amber-700 border-amber-200';
      default: return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' });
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

  if (errorMsg || !student) {
    return (
      <AppLayout>
        <div className="max-w-md mx-auto mt-12 text-center">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-2">Student Not Found</h2>
          <p className="text-slate-500 mb-6">{errorMsg || "The student record you are looking for does not exist or has been removed."}</p>
          <Button onClick={() => router.push('/students')} className="bg-sd-primary text-white">
            <ChevronLeft className="w-4 h-4 mr-2" /> Back to Directory
          </Button>
        </div>
      </AppLayout>
    );
  }

  const tabs = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "attendance", label: "Attendance", icon: CheckCircle2 },
    { id: "scores", label: "Scores & Grades", icon: BarChart2 },
    { id: "notes", label: "Notes & Docs", icon: FileText },
  ];

  return (
    <AppLayout>
      <PageContainer>

        {/* Top Actions */}
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push('/students')} className="text-slate-500 hover:text-slate-900 px-0 hover:bg-transparent">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Students
          </Button>
          <Button onClick={() => router.push(`/students/${id}/edit`)} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm">
            <Edit className="w-4 h-4 mr-2" /> Edit Student
          </Button>
        </div>

        {/* Hero Profile Card */}
        <Card className="border-0 shadow-sm overflow-hidden bg-white">
          <div className="h-32 bg-gradient-to-r from-sd-primary to-[#1a4b9c]"></div>
          <CardContent className="px-8 pb-0 pt-0 relative">
            <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-12 mb-6">
              <div className="w-24 h-24 rounded-2xl bg-white p-1 shadow-sm shrink-0">
                <div className="w-full h-full rounded-xl bg-sd-primary/10 flex items-center justify-center text-3xl font-bold text-sd-primary">
                  {student.full_name.charAt(0)}
                </div>
              </div>
              <div className="flex-1 pb-1 w-full">
                <div className="flex flex-col md:flex-row md:items-center justify-between w-full gap-4">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{student.full_name}</h1>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${getStatusColor(student.status)}`}>
                        {student.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 font-medium">
                      <span className="flex items-center gap-1.5"><UserIcon className="w-4 h-4" /> NIS: {student.nis}</span>
                      <span className="hidden md:block w-1 h-1 rounded-full bg-slate-300"></span>
                      <span className="flex items-center gap-1.5"><GraduationCap className="w-4 h-4" /> {student.classrooms?.name || "Unassigned"}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex overflow-x-auto hide-scrollbar gap-6 border-t border-slate-100 mt-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                    ? "border-sd-primary text-sd-primary"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200"
                  }`}
                >
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Tab Content: Profile */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <UserIcon className="w-5 h-5 text-sd-primary" />
                    Personal Information
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100">
                    <div className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                      <span className="text-sm font-medium text-slate-500">Full Name</span>
                      <span className="col-span-2 text-sm font-medium text-slate-900">{student.full_name}</span>
                    </div>
                    <div className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                      <span className="text-sm font-medium text-slate-500">Gender</span>
                      <span className="col-span-2 text-sm font-medium text-slate-900">{student.gender === "L" ? "Laki-laki (L)" : student.gender === "P" ? "Perempuan (P)" : "-"}</span>
                    </div>
                    <div className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                      <span className="text-sm font-medium text-slate-500">Birth Place & Date</span>
                      <span className="col-span-2 text-sm font-medium text-slate-900">
                        {student.birth_place ? `${student.birth_place}, ` : ""}{formatDate(student.birth_date)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                      <span className="text-sm font-medium text-slate-500">Religion</span>
                      <span className="col-span-2 text-sm font-medium text-slate-900">{student.religion || "-"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-sd-primary" />
                    Contact Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                   <div className="flex gap-4">
                     <div className="mt-1">
                       <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500">
                         <MapPin className="w-5 h-5" />
                       </div>
                     </div>
                     <div>
                       <h4 className="text-sm font-semibold text-slate-900 mb-1">Residential Address</h4>
                       <p className="text-sm text-slate-600 leading-relaxed max-w-md">
                         {student.address || "No address provided for this student."}
                       </p>
                     </div>
                   </div>
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <GraduationCap className="w-5 h-5 text-sd-primary" />
                    Academic Profile
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100">
                    <div className="flex flex-col p-4 hover:bg-slate-50/50 transition-colors gap-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">NIS (Local ID)</span>
                      <span className="text-base font-medium text-slate-900 font-mono">{student.nis || "-"}</span>
                    </div>
                    <div className="flex flex-col p-4 hover:bg-slate-50/50 transition-colors gap-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">NISN (National ID)</span>
                      <span className="text-base font-medium text-slate-900 font-mono">{student.nisn || "-"}</span>
                    </div>
                    <div className="flex flex-col p-4 hover:bg-slate-50/50 transition-colors gap-1">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Current Classroom</span>
                      <span className="text-base font-medium text-slate-900">{student.classrooms?.name || "Unassigned"}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-sm bg-slate-50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                      <Clock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-900">Enrollment Info</h3>
                      <p className="text-xs text-slate-500">System records</p>
                    </div>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Entry Date</span>
                      <span className="font-medium text-slate-900">{formatDate(student.entry_date)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Status</span>
                      <span className="font-medium text-slate-900">{student.status}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Tab Content: Attendance (Mock) */}
        {activeTab === "attendance" && (
          <div className="animate-in fade-in duration-300">
            <Card className="border-0 shadow-sm">
              <CardContent className="p-12 flex flex-col items-center text-center">
                <CheckCircle2 className="w-16 h-16 text-emerald-200 mb-4" />
                <h3 className="text-xl font-bold text-slate-900 mb-2">Excellent Attendance</h3>
                <p className="text-slate-500 mb-8 max-w-sm">Ahmad has attended 95% of all classes this semester with only 2 permitted absences.</p>
                <div className="flex gap-4">
                  <div className="text-center px-6 py-3 bg-emerald-50 rounded-xl border border-emerald-100">
                    <div className="text-2xl font-bold text-emerald-600">42</div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-emerald-700/70">Present</div>
                  </div>
                  <div className="text-center px-6 py-3 bg-amber-50 rounded-xl border border-amber-100">
                    <div className="text-2xl font-bold text-amber-600">2</div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-amber-700/70">Permit</div>
                  </div>
                  <div className="text-center px-6 py-3 bg-red-50 rounded-xl border border-red-100">
                    <div className="text-2xl font-bold text-red-600">0</div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-red-700/70">Absent</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Tab Content: Scores (Mock) */}
        {activeTab === "scores" && (
          <div className="animate-in fade-in duration-300">
            <Card className="border-0 shadow-sm overflow-hidden">
               <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold">
                    <tr>
                      <th className="px-6 py-4">Subject</th>
                      <th className="px-6 py-4 text-center">Average Score</th>
                      <th className="px-6 py-4 text-center">Grade</th>
                      <th className="px-6 py-4">Predicate</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    <tr className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">Mathematics</td>
                      <td className="px-6 py-4 text-center font-mono font-bold">88.5</td>
                      <td className="px-6 py-4 text-center font-bold text-emerald-600">A</td>
                      <td className="px-6 py-4 text-slate-600">Sangat Baik</td>
                    </tr>
                    <tr className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-medium text-slate-900">Science</td>
                      <td className="px-6 py-4 text-center font-mono font-bold">78.0</td>
                      <td className="px-6 py-4 text-center font-bold text-blue-600">B</td>
                      <td className="px-6 py-4 text-slate-600">Baik</td>
                    </tr>
                  </tbody>
               </table>
            </Card>
          </div>
        )}

        {/* Tab Content: Notes & Docs (Mock) */}
        {activeTab === "notes" && (
          <div className="animate-in fade-in duration-300">
             <Card className="border-0 shadow-sm">
                <CardContent className="p-12 text-center">
                   <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                   <h3 className="text-lg font-semibold text-slate-900">No documents yet</h3>
                   <p className="text-slate-500">Teacher notes and administrative documents will appear here.</p>
                </CardContent>
             </Card>
          </div>
        )}

      </PageContainer>
    </AppLayout>
  );
}