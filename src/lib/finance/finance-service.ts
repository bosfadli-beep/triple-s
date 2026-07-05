import { errorService } from '@/lib/errors/error-service';
import { BillingType, Billing, StudentBilling } from './types';

// Using mock service because database schema is locked and we shouldn't attempt connection
class FinanceService {
  private billingTypes: BillingType[] = [];
  private billings: Billing[] = [];
  private studentBillings: StudentBilling[] = [];

  constructor() {
    this.billingTypes = [
      {
        id: '1',
        name: 'Tuition Fee',
        description: 'Monthly tuition fee',
        allow_installment: false,
        report_blocking: true,
        is_active: true,
        created_at: new Date().toISOString(),
      },
      {
         id: '2',
         name: 'Building Fee',
         description: 'One-time building fee',
         allow_installment: true,
         report_blocking: false,
         is_active: true,
         created_at: new Date().toISOString(),
      }
    ];

    this.billings = [
       {
         id: '1',
         billing_type_id: '1',
         academic_year_id: '1',
         title: 'Tuition Fee July 2024',
         amount: 500000,
         due_date: '2024-07-10',
         notes: 'Please pay before 10th',
         created_at: new Date().toISOString(),
       }
    ];

    this.studentBillings = [
       {
          id: '1',
          student_id: '1',
          billing_id: '1',
          total_amount: 500000,
          paid_amount: 0,
          remaining_amount: 500000,
          status: 'Unpaid',
          created_at: new Date().toISOString(),
       }
    ];
  }

  async getBillingTypes(): Promise<BillingType[]> {
    try {
      return [...this.billingTypes];
    } catch (error) {
      throw errorService.handle(error, {
        context: 'FinanceService.getBillingTypes',
      });
    }
  }

  async getBillings(): Promise<Billing[]> {
     try {
       return [...this.billings];
     } catch (error) {
       throw errorService.handle(error, {
         context: 'FinanceService.getBillings',
       });
     }
  }

  async getStudentBillings(): Promise<StudentBilling[]> {
     try {
        return [...this.studentBillings];
     } catch (error) {
        throw errorService.handle(error, {
           context: 'FinanceService.getStudentBillings',
        });
     }
  }
}

export const financeService = new FinanceService();
