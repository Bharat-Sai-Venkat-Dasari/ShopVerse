import { generateId } from '../utils/format';
import { isValidEmail, isValidIndianMobile } from '../utils/validators';

/**
 * Simple deterministic non-cryptographic obfuscation for demo credentials only.
 * NOT suitable for real production authentication — documented in README & ARCHITECTURE.
 */
export function encodeDemoSecret(plain) {
  const str = String(plain || '');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return `demo_${hash.toString(16)}_${str.length}`;
}

export const authService = {
  authenticate(users, email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const user = users.find((u) => String(u.email || '').toLowerCase() === cleanEmail);
    if (!user) {
      return { ok: false, error: 'No account found with this email address.' };
    }
    if (user.isActive === false) {
      return {
        ok: false,
        error: 'This account has been deactivated by an administrator.',
      };
    }
    const encoded = encodeDemoSecret(password);
    if (user.passwordHash !== encoded) {
      return { ok: false, error: 'Incorrect password. Please try again.' };
    }
    const { passwordHash: _omit, ...safeUser } = user;
    return { ok: true, user: safeUser };
  },

  registerCustomer(users, { name, email, mobile, password }) {
    const cleanName = String(name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanMobile = String(mobile || '').trim();

    if (cleanName.length < 2) {
      return { ok: false, error: 'Full name must be at least 2 characters.' };
    }
    if (!isValidEmail(cleanEmail)) {
      return { ok: false, error: 'Please enter a valid email address.' };
    }
    if (!isValidIndianMobile(cleanMobile)) {
      return { ok: false, error: 'Enter a valid 10-digit Indian mobile number.' };
    }
    if (String(password || '').length < 6) {
      return { ok: false, error: 'Password must be at least 6 characters.' };
    }

    if (users.some((u) => String(u.email || '').toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    if (users.some((u) => String(u.mobile || '') === cleanMobile)) {
      return { ok: false, error: 'An account with this mobile number already exists.' };
    }

    const now = new Date().toISOString();
    const newUser = {
      id: generateId('USR'),
      name: cleanName,
      email: cleanEmail,
      mobile: cleanMobile,
      role: 'customer',
      passwordHash: encodeDemoSecret(password),
      isActive: true,
      addresses: [],
      createdAt: now,
      updatedAt: now,
    };
    const { passwordHash: _omit, ...safeUser } = newUser;
    return { ok: true, record: newUser, user: safeUser };
  },

  sanitizeUser(user) {
    if (!user) return null;
    const { passwordHash: _omit, ...safe } = user;
    return safe;
  },
};
