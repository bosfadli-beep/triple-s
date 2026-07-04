"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Wallet, CreditCard, PieChart } from "lucide-react";

export default function FinanceSummary() {
  const financeStats = {
    pendingPayments: 15,
    totalRevenue: "Rp 150.000.000",
    activeDiscounts: 5
  };

  return (
    <Card className="border-0 shadow-sm border-t-4 border-t-blue-500">
      <CardHeader className="pb-4 border-b border-slate-100">
        <CardTitle className="text-lg font-semibold flex items-center gap-2">
          <Wallet className="w-5 h-5 text-blue-500" />
          Finance Summary
        </CardTitle>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y divide-slate-100">
          <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                <CreditCard className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Pending Payments</h4>
                <p className="text-xs text-slate-500 mt-0.5">Tuition fees overdue</p>
              </div>
            </div>
            <span className="bg-amber-100 text-amber-700 text-xs font-bold px-2 py-1 rounded">{financeStats.pendingPayments}</span>
          </div>
          <div className="p-4 hover:bg-slate-50 transition-colors flex items-center justify-between">
             <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <PieChart className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-900">Total Revenue</h4>
                <p className="text-xs text-slate-500 mt-0.5">This month</p>
              </div>
            </div>
            <span className="text-sm font-bold text-slate-900">{financeStats.totalRevenue}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
