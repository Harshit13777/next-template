import { z } from 'zod';

/**
 * Browser-safe environment variables (must be prefixed with NEXT_PUBLIC_).
 * Explicitly read so Next.js inlines them into client bundles at build time.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: z.string().optional(),
  NEXT_PUBLIC_APP_URL: z.string().url().default('http://localhost:3000'),
});

const parsedPublic = publicEnvSchema.safeParse({
  NEXT_PUBLIC_GOOGLE_CLIENT_ID: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
  NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
});

if (!parsedPublic.success) {
  console.error('❌ Invalid public environment variables:', parsedPublic.error.format());
  throw new Error('Invalid public environment configuration.');
}

export const publicEnv = Object.freeze(parsedPublic.data);

/**
 * Server-only environment variables.
 * Never imported or evaluated in browser/client components.
 */
const serverEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().optional(),
  JWT_SECRET: z
    .string()
    .min(32, 'JWT_SECRET must be at least 32 characters')
    .default('antigravity-portfolio-super-secret-jwt-key-min-32-chars-long'),
  GOOGLE_CLIENT_ID: z.string().optional(),

  // Email & OTP Delivery
  EMAIL_PROVIDER: z.enum(['appscript', 'smtp', 'console']).default('console'),
  EMAIL_APPS_SCRIPT_URL: z.string().url().optional(),
  EMAIL_FROM: z.string().optional(),
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

function loadServerEnv(): ServerEnv {
  if (typeof window !== 'undefined') {
    throw new Error('serverEnv cannot be accessed in a browser/client component.');
  }

  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    console.error('❌ Invalid server environment variables:', parsed.error.format());
    throw new Error('Invalid server environment configuration. Check your .env.local file.');
  }

  return Object.freeze(parsed.data);
}

export const serverEnv: ServerEnv =
  typeof window === 'undefined'
    ? loadServerEnv()
    : (new Proxy({} as ServerEnv, {
        get() {
          throw new Error('serverEnv cannot be accessed in a browser/client component.');
        },
      }));
