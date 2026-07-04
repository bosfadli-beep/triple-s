import { v4 as uuidv4 } from "uuid";

// Types
export interface BillingType {
  id: string;
  name: string;
  description: string;
  allow_installment: boolean;
  report_blocking: boolean;
  is_active: boolean;
}

export interface PaymentCategory {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
}

export interface Discount {
  id: string;
  name: string;
  type: "PERCENTAGE" | "FIXED_AMOUNT";
  value: number;
  description: string;
  is_active: boolean;
}

export interface Penalty {
  id: string;
  name: string;
  type: "PERCENTAGE" | "FIXED_AMOUNT";
  value: number;
  grace_period_days: number;
  description: string;
  is_active: boolean;
}

export interface PaymentPeriod {
  id: string;
  name: string;
  start_date: string;
  end_date: string;
  is_active: boolean;
}

// In-Memory Storage
let billingTypes: BillingType[] = [
  { id: uuidv4(), name: "Tuition Fee", description: "Monthly tuition fee", allow_installment: false, report_blocking: true, is_active: true },
  { id: uuidv4(), name: "Building Fee", description: "One-time building development fee", allow_installment: true, report_blocking: false, is_active: true },
];

let paymentCategories: PaymentCategory[] = [
  { id: uuidv4(), name: "Mandatory", description: "Mandatory school fees", is_active: true },
  { id: uuidv4(), name: "Optional", description: "Optional activities and clubs", is_active: true },
];

let discounts: Discount[] = [
  { id: uuidv4(), name: "Sibling Discount", type: "PERCENTAGE", value: 10, description: "10% off for 2nd child", is_active: true },
  { id: uuidv4(), name: "Full Payment Discount", type: "FIXED_AMOUNT", value: 500000, description: "500k off for paying full year upfront", is_active: true },
];

let penalties: Penalty[] = [
  { id: uuidv4(), name: "Late Tuition", type: "FIXED_AMOUNT", value: 50000, grace_period_days: 5, description: "50k flat fee for late tuition", is_active: true },
];

let paymentPeriods: PaymentPeriod[] = [
  { id: uuidv4(), name: "Odd Semester 2026/2027", start_date: "2026-07-01", end_date: "2026-12-31", is_active: true },
];

// Mock Service Methods
export const MockFinanceService = {
  // Billing Types
  getBillingTypes: async (): Promise<BillingType[]> => {
    return [...billingTypes];
  },
  createBillingType: async (data: Omit<BillingType, "id">): Promise<BillingType> => {
    const newRecord = { id: uuidv4(), ...data };
    billingTypes.push(newRecord);
    return newRecord;
  },
  updateBillingType: async (id: string, data: Partial<BillingType>): Promise<BillingType> => {
    const index = billingTypes.findIndex((b) => b.id === id);
    if (index === -1) throw new Error("Not found");
    billingTypes[index] = { ...billingTypes[index], ...data };
    return billingTypes[index];
  },
  deleteBillingType: async (id: string): Promise<void> => {
    billingTypes = billingTypes.filter((b) => b.id !== id);
  },

  // Payment Categories
  getPaymentCategories: async (): Promise<PaymentCategory[]> => {
    return [...paymentCategories];
  },
  createPaymentCategory: async (data: Omit<PaymentCategory, "id">): Promise<PaymentCategory> => {
    const newRecord = { id: uuidv4(), ...data };
    paymentCategories.push(newRecord);
    return newRecord;
  },
  updatePaymentCategory: async (id: string, data: Partial<PaymentCategory>): Promise<PaymentCategory> => {
    const index = paymentCategories.findIndex((b) => b.id === id);
    if (index === -1) throw new Error("Not found");
    paymentCategories[index] = { ...paymentCategories[index], ...data };
    return paymentCategories[index];
  },
  deletePaymentCategory: async (id: string): Promise<void> => {
    paymentCategories = paymentCategories.filter((b) => b.id !== id);
  },

  // Discounts
  getDiscounts: async (): Promise<Discount[]> => {
    return [...discounts];
  },
  createDiscount: async (data: Omit<Discount, "id">): Promise<Discount> => {
    const newRecord = { id: uuidv4(), ...data };
    discounts.push(newRecord);
    return newRecord;
  },
  updateDiscount: async (id: string, data: Partial<Discount>): Promise<Discount> => {
    const index = discounts.findIndex((b) => b.id === id);
    if (index === -1) throw new Error("Not found");
    discounts[index] = { ...discounts[index], ...data };
    return discounts[index];
  },
  deleteDiscount: async (id: string): Promise<void> => {
    discounts = discounts.filter((b) => b.id !== id);
  },

  // Penalties
  getPenalties: async (): Promise<Penalty[]> => {
    return [...penalties];
  },
  createPenalty: async (data: Omit<Penalty, "id">): Promise<Penalty> => {
    const newRecord = { id: uuidv4(), ...data };
    penalties.push(newRecord);
    return newRecord;
  },
  updatePenalty: async (id: string, data: Partial<Penalty>): Promise<Penalty> => {
    const index = penalties.findIndex((b) => b.id === id);
    if (index === -1) throw new Error("Not found");
    penalties[index] = { ...penalties[index], ...data };
    return penalties[index];
  },
  deletePenalty: async (id: string): Promise<void> => {
    penalties = penalties.filter((b) => b.id !== id);
  },

  // Payment Periods
  getPaymentPeriods: async (): Promise<PaymentPeriod[]> => {
    return [...paymentPeriods];
  },
  createPaymentPeriod: async (data: Omit<PaymentPeriod, "id">): Promise<PaymentPeriod> => {
    const newRecord = { id: uuidv4(), ...data };
    paymentPeriods.push(newRecord);
    return newRecord;
  },
  updatePaymentPeriod: async (id: string, data: Partial<PaymentPeriod>): Promise<PaymentPeriod> => {
    const index = paymentPeriods.findIndex((b) => b.id === id);
    if (index === -1) throw new Error("Not found");
    paymentPeriods[index] = { ...paymentPeriods[index], ...data };
    return paymentPeriods[index];
  },
  deletePaymentPeriod: async (id: string): Promise<void> => {
    paymentPeriods = paymentPeriods.filter((b) => b.id !== id);
  },
};
