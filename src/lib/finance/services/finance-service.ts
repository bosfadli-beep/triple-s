import { PaymentTransaction, StudentBilling, ReceivePaymentDTO } from '../types/finance-types';
import { MockFinanceService } from './mock-finance-service';

/**
 * FinanceService
 *
 * This service is currently delegating to MockFinanceService to bypass local DB connectivity issues.
 * Once the database connection is restored and the schema matches `payment_transactions` and `student_billings`,
 * this wrapper can be updated to use `@supabase/ssr` directly without modifying the UI components.
 */
export class FinanceService {

  static async getStudentBillings(): Promise<StudentBilling[]> {
    return MockFinanceService.getStudentBillings();
  }

  static async getPaymentHistory(): Promise<PaymentTransaction[]> {
    return MockFinanceService.getPaymentHistory();
  }

  static async getPaymentDetails(id: string): Promise<PaymentTransaction> {
    return MockFinanceService.getPaymentDetails(id);
  }

  static async receivePayment(data: ReceivePaymentDTO, userId: string): Promise<PaymentTransaction> {
    return MockFinanceService.receivePayment(data, userId);
  }

  static async verifyPayment(paymentId: string, userId: string, userName: string): Promise<PaymentTransaction> {
    return MockFinanceService.verifyPayment(paymentId, userId, userName);
  }
}
