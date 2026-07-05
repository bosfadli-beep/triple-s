"use client";

import { useEffect, useState } from "react";
import { financeService } from "@/lib/finance/finance-service";
import { StudentBilling } from "@/lib/finance/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

export function StudentBillingsTab() {
  const [studentBillings, setStudentBillings] = useState<StudentBilling[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await financeService.getStudentBillings();
        setStudentBillings(data);
      } catch (error) {
        console.error("Failed to load student billings", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading) {
    return <div className="p-4 text-center">Loading...</div>;
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
    }).format(amount);
  };

  const getStatusVariant = (status: string) => {
    switch (status.toLowerCase()) {
      case "paid":
        return "default";
      case "partial":
        return "secondary";
      case "unpaid":
      default:
        return "destructive";
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student ID</TableHead>
              <TableHead>Billing ID</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Remaining Amount</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {studentBillings.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center">
                  No student billings found.
                </TableCell>
              </TableRow>
            ) : (
              studentBillings.map((billing) => (
                <TableRow key={billing.id}>
                  <TableCell className="font-medium">
                    {billing.student_id}
                  </TableCell>
                  <TableCell>{billing.billing_id}</TableCell>
                  <TableCell>{formatCurrency(billing.total_amount)}</TableCell>
                  <TableCell>
                    {formatCurrency(billing.remaining_amount)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(billing.status)}>
                      {billing.status}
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
