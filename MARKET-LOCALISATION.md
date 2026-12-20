# CleanMa country and language rollout draft

This branch adds a tested selection and currency model, a coarse-region endpoint, and an unmounted country-picker component, not a live country selector or translated production pages. Do not merge it as a finished translation.

- UK, US, Spain, Italy, France, Germany, Poland, Switzerland, Denmark, Netherlands.
- Region and language are separate preferences. Use manual selection first, then coarse request country (the Vercel country header from a private/no-store endpoint), then the supported browser language and UK fallback. Do not store an IP or use browser GPS. The main landing rewrites /api/* to the app; any new landing-only endpoint should not be placed under that catch-all.
- Choose a market once per visitor and persist explicitly chosen preferences locally. Use a real active language for HTML lang, screen-reader labels and message dictionaries. Keep UK English available. Do not change operational timezone, worker time records, payroll currency, stored customer text, or legal entity/billing country from a locale choice.
- Format rounded local estimates from the existing monthly or annual GBP price; label as estimates in the displayed language. The real checkout, plan/inter­val identifiers and GBP structured offer stay unchanged. These ECB reference rates are a dated snapshot, not daily/live FX; refresh deliberately before a future release.
- Landing coverage includes static Astro fragments, content collections, shared header/footer, pricing, newsletter/quote UI and FAQ. Identify legal originals separately from their reference translations; don't replace the authoritative texts or add country-specific legal terms without the owner's go-ahead.
- Owner app needs real message keys for the React route layouts, navigation, login and screen copy; the Cleaner shell and the standalone generated /cleaner.html PWA both need the same language. Verify authenticated routes with fictitious data and the installed PWA. Backend templates and transactional emails are outside the app-interface scope and not modified.

Verify the pure model with: `node --test tests/market-localisation.test.mjs`
