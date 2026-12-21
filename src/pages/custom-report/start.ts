import { randomUUID } from "node:crypto";
import type { APIRoute } from "astro";
import Stripe from "stripe";
import { checkoutParameters, reportConfig, verifyCheckoutQuote, verifyReportPrice } from "../../lib/custom-report-checkout.mjs";

export const prerender = false;
const headers = { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" };

export const POST: APIRoute = async ({ request }) => {
  const config = reportConfig(process.env);
  if (!config) return new Response("Custom reporting checkout is not available. Email contact@cleanmaapp.com to request a report.", { status: 503, headers });
  if (request.headers.get("Origin") !== config.origin) return new Response("Forbidden", { status: 403, headers });
  const stripe = new Stripe(config.key, { maxNetworkRetries: 1, timeout: 9000 });
  const reference = "CMR-" + randomUUID().replaceAll("-", "");
  try {
    const price = await stripe.prices.retrieve(config.price);
    if (!verifyReportPrice(price, config)) throw new Error("Report price mismatch");
    const session = await stripe.checkout.sessions.create(checkoutParameters(config, reference) as Stripe.Checkout.SessionCreateParams,
      { idempotencyKey: reference });
    if (!verifyCheckoutQuote(session, config)) {
      if (session.status === "open") await stripe.checkout.sessions.expire(session.id);
      throw new Error("Report checkout quote mismatch");
    }
    return new Response(null, { status: 303, headers: { "Cache-Control": "no-store", Location: session.url! } });
  } catch {
    return new Response("Couldn’t open checkout. No payment has been taken here. Email contact@cleanmaapp.com for help.", { status: 503, headers });
  }
};
