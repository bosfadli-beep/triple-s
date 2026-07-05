"use client";

import { useEffect, useState } from "react";
import { financeService } from "@/lib/finance/finance-service";
import { Billing } from "@/lib/finance/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export function BillingsTab() {
  const [billings, setBillings] = useState<Billing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await financeService.getBillings();
        setBillings(data);
      } catch (error) {
        console.error("Failed to load billings", error);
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
              <TableHead>Title</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Academic Year ID</TableHead>
              <TableHead>Billing Type ID</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {billings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No billings found.
                </TableCell>
              </TableRow>
            ) : (
              billings.map((billing) => (
                <TableRow key={billing.id}>
                  <TableCell className="font-medium">{billing.title}</TableCell>
                  <TableCell>
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                    }).format(billing.amount)}
                  </TableCell>
                  <TableCell>
                    {new Date(billing.due_date).toLocaleDateString()}
                  </TableCell>
                  <TableCell>{billing.academic_year_id}</TableCell>
                  <TableCell>{billing.billing_type_id}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
