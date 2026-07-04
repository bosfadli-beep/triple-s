import { validationRules } from './rules';

export const validators = {
  required: (value: unknown): boolean => {
    if (value === null || value === undefined) return false;
    if (typeof value === 'string') return value.trim().length > 0;
    if (Array.isArray(value)) return value.length > 0;
    return true;
  },

  email: (value: string): boolean => {
    if (!value) return true; // Let required validator handle empty
    return validationRules.email.test(value);
  },

  phone: (value: string): boolean => {
    if (!value) return true;
    return validationRules.phone.test(value);
  },

  nis: (value: string): boolean => {
    if (!value) return true;
    return validationRules.nis.test(value);
  },

  nisn: (value: string): boolean => {
    if (!value) return true;
    return validationRules.nisn.test(value);
  },

  number: (value: unknown): boolean => {
    if (value === null || value === undefined || value === '') return true;
    const num = Number(value);
    return !isNaN(num) && isFinite(num);
  },

  date: (value: string): boolean => {
    if (!value) return true;
    if (!validationRules.date.test(value)) return false;

    // Check if it's a valid date object
    const dateObj = new Date(value);
    return !isNaN(dateObj.getTime());
  },

  minLength: (value: string, min: number): boolean => {
    if (!value) return true;
    return value.length >= min;
  },

  maxLength: (value: string, max: number): boolean => {
    if (!value) return true;
    return value.length <= max;
  },

  exactLength: (value: string, length: number): boolean => {
    if (!value) return true;
    return value.length === length;
  },

  min: (value: number | string, min: number): boolean => {
    if (value === null || value === undefined || value === '') return true;
    const num = Number(value);
    if (isNaN(num)) return false;
    return num >= min;
  },

  max: (value: number | string, max: number): boolean => {
    if (value === null || value === undefined || value === '') return true;
    const num = Number(value);
    if (isNaN(num)) return false;
    return num <= max;
  }
};
