import { AppError, ErrorType } from '@/lib/errors/error-types';
import { PaymentTransaction, StudentBilling, ReceivePaymentDTO } from '../types/finance-types';
import { AuditService } from '@/lib/audit/audit-service';

// Mock data to handle DB being down
const MOCK_STUDENT_BILLINGS: StudentBilling[] = [
  {
    id: 'sb-1',
    student_id: 'student-1',
    billing_id: 'b-1',
    total_amount: 1500000,
    paid_amount: 500000,
    remaining_amount: 1000000,
    status: 'Partial',
    created_at: new Date().toISOString(),
    billing: {
      id: 'b-1',
      billing_type_id: 'bt-1',
      academic_year_id: 'ay-1',
      title: 'Tuition Fee - Semester 1 2026/2027',
      amount: 1500000,
      due_date: '2026-08-01',
      notes: null,
      created_at: new Date().toISOString(),
      billing_type: {
        id: 'bt-1',
        name: 'Tuition',
        description: 'Monthly tuition fee',
        allow_installment: true,
        report_blocking: true,
        is_active: true,
        created_at: new Date().toISOString()
      }
    },
    student: {
      id: 'student-1',
      nis: '2024001',
      profile: { full_name: 'John Doe' },
      current_classroom: { name: 'Grade 1A' }
    }
  },
  {
    id: 'sb-2',
    student_id: 'student-2',
    billing_id: 'b-1',
    total_amount: 1500000,
    paid_amount: 1500000,
    remaining_amount: 0,
    status: 'Paid',
    created_at: new Date().toISOString(),
    billing: {
      id: 'b-1',
      billing_type_id: 'bt-1',
      academic_year_id: 'ay-1',
      title: 'Tuition Fee - Semester 1 2026/2027',
      amount: 1500000,
      due_date: '2026-08-01',
      notes: null,
      created_at: new Date().toISOString(),
      billing_type: {
        id: 'bt-1',
        name: 'Tuition',
        description: 'Monthly tuition fee',
        allow_installment: true,
        report_blocking: true,
        is_active: true,
        created_at: new Date().toISOString()
      }
    },
    student: {
      id: 'student-2',
      nis: '2024002',
      profile: { full_name: 'Jane Smith' },
      current_classroom: { name: 'Grade 1B' }
    }
  }
];

const MOCK_PAYMENTS: PaymentTransaction[] = [
  {
    id: 'pt-1',
    student_billing_id: 'sb-1',
    receipt_number: 'RCP-2026-001',
    payment_date: new Date().toISOString(),
    amount: 500000,
    payment_method: 'Bank Transfer',
    transfer_proof_url: null,
    notes: 'First installment',
    verified: true,
    verified_by: 'admin-1',
    verified_at: new Date().toISOString(),
    created_at: new Date().toISOString(),
    student_billing: MOCK_STUDENT_BILLINGS[0]
  },
  {
    id: 'pt-2',
    student_billing_id: 'sb-2',
    receipt_number: 'RCP-2026-002',
    payment_date: new Date(Date.now() - 86400000).toISOString(),
    amount: 1500000,
    payment_method: 'Cash',
    transfer_proof_url: null,
    notes: 'Full payment',
    verified: false,
    verified_by: null,
    verified_at: null,
    created_at: new Date(Date.now() - 86400000).toISOString(),
    student_billing: MOCK_STUDENT_BILLINGS[1]
  }
];

export class MockFinanceService {

