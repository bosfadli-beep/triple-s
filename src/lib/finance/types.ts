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
}

export interface StudentBilling {
  id: string;
  student_id: string;
  billing_id: string;
  total_amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: string; // 'Unpaid', 'Partial', 'Paid'
  created_at: string;
}
