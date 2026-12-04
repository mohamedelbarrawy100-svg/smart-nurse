import { env } from "../config";

export class SmsMisrError extends Error {
  constructor(message: string, public readonly providerCode?: string) { super(message); }
}

function requireSmsConfig() {
  const { SMSMISR_USERNAME, SMSMISR_PASSWORD, SMSMISR_SENDER, SMSMISR_OTP_TEMPLATE } = env;
  if (!SMSMISR_USERNAME || !SMSMISR_PASSWORD || !SMSMISR_SENDER || !SMSMISR_OTP_TEMPLATE) {
    throw new SmsMisrError("SMS_PROVIDER_NOT_CONFIGURED");
  }
  return { username: SMSMISR_USERNAME, password: SMSMISR_PASSWORD, sender: SMSMISR_SENDER, template: SMSMISR_OTP_TEMPLATE };
}

export async function sendOtpSms(phone: string, otp: string): Promise<{ providerMessageId?: string }> {
  const cfg = requireSmsConfig();
  const body = new URLSearchParams({
    environment: env.SMSMISR_ENVIRONMENT,
    username: cfg.username,
    password: cfg.password,
    sender: cfg.sender,
    mobile: phone.replace(/^\+/, ""),
    language: "2",
    template: cfg.template,
    otp,
  });
  const response = await fetch(`${env.SMSMISR_BASE_URL.replace(/\/$/, "")}/api/OTP/`, {
    method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body,
    signal: AbortSignal.timeout(12000),
  });
  if (!response.ok) throw new SmsMisrError(`SMS_MISR_HTTP_${response.status}`);
  const result = await response.json() as { code?: string; SMSID?: string; message?: string };
  if (result.code !== "1901") throw new SmsMisrError("SMS_MISR_REJECTED", result.code);
  return { providerMessageId: result.SMSID };
}