  static async getStudentBillings(): Promise<StudentBilling[]> {
    try {
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 500));
      return [...MOCK_STUDENT_BILLINGS];
    } catch (error) {
       throw new AppError({
        type: ErrorType.NETWORK,
        message: 'Failed to fetch student billings',
        originalError: error,
      });
    }
  }

  static async getPaymentHistory(): Promise<PaymentTransaction[]> {
    try {
      await new Promise(resolve => setTimeout(resolve, 500));
      return [...MOCK_PAYMENTS].sort((a, b) => new Date(b.payment_date).getTime() - new Date(a.payment_date).getTime());
    } catch (error) {
       throw new AppError({
        type: ErrorType.NETWORK,
        message: 'Failed to fetch payment history',
        originalError: error,
      });
    }
  }

  static async getPaymentDetails(id: string): Promise<PaymentTransaction> {
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      const payment = MOCK_PAYMENTS.find(p => p.id === id);

      if (!payment) {
        throw new AppError({
          type: ErrorType.VALIDATION,
          message: 'Payment not found',
        });
      }

      return { ...payment };
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError({
        type: ErrorType.NETWORK,
        message: 'Failed to fetch payment details',
        originalError: error,
      });
    }
  }

  static async receivePayment(data: ReceivePaymentDTO, userId: string): Promise<PaymentTransaction> {
    try {
      await new Promise(resolve => setTimeout(resolve, 600));

      const billingIndex = MOCK_STUDENT_BILLINGS.findIndex(b => b.id === data.student_billing_id);
      if (billingIndex === -1) {
        throw new AppError({
          type: ErrorType.VALIDATION,
          message: 'Student billing not found'
        });
      }

      const billing = MOCK_STUDENT_BILLINGS[billingIndex];

      if (data.amount <= 0 || data.amount > billing.remaining_amount) {
         throw new AppError({
          type: ErrorType.VALIDATION,
          message: 'Invalid payment amount'
        });
      }

      // Create new payment
      const newPayment: PaymentTransaction = {
        id: `pt-${Date.now()}`,
        student_billing_id: data.student_billing_id,
        receipt_number: `RCP-${new Date().getFullYear()}-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`,
        payment_date: new Date().toISOString(),
        amount: data.amount,
        payment_method: data.payment_method,
        transfer_proof_url: data.transfer_proof_url || null,
        notes: data.notes || null,
        verified: false,
        verified_by: null,
        verified_at: null,
        created_at: new Date().toISOString(),
        student_billing: { ...billing }
      };

      MOCK_PAYMENTS.push(newPayment);

      // Update billing amounts
      const newPaidAmount = billing.paid_amount + data.amount;
      const newRemainingAmount = billing.total_amount - newPaidAmount;
      let newStatus = 'Unpaid';
      if (newRemainingAmount === 0) newStatus = 'Paid';
      else if (newPaidAmount > 0) newStatus = 'Partial';

      MOCK_STUDENT_BILLINGS[billingIndex] = {
        ...billing,
        paid_amount: newPaidAmount,
        remaining_amount: newRemainingAmount,
        status: newStatus
      };

      AuditService.logFinance(
        userId,
        'CREATE',
        `Received payment ${newPayment.receipt_number}`,
        data.amount,
        { paymentId: newPayment.id, billingId: data.student_billing_id }
      );

      return { ...newPayment };

    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError({
        type: ErrorType.NETWORK,
        message: 'Failed to process payment',
        originalError: error,
      });
    }
  }

  static async verifyPayment(paymentId: string, userId: string, userName: string): Promise<PaymentTransaction> {
     try {
      await new Promise(resolve => setTimeout(resolve, 400));

      const paymentIndex = MOCK_PAYMENTS.findIndex(p => p.id === paymentId);
      if (paymentIndex === -1) {
        throw new AppError({
          type: ErrorType.VALIDATION,
          message: 'Payment not found'
        });
      }

      if (MOCK_PAYMENTS[paymentIndex].verified) {
         throw new AppError({
          type: ErrorType.VALIDATION,
          message: 'Payment is already verified'
        });
      }

      MOCK_PAYMENTS[paymentIndex] = {
        ...MOCK_PAYMENTS[paymentIndex],
        verified: true,
        verified_by: userId,
        verified_at: new Date().toISOString(),
        verifier: { profile: { full_name: userName } }
      };

      AuditService.logFinance(
        userId,
        'UPDATE',
        `Verified payment ${MOCK_PAYMENTS[paymentIndex].receipt_number}`,
        MOCK_PAYMENTS[paymentIndex].amount,
        { paymentId }
      );

      return { ...MOCK_PAYMENTS[paymentIndex] };

     } catch (error) {
       if (error instanceof AppError) throw error;
      throw new AppError({
        type: ErrorType.NETWORK,
        message: 'Failed to verify payment',
        originalError: error,
      });
     }
  }
}
