"use client";

import { useEffect, useState } from "react";
import AppLayout from "@/components/layout/app-layout";
import { PageContainer } from "@/components/shared/page-container";
import { PageHeader } from "@/components/shared/page-header";
import { RoleGuard } from "@/components/auth/role-guard";
import { TableShell } from "@/components/shared/data-table";
import { ActionDropdown } from "@/components/shared/action-dropdown";
import { StatusBadge } from "@/components/shared/status-badge";
import { MockFinanceService, Penalty } from "@/lib/services/mock-finance-service";
import { Plus } from "lucide-react";

export default function PenaltiesPage() {
  const [data, setData] = useState<Penalty[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await MockFinanceService.getPenalties();
        setData(result);
      } catch (error) {
        console.error("Error fetching penalties", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatValue = (type: string, value: number) => {
    if (type === "PERCENTAGE") {
      return `${value}%`;
    }
    return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(value);
  };



  return (
    <RoleGuard allowedRoles={["Admin", "Principal"]}>
      <AppLayout>
        <PageContainer>
          <PageHeader
            title="Penalties"
            description="Manage penalty rules for late payments."
            breadcrumbs={[
              { label: "Dashboard", href: "/dashboard" },
              { label: "Finance", href: "/finance" },
              { label: "Penalties" },
            ]}
            actions={(
              <button
                onClick={() => alert("Not implemented in this sprint")}
                className="inline-flex items-center justify-center rounded-lg bg-sd-primary px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-sd-primary/90 transition-colors focus:outline-none focus:ring-2 focus:ring-sd-primary/50 focus:ring-offset-2"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Penalty
              </button>
            )}
          />
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden mt-6">
            <TableShell headers={["Name","Type","Value","Grace Period","Description","Status","Actions"]}>

              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : data.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                    No data found.
                  </td>
                </tr>
              ) : (
                data.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900">{item.name}</td>
                    <td className="px-6 py-4 text-slate-600">{item.type}</td>
                    <td className="px-6 py-4 text-slate-600">{formatValue(item.type, item.value)}</td>
                    <td className="px-6 py-4 text-slate-600">{item.grace_period_days} Days</td>
                    <td className="px-6 py-4 text-slate-600">{item.description}</td>
                    <td className="px-6 py-4"><StatusBadge status={item.is_active ? "Active" : "Inactive"} /></td>
                    <td className="px-6 py-4 text-right">
                      <ActionDropdown
                        editHref="#"
                        onDelete={() => alert(`Delete ${item.name}`)}
                      />
                    </td>
                  </tr>
                ))
              )}
            </TableShell>
          </div>
        </PageContainer>
      </AppLayout>
    </RoleGuard>
  );
}
