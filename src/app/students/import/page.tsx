"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import AppLayout from "@/components/layout/app-layout";

type ValidationResult = {
  valid: number;
  invalid: number;
  errors: string[];
};

export default function StudentImportPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [fileName, setFileName] = useState("");

  const [validationResult, setValidationResult] =
    useState<ValidationResult | null>(null);

  const handleFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

    setFileName(file.name);

    const data = await file.arrayBuffer();

    const workbook = XLSX.read(data);

    const sheet =
      workbook.Sheets[workbook.SheetNames[0]];

    const json =
      XLSX.utils.sheet_to_json(sheet);

    setRows(json);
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
        !allowedStatus.includes(row["Status"])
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

      {rows.length > 0 && (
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
                  disabled={
                    !validationResult ||
                    validationResult.invalid > 0
                  }
                  className={`px-4 py-2 rounded-lg text-white ${
                    validationResult &&
                    validationResult.invalid === 0
                      ? "bg-green-600"
                      : "bg-slate-400"
                  }`}
                >
                  Import Students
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