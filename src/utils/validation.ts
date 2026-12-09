import { CANDIDATE_IDS, type CandidateId } from '../config/candidates.ts';
import { findDistrict } from '../config/districts.ts';

export interface ContactValidation {
  valid: boolean;
  type: 'phone' | 'email' | null;
  normalized: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeContact(rawInput: unknown): ContactValidation {
  if (typeof rawInput !== 'string') {
    return { valid: false, type: null, normalized: '' };
  }
  const trimmed = rawInput.trim();
  if (!trimmed || trimmed.length > 160) {
    return { valid: false, type: null, normalized: '' };
  }

  if (trimmed.includes('@')) {
    const email = trimmed.toLowerCase();
    if (EMAIL_RE.test(email)) {
      return { valid: true, type: 'email', normalized: `email:${email}` };
    }
    return { valid: false, type: null, normalized: '' };
  }

  // Indian mobile number normalization: accept 10 digits (6-9 start) or +91 / 91 / 0 prefix
  const digits = trimmed.replace(/[\s\-().+]/g, '');
  let tenDigits = digits;
  if (digits.startsWith('91') && digits.length === 12) {
    tenDigits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    tenDigits = digits.slice(1);
  }

  if (/^[6-9]\d{9}$/.test(tenDigits)) {
    return { valid: true, type: 'phone', normalized: `phone:+91${tenDigits}` };
  }

  return { valid: false, type: null, normalized: '' };
}

export function isValidOtpCode(code: unknown): code is string {
  return typeof code === 'string' && /^\d{6}$/.test(code.trim());
}

export function isValidCandidateId(id: unknown): id is CandidateId {
  return typeof id === 'string' && (CANDIDATE_IDS as string[]).includes(id);
}

export function validateAge(age: unknown): number | null {
  if (typeof age !== 'number' || !Number.isInteger(age)) return null;
  if (age < 18 || age > 99) return null;
  return age;
}

export function validateDistrictName(name: unknown): string | null {
  if (typeof name !== 'string') return null;
  const found = findDistrict(name);
  return found ? found.name : null;
}
