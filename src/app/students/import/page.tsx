"use client";

import { useState } from "react";
import * as XLSX from "xlsx";
import AppLayout from "@/components/layout/app-layout";

export default function StudentImportPage() {
  const [rows, setRows] = useState<any[]>([]);

  const [validationResult, setValidationResult] =
    useState<{
      valid: number;
      invalid: number;
      errors: string[];
    } | null>(null);

  const handleFile = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];

    if (!file) return;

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

  return (
    <AppLayout>
      <h1 className="text-3xl font-bold mb-6">
        Import Students
      </h1>

      <div className="bg-white rounded-xl shadow p-6">
        <input
          type="file"
          accept=".xlsx,.xls"
          onChange={handleFile}
        />
      </div>

      {rows.length > 0 && (
        <div className="bg-white rounded-xl shadow p-6 mt-4">
          <h2 className="font-bold mb-4">
            Preview ({rows.length} rows)
          </h2>

          <table className="w-full border">
            <thead>
              <tr className="border-b">
                <th className="p-2 text-left">NIS</th>
                <th className="p-2 text-left">Full Name</th>
                <th className="p-2 text-left">Gender</th>
                <th className="p-2 text-left">Classroom</th>
                <th className="p-2 text-left">Status</th>
              </tr>
            </thead>

            <tbody>
              {rows.map((row, index) => (
                <tr
                  key={index}
                  className="border-b"
                >
                  <td className="p-2">
                    {row["NIS"]}
                  </td>

                  <td className="p-2">
                    {row["Full Name"]}
                  </td>

                  <td className="p-2">
                    {row["Gender"]}
                  </td>

                  <td className="p-2">
                    {row["Classroom"]}
                  </td>

                  <td className="p-2">
                    {row["Status"]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={validateData}
            className="mt-4 bg-yellow-600 text-white px-4 py-2 rounded-lg"
          >
            Validate
          </button>

          {validationResult && (
            <div className="mt-4 border rounded-lg p-4">
              <p>
                Valid Rows: {validationResult.valid}
              </p>

              <p>
                Invalid Rows:{" "}
                {validationResult.invalid}
              </p>

              {validationResult.errors.length >
                0 && (
                <ul className="mt-2 text-red-600">
                  {validationResult.errors.map(
                    (error, index) => (
                      <li key={index}>
                        {error}
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>
          )}

          <button
            className="mt-4 ml-2 bg-green-600 text-white px-4 py-2 rounded-lg"
          >
            Import Students
          </button>
        </div>
      )}
    </AppLayout>
  );
}