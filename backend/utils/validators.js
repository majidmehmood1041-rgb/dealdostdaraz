// At least 8 characters with one uppercase, one lowercase and one number
export const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,64}$/;
export const PASSWORD_MESSAGE =
  'Password must be 8+ characters and include an uppercase letter, a lowercase letter and a number';

export const isStrongPassword = (pw = '') => PASSWORD_REGEX.test(pw);
export const isEmail = (e = '') => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e);
export const isUrl = (u = '') => {
  try {
    const url = new URL(u);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};
// Affiliate links must point to a Daraz domain (daraz.pk, s.daraz.pk, c.daraz.pk ...)
export const isDarazUrl = (u = '') => {
  if (!isUrl(u)) return false;
  const host = new URL(u).hostname.toLowerCase();
  return /(^|\.)daraz\.(pk|com|lk|com\.bd|com\.np|com\.mm)$/.test(host);
};
export const escapeRegex = (s = '') => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
