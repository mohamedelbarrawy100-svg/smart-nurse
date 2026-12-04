import { createHmac, timingSafeEqual } from "node:crypto";
import { env, paymobIntegrationIds } from "../config";

export type PaymobCallback = {
  id: number | string; success: boolean; pending?: boolean; amount_cents: number;
  currency: string; created_at: string; error_occured: boolean; has_parent_transaction: boolean;
  integration_id: number; is_3d_secure: boolean; is_auth: boolean; is_capture: boolean;
  is_refunded: boolean; is_standalone_payment: boolean; is_voided: boolean;
  order: { id: number | string; merchant_order_id?: string };
  owner: number | string; source_data: { pan: string; sub_type: string; type: string };
};

const hmacFields: Array<(o: PaymobCallback) => string> = [
  o => String(o.amount_cents), o => o.created_at, o => o.currency, o => String(o.error_occured),
  o => String(o.has_parent_transaction), o => String(o.id), o => String(o.integration_id),
  o => String(o.is_3d_secure), o => String(o.is_auth), o => String(o.is_capture),
  o => String(o.is_refunded), o => String(o.is_standalone_payment), o => String(o.is_voided),
  o => String(o.order?.id ?? ""), o => String(o.owner), o => String(o.pending),
  o => String(o.source_data?.pan ?? ""), o => String(o.source_data?.sub_type ?? ""),
  o => String(o.source_data?.type ?? ""), o => String(o.success),
];

export function verifyPaymobHmac(payload: PaymobCallback, received: string): boolean {
  if (!env.PAYMOB_HMAC_SECRET || !received || !payload?.order || !payload?.source_data) return false;
  const digest = createHmac("sha512", env.PAYMOB_HMAC_SECRET).update(hmacFields.map(fn => fn(payload)).join("")).digest();
  let supplied: Buffer;
  try { supplied = Buffer.from(received, "hex"); } catch { return false; }
  return supplied.length === digest.length && timingSafeEqual(digest, supplied);
}

export async function createPaymobIntention(input: {
  amountCents: number; orderId: string; phone: string; firstName: string; lastName: string;
  email?: string; itemName: string;
}): Promise<{ clientSecret: string; intentionId: string; providerOrderId: string; checkoutUrl: string }> {
  if (!env.PAYMOB_SECRET_KEY || !env.PAYMOB_PUBLIC_KEY || !paymobIntegrationIds.length || !env.PAYMOB_NOTIFICATION_URL) {
    throw new Error("PAYMOB_NOT_CONFIGURED");
  }
  const response = await fetch(`${env.PAYMOB_BASE_URL.replace(/\/$/, "")}/v1/intention/`, {
    method: "POST",
    headers: { authorization: `Token ${env.PAYMOB_SECRET_KEY}`, "content-type": "application/json" },
    body: JSON.stringify({
      amount: input.amountCents, currency: "EGP", payment_methods: paymobIntegrationIds,
      items: [{ name: input.itemName.slice(0, 100), amount: input.amountCents, quantity: 1 }],
      billing_data: {
        apartment: "NA", first_name: input.firstName || "Customer", last_name: input.lastName || "User",
        street: "NA", building: "NA", phone_number: input.phone, city: "Cairo", country: "EG",
        email: input.email || "customer@example.com", floor: "NA", state: "Cairo",
      },
      special_reference: input.orderId, expiration: 3600,
      notification_url: env.PAYMOB_NOTIFICATION_URL,
      redirection_url: env.PAYMOB_REDIRECTION_URL || undefined,
    }), signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw new Error(`PAYMOB_HTTP_${response.status}`);
  const data = await response.json() as { client_secret?: string; id?: string | number; intention_order_id?: string | number };
  if (!data.client_secret || data.id == null || data.intention_order_id == null) throw new Error("PAYMOB_MISSING_REQUIRED_INTENTION_FIELDS");
  const checkoutUrl = `${env.PAYMOB_BASE_URL.replace(/\/$/, "")}/unifiedcheckout/?${new URLSearchParams({ publicKey: env.PAYMOB_PUBLIC_KEY, clientSecret: data.client_secret })}`;
  return { clientSecret: data.client_secret, intentionId: String(data.id), providerOrderId: String(data.intention_order_id), checkoutUrl };
}
