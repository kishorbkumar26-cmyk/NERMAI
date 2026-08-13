import { z } from 'zod';
import dotenv from 'dotenv';

import * as path from "path";
import * as fs from "fs";

const envPaths = [
  path.resolve(process.cwd(), ".env.local"),
  path.resolve(__dirname, ".env.local"),
  path.resolve(__dirname, "../.env.local"),
  path.resolve(process.cwd(), ".env"),
  path.resolve(__dirname, ".env"),
  path.resolve(__dirname, "../.env"),
];

let envLoaded = false;
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    dotenv.config({ path: envPath });
    envLoaded = true;
    break;
  }
}
if (!envLoaded) {
  dotenv.config();
}

const envSchema = z.object({
  PORT: z.string().default('3000'),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  FIREBASE_PROJECT_ID: z.string().default('nermaiiasacademy-519c8'),
  FIREBASE_CLIENT_EMAIL: z.string().email('FIREBASE_CLIENT_EMAIL must be a valid email').optional().or(z.literal('')),
  FIREBASE_PRIVATE_KEY: z.string().optional(),
  DRIVE_CLIENT_EMAIL: z.string().email('DRIVE_CLIENT_EMAIL must be a valid email').optional().or(z.literal('')),
  DRIVE_PRIVATE_KEY: z.string().optional(),
  FIREBASE_STORAGE_BUCKET: z.string().optional(),
  JWT_SECRET: z.string().default('supersecret123'),
  AES_SECRET_KEY: z.string().default('mock-aes-key-32chars-mock-aes-key'),
  REDIS_URL: z.string().url('REDIS_URL must be a valid URL').optional().or(z.literal('')),
  REDIS_REQUIRED: z.enum(['true', 'false']).default('false').transform(val => val === 'true'),
  FCM_SERVER_KEY: z.string().optional(),
  FIREBASE_API_KEY: z.string().optional(),
  ALLOWED_ORIGINS: z.string().default('http://localhost:8081,http://localhost:3000'),
  WATCH_PROGRESS_INTERVAL: z.coerce.number().default(90),
  ATTENDANCE_HEARTBEAT_INTERVAL: z.coerce.number().default(300),
  VIDEO_COMPLETION_PERCENT: z.coerce.number().default(95),
  ATTENDANCE_MIN_PERCENTAGE: z.coerce.number().default(50),
  ZOOM_SDK_KEY: z.string().optional(),
  ZOOM_SDK_SECRET: z.string().optional(),
  ZOOM_ACCOUNT_ID: z.string().optional(),
  ZOOM_OAUTH_CLIENT_ID: z.string().optional(),
  ZOOM_OAUTH_CLIENT_SECRET: z.string().optional(),
});

let validatedEnv: any;

const _env = envSchema.safeParse(process.env);

if (!_env.success) {
  const isFirebaseDeploy = 
    !!process.env.GOOGLE_FUNCTION_TARGET ||
    !!process.env.FIREBASE_CONFIG ||
    process.argv.some(arg => arg.includes('firebase') || arg.includes('functions-framework') || arg.includes('deploy'));
  
  if (isFirebaseDeploy) {
    console.warn('⚠️ Warning: Environment validation failed during Firebase deployment. Using mock fallback values.');
    validatedEnv = {
      PORT: process.env.PORT || '3000',
      NODE_ENV: 'production',
      FIREBASE_PROJECT_ID: process.env.FIREBASE_PROJECT_ID || process.env.GCLOUD_PROJECT || 'nermaiiasacademy-519c8',
      FIREBASE_CLIENT_EMAIL: process.env.FIREBASE_CLIENT_EMAIL || 'deploy-mock@firebase.com',
      FIREBASE_PRIVATE_KEY: process.env.FIREBASE_PRIVATE_KEY || 'mock-key',
      JWT_SECRET: process.env.JWT_SECRET || 'supersecret123',
      AES_SECRET_KEY: process.env.AES_SECRET_KEY || 'mock-aes-key-32chars-mock-aes-key',
      REDIS_URL: process.env.REDIS_URL || 'redis://localhost:6379',
      REDIS_REQUIRED: process.env.REDIS_REQUIRED === 'true',
      ALLOWED_ORIGINS: process.env.ALLOWED_ORIGINS || '*',
      WATCH_PROGRESS_INTERVAL: 90,
      ATTENDANCE_HEARTBEAT_INTERVAL: 300,
      VIDEO_COMPLETION_PERCENT: 95,
      ATTENDANCE_MIN_PERCENTAGE: 50,
    };
  } else {
    console.error('❌ Invalid environment variables:', _env.error.format());
    process.exit(1);
  }
} else {
  validatedEnv = _env.data;
}

export const env = validatedEnv;

