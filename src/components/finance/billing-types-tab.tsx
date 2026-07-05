"use client";

import { useEffect, useState } from "react";
import { financeService } from "@/lib/finance/finance-service";
import { BillingType } from "@/lib/finance/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function BillingTypesTab() {
  const [billingTypes, setBillingTypes] = useState<BillingType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await financeService.getBillingTypes();
        setBillingTypes(data);
      } catch (error) {
        console.error("Failed to load billing types", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return <div className="p-4 text-center">Loading...</div>;
  }

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Installment</TableHead>
              <TableHead>Report Blocking</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {billingTypes.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No billing types found.
                </TableCell>
              </TableRow>
            ) : (
              billingTypes.map((type) => (
                <TableRow key={type.id}>
                  <TableCell className="font-medium">{type.name}</TableCell>
                  <TableCell>{type.description || "-"}</TableCell>
                  <TableCell>
                    {type.allow_installment ? "Yes" : "No"}
                  </TableCell>
                  <TableCell>
                    {type.report_blocking ? "Yes" : "No"}
                  </TableCell>
                  <TableCell>
                    <Badge variant={type.is_active ? "default" : "secondary"}>
                      {type.is_active ? "Active" : "Inactive"}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
