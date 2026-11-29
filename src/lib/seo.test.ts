import test from 'node:test';
import assert from 'node:assert/strict';
import { INITIAL_REVIEWS, MENU_CATALOG, STORE_INFO } from '../shared/menuData.ts';
import {
  buildStructuredDataGraph,
  LOCAL_FAQS,
  normalizeCanonicalUrl,
  SEO_CONFIG,
} from './seo.ts';

test('SEO title and meta description follow search snippet length guidelines', () => {
  assert.ok(
    SEO_CONFIG.title.length >= 30 && SEO_CONFIG.title.length <= 60,
    `Expected title length 30-60, got ${SEO_CONFIG.title.length}`,
  );
  assert.ok(
    SEO_CONFIG.description.length >= 120 && SEO_CONFIG.description.length <= 160,
    `Expected description length 120-160, got ${SEO_CONFIG.description.length}`,
  );
});

test('normalizeCanonicalUrl preserves GitHub Pages subpaths and strips query/hash', () => {
  assert.equal(
    normalizeCanonicalUrl('https://example.github.io/hysteria-tabarbour/?utm=gbp#menu'),
    'https://example.github.io/hysteria-tabarbour/',
  );
  assert.equal(
    normalizeCanonicalUrl('https://hysteria.example.com/'),
    'https://hysteria.example.com/',
  );
});

test('buildStructuredDataGraph emits valid Restaurant, WebSite, and FAQPage GBP schema', () => {
  const graph = buildStructuredDataGraph({
    canonicalUrl: 'https://example.github.io/hysteria-tabarbour/',
    catalog: MENU_CATALOG,
    reviews: INITIAL_REVIEWS,
    averageRating: STORE_INFO.rating,
  });

  assert.equal(graph['@context'], 'https://schema.org');
  assert.equal(graph['@graph'].length, 3);

  const restaurant = graph['@graph'][0] as Record<string, unknown>;
  assert.equal(restaurant['@type'], 'Restaurant');
  assert.equal(restaurant.telephone, '+962 7 9069 9111');
  assert.equal(restaurant.acceptsReservations, false);
  assert.equal(restaurant.hasMap, STORE_INFO.googleMapsUrl);

  const geo = restaurant.geo as { latitude: number; longitude: number };
  assert.equal(geo.latitude, 32.0031838);
  assert.equal(geo.longitude, 35.9367986);

  const hours = restaurant.openingHoursSpecification as Array<{
    dayOfWeek: string[];
    opens: string;
    closes: string;
  }>;
  assert.equal(hours.length, 2);
  assert.equal(hours[0].opens, '11:00');
  assert.equal(hours[0].closes, '04:00');
  assert.deepEqual(hours[1].dayOfWeek, ['Tuesday']);
  assert.equal(hours[1].opens, '11:30');

  const menu = restaurant.hasMenu as {
    hasMenuSection: Array<{ hasMenuItem: Array<{ offers: { priceCurrency: string } }> }>;
  };
  const totalMenuItems = menu.hasMenuSection.reduce(
    (sum, section) => sum + section.hasMenuItem.length,
    0,
  );
  assert.equal(totalMenuItems, MENU_CATALOG.length);
  assert.equal(menu.hasMenuSection[0].hasMenuItem[0].offers.priceCurrency, 'JOD');

  const faqPage = graph['@graph'][2] as { mainEntity: Array<{ name: string }> };
  assert.equal(faqPage.mainEntity.length, LOCAL_FAQS.length);
});
