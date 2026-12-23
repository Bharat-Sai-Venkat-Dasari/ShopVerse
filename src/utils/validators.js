export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}

export function isValidIndianMobile(mobile) {
  return /^[6-9]\d{9}$/.test(String(mobile || '').trim());
}

export function isValidPinCode(pin) {
  return /^[1-9]\d{5}$/.test(String(pin || '').trim());
}

export function getPasswordStrength(password) {
  const value = String(password || '');
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value)) score += 1;
  if (/[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 2) return { score, label: 'Weak', color: '#dc2626' };
  if (score <= 3) return { score, label: 'Moderate', color: '#d97706' };
  return { score, label: 'Strong', color: '#16a34a' };
}

export function sanitizeText(value) {
  return String(value || '').replace(/[<>]/g, '').trim();
}
