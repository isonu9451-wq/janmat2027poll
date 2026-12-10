import crypto from 'node:crypto';

export interface OtpSendResult {
  provider: 'demo' | 'live';
  demoCode?: string;
}

export interface OtpProvider {
  readonly mode: 'demo' | 'live';
  generateCode(): string;
  sendOtp(contact: string, channel: 'phone' | 'email', code: string): Promise<OtpSendResult>;
}

const DEFAULT_DEMO_CODE = '123456';

class DemoOtpProvider implements OtpProvider {
  readonly mode = 'demo' as const;

  generateCode(): string {
    return process.env.DEMO_OTP_CODE?.trim() || DEFAULT_DEMO_CODE;
  }

  async sendOtp(_contact: string, _channel: 'phone' | 'email', code: string): Promise<OtpSendResult> {
    if (process.env.NODE_ENV === 'production') {
      throw new OtpConfigurationError('Demo OTP provider cannot be enabled in production.');
    }
    return {
      provider: 'demo',
      demoCode: code,
    };
  }
}

export class OtpConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'OtpConfigurationError';
  }
}

/**
 * LIVE OTP PROVIDER INTEGRATION POINT
 *
 * Replace the fetch/API call inside `sendOtp` with your SMS gateway (e.g. MSG91,
 * Twilio, Fast2SMS) or Email service (e.g. Resend, Postmark), reading keys strictly
 * from server-side environment variables (`process.env.OTP_API_KEY`, `process.env.OTP_SENDER_ID`).
 */
class LiveOtpProvider implements OtpProvider {
  readonly mode = 'live' as const;

  generateCode(): string {
    return crypto.randomInt(100000, 1000000).toString();
  }

  async sendOtp(contact: string, channel: 'phone' | 'email', code: string): Promise<OtpSendResult> {
    const apiKey = process.env.OTP_API_KEY?.trim();
    if (!apiKey) {
      throw new OtpConfigurationError('OTP_API_KEY is not configured in environment secrets.');
    }

    // Example integration hook (replace endpoint & payload for your SMS/email vendor):
    // if (channel === 'phone') {
    //   await fetch('https://control.msg91.com/api/v5/otp', {
    //     method: 'POST',
    //     headers: { authkey: apiKey, 'Content-Type': 'application/json' },
    //     body: JSON.stringify({ mobile: contact.replace('+', ''), otp: code, sender: process.env.OTP_SENDER_ID }),
    //   });
    // } else {
    //   await fetch('https://api.resend.com/emails', {
    //     method: 'POST',
    //     headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    //     body: JSON.stringify({
    //       from: process.env.OTP_SENDER_ID || 'noreply@janmat2027.example',
    //       to: contact,
    //       subject: 'Janmat – Your verification code',
    //       text: `Your 6-digit verification code is ${code}. It expires in 5 minutes.`,
    //     }),
    //   });
    // }
    void contact;
    void channel;
    void code;

    return { provider: 'live' };
  }
}

export function createOtpProvider(): OtpProvider {
  const isProd = process.env.NODE_ENV === 'production';
  const mode = process.env.OTP_PROVIDER?.trim().toLowerCase();

  if (isProd) {
    if (mode === 'demo') {
      throw new OtpConfigurationError('Demo OTP provider cannot be enabled in production.');
    }
    return new LiveOtpProvider();
  }

  if (mode === 'live' && process.env.OTP_API_KEY?.trim()) {
    return new LiveOtpProvider();
  }
  return new DemoOtpProvider();
}
