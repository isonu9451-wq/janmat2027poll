import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isValidCandidateId,
  isValidOtpCode,
  normalizeContact,
  validateAge,
  validateDistrictName,
} from './validation.ts';
import { SlidingWindowRateLimiter } from '../server/rateLimit.ts';

test('normalizeContact validates Indian mobile numbers and emails', () => {
  assert.deepEqual(normalizeContact('9876543210'), {
    valid: true,
    type: 'phone',
    normalized: 'phone:+919876543210',
  });
  assert.deepEqual(normalizeContact('+91 98765-43210'), {
    valid: true,
    type: 'phone',
    normalized: 'phone:+919876543210',
  });
  assert.deepEqual(normalizeContact('09876543210'), {
    valid: true,
    type: 'phone',
    normalized: 'phone:+919876543210',
  });
  assert.equal(normalizeContact('1234567890').valid, false);
  assert.deepEqual(normalizeContact('  Voter@Example.COM '), {
    valid: true,
    type: 'email',
    normalized: 'email:voter@example.com',
  });
  assert.equal(normalizeContact('bad-email@').valid, false);
});

test('validateAge enforces 18-99 integer bounds', () => {
  assert.equal(validateAge(17), null);
  assert.equal(validateAge(18), 18);
  assert.equal(validateAge(25), 25);
  assert.equal(validateAge(99), 99);
  assert.equal(validateAge(100), null);
  assert.equal(validateAge(25.5), null);
});

test('candidate, otp, and district validators enforce strict allowlists', () => {
  assert.equal(isValidCandidateId('akhilesh-yadav'), true);
  assert.equal(isValidCandidateId('invalid'), false);
  assert.equal(isValidOtpCode('123456'), true);
  assert.equal(isValidOtpCode('12345'), false);
  assert.equal(validateDistrictName('lucknow'), 'Lucknow');
  assert.equal(validateDistrictName('Atlantis'), null);
});

test('SlidingWindowRateLimiter blocks requests exceeding window quota', () => {
  const limiter = new SlidingWindowRateLimiter(2, 60_000);
  assert.equal(limiter.check('ip1', 1000).allowed, true);
  assert.equal(limiter.check('ip1', 2000).allowed, true);
  const blocked = limiter.check('ip1', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.equal(limiter.check('ip1', 62_000).allowed, true);
});
