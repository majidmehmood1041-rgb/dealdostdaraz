export const passwordRules = [
  { id: 'len', label: 'At least 8 characters', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'One uppercase letter (A-Z)', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'One lowercase letter (a-z)', test: (p) => /[a-z]/.test(p) },
  { id: 'num', label: 'One number (0-9)', test: (p) => /\d/.test(p) },
];

export const isStrongPassword = (p = '') => passwordRules.every((r) => r.test(p));

export const strengthOf = (p = '') => {
  let score = passwordRules.filter((r) => r.test(p)).length;
  if (p.length >= 12) score += 1;
  if (/[^A-Za-z0-9]/.test(p)) score += 1;
  if (score <= 2) return { label: 'Weak', level: 1 };
  if (score <= 4) return { label: 'Medium', level: 2 };
  return { label: 'Strong', level: 3 };
};
