import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chooseLocale, getPriceReference, markets, normaliseMarket, resolveMarket } from '../src/lib/market-localisation.mjs';

test('ten countries, defaults and precedence', () => {
  assert.equal(Object.keys(markets).length, 10);
  assert.equal(normaliseMarket(' gb '), 'GB');
  assert.equal(normaliseMarket('__proto__'), undefined);
  assert.equal(resolveMarket({ selected: 'ES', detected: 'US', languages: ['de-DE'] }), 'ES');
  assert.equal(resolveMarket({ selected: 'ZZ', detected: 'US', languages: ['es-ES'] }), 'US');
  assert.equal(resolveMarket({ detected: 'XX', languages: ['fr-FR'] }), 'FR');
  assert.equal(resolveMarket({ languages: ['it'] }), 'IT');
  assert.equal(resolveMarket({ languages: ['en-CA', 'pt-BR'] }), 'GB');
  assert.equal(resolveMarket({ languages: [null, 'not-a-valid-locale!', 'nl-NL'] }), 'NL');
  assert.equal(chooseLocale('CH', 'fr-FR'), 'fr-CH');
  assert.equal(chooseLocale('CH', 'it-IT'), 'it-CH');
  assert.equal(chooseLocale('CH', 'en-US'), 'de-CH');
});

test('keeps UK amounts and tests all monthly and annual currency projections', () => {
  const prices = [8999, 17999, 29999, 92870, 185750, 309590];
  const expected = {
    GBP: [89.99, 179.99, 299.99, 928.7, 1857.5, 3095.9],
    USD: [115, 230, 384, 1188, 2377, 3962],
    EUR: [108, 215, 359, 1110, 2221, 3701],
    PLN: [477, 955, 1592, 4928, 9856, 16427],
    CHF: [100, 200, 333, 1032, 2064, 3439],
    DKK: [804, 1609, 2681, 8300, 16600, 27668],
  };
  for (const [country, { currency }] of Object.entries(markets)) {
    for (const [i, gbpPence] of prices.entries()) {
      const ref = getPriceReference(gbpPence, country);
      assert.equal(ref.gbpPence, gbpPence);
      assert.equal(ref.amount, expected[currency][i], `${country} price ${i}`);
      assert.equal(ref.approximate, country !== 'GB');
    }
  }
  assert.throws(() => getPriceReference('8999', 'US'), TypeError);
});

test('country response exposes only the supported region and is not cached', async () => {
  const { GET, prerender } = await import('../src/pages/market-context.json.ts');
  assert.equal(prerender, false);
  for (const [hint, expected] of [['US', 'US'], ['XX', null], [undefined, null]]) {
    const headers = hint ? { 'x-vercel-ip-country': hint } : {};
    const response = GET({ request: new Request('https://cleanmaapp.com/market-context.json', { headers }) });
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.deepEqual(await response.json(), { country: expected });
  }
});
