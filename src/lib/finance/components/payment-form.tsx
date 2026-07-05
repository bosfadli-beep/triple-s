"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { FinanceService } from "../services/finance-service";
import { StudentBilling, ReceivePaymentDTO } from "../types/finance-types";
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toastService } from "@/lib/errors/toast-service";

interface PaymentFormProps {
  onSuccess?: () => void;
}

export function PaymentForm({ onSuccess }: PaymentFormProps) {
  const router = useRouter();
  const [billings, setBillings] = useState<StudentBilling[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<ReceivePaymentDTO>({
    student_billing_id: "",
    amount: 0,
    payment_method: "Cash",
    transfer_proof_url: "",
    notes: "",
  });

  useEffect(() => {
    const fetchBillings = async () => {
      setIsLoading(true);
      try {
        const data = await FinanceService.getStudentBillings();
        setBillings(data.filter(b => b.remaining_amount > 0));
      } catch {
        toastService.error("Failed to load student billings");
      } finally {
        setIsLoading(false);
      }
    };
    fetchBillings();
  }, []);

  const selectedBilling = billings.find(b => b.id === formData.student_billing_id);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.student_billing_id || formData.amount <= 0) {
      toastService.error("Please fill in all required fields correctly.");
      return;
    }
    if (selectedBilling && formData.amount > selectedBilling.remaining_amount) {
      toastService.error("Payment amount cannot exceed remaining balance.");
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await FinanceService.receivePayment(formData, "admin-user-id");
      toastService.success(`Payment ${result.receipt_number} recorded successfully.`);
      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/finance/payments");
      }
    } catch (error: unknown) {
      toastService.error(error instanceof Error ? error.message : "Failed to record payment");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-2xl mx-auto border-0 shadow-sm">
      <CardHeader>
        <CardTitle>Receive Payment</CardTitle>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="billing">Student Billing *</Label>
            <Select
              value={formData.student_billing_id}
              onValueChange={(value) => {
                const billing = billings.find(b => b.id === value);
                setFormData({
                  ...formData,
                  student_billing_id: value,
                  amount: billing ? billing.remaining_amount : 0
                });
              }}
              disabled={isLoading}
            >
              <SelectTrigger id="billing">
                <SelectValue placeholder={isLoading ? "Loading..." : "Select a billing to pay"} />
              </SelectTrigger>
              <SelectContent>
                {billings.map(billing => (
                  <SelectItem key={billing.id} value={billing.id}>
                    {billing.student?.profile.full_name} - {billing.billing?.title} (Rem: Rp {billing.remaining_amount.toLocaleString()})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="amount">Payment Amount (Rp) *</Label>
            <Input
              id="amount"
              type="number"
              min="0"
              max={selectedBilling ? selectedBilling.remaining_amount : undefined}
              value={formData.amount}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, amount: Number(e.target.value) })}
              required
            />
            {selectedBilling && (
              <p className="text-xs text-slate-500">
                Max amount: Rp {selectedBilling.remaining_amount.toLocaleString()}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="method">Payment Method *</Label>
            <Select
              value={formData.payment_method}
              onValueChange={(value) => setFormData({ ...formData, payment_method: value })}
            >
              <SelectTrigger id="method">
                <SelectValue placeholder="Select payment method" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Cash">Cash</SelectItem>
                <SelectItem value="Bank Transfer">Bank Transfer</SelectItem>
                <SelectItem value="Credit Card">Credit Card</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="proof">Transfer Proof URL</Label>
            <Input
              id="proof"
              type="url"
              placeholder="https://..."
              value={formData.transfer_proof_url || ""}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFormData({ ...formData, transfer_proof_url: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes</Label>
            <Textarea
              id="notes"
              placeholder="Any additional notes..."
              value={formData.notes || ""}
              onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setFormData({ ...formData, notes: e.target.value })}
            />
          </div>
        </CardContent>
        <CardFooter className="flex justify-end space-x-2 border-t pt-4">
          <Button type="button" variant="outline" onClick={() => router.back()} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || !formData.student_billing_id}>
            {isSubmitting ? "Processing..." : "Record Payment"}
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
