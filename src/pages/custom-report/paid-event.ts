import type { APIRoute } from "astro";
import Stripe from "stripe";
import { paidEvents, reportConfig, reportType, verifyPaidReport } from "../../lib/custom-report-checkout.mjs";

export const prerender = false;
const response = (status: number) => new Response(null, { status, headers: { "Cache-Control": "no-store" } });

export const POST: APIRoute = async ({ request }) => {
  // Keep accepting paid events for already-open sessions after sales are paused.
  const config = reportConfig(process.env, { requireEnabled: false });
  if (!config) return response(503);
  const signature = request.headers.get("stripe-signature");
  if (!signature) return response(400);
  const stripe = new Stripe(config.key, { maxNetworkRetries: 1, timeout: 9000 });
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await request.text(), signature, config.secret);
  } catch {
    return response(400);
  }
  if (event.livemode !== config.live || !paidEvents.has(event.type)) return response(204);
  const candidate = event.data.object as Stripe.Checkout.Session;
  if (candidate.object !== "checkout.session" || candidate.metadata?.cleanma_order_type !== reportType) return response(204);
  try {
    const session = await stripe.checkout.sessions.retrieve(candidate.id, { expand: ["line_items", "payment_intent"] });
    if (session.payment_status !== "paid") return response(204);
    if (!verifyPaidReport(session, config)) return response(422);
    const intent = session.payment_intent as Stripe.PaymentIntent;
    // Stripe's PaymentIntent is the durable manual fulfilment queue. The
    // operator's delivery marker is a separate metadata field, untouched here.
    if (intent.metadata.cleanma_report_payment_verified !== "true") {
      await stripe.paymentIntents.update(intent.id, { metadata: { cleanma_report_payment_verified: "true" } },
        { idempotencyKey: "cleanma-report-paid-" + session.id });
    }
    return response(204);
  } catch {
    return response(503); // Stripe retries; never mark an order delivered here.
  }
};
