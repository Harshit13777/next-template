import crypto from 'crypto';
import { generateSync, verifySync } from 'otplib';
import { serverEnv } from '@/config/env';

const OTP_STEP_SECONDS = 300; // 5-minute TOTP window

/**
 * Derives a deterministic base32 secret from the user's email + server JWT_SECRET.
 * Stateless: no OTP hash or expiry needs to be stored in the database.
 */
function deriveEmailOtpSecret(email: string): string {
  const hmac = crypto
    .createHmac('sha256', serverEnv.JWT_SECRET)
    .update(email.toLowerCase().trim())
    .digest();

  // Base32 encode (RFC 4648)
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = 0;
  let value = 0;
  let output = '';

  for (const byte of hmac) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += alphabet[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += alphabet[(value << (5 - bits)) & 31];
  }
  return output;
}

export function generateEmailOtp(email: string): string {
  const secret = deriveEmailOtpSecret(email);
  return generateSync({
    secret,
    period: OTP_STEP_SECONDS,
    digits: 6,
  });
}

export function verifyEmailOtp(email: string, token: string): boolean {
  const secret = deriveEmailOtpSecret(email);
  const result = verifySync({
    secret,
    token: token.trim(),
    period: OTP_STEP_SECONDS,
    digits: 6,
    epochTolerance: OTP_STEP_SECONDS, // allows current + previous 5-min window (up to 10m)
  });
  return result.valid;
}
