const requestPath = "/custom-report/start";
export const reportAmount = 4900;
export const reportType = "cleanma_custom_report";
export const paidEvents = new Set(["checkout.session.completed", "checkout.session.async_payment_succeeded"]);

export function reportConfig(env, { requireEnabled = true } = {}) {
  const live = env.CLEANMA_REPORT_CHECKOUT_MODE === "live";
  const sandbox = env.CLEANMA_REPORT_CHECKOUT_MODE === "test";
  const key = env.CLEANMA_REPORT_STRIPE_KEY ?? "";
  const secret = env.CLEANMA_REPORT_WEBHOOK_SECRET ?? "";
  const price = env.CLEANMA_REPORT_STRIPE_PRICE ?? "";
  const origin = env.CLEANMA_REPORT_CHECKOUT_ORIGIN ?? "";
  if ((requireEnabled && env.CLEANMA_REPORT_CHECKOUT_ENABLED !== "true") ||
      (!live && !sandbox) ||
      !new RegExp(`^(sk|rk)_${live ? "live" : "test"}_[A-Za-z0-9]+$`).test(key) ||
      !/^whsec_[A-Za-z0-9]+$/.test(secret) ||
      !/^price_[A-Za-z0-9]+$/.test(price)) return null;
  if (live ? origin !== "https://cleanmaapp.com" : !/^https:\/\/[a-z0-9-]+\.vercel\.app$/.test(origin)) return null;
  return { key, secret, price, origin, live, requestPath };
}

export function checkoutParameters(config, reference, now = Date.now()) {
  const metadata = { cleanma_order_type: reportType, cleanma_report_reference: reference };
  return {
    mode: "payment",
    expires_at: Math.floor(now / 1000) + 3600,
    locale: "en-GB",
    currency: "gbp",
    adaptive_pricing: { enabled: false },
    integration_identifier: "cleanma-report-nvkszqta",
    line_items: [{ price: config.price, quantity: 1 }],
    allow_promotion_codes: false,
    client_reference_id: reference,
    metadata,
    payment_intent_data: { metadata },
    success_url: config.origin + "/custom-report/return",
    cancel_url: config.origin + "/#add-ons",
    custom_text: { submit: { message: "Use the email address you wrote to CleanMa from. Pay only after we confirm your report brief and delivery date. Reference: " + reference } },
  };
}

export function verifyReportPrice(price, config) {
  return price.id === config.price && price.livemode === config.live && price.active === true &&
    price.type === "one_time" && price.currency === "gbp" && price.unit_amount === reportAmount && price.recurring == null;
}

export function verifyCheckoutQuote(session, config) {
  return session.mode === "payment" && session.currency === "gbp" &&
    session.amount_subtotal === reportAmount && session.amount_total === reportAmount &&
    session.livemode === config.live && session.adaptive_pricing?.enabled === false &&
    /^https:\/\/checkout\.stripe\.com\/c\/pay\/cs_(?:live|test)_[A-Za-z0-9]+(?:[?#]|$)/.test(session.url ?? "");
}

export function verifyPaidReport(session, config) {
  const item = session.line_items?.data?.[0];
  const intent = session.payment_intent;
  return session.livemode === config.live && session.metadata?.cleanma_order_type === reportType &&
    /^CMR-[0-9a-f]{32}$/.test(session.client_reference_id ?? "") &&
    session.client_reference_id === session.metadata?.cleanma_report_reference &&
    session.mode === "payment" && session.payment_status === "paid" && session.currency === "gbp" &&
    session.amount_total === reportAmount && session.amount_subtotal === reportAmount &&
    session.line_items?.data?.length === 1 && session.line_items?.has_more === false &&
    item?.price?.id === config.price && item.quantity === 1 && item.amount_total === reportAmount &&
    intent?.object === "payment_intent" && intent.livemode === config.live &&
    intent.status === "succeeded" && intent.currency === "gbp" && intent.amount_received === reportAmount &&
    intent.metadata?.cleanma_order_type === reportType &&
    intent.metadata?.cleanma_report_reference === session.client_reference_id;
}
