import { test, before } from "node:test";
import assert from "node:assert/strict";
import { createHmac } from "node:crypto";

before(() => {
  process.env.NODE_ENV = "test";
  process.env.PORT = "4000";
  process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/test";
  process.env.JWT_ACCESS_SECRET = "test_jwt_secret_at_least_32_characters_long";
  process.env.OTP_PEPPER = "test_otp_pepper_at_least_32_characters_long";
  process.env.PAYMOB_HMAC_SECRET = "paymob_test_hmac_secret";
  process.env.PAYMOB_SECRET_KEY = "sk_test_example";
  process.env.PAYMOB_PUBLIC_KEY = "pk_test_example";
  process.env.PAYMOB_INTEGRATION_IDS = "12345";
  process.env.PAYMOB_NOTIFICATION_URL = "https://example.test/api/v1/payments/paymob/webhook";
  process.env.SMSMISR_USERNAME = "test-user";
  process.env.SMSMISR_PASSWORD = "test-password";
  process.env.SMSMISR_SENDER = "TEST";
  process.env.SMSMISR_OTP_TEMPLATE = "approved-template";
});

const callback = {
  id: 987654, success: true, pending: false, amount_cents: 12500,
  currency: "EGP", created_at: "2026-12-02T10:00:00Z", error_occured: false,
  has_parent_transaction: false, integration_id: 12345, is_3d_secure: true,
  is_auth: true, is_capture: true, is_refunded: false, is_standalone_payment: true,
  is_voided: false, order: { id: 555, merchant_order_id: "order_123" }, owner: 1001,
  source_data: { pan: "2345", sub_type: "Visa", type: "card" },
};

function signature(o: typeof callback, secret: string) {
  const fields = [o.amount_cents,o.created_at,o.currency,o.error_occured,o.has_parent_transaction,o.id,
    o.integration_id,o.is_3d_secure,o.is_auth,o.is_capture,o.is_refunded,o.is_standalone_payment,
    o.is_voided,o.order.id,o.owner,o.pending,o.source_data.pan,o.source_data.sub_type,
    o.source_data.type,o.success].map(String).join("");
  return createHmac("sha512", secret).update(fields).digest("hex");
}

test("Paymob callback HMAC accepts authentic payload and rejects tampering", async () => {
  const { verifyPaymobHmac } = await import("../src/providers/paymob");
  const secret = process.env.PAYMOB_HMAC_SECRET!;
  assert.equal(verifyPaymobHmac(callback, signature(callback, secret)), true);
  assert.equal(verifyPaymobHmac({ ...callback, amount_cents: 1 }, signature(callback, secret)), false);
  assert.equal(verifyPaymobHmac(callback, "00"), false);
});

test("Paymob intention uses server amount and returns hosted checkout URL", async () => {
  const originalFetch = globalThis.fetch;
  let sent: any;
  globalThis.fetch = async (_input, init) => {
    sent = JSON.parse(String(init?.body));
    return new Response(JSON.stringify({ id: "int_1", intention_order_id: 7654321, client_secret: "cs_test_123" }), { status: 201 });
  };
  try {
    const { createPaymobIntention } = await import("../src/providers/paymob");
    const result = await createPaymobIntention({ amountCents: 12500, orderId: "order_123", phone: "+201000000000", firstName: "Test", lastName: "User", itemName: "Home visit" });
    assert.equal(sent.amount, 12500);
    assert.equal(sent.special_reference, "order_123");
    assert.match(result.checkoutUrl, /unifiedcheckout/);
    assert.equal(result.intentionId, "int_1");
    assert.equal(result.providerOrderId, "7654321");
  } finally { globalThis.fetch = originalFetch; }
});

test("SMS Misr OTP request uses form encoding and server-side credentials", async () => {
  const originalFetch = globalThis.fetch;
  let body = "";
  globalThis.fetch = async (_input, init) => {
    body = String(init?.body);
    return new Response(JSON.stringify({ code: "1901", SMSID: "sms_123" }), { status: 200 });
  };
  try {
    const { sendOtpSms } = await import("../src/providers/smsMisr");
    const result = await sendOtpSms("+201000000000", "123456");
    const params = new URLSearchParams(body);
    assert.equal(params.get("mobile"), "201000000000");
    assert.equal(params.get("otp"), "123456");
    assert.equal(params.get("username"), "test-user");
    assert.equal(result.providerMessageId, "sms_123");
  } finally { globalThis.fetch = originalFetch; }
});
