import express, { type Request, type Response } from 'express';
import { createOtpProvider, OtpConfigurationError } from './otpProvider.ts';
import { SlidingWindowRateLimiter } from './rateLimit.ts';
import {
  commitVerifiedVote,
  getAllDistrictResults,
  getResults,
  getSingleDistrictResult,
  hasAlreadyVoted,
  hashContact,
  saveOtpChallenge,
  verifyOtpChallenge,
} from './firestoreStore.ts';
import {
  isValidCandidateId,
  isValidOtpCode,
  normalizeContact,
  validateAge,
  validateDistrictName,
} from '../utils/validation.ts';

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

export function createApiRouter() {
  const router = express.Router();
  const otpProvider = createOtpProvider();

  // Per-IP and per-contact rate limiters
  const otpSendIpLimiter = new SlidingWindowRateLimiter(8, 10 * 60 * 1000);
  const otpSendContactLimiter = new SlidingWindowRateLimiter(4, 10 * 60 * 1000);
  const otpVerifyIpLimiter = new SlidingWindowRateLimiter(15, 10 * 60 * 1000);
  const voteIpLimiter = new SlidingWindowRateLimiter(10, 10 * 60 * 1000);
  const voteContactLimiter = new SlidingWindowRateLimiter(5, 10 * 60 * 1000);

  router.get('/results', async (_req: Request, res: Response) => {
    try {
      const data = await getResults();
      res.json(data);
    } catch (err) {
      console.error('GET /api/results error:', err);
      res.status(500).json({ code: 'RESULTS_LOAD_FAILED', error: 'Unable to load poll results.' });
    }
  });

  router.get('/districts', async (_req: Request, res: Response) => {
    try {
      const data = await getAllDistrictResults();
      res.json(data);
    } catch (err) {
      console.error('GET /api/districts error:', err);
      res.status(500).json({ code: 'DISTRICTS_LOAD_FAILED', error: 'Unable to load district results.' });
    }
  });

  router.get('/districts/:name', async (req: Request, res: Response) => {
    try {
      const rawName = Array.isArray(req.params.name) ? req.params.name[0] : req.params.name;
      const decoded = decodeURIComponent(rawName || '');
      const detail = await getSingleDistrictResult(decoded);
      if (!detail) {
        res.status(404).json({ code: 'DISTRICT_NOT_FOUND', error: 'District not found.' });
        return;
      }
      res.json(detail);
    } catch (err) {
      console.error('GET /api/districts/:name error:', err);
      res.status(500).json({ code: 'DISTRICT_DETAIL_FAILED', error: 'Unable to load district detail.' });
    }
  });

  router.post('/otp/send', async (req: Request, res: Response) => {
    try {
      const { contact, consent } = (req.body ?? {}) as { contact?: unknown; consent?: unknown };
      if (consent !== true) {
        res.status(400).json({
          code: 'INVALID_CONSENT',
          error: 'Please accept the privacy notice before requesting an OTP.',
        });
        return;
      }

      const parsed = normalizeContact(contact);
      if (!parsed.valid || !parsed.type) {
        res.status(400).json({
          code: 'INVALID_CONTACT',
          error: 'Enter a valid 10-digit Indian mobile number or email address.',
        });
        return;
      }

      const ip = getClientIp(req);
      const ipLimit = otpSendIpLimiter.check(ip);
      if (!ipLimit.allowed) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          retryAfterSeconds: ipLimit.retryAfterSeconds,
          error: `Too many OTP requests. Please try again in ${ipLimit.retryAfterSeconds}s.`,
        });
        return;
      }

      const contactHash = hashContact(parsed.normalized);
      const contactLimit = otpSendContactLimiter.check(contactHash);
      if (!contactLimit.allowed) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          retryAfterSeconds: contactLimit.retryAfterSeconds,
          error: `Please wait ${contactLimit.retryAfterSeconds}s before requesting another OTP.`,
        });
        return;
      }

      const alreadyVoted = await hasAlreadyVoted(contactHash);
      if (alreadyVoted) {
        res.status(409).json({
          code: 'ALREADY_VOTED',
          error: 'A vote has already been recorded for this mobile number or email.',
        });
        return;
      }

      const code = otpProvider.generateCode();
      const sendResult = await otpProvider.sendOtp(parsed.normalized, parsed.type, code);
      await saveOtpChallenge(contactHash, code);

      res.json({
        ok: true,
        channel: parsed.type,
        provider: sendResult.provider,
        expiresInSeconds: 300,
        ...(sendResult.demoCode ? { demoCode: sendResult.demoCode } : {}),
      });
    } catch (err) {
      if (err instanceof OtpConfigurationError) {
        res.status(503).json({
          code: 'OTP_UNAVAILABLE',
          error: 'Live OTP delivery is not configured yet.',
        });
        return;
      }
      console.error('POST /api/otp/send error:', err);
      res.status(500).json({ code: 'OTP_SEND_FAILED', error: 'Failed to send OTP. Please try again.' });
    }
  });

  router.post('/otp/verify', async (req: Request, res: Response) => {
    try {
      const { contact, code } = (req.body ?? {}) as { contact?: unknown; code?: unknown };
      const parsed = normalizeContact(contact);
      if (!parsed.valid) {
        res.status(400).json({ code: 'INVALID_CONTACT', error: 'Invalid mobile number or email.' });
        return;
      }

      if (!isValidOtpCode(code)) {
        res.status(400).json({ code: 'OTP_INVALID_FORMAT', error: 'Enter the 6-digit OTP code.' });
        return;
      }

      const ip = getClientIp(req);
      const ipLimit = otpVerifyIpLimiter.check(ip);
      if (!ipLimit.allowed) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          retryAfterSeconds: ipLimit.retryAfterSeconds,
          error: `Too many verification attempts. Wait ${ipLimit.retryAfterSeconds}s.`,
        });
        return;
      }

      const contactHash = hashContact(parsed.normalized);
      const outcome = await verifyOtpChallenge(contactHash, code.trim());
      if (!outcome.ok) {
        res.status(outcome.status).json({ code: outcome.code, error: outcome.message });
        return;
      }

      res.json({ ok: true, voteToken: outcome.voteToken });
    } catch (err) {
      console.error('POST /api/otp/verify error:', err);
      res.status(500).json({ code: 'OTP_VERIFY_FAILED', error: 'Verification failed. Please try again.' });
    }
  });

  router.post('/vote', async (req: Request, res: Response) => {
    try {
      const { contact, voteToken, candidateId, age, district } = (req.body ?? {}) as {
        contact?: unknown;
        voteToken?: unknown;
        candidateId?: unknown;
        age?: unknown;
        district?: unknown;
      };

      const parsed = normalizeContact(contact);
      if (!parsed.valid) {
        res.status(400).json({ code: 'INVALID_CONTACT', error: 'Invalid contact.' });
        return;
      }
      if (typeof voteToken !== 'string' || voteToken.trim().length < 16 || voteToken.trim().length > 128) {
        res.status(401).json({
          code: 'OTP_NOT_VERIFIED',
          error: 'Verification session is missing or invalid.',
        });
        return;
      }
      if (!isValidCandidateId(candidateId)) {
        res.status(400).json({ code: 'INVALID_CANDIDATE', error: 'Please select a valid candidate.' });
        return;
      }
      const validAge = validateAge(age);
      if (validAge === null) {
        res.status(400).json({ code: 'INVALID_AGE', error: 'Age must be between 18 and 99.' });
        return;
      }
      const validDistrict = validateDistrictName(district);
      if (!validDistrict) {
        res.status(400).json({
          code: 'INVALID_DISTRICT',
          error: 'Please choose a valid Uttar Pradesh district.',
        });
        return;
      }

      const ip = getClientIp(req);
      const ipLimit = voteIpLimiter.check(ip);
      if (!ipLimit.allowed) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          retryAfterSeconds: ipLimit.retryAfterSeconds,
          error: `Rate limit exceeded. Try again in ${ipLimit.retryAfterSeconds}s.`,
        });
        return;
      }

      const contactHash = hashContact(parsed.normalized);
      const contactLimit = voteContactLimiter.check(contactHash);
      if (!contactLimit.allowed) {
        res.status(429).json({
          code: 'RATE_LIMITED',
          retryAfterSeconds: contactLimit.retryAfterSeconds,
          error: `Please wait ${contactLimit.retryAfterSeconds}s.`,
        });
        return;
      }

      const outcome = await commitVerifiedVote({
        contactHash,
        voteToken: voteToken.trim(),
        candidateId,
        age: validAge,
        districtName: validDistrict,
      });

      if (!outcome.ok) {
        res.status(outcome.status).json({ code: outcome.code, error: outcome.message });
        return;
      }

      res.json({ ok: true, results: outcome.results });
    } catch (err) {
      console.error('POST /api/vote error:', err);
      res.status(500).json({
        code: 'VOTE_SUBMIT_FAILED',
        error: 'Unable to submit vote right now. Please try again.',
      });
    }
  });

  return router;
}
