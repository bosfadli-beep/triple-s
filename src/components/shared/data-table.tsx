import { ReactNode } from "react";
import { Card } from "@/components/ui/card";

interface TableShellProps {
  headers: string[];
  children: ReactNode;
}

export function TableShell({ headers, children }: TableShellProps) {
  return (
    <Card className="border-0 shadow-sm overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 border-b border-slate-100 font-semibold sticky top-0">
            <tr>
              {headers.map((header, i) => (
                <th
                  key={i}
                  className={`px-6 py-4 ${header === "Actions" ? "text-right" : ""}`}
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 bg-white">
            {children}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
