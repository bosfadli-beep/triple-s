"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";
import { ChevronLeft, Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2, Info, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

// Define the expected structure of a row from the Excel file
interface ExpectedExcelRow {
  NIS: string | number;
  "Full Name": string;
  Gender: string;
  Classroom: string;
  Status: string;
}

export default function ImportStudentsPage() {
  const router = useRouter();
  const [rows, setRows] = useState<ExpectedExcelRow[]>([]);
  const [fileName, setFileName] = useState("");
  const [validationResult, setValidationResult] = useState<{
    valid: number;
    invalid: number;
    errors: string[];
  } | null>(null);

  const [importReport, setImportReport] = useState<{
    imported: number;
    skipped: number;
    failed: number;
    details: string[];
  } | null>(null);

  const [step, setStep] = useState(1);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();

    reader.onload = (event) => {
      const data = event.target?.result;
      const workbook = XLSX.read(data, {
        type: "binary",
      });

      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];

      const jsonData = XLSX.utils.sheet_to_json(
        sheet
      ) as ExpectedExcelRow[];

      setRows(jsonData);
      setValidationResult(null);
      setImportReport(null);
      setStep(2);
    };

    reader.readAsBinaryString(file);
  };

  const validateData = () => {
    const errors: string[] = [];
    let validCount = 0;
    let invalidCount = 0;

    rows.forEach((row, index) => {
      const rowIndex = index + 2;

      if (!row["NIS"]) {
        errors.push(`Row ${rowIndex}: NIS is missing`);
        invalidCount++;
        return;
      }

      if (!row["Full Name"]) {
        errors.push(
          `Row ${rowIndex}: Full Name is missing`
        );
        invalidCount++;
        return;
      }

      validCount++;
    });

    setValidationResult({
      valid: validCount,
      invalid: invalidCount,
      errors,
    });
    setStep(3);
  };

  const handleImport = async () => {
    if (!validationResult || validationResult.invalid > 0) return;

    setStep(4);
    let imported = 0;
    let skipped = 0;
    let failed = 0;
    const details: string[] = [];

    try {
      const today = new Date().toISOString().split('T')[0];

      const { data: activeAy, error: ayError } = await supabase
        .from("academic_years")
        .select("id")
        .eq("is_active", true)
        .single();

      if (ayError || !activeAy) throw new Error("No active Academic Year found.");

      const { data: activeSem, error: semError } = await supabase
        .from("semesters")
        .select("id")
        .eq("is_active", true)
        .single();

      if (semError || !activeSem) throw new Error("No active Semester found.");

      const { data: classroomsData } = await supabase.from("classrooms").select("id, name");

      for (const row of rows) {
        const nis = String(row["NIS"]);
        const fullName = row["Full Name"];
        const gender = row["Gender"] === "L" || row["Gender"] === "P" ? row["Gender"] : "L";
        const status = row["Status"] || "Active";
        const classroomName = row["Classroom"];

        const classroomId = classroomsData?.find(c => c.name.toLowerCase() === classroomName?.toLowerCase())?.id;

        const { data: existing } = await supabase
          .from("students")
          .select("id")
          .eq("nis", nis)
          .single();

        if (existing) {
          skipped++;
          details.push(`Skipped NIS ${nis} (${fullName}): Already exists.`);
          continue;
        }

        const { data: studentData, error: studentError } = await supabase
          .from("students")
          .insert([{
            nis,
            full_name: fullName,
            gender,
            status,
            entry_academic_year_id: activeAy.id,
            student_status_date: today,
            entry_date: today,
            current_classroom_id: classroomId || null
          }])
          .select("id")
          .single();

        if (studentError) {
          failed++;
          details.push(`Failed to import NIS ${nis} (${fullName}): ${studentError.message}`);
          continue;
        }

        if (studentData) {
          if (classroomId) {
            const { error: mappingError } = await supabase
              .from("student_classrooms")
              .insert([{
                student_id: studentData.id,
                classroom_id: classroomId,
                academic_year_id: activeAy.id,
                semester_id: activeSem.id,
                start_date: today
              }]);

            if (mappingError) {
              details.push(`Warning: Failed to map classroom for NIS ${nis}: ${mappingError.message}`);
            }
          } else {
            details.push(`Warning: Classroom '${classroomName}' not found for NIS ${nis}. Student imported but not assigned.`);
          }
        }

        imported++;
      }

      setImportReport({ imported, skipped, failed, details });
      setStep(5);

    } catch (error: unknown) {
      setImportReport({
        imported, skipped, failed,
        details: [`Fatal error during import: ${(error as Error).message}`]
      });
      setStep(5);
    }
  };

  const steps = [
    { id: 1, title: "Upload" },
    { id: 2, title: "Preview" },
    { id: 3, title: "Validate" },
    { id: 4, title: "Import" }
  ];

  const classroomCount = new Set(rows.map((row) => row["Classroom"])).size;
  const maleCount = rows.filter((row) => row["Gender"] === "L").length;
  const femaleCount = rows.filter((row) => row["Gender"] === "P").length;

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex items-center gap-4">
          <Button variant="outline" size="icon" onClick={() => router.push('/students')} className="h-9 w-9 bg-white">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Import Students</h1>
            <p className="text-sm text-slate-500 mt-1">Bulk upload student records using an Excel file.</p>
          </div>
        </div>

        {/* Stepper UI */}
        <div className="py-6 px-4">
          <div className="flex items-center justify-between max-w-3xl mx-auto relative">
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10 rounded-full"></div>
            <div
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-sd-primary transition-all duration-500 -z-10 rounded-full"
              style={{ width: `${((Math.min(step, 4) - 1) / 3) * 100}%` }}
            ></div>

            {steps.map((s) => (
              <div key={s.id} className="flex flex-col items-center gap-2">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-colors ${
                  step > s.id ? "bg-sd-primary text-white" :
                  step === s.id ? "bg-white border-2 border-sd-primary text-sd-primary shadow-sm" :
                  "bg-slate-100 text-slate-400"
                }`}>
                  {step > s.id ? <Check className="w-5 h-5" /> : s.id}
                </div>
                <span className={`text-xs font-semibold ${step >= s.id ? "text-sd-primary" : "text-slate-400"}`}>
                  {s.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Step 1: Upload */}
        {step === 1 && (
          <Card className="border-2 border-dashed border-slate-200 shadow-none hover:border-sd-primary/50 transition-colors">
            <CardContent className="p-12">
              <div className="flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 bg-sd-primary/5 rounded-2xl flex items-center justify-center mb-6">
                  <FileSpreadsheet className="w-8 h-8 text-sd-primary" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">Upload Excel File</h3>
                <p className="text-slate-500 max-w-sm mb-8 text-sm">
                  Drag and drop your .xlsx or .xls file here, or click to browse. Ensure it matches the required template format.
                </p>

                <div className="relative">
                  <input
                    type="file"
                    accept=".xlsx,.xls"
                    onChange={handleFile}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <Button className="bg-sd-primary hover:bg-sd-primary/90 text-white pointer-events-none">
                    <Upload className="w-4 h-4 mr-2" />
                    Select File
                  </Button>
                </div>

                <div className="mt-8 flex items-center gap-2 text-xs text-slate-400 bg-slate-50 px-4 py-2 rounded-lg">
                  <Info className="w-4 h-4" />
                  Template requires: NIS, Full Name, Gender, Classroom, Status
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: Preview */}
        {step === 2 && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="border-0 shadow-sm"><CardContent className="p-6"><p className="text-slate-500 text-sm font-medium mb-1">Rows Found</p><p className="text-3xl font-bold text-slate-900">{rows.length}</p></CardContent></Card>
              <Card className="border-0 shadow-sm"><CardContent className="p-6"><p className="text-slate-500 text-sm font-medium mb-1">Classrooms</p><p className="text-3xl font-bold text-slate-900">{classroomCount}</p></CardContent></Card>
              <Card className="border-0 shadow-sm"><CardContent className="p-6"><p className="text-slate-500 text-sm font-medium mb-1">Male (L)</p><p className="text-3xl font-bold text-slate-900">{maleCount}</p></CardContent></Card>
              <Card className="border-0 shadow-sm"><CardContent className="p-6"><p className="text-slate-500 text-sm font-medium mb-1">Female (P)</p><p className="text-3xl font-bold text-slate-900">{femaleCount}</p></CardContent></Card>
            </div>

            <Card className="border-0 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-white">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded bg-sd-primary/10 flex items-center justify-center text-sd-primary">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900 text-sm">{fileName}</h3>
                    <p className="text-xs text-slate-500">Previewing first {Math.min(rows.length, 5)} rows</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setStep(1)} className="bg-white">Change File</Button>
                  <Button onClick={validateData} className="bg-yellow-500 hover:bg-yellow-600 text-white">Validate Data</Button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100">
                    <tr>
                      <th className="px-6 py-3">NIS</th>
                      <th className="px-6 py-3">Full Name</th>
                      <th className="px-6 py-3">Gender</th>
                      <th className="px-6 py-3">Classroom</th>
                      <th className="px-6 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {rows.slice(0, 5).map((row, index) => (
                      <tr key={index}>
                        <td className="px-6 py-3 font-medium text-slate-900">{row["NIS"]}</td>
                        <td className="px-6 py-3">{row["Full Name"]}</td>
                        <td className="px-6 py-3">{row["Gender"]}</td>
                        <td className="px-6 py-3">{row["Classroom"]}</td>
                        <td className="px-6 py-3">{row["Status"]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {rows.length > 5 && (
                <div className="px-6 py-3 bg-slate-50 text-center text-xs text-slate-500 border-t border-slate-100">
                  + {rows.length - 5} more rows...
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Step 3: Validate */}
        {step === 3 && validationResult && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className={`border-0 shadow-sm ${validationResult.invalid === 0 ? 'bg-white' : 'border border-red-100'}`}>
              <CardContent className="p-8">
                <div className="flex flex-col items-center text-center">
                  {validationResult.invalid === 0 ? (
                    <>
                      <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-6">
                        <CheckCircle2 className="w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 mb-2">Validation Successful</h3>
                      <p className="text-slate-500 mb-8 max-w-md">All {validationResult.valid} rows have passed validation checks and are ready to be imported into the system.</p>

                      <div className="flex gap-3">
                        <Button variant="outline" onClick={() => setStep(2)}>Back to Preview</Button>
                        <Button onClick={handleImport} className="bg-sd-primary hover:bg-sd-primary/90 text-white min-w-[140px]">
                          Start Import
                        </Button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mb-6">
                        <AlertCircle className="w-8 h-8" />
                      </div>
                      <h3 className="text-2xl font-bold text-slate-900 mb-2">Validation Failed</h3>
                      <p className="text-slate-500 mb-6 max-w-md">Found {validationResult.invalid} errors in your data. Please fix these issues in your Excel file and upload again.</p>

                      <div className="w-full text-left bg-red-50 rounded-xl p-4 mb-6 border border-red-100 max-h-64 overflow-y-auto">
                        <ul className="space-y-2">
                          {validationResult.errors.map((err, i) => (
                            <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                              <span className="mt-0.5">•</span> <span>{err}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Button onClick={() => setStep(1)} variant="outline">Upload New File</Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Step 4: Loading */}
        {step === 4 && (
          <Card className="border-0 shadow-sm bg-white">
            <CardContent className="p-16 flex flex-col items-center justify-center text-center">
              <Loader2 className="w-12 h-12 animate-spin text-sd-primary mb-6" />
              <h3 className="text-xl font-bold text-slate-900 mb-2">Importing Data...</h3>
              <p className="text-slate-500 max-w-xs">Please wait while we process and save {rows.length} records. Do not close this page.</p>
            </CardContent>
          </Card>
        )}

        {/* Step 5: Report */}
        {step === 5 && importReport && (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Card className="border-0 shadow-sm overflow-hidden">
              <div className={`h-2 ${importReport.failed === 0 ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
              <CardContent className="p-8">
                <div className="flex flex-col items-center text-center mb-8">
                  {importReport.failed === 0 ? (
                    <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
                      <CheckCircle2 className="w-8 h-8" />
                    </div>
                  ) : (
                    <div className="w-16 h-16 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center mb-4">
                      <AlertCircle className="w-8 h-8" />
                    </div>
                  )}
                  <h3 className="text-2xl font-bold text-slate-900 mb-2">Import Complete</h3>
                  <p className="text-slate-500">Processed {rows.length} total records from the file.</p>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-8">
                  <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
                    <p className="text-sm font-medium text-slate-500 mb-1">Imported</p>
                    <p className="text-3xl font-bold text-emerald-600">{importReport.imported}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
                    <p className="text-sm font-medium text-slate-500 mb-1">Skipped (Dupes)</p>
                    <p className="text-3xl font-bold text-amber-500">{importReport.skipped}</p>
                  </div>
                  <div className="bg-slate-50 rounded-xl p-4 text-center border border-slate-100">
                    <p className="text-sm font-medium text-slate-500 mb-1">Failed</p>
                    <p className="text-3xl font-bold text-red-500">{importReport.failed}</p>
                  </div>
                </div>

                {importReport.details.length > 0 && (
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                    <h4 className="text-sm font-semibold text-slate-900 mb-3 flex items-center gap-2">
                      <Info className="w-4 h-4 text-slate-500" /> Import Logs
                    </h4>
                    <div className="max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                      <ul className="space-y-2">
                        {importReport.details.map((detail, idx) => (
                          <li key={idx} className={`text-xs p-2 rounded ${detail.includes("Failed") || detail.includes("Fatal") ? "bg-red-50 text-red-700" : detail.includes("Warning") ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-600"}`}>
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}

                <div className="mt-8 flex justify-center gap-4">
                  <Button variant="outline" onClick={() => { setRows([]); setStep(1); setFileName(""); }}>Import Another File</Button>
                  <Button onClick={() => router.push('/students')} className="bg-sd-primary text-white">Go to Students List</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

      </div>
    </AppLayout>
  );
}