import { validators } from './validators';
import { validationMessages } from './messages';

export type ValidationRule =
  | 'required'
  | 'email'
  | 'phone'
  | 'nis'
  | 'nisn'
  | 'number'
  | 'date'
  | { type: 'minLength'; value: number }
  | { type: 'maxLength'; value: number }
  | { type: 'exactLength'; value: number }
  | { type: 'min'; value: number }
  | { type: 'max'; value: number };

export interface ValidationConfig {
  [field: string]: ValidationRule[];
}

export interface ValidationResult {
  isValid: boolean;
  errors: Record<string, string>; // Maps field name to error message
}

export class ValidationService {
  /**
   * Validate a single value against a single rule
   */
  static validateField(value: unknown, rule: ValidationRule): string | null {
    if (typeof rule === 'string') {
      switch (rule) {
        case 'required':
          return validators.required(value) ? null : validationMessages.required;
        case 'email':
          return validators.email(value as string) ? null : validationMessages.email;
        case 'phone':
          return validators.phone(value as string) ? null : validationMessages.phone;
        case 'nis':
          return validators.nis(value as string) ? null : validationMessages.nis;
        case 'nisn':
          return validators.nisn(value as string) ? null : validationMessages.nisn;
        case 'number':
          return validators.number(value) ? null : validationMessages.number;
        case 'date':
          return validators.date(value as string) ? null : validationMessages.date;
        default:
          return null;
      }
    } else {
      switch (rule.type) {
        case 'minLength':
          return validators.minLength(value as string, rule.value) ? null : validationMessages.minLength(rule.value);
        case 'maxLength':
          return validators.maxLength(value as string, rule.value) ? null : validationMessages.maxLength(rule.value);
        case 'exactLength':
          return validators.exactLength(value as string, rule.value) ? null : validationMessages.exactLength(rule.value);
        case 'min':
          return validators.min(value as number | string, rule.value) ? null : validationMessages.min(rule.value);
        case 'max':
          return validators.max(value as number | string, rule.value) ? null : validationMessages.max(rule.value);
        default:
          return null;
      }
    }
  }

  /**
   * Validate an object against a configuration of rules
   */
  static validate(data: Record<string, unknown>, config: ValidationConfig): ValidationResult {
    const errors: Record<string, string> = {};
    let isValid = true;

    for (const field in config) {
      if (Object.prototype.hasOwnProperty.call(config, field)) {
        const rules = config[field];
        const value = data[field];

        for (const rule of rules) {
          const error = this.validateField(value, rule);
          if (error) {
            errors[field] = error;
            isValid = false;
            break; // Stop validating this field after the first error
          }
        }
      }
    }

    return { isValid, errors };
  }
}
