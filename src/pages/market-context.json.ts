import type { APIRoute } from "astro";
import { normaliseMarket } from "../lib/market-localisation.mjs";

export const prerender = false;

export const GET: APIRoute = ({ request }) => {
  // Vercel supplies a coarse country code. It is a display hint, never an account or security decision.
  const country = normaliseMarket(request.headers.get("x-vercel-ip-country")) ?? null;
  return Response.json({ country }, {
    headers: {
      "Cache-Control": "private, no-store",
      "Vercel-CDN-Cache-Control": "no-store",
    },
  });
};
