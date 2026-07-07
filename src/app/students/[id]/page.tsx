"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import {
  ChevronLeft, Edit, MapPin, GraduationCap, ShieldAlert, Clock, User as UserIcon,
  Loader2, FileText, CheckCircle2, BarChart2, Users, Plus, Trash2, Phone, Mail, Briefcase, Star,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageContainer } from "@/components/shared/page-container";

type StudentDetail = {
  id: string; nis: string; nisn: string; full_name: string; gender: string;
  status: string; entry_date: string; birth_place?: string; birth_date?: string;
  religion?: string; address?: string; classrooms?: { name: string } | null;
};
type Guardian = {
  id: string; guardian_type: string; full_name: string;
  phone: string | null; email: string | null; occupation: string | null; is_primary_guardian: boolean;
};
type GuardianForm = Omit<Guardian, "id"> & { createLogin: boolean; password: string };
const emptyForm: GuardianForm = {
  guardian_type: "Mother", full_name: "", phone: "", email: "", occupation: "",
  is_primary_guardian: false, createLogin: false, password: "",
};

export default function StudentDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const [student, setStudent] = useState<StudentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");
  const [activeTab, setActiveTab] = useState("profile");

  const [guardians, setGuardians] = useState<Guardian[]>([]);
  const [guardiansLoading, setGuardiansLoading] = useState(false);
  const [showGuardianForm, setShowGuardianForm] = useState(false);
  const [guardianForm, setGuardianForm] = useState<GuardianForm>(emptyForm);
  const [savingGuardian, setSavingGuardian] = useState(false);
  const [guardianError, setGuardianError] = useState("");

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from("students")
        .select(`id, nis, nisn, full_name, gender, status, entry_date, birth_place, birth_date, religion, address, current_classroom_id`)
        .eq("id", id).single();
      if (error) { setErrorMsg(error.message); setLoading(false); return; }
      if (data) {
        let classroomName: string | null = null;
        if (data.current_classroom_id) {
          const { data: cls } = await supabase
            .from("classrooms")
            .select("name")
            .eq("id", data.current_classroom_id)
            .single();
          classroomName = cls?.name ?? null;
        }
        setStudent({ ...(data as unknown as StudentDetail), classrooms: classroomName ? { name: classroomName } : null });
      }
      setLoading(false);
    };
    load();
  }, [id]);

  const loadGuardians = async () => {
    setGuardiansLoading(true);
    const { data } = await supabase
      .from("student_guardians")
      .select("id, guardian_type, full_name, phone, email, occupation, is_primary_guardian")
      .eq("student_id", id).order("is_primary_guardian", { ascending: false });
    setGuardians((data as Guardian[]) ?? []);
    setGuardiansLoading(false);
  };

  useEffect(() => {
    if (activeTab !== "guardians") return;
    let isMounted = true;
    const fetch = async () => {
      setGuardiansLoading(true);
      const { data } = await supabase
        .from("student_guardians")
        .select("id, guardian_type, full_name, phone, email, occupation, is_primary_guardian")
        .eq("student_id", id).order("is_primary_guardian", { ascending: false });
      if (isMounted) { setGuardians((data as Guardian[]) ?? []); setGuardiansLoading(false); }
    };
    fetch();
    return () => { isMounted = false; };
  }, [activeTab, id]);
  const handleSaveGuardian = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingGuardian(true);
    setGuardianError("");
    try {
      if (guardianForm.createLogin && guardianForm.email && guardianForm.password) {
        const res = await fetch("/api/admin/create-user", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: guardianForm.email, password: guardianForm.password, full_name: guardianForm.full_name }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to create parent login");
        const profileId = json.user_id;
        const { data: roleData } = await supabase.from("roles").select("id").eq("role_name", "Parent").single();
        if (roleData) {
          await supabase.from("profiles").upsert(
            [{ id: profileId, full_name: guardianForm.full_name, login_identifier: guardianForm.email, is_active: true }],
            { onConflict: "id" }
          );
          await supabase.from("user_roles").insert([{ user_id: profileId, role_id: roleData.id }]);
        }
      }
      const { error } = await supabase.from("student_guardians").insert([{
        student_id: id, guardian_type: guardianForm.guardian_type, full_name: guardianForm.full_name,
        phone: guardianForm.phone || null, email: guardianForm.email || null,
        occupation: guardianForm.occupation || null, is_primary_guardian: guardianForm.is_primary_guardian,
      }]);
      if (error) throw new Error(error.message);
      setShowGuardianForm(false);
      setGuardianForm(emptyForm);
      await loadGuardians();
    } catch (err) {
      setGuardianError((err as Error).message);
    } finally {
      setSavingGuardian(false);
    }
  };

  const handleDeleteGuardian = async (gid: string) => {
    await supabase.from("student_guardians").delete().eq("id", gid);
    setGuardians(prev => prev.filter(g => g.id !== gid));
  };

  const fmt = (d?: string) => !d ? "-" : new Date(d).toLocaleDateString("en-US", { day: "numeric", month: "long", year: "numeric" });
  const statusColor = (s: string) => ({ Active: "bg-emerald-100 text-emerald-700 border-emerald-200", Inactive: "bg-slate-100 text-slate-700 border-slate-200", Graduated: "bg-blue-100 text-blue-700 border-blue-200", Transferred: "bg-amber-100 text-amber-700 border-amber-200" })[s] ?? "bg-slate-100 text-slate-700 border-slate-200";

  if (loading) return <AppLayout><div className="flex items-center justify-center h-[60vh]"><Loader2 className="w-8 h-8 animate-spin text-sd-primary" /></div></AppLayout>;
  if (errorMsg || !student) return (
    <AppLayout>
      <div className="max-w-md mx-auto mt-12 text-center">
        <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4"><ShieldAlert className="w-8 h-8" /></div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Student Not Found</h2>
        <p className="text-slate-500 mb-6">{errorMsg || "Record does not exist."}</p>
        <Button onClick={() => router.push("/students")} className="bg-sd-primary text-white"><ChevronLeft className="w-4 h-4 mr-2" /> Back</Button>
      </div>
    </AppLayout>
  );

  const tabs = [
    { id: "profile", label: "Profile", icon: UserIcon },
    { id: "guardians", label: "Guardians", icon: Users },
    { id: "attendance", label: "Attendance", icon: CheckCircle2 },
    { id: "scores", label: "Scores & Grades", icon: BarChart2 },
    { id: "notes", label: "Notes & Docs", icon: FileText },
  ];

  return (
    <AppLayout>
      <PageContainer>
        <div className="flex items-center justify-between">
          <Button variant="ghost" onClick={() => router.push("/students")} className="text-slate-500 hover:text-slate-900 px-0 hover:bg-transparent">
            <ChevronLeft className="w-4 h-4 mr-1" /> Back to Students
          </Button>
          <Button onClick={() => router.push(`/students/${id}/edit`)} className="bg-sd-primary hover:bg-sd-primary/90 text-white shadow-sm">
            <Edit className="w-4 h-4 mr-2" /> Edit Student
          </Button>
        </div>

        {/* Hero Card */}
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
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-3xl font-bold text-slate-900 tracking-tight">{student.full_name}</h1>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${statusColor(student.status)}`}>{student.status}</span>
                </div>
                <div className="flex flex-wrap items-center gap-4 text-sm text-slate-500 font-medium">
                  <span className="flex items-center gap-1.5"><UserIcon className="w-4 h-4" /> NIS: {student.nis}</span>
                  <span className="hidden md:block w-1 h-1 rounded-full bg-slate-300"></span>
                  <span className="flex items-center gap-1.5"><GraduationCap className="w-4 h-4" /> {student.classrooms?.name || "Unassigned"}</span>
                </div>
              </div>
            </div>
            <div className="flex overflow-x-auto hide-scrollbar gap-6 border-t border-slate-100 mt-2">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)} data-testid={`tab-${tab.id}`}
                  className={`flex items-center gap-2 py-4 px-1 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id ? "border-sd-primary text-sd-primary" : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-200"}`}>
                  <tab.icon className="w-4 h-4" />{tab.label}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Profile Tab */}
        {activeTab === "profile" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-300">
            <div className="lg:col-span-2 space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2"><UserIcon className="w-5 h-5 text-sd-primary" /> Personal Information</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100">
                    {[
                      { label: "Full Name", value: student.full_name },
                      { label: "Gender", value: student.gender === "L" ? "Laki-laki" : student.gender === "P" ? "Perempuan" : "-" },
                      { label: "Birth Place & Date", value: `${student.birth_place ? student.birth_place + ", " : ""}${fmt(student.birth_date)}` },
                      { label: "Religion", value: student.religion || "-" },
                    ].map(row => (
                      <div key={row.label} className="grid grid-cols-3 p-4 hover:bg-slate-50/50 transition-colors">
                        <span className="text-sm font-medium text-slate-500">{row.label}</span>
                        <span className="col-span-2 text-sm font-medium text-slate-900">{row.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2"><MapPin className="w-5 h-5 text-sd-primary" /> Contact Details</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 mt-1"><MapPin className="w-5 h-5" /></div>
                    <div><h4 className="text-sm font-semibold text-slate-900 mb-1">Residential Address</h4><p className="text-sm text-slate-600 leading-relaxed max-w-md">{student.address || "No address provided."}</p></div>
                  </div>
                </CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              <Card className="border-0 shadow-sm">
                <CardHeader className="border-b border-slate-100 pb-4">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2"><GraduationCap className="w-5 h-5 text-sd-primary" /> Academic Profile</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {[{ label: "NIS (Local ID)", value: student.nis || "-" }, { label: "NISN (National ID)", value: student.nisn || "-" }, { label: "Current Classroom", value: student.classrooms?.name || "Unassigned" }].map(row => (
                    <div key={row.label} className="flex flex-col p-4 hover:bg-slate-50/50 gap-1 border-b border-slate-100 last:border-0">
                      <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{row.label}</span>
                      <span className="text-base font-medium text-slate-900 font-mono">{row.value}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
              <Card className="border-0 shadow-sm bg-slate-50">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center"><Clock className="w-5 h-5" /></div>
                    <div><h3 className="text-sm font-semibold text-slate-900">Enrollment Info</h3><p className="text-xs text-slate-500">System records</p></div>
                  </div>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between"><span className="text-slate-500">Entry Date</span><span className="font-medium">{fmt(student.entry_date)}</span></div>
                    <div className="flex justify-between"><span className="text-slate-500">Status</span><span className="font-medium">{student.status}</span></div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Guardians Tab */}
        {activeTab === "guardians" && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <div className="flex justify-between items-center">
              <h3 className="text-base font-semibold text-slate-700">Guardians &amp; Parents</h3>
              <Button onClick={() => { setShowGuardianForm(true); setGuardianError(""); }} className="bg-sd-primary hover:bg-sd-primary/90 text-white h-8 text-sm" data-testid="add-guardian-btn">
                <Plus className="w-3.5 h-3.5 mr-1.5" /> Add Guardian
              </Button>
            </div>

            {guardiansLoading ? (
              <div className="flex justify-center py-10"><Loader2 className="w-6 h-6 animate-spin text-sd-primary" /></div>
            ) : guardians.length === 0 && !showGuardianForm ? (
              <Card className="border-0 shadow-sm"><CardContent className="py-14 text-center">
                <Users className="w-12 h-12 text-slate-200 mx-auto mb-3" />
                <h3 className="text-sm font-semibold text-slate-700 mb-1">No guardians recorded</h3>
                <p className="text-xs text-slate-400">Click &quot;Add Guardian&quot; to add a parent or guardian record.</p>
              </CardContent></Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {guardians.map(g => (
                  <Card key={g.id} className="border-0 shadow-sm" data-testid={`guardian-card-${g.id}`}>
                    <CardContent className="p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-sd-primary/10 flex items-center justify-center text-sd-primary font-bold">{g.full_name.charAt(0)}</div>
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{g.full_name}</p>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-500">{g.is_primary_guardian && <Star className="w-3 h-3 text-amber-500" />}{g.guardian_type}</span>
                          </div>
                        </div>
                        <button onClick={() => handleDeleteGuardian(g.id)} className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors" title="Remove">
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="space-y-1.5 text-sm text-slate-600">
                        {g.phone && <div className="flex items-center gap-2"><Phone className="w-3.5 h-3.5 text-slate-400" />{g.phone}</div>}
                        {g.email && <div className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-slate-400" />{g.email}</div>}
                        {g.occupation && <div className="flex items-center gap-2"><Briefcase className="w-3.5 h-3.5 text-slate-400" />{g.occupation}</div>}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* Add Guardian Form */}
            {showGuardianForm && (
              <Card className="border-0 shadow-sm border-l-4 border-l-sd-primary">
                <CardHeader className="pb-4 border-b border-slate-100">
                  <CardTitle className="text-base font-semibold flex items-center gap-2"><Users className="w-4 h-4 text-sd-primary" /> New Guardian</CardTitle>
                </CardHeader>
                <CardContent className="p-6">
                  <form onSubmit={handleSaveGuardian} className="space-y-4">
                    {guardianError && <p className="text-sm text-red-600 bg-red-50 p-3 rounded-lg">{guardianError}</p>}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-slate-600 block mb-1">Relationship *</label>
                        <select value={guardianForm.guardian_type} onChange={e => setGuardianForm(f => ({ ...f, guardian_type: e.target.value }))}
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sd-primary/20">
                          {["Father", "Mother", "Guardian", "Grandparent", "Other"].map(t => <option key={t} value={t}>{t}</option>)}
                        </select>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-600 block mb-1">Full Name *</label>
                        <input required value={guardianForm.full_name} onChange={e => setGuardianForm(f => ({ ...f, full_name: e.target.value }))}
                          placeholder="Guardian full name" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sd-primary/20" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-600 block mb-1">Phone</label>
                        <input value={guardianForm.phone ?? ""} onChange={e => setGuardianForm(f => ({ ...f, phone: e.target.value }))}
                          placeholder="+62..." className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sd-primary/20" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-600 block mb-1">Email</label>
                        <input type="email" value={guardianForm.email ?? ""} onChange={e => setGuardianForm(f => ({ ...f, email: e.target.value }))}
                          placeholder="email@example.com" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sd-primary/20" />
                      </div>
                      <div>
                        <label className="text-xs font-medium text-slate-600 block mb-1">Occupation</label>
                        <input value={guardianForm.occupation ?? ""} onChange={e => setGuardianForm(f => ({ ...f, occupation: e.target.value }))}
                          placeholder="e.g. Engineer" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sd-primary/20" />
                      </div>
                      <div className="flex items-center gap-3 pt-5">
                        <input type="checkbox" id="primary_guardian" checked={guardianForm.is_primary_guardian}
                          onChange={e => setGuardianForm(f => ({ ...f, is_primary_guardian: e.target.checked }))} className="w-4 h-4 rounded border-slate-300 text-sd-primary" />
                        <label htmlFor="primary_guardian" className="text-sm text-slate-700">Primary Guardian</label>
                      </div>
                    </div>
                    <div className="border-t border-slate-100 pt-4 space-y-3">
                      <div className="flex items-center gap-3">
                        <input type="checkbox" id="create_login" checked={guardianForm.createLogin}
                          onChange={e => setGuardianForm(f => ({ ...f, createLogin: e.target.checked }))} className="w-4 h-4 rounded border-slate-300 text-sd-primary" />
                        <label htmlFor="create_login" className="text-sm font-medium text-slate-700">Create parent login account</label>
                      </div>
                      {guardianForm.createLogin && (
                        <div className="bg-slate-50 rounded-lg p-4">
                          <p className="text-xs text-slate-500 mb-3">Uses the email above. Auth account will be created with the Parent role.</p>
                          <div>
                            <label className="text-xs font-medium text-slate-600 block mb-1">Password *</label>
                            <input type="password" required={guardianForm.createLogin} value={guardianForm.password}
                              onChange={e => setGuardianForm(f => ({ ...f, password: e.target.value }))} minLength={6}
                              placeholder="Min 6 characters" className="w-full border border-slate-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-sd-primary/20" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <Button type="button" variant="outline" onClick={() => setShowGuardianForm(false)} className="bg-white">Cancel</Button>
                      <Button type="submit" disabled={savingGuardian} className="bg-sd-primary hover:bg-sd-primary/90 text-white" data-testid="save-guardian-btn">
                        {savingGuardian ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Plus className="w-4 h-4 mr-2" />}
                        Save Guardian
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Attendance Tab */}
        {activeTab === "attendance" && (
          <div className="animate-in fade-in duration-300">
            <Card className="border-0 shadow-sm"><CardContent className="p-12 flex flex-col items-center text-center">
              <CheckCircle2 className="w-16 h-16 text-emerald-200 mb-4" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">Attendance records coming soon</h3>
              <p className="text-slate-500 max-w-sm">Attendance data will be displayed here once the module is connected.</p>
            </CardContent></Card>
          </div>
        )}

        {/* Scores Tab */}
        {activeTab === "scores" && (
          <div className="animate-in fade-in duration-300">
            <Card className="border-0 shadow-sm overflow-hidden">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold">
                  <tr><th className="px-6 py-4">Subject</th><th className="px-6 py-4 text-center">Avg Score</th><th className="px-6 py-4 text-center">Grade</th><th className="px-6 py-4">Predicate</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100 bg-white">
                  <tr className="hover:bg-slate-50"><td className="px-6 py-4 font-medium text-slate-900">Mathematics</td><td className="px-6 py-4 text-center font-mono font-bold">88.5</td><td className="px-6 py-4 text-center font-bold text-emerald-600">A</td><td className="px-6 py-4 text-slate-600">Sangat Baik</td></tr>
                  <tr className="hover:bg-slate-50"><td className="px-6 py-4 font-medium text-slate-900">Science</td><td className="px-6 py-4 text-center font-mono font-bold">78.0</td><td className="px-6 py-4 text-center font-bold text-blue-600">B</td><td className="px-6 py-4 text-slate-600">Baik</td></tr>
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* Notes Tab */}
        {activeTab === "notes" && (
          <div className="animate-in fade-in duration-300">
            <Card className="border-0 shadow-sm"><CardContent className="p-12 text-center">
              <FileText className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900">No documents yet</h3>
              <p className="text-slate-500">Notes and documents will appear here.</p>
            </CardContent></Card>
          </div>
        )}
      </PageContainer>
    </AppLayout>
  );
}
