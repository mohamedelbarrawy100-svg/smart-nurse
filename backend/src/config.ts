import "dotenv/config";
import { z } from "zod";

const schema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().default(4000),
  DATABASE_URL: z.string().min(1),
  JWT_ACCESS_SECRET: z.string().min(32),
  JWT_EXPIRES_IN: z.string().default("30m"),
  OTP_PEPPER: z.string().min(32),
  OTP_TTL_MINUTES: z.coerce.number().int().positive().default(5),
  CORS_ORIGINS: z.string().default(""),
  SMSMISR_BASE_URL: z.string().url().default("https://smsmisr.com"),
  SMSMISR_USERNAME: z.string().optional(),
  SMSMISR_PASSWORD: z.string().optional(),
  SMSMISR_SENDER: z.string().optional(),
  SMSMISR_OTP_TEMPLATE: z.string().optional(),
  SMSMISR_ENVIRONMENT: z.enum(["1", "2"]).default("2"),
  PAYMOB_BASE_URL: z.string().url().default("https://accept.paymob.com"),
  PAYMOB_SECRET_KEY: z.string().optional(),
  PAYMOB_PUBLIC_KEY: z.string().optional(),
  PAYMOB_HMAC_SECRET: z.string().optional(),
  PAYMOB_INTEGRATION_IDS: z.string().default(""),
  PAYMOB_NOTIFICATION_URL: z.string().url().optional(),
  PAYMOB_REDIRECTION_URL: z.string().url().optional()
});
export const env = schema.parse(process.env);
export const paymobIntegrationIds = env.PAYMOB_INTEGRATION_IDS.split(",").map((v: string) => Number(v.trim())).filter((v: number) => Number.isInteger(v) && v > 0);
