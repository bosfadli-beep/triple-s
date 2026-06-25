"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import AppLayout from "@/components/layout/app-layout";
import { supabase } from "@/lib/supabase-client";

type ValidationResult = {
  valid: number;
  invalid: number;
  errors: string[];
};

type ImportReport = {
  imported: number;
  skipped: number;
  failed: number;
  details: string[];
};

export default function StudentImportPage() {
  const [rows, setRows] = useState<Record<string, string | number | boolean | null>[]>([]);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [importReport, setImportReport] = useState<ImportReport | null>(null);

  const [validationResult, setValidationResult] =
    useState<ValidationResult | null>(null);

  const handleFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setFileName(file.name);
    setImportReport(null);

    const data = await file.arrayBuffer();

    const workbook = XLSX.read(data);

    const sheet =
      workbook.Sheets[workbook.SheetNames[0]];

    const json =
      XLSX.utils.sheet_to_json(sheet);

    setRows(json as Record<string, string | number | boolean | null>[]);
    setValidationResult(null);
  };

  const validateData = () => {
    const errors: string[] = [];

    rows.forEach((row, index) => {
      if (!row["NIS"]) {
        errors.push(
          `Row ${index + 2}: NIS is required`
        );
      }

      if (!row["Full Name"]) {
        errors.push(
          `Row ${index + 2}: Full Name is required`
        );
      }

      if (
        row["Gender"] !== "L" &&
        row["Gender"] !== "P"
      ) {
        errors.push(
          `Row ${index + 2}: Gender must be L or P`
        );
      }

      if (!row["Classroom"]) {
        errors.push(
          `Row ${index + 2}: Classroom is required`
        );
      }

      const allowedStatus = [
        "Active",
        "Inactive",
        "Graduated",
        "Transferred",
      ];

      if (
        row["Status"] &&
        !allowedStatus.includes(String(row["Status"]))
      ) {
        errors.push(
          `Row ${index + 2}: Invalid status`
        );
      }
    });

    setValidationResult({
      valid: rows.length - errors.length,
      invalid: errors.length,
      errors,
    });
  };

  const handleImport = async () => {
    if (!validationResult || validationResult.invalid > 0) return;

    setLoading(true);
    setImportReport(null);

    let imported = 0;
    let skipped = 0;
    let failed = 0;
    const details: string[] = [];

    try {
      // 1. Get active Academic Year
      const { data: activeAy, error: ayError } = await supabase
        .from("academic_years")
        .select("id")
        .eq("is_active", true)
        .single();

      if (ayError || !activeAy) throw new Error("No active Academic Year found.");

      // 2. Get active Semester
      const { data: activeSem, error: semError } = await supabase
        .from("semesters")
        .select("id")
        .eq("is_active", true)
        .single();

      if (semError || !activeSem) throw new Error("No active Semester found.");

      // 3. Pre-fetch classrooms to map names to IDs
      const { data: classroomsData } = await supabase.from("classrooms").select("id, name");
      const classroomMap = new Map((classroomsData || []).map(c => [c.name, c.id]));

      const today = new Date().toISOString().split('T')[0];

      // Process rows individually to handle duplicates and mappings
      for (const row of rows) {
        const nis = String(row["NIS"]);
        const fullName = String(row["Full Name"]);
        const gender = String(row["Gender"]);
        const status = String(row["Status"] || "Active");
        const classroomName = String(row["Classroom"]);
        const classroomId = classroomMap.get(classroomName);

        // Check for existing NIS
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

        // Insert student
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

        // Insert student_classroom if classroom was valid
        if (classroomId && studentData) {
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
        }

        imported++;
      }

      setImportReport({ imported, skipped, failed, details });

    } catch (error: unknown) {
      setImportReport({
        imported, skipped, failed,
        details: [`Fatal error during import: ${(error as Error).message}`]
      });
    } finally {
      setLoading(false);
    }
  };

  const classroomCount = new Set(
    rows.map((row) => row["Classroom"])
  ).size;

  const maleCount = rows.filter(
    (row) => row["Gender"] === "L"
  ).length;

  const femaleCount = rows.filter(
    (row) => row["Gender"] === "P"
  ).length;

  return (
    <AppLayout>
      <h1 className="text-3xl font-bold mb-6">
        Import Students
      </h1>

      <div className="bg-white rounded-xl shadow p-6">
        <h2 className="font-semibold mb-4">
          Upload Excel File
        </h2>

        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFile}
        />

        {fileName && (
          <p className="mt-3 text-sm text-slate-500">
            Selected file: {fileName}
          </p>
        )}
      </div>

      {importReport && (
        <div className="mt-6 border rounded-xl p-6 bg-white shadow">
          <h2 className="text-2xl font-bold mb-4">Import Report</h2>
          <div className="grid grid-cols-3 gap-4 mb-4">
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-slate-500 text-sm">Imported Successfully</p>
              <p className="text-3xl font-bold text-green-600">{importReport.imported}</p>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <p className="text-slate-500 text-sm">Skipped (Duplicates)</p>
              <p className="text-3xl font-bold text-yellow-600">{importReport.skipped}</p>
            </div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-slate-500 text-sm">Failed</p>
              <p className="text-3xl font-bold text-red-600">{importReport.failed}</p>
            </div>
          </div>

          {importReport.details.length > 0 && (
            <div className="mt-4 max-h-48 overflow-y-auto bg-slate-50 p-4 border rounded-lg text-sm">
              <ul className="space-y-1">
                {importReport.details.map((detail, idx) => (
                  <li key={idx} className={detail.includes("Failed") || detail.includes("Fatal") ? "text-red-600" : "text-slate-600"}>
                    • {detail}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {rows.length > 0 && !importReport && (
        <>
          <div className="grid grid-cols-4 gap-4 mt-6">
            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-slate-500 text-sm">
                Students Found
              </p>

              <p className="text-3xl font-bold">
                {rows.length}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-slate-500 text-sm">
                Classrooms Found
              </p>

              <p className="text-3xl font-bold">
                {classroomCount}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-slate-500 text-sm">
                Male Students
              </p>

              <p className="text-3xl font-bold">
                {maleCount}
              </p>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-slate-500 text-sm">
                Female Students
              </p>

              <p className="text-3xl font-bold">
                {femaleCount}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-6 mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="font-bold">
                Preview ({rows.length} rows)
              </h2>

              <div className="flex gap-2">
                <button
                  onClick={validateData}
                  className="bg-yellow-600 text-white px-4 py-2 rounded-lg"
                >
                  Validate
                </button>

                <button
                  onClick={handleImport}
                  disabled={
                    !validationResult ||
                    validationResult.invalid > 0 ||
                    loading
                  }
                  className={`px-4 py-2 rounded-lg text-white ${
                    validationResult &&
                    validationResult.invalid === 0 && !loading
                      ? "bg-green-600"
                      : "bg-slate-400"
                  }`}
                >
                  {loading ? "Importing..." : "Import Students"}
                </button>
              </div>
            </div>

            <div className="overflow-auto">
              <table className="w-full border">
                <thead>
                  <tr className="border-b bg-slate-50">
                    <th className="p-3 text-left">
                      NIS
                    </th>
                    <th className="p-3 text-left">
                      Full Name
                    </th>
                    <th className="p-3 text-left">
                      Gender
                    </th>
                    <th className="p-3 text-left">
                      Classroom
                    </th>
                    <th className="p-3 text-left">
                      Status
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {rows.map((row, index) => (
                    <tr
                      key={index}
                      className="border-b"
                    >
                      <td className="p-3">
                        {row["NIS"]}
                      </td>

                      <td className="p-3">
                        {row["Full Name"]}
                      </td>

                      <td className="p-3">
                        {row["Gender"]}
                      </td>

                      <td className="p-3">
                        {row["Classroom"]}
                      </td>

                      <td className="p-3">
                        {row["Status"]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {validationResult && (
              <div className="mt-6 border rounded-xl p-4">
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-slate-500 text-sm">
                      Valid Rows
                    </p>

                    <p className="text-3xl font-bold text-green-600">
                      {validationResult.valid}
                    </p>
                  </div>

                  <div>
                    <p className="text-slate-500 text-sm">
                      Invalid Rows
                    </p>

                    <p className="text-3xl font-bold text-red-600">
                      {validationResult.invalid}
                    </p>
                  </div>
                </div>

                {validationResult.invalid === 0 ? (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    ✅ All rows passed validation.
                    Ready for import.
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <ul className="text-red-600">
                      {validationResult.errors.map(
                        (error, index) => (
                          <li key={index}>
                            • {error}
                          </li>
                        )
                      )}
                    </ul>
                  </div>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </AppLayout>
  );
}
