import test from 'node:test';
import assert from 'node:assert/strict';
import { createOtpProvider, OtpConfigurationError } from './otpProvider.ts';

test('createOtpProvider uses demo mode in non-production by default', async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevProvider = process.env.OTP_PROVIDER;
  const prevKey = process.env.OTP_API_KEY;
  try {
    process.env.NODE_ENV = 'development';
    delete process.env.OTP_PROVIDER;
    delete process.env.OTP_API_KEY;

    const provider = createOtpProvider();
    assert.equal(provider.mode, 'demo');
    const code = provider.generateCode();
    const result = await provider.sendOtp('email:test@example.com', 'email', code);
    assert.equal(result.provider, 'demo');
    assert.equal(result.demoCode, code);
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    process.env.OTP_PROVIDER = prevProvider;
    process.env.OTP_API_KEY = prevKey;
  }
});

test('createOtpProvider forbids demo mode in production and refuses without live key', async () => {
  const prevNodeEnv = process.env.NODE_ENV;
  const prevProvider = process.env.OTP_PROVIDER;
  const prevKey = process.env.OTP_API_KEY;
  try {
    process.env.NODE_ENV = 'production';
    process.env.OTP_PROVIDER = 'demo';
    assert.throws(() => createOtpProvider(), OtpConfigurationError);

    delete process.env.OTP_PROVIDER;
    delete process.env.OTP_API_KEY;
    const provider = createOtpProvider();
    assert.equal(provider.mode, 'live');
    await assert.rejects(
      () => provider.sendOtp('email:test@example.com', 'email', '123456'),
      OtpConfigurationError
    );
  } finally {
    process.env.NODE_ENV = prevNodeEnv;
    process.env.OTP_PROVIDER = prevProvider;
    process.env.OTP_API_KEY = prevKey;
  }
});
