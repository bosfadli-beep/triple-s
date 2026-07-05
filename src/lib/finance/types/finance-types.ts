export interface BillingType {
  id: string;
  name: string;
  description: string | null;
  allow_installment: boolean;
  report_blocking: boolean;
  is_active: boolean;
  created_at: string;
}

export interface Billing {
  id: string;
  billing_type_id: string;
  academic_year_id: string;
  title: string;
  amount: number;
  due_date: string;
  notes: string | null;
  created_at: string;

  billing_type?: BillingType;
}

export interface StudentBilling {
  id: string;
  student_id: string;
  billing_id: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: string; // e.g., 'Unpaid', 'Partial', 'Paid'
  created_at: string;

  billing?: Billing;
  student?: {
    id: string;
    nis: string;
    profile: {
      full_name: string;
    };
    current_classroom?: {
      name: string;
    };
  };
}

export interface PaymentTransaction {
  id: string;
  student_billing_id: string;
  receipt_number: string;
  payment_date: string;
  amount: number;
  payment_method: string;
  transfer_proof_url: string | null;
  notes: string | null;
  verified: boolean;
  verified_by: string | null;
  verified_at: string | null;
  created_at: string;

  student_billing?: StudentBilling;
  verifier?: {
    profile: {
      full_name: string;
    };
  };
}

export interface ReceivePaymentDTO {
  student_billing_id: string;
  amount: number;
  payment_method: string;
  transfer_proof_url?: string;
  notes?: string;
}
