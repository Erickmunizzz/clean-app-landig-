# CleanMa country and language rollout draft

This branch adds a tested selection and currency model, a coarse-region endpoint, and an unmounted country-picker component, not a live country selector or translated production pages. Do not merge it as a finished translation.

- UK, US, Spain, Italy, France, Germany, Poland, Switzerland, Denmark, Netherlands.
- Region and language are separate preferences. Use manual selection first, then coarse request country (the Vercel country header from a private/no-store endpoint), then the supported browser language and UK fallback. Do not store an IP or use browser GPS. The main landing rewrites /api/* to the app; any new landing-only endpoint should not be placed under that catch-all.
- Choose a market once per visitor and persist explicitly chosen preferences locally. Use a real active language for HTML lang, screen-reader labels and message dictionaries. Keep UK English available. Do not change operational timezone, worker time records, payroll currency, stored customer text, or legal entity/billing country from a locale choice.
- Format rounded local estimates from the existing monthly or annual GBP price; label as estimates in the displayed language. The real checkout, plan/inter­val identifiers and GBP structured offer stay unchanged. These ECB reference rates are a dated snapshot, not daily/live FX; refresh deliberately before a future release.
- Landing coverage includes static Astro fragments, content collections, shared header/footer, pricing, newsletter/quote UI and FAQ. Identify legal originals separately from their reference translations; don't replace the authoritative texts or add country-specific legal terms without the owner's go-ahead.
- Owner app needs real message keys for the React route layouts, navigation, login and screen copy; the Cleaner shell and the standalone generated /cleaner.html PWA both need the same language. Verify authenticated routes with fictitious data and the installed PWA. Backend templates and transactional emails are outside the app-interface scope and not modified.

Verify the pure model with: `node --test tests/market-localisation.test.mjs`

The preview also mounts the country picker and website-only price display, retaining GBP in actual checkout. The home message catalogue and translation adapter are staged separately from dynamic app messages. The authoritative legal pages remain English as requested. This is a preview branch, not a production change.

Validated in Chromium at 390, 1024 and 1440 px: 10 markets, browser fallback, a mocked Vercel country hint, converted prices and annual units, retained English legal pages. The source catalogue contains 286 static homepage messages; it does not yet cover arbitrary subpages, every dynamic message, embedded media, or Owner/Cleaner translations. Preview branches must not be merged as complete internationalisation.

## Institutional routes and newsletter status

- /about and /migration use the saved market on direct navigation and update when the visitor changes country. The existing email destination, migration form submission values, links and underlying copy are unchanged.
- The newsletter and copy-email controls have localized in-page status text. Requests, addresses, consent controls and handling remain unchanged. Terms and Privacy stay English.
- /contact has not been rolled into the localization: it contains an example address, phone number, and unrelated starter-template feature copy. Replace those only after verifying the official contact details and scope. Other secondary routes, mixed dynamic content and authenticated app surfaces still require review.
