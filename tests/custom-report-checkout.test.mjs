import { strict as assert } from "node:assert";
import { test } from "node:test";
import { checkoutParameters, reportConfig, paidEvents, reportType, verifyCheckoutQuote, verifyPaidReport, verifyReportPrice } from "../src/lib/custom-report-checkout.mjs";

const conf = {
  CLEANMA_REPORT_CHECKOUT_ENABLED: "true",
  CLEANMA_REPORT_CHECKOUT_MODE: "test",
  CLEANMA_REPORT_STRIPE_KEY: "rk_test_fixture",
  CLEANMA_REPORT_STRIPE_PRICE: "price_fixture",
  CLEANMA_REPORT_WEBHOOK_SECRET: "whsec_fixture",
  CLEANMA_REPORT_CHECKOUT_ORIGIN: "https://cleanma-preview.vercel.app"
};
const config = reportConfig(conf);
const ref = "CMR-" + "a".repeat(32);
const price = { id: "price_fixture", active: true, livemode: false, type: "one_time", currency: "gbp", unit_amount: 4900, recurring: null };
const meta = { cleanma_order_type: reportType, cleanma_report_reference: ref };
const s = { mode: "payment", payment_status: "paid", currency: "gbp", amount_subtotal: 4900, amount_total: 4900, livemode: false, metadata: meta,
  client_reference_id: ref, adaptive_pricing: { enabled: false }, url: "https://checkout.stripe.com/c/pay/cs_test_fixture#opaque",
  line_items: { has_more: false, data: [{ price, quantity: 1, amount_total: 4900 }] },
  payment_intent: { object: "payment_intent", currency: "gbp", amount_received: 4900, livemode: false, status: "succeeded", metadata: meta } };

test("checkout is off unless all dedicated settings are present and environment names match", () => {
  assert(config);
  assert.equal(reportConfig({}), null);
  assert.equal(reportConfig({ ...conf, CLEANMA_REPORT_CHECKOUT_ENABLED: "false" }), null);
  assert(reportConfig({ ...conf, CLEANMA_REPORT_CHECKOUT_ENABLED: "false" }, { requireEnabled: false }));
  assert.equal(reportConfig({ ...conf, CLEANMA_REPORT_WEBHOOK_SECRET: "" }), null);
  assert.equal(reportConfig({ ...conf, CLEANMA_REPORT_CHECKOUT_MODE: "live" }), null);
  assert.equal(reportConfig({ ...conf, CLEANMA_REPORT_CHECKOUT_ORIGIN: "https://evil.vercel.app.evil.com" }), null);
  assert(reportConfig({ ...conf, CLEANMA_REPORT_CHECKOUT_MODE: "live", CLEANMA_REPORT_STRIPE_KEY: "rk_live_fixture", CLEANMA_REPORT_CHECKOUT_ORIGIN: "https://cleanmaapp.com" }));
});

test("one-off English GBP checkout and strict owned price and Stripe-hosted quote", () => {
  const p = checkoutParameters(config, ref, 1700000000000);
  assert.equal(p.expires_at, 1700003600);
  assert.equal(p.locale, "en-GB");
  assert.equal(p.mode, "payment");
  assert.equal(p.currency, "gbp");
  assert.equal(p.adaptive_pricing.enabled, false);
  assert.deepEqual(p.line_items, [{ price: "price_fixture", quantity: 1 }]);
  assert.equal(p.client_reference_id, p.payment_intent_data.metadata.cleanma_report_reference);
  assert.equal(verifyReportPrice(price, config), true);
  assert.equal(verifyReportPrice({ ...price, type: "recurring" }, config), false);
  assert.equal(verifyCheckoutQuote(s, config), true);
  assert.equal(verifyCheckoutQuote({ ...s, amount_total: 5000 }, config), false);
  assert.equal(verifyCheckoutQuote({ ...s, currency: "usd" }, config), false);
  assert.equal(verifyCheckoutQuote({ ...s, url: "https://checkout.stripe.com.evil.com/c/pay/cs_test_fixture" }, config), false);
});

test("paid confirmation requires canonical £49, one expected line, reference and matching payment", () => {
  assert(paidEvents.has("checkout.session.completed"));
  assert(paidEvents.has("checkout.session.async_payment_succeeded"));
  assert.equal(verifyPaidReport(s, config), true);
  for (const overrides of [
    { payment_status: "unpaid" }, { amount_total: 4899 }, { currency: "eur" }, { livemode: true }, { client_reference_id: "different" },
    { payment_intent: { ...s.payment_intent, amount_received: 4899 } },
    { line_items: { has_more: false, data: [{ ...s.line_items.data[0], price: { id: "price_other" } }] } },
  ]) assert.equal(verifyPaidReport({ ...s, ...overrides }, config), false);
});
