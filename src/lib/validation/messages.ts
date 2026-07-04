export const validationMessages = {
  required: 'This field is required.',
  email: 'Please enter a valid email address.',
  phone: 'Please enter a valid phone number.',
  nis: 'Please enter a valid NIS.',
  nisn: 'Please enter a valid NISN.',
  number: 'Please enter a valid number.',
  date: 'Please enter a valid date.',
  minLength: (min: number) => `Must be at least ${min} characters.`,
  maxLength: (max: number) => `Must be at most ${max} characters.`,
  exactLength: (length: number) => `Must be exactly ${length} characters.`,
  min: (min: number) => `Must be at least ${min}.`,
  max: (max: number) => `Must be at most ${max}.`,
};
