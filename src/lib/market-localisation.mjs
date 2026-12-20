/** Public marketing display only. Not an input to checkout, payroll or an account's time zone. */
export const referenceRates = Object.freeze({
  date: '2026-12-18',
  source: 'https://www.ecb.europa.eu/stats/exchange/eurofxref/shared/pdf/2026/12/20261218.pdf',
  gbpPerEuro: 0.83648,
  localPerEuro: Object.freeze({ USD: 1.0704, EUR: 1, PLN: 4.4383, CHF: 0.9293, DKK: 7.4756 }),
});

export const markets = Object.freeze({
  GB: Object.freeze({ country: 'United Kingdom', locale: 'en-GB', currency: 'GBP' }),
  US: Object.freeze({ country: 'United States', locale: 'en-US', currency: 'USD' }),
  ES: Object.freeze({ country: 'España', locale: 'es-ES', currency: 'EUR' }),
  IT: Object.freeze({ country: 'Italia', locale: 'it-IT', currency: 'EUR' }),
  FR: Object.freeze({ country: 'France', locale: 'fr-FR', currency: 'EUR' }),
  DE: Object.freeze({ country: 'Deutschland', locale: 'de-DE', currency: 'EUR' }),
  PL: Object.freeze({ country: 'Polska', locale: 'pl-PL', currency: 'PLN' }),
  CH: Object.freeze({ country: 'Schweiz / Suisse / Svizzera', locale: 'de-CH', currency: 'CHF' }),
  DK: Object.freeze({ country: 'Danmark', locale: 'da-DK', currency: 'DKK' }),
  NL: Object.freeze({ country: 'Nederland', locale: 'nl-NL', currency: 'EUR' }),
});

const primaryRegion = Object.freeze({ en: 'GB', es: 'ES', it: 'IT', fr: 'FR', de: 'DE', pl: 'PL', da: 'DK', nl: 'NL' });

export function normaliseMarket(value) {
  if (typeof value !== 'string') return undefined;
  const key = value.trim().toUpperCase();
  return Object.hasOwn(markets, key) ? key : undefined;
}

function regionFromLanguage(value) {
  if (typeof value !== 'string' || value.length > 40) return undefined;
  try {
    const preferred = new Intl.Locale(value);
    // An explicit unsupported region, e.g. en-CA, is not evidence of residence elsewhere.
    return preferred.region
      ? normaliseMarket(preferred.region)
      : Object.hasOwn(primaryRegion, preferred.language) ? primaryRegion[preferred.language] : undefined;
  } catch {
    return undefined;
  }
}

/** @param {{ selected?: unknown, detected?: unknown, languages?: readonly unknown[] }} options */
export function resolveMarket({ selected, detected, languages = [] } = {}) {
  const device = Array.isArray(languages) ? languages : [];
  return normaliseMarket(selected) ?? normaliseMarket(detected) ??
    device.map(regionFromLanguage).find(Boolean) ?? 'GB';
}

export function chooseLocale(marketCode, preferredLocale) {
  const key = normaliseMarket(marketCode) ?? 'GB';
  if (key === 'CH' && typeof preferredLocale === 'string') {
    try {
      const { language } = new Intl.Locale(preferredLocale);
      if (['fr', 'it', 'de'].includes(language)) return `${language}-CH`;
    } catch { /* default Swiss German */ }
  }
  return markets[key].locale;
}

/** Accepts the real displayed GBP price in pence (monthly or annual); foreign amounts are approximate. */
export function getPriceReference(gbpPence, marketCode, preferredLocale) {
  if (!Number.isSafeInteger(gbpPence) || gbpPence < 0) throw new TypeError('Expected non-negative integer GBP pence');
  const key = normaliseMarket(marketCode) ?? 'GB';
  const { currency } = markets[key];
  const baseAmount = gbpPence / 100;
  const approximate = currency !== 'GBP';
  const amount = approximate
    ? Math.round(baseAmount / referenceRates.gbpPerEuro * referenceRates.localPerEuro[currency])
    : baseAmount;
  const locale = chooseLocale(key, preferredLocale);
  const formatted = new Intl.NumberFormat(locale, {
    style: 'currency', currency,
    minimumFractionDigits: approximate ? 0 : 2,
    maximumFractionDigits: approximate ? 0 : 2,
  }).format(amount);
  return { amount, currency, formatted, approximate, gbpPence };
}
