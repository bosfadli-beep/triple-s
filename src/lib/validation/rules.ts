export const validationRules = {
  // Simple regex for email validation
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,

  // Phone numbers: allow optional +, spaces, dashes, and digits
  phone: /^[+]?[\d\s-]{8,20}$/,

  // NIS (Nomor Induk Siswa): typically a numeric string, let's assume 4 to 10 digits
  nis: /^\d{4,10}$/,

  // NISN (Nomor Induk Siswa Nasional): exactly 10 digits
  nisn: /^\d{10}$/,

  // Date in YYYY-MM-DD format (basic pattern)
  date: /^\d{4}-\d{2}-\d{2}$/,
};
