import {
  INITIAL_REVIEWS,
  MENU_CATALOG,
  STORE_INFO,
  type MenuItem,
  type ReviewItem,
} from '../shared/menuData.ts';

export interface LocalFaqItem {
  id: string;
  question: string;
  answer: string;
}

export const SEO_CONFIG = {
  siteName: 'Hysteria Restaurant Tabarbour',
  title: 'Hysteria Tabarbour – Shawarma, Saj & Burgers | Amman',
  description:
    'Order Super Saj Shawarma, Michigan Mushroom Smash Burgers & Cheesy Calzones in Tabarbour, Amman. Open daily until 4 AM — 1 to 5 JOD. Walk in or order now!',
  keywords:
    'Hysteria Restaurant Tabarbour, مطعم هيستيريا طبربور, shawarma Tabarbour, saj shawarma Amman, smash burgers Amman, Michigan Mushroom Burger, late night food Amman, calzone Tabarbour, Tariq Amman restaurant',
  ogImage: STORE_INFO.images.michiganBurger,
  ogImageAlt:
    'Hysteria Restaurant Tabarbour signature Michigan Mushroom Smash Burger and Super Saj Shawarma in Amman',
  locale: 'en_US',
  alternateLocale: 'ar_JO',
} as const;

export const LOCAL_FAQS: LocalFaqItem[] = [
  {
    id: 'faq-hours',
    question: 'What are Hysteria Restaurant Tabarbour opening hours?',
    answer:
      'We are open 7 days a week for late-night cravings: 11:00 AM – 4:00 AM on Monday, Wednesday, Thursday, Friday, Saturday, and Sunday, and 11:30 AM – 4:00 AM on Tuesdays.',
  },
  {
    id: 'faq-location',
    question: 'Where is Hysteria Restaurant located in Tabarbour, Amman?',
    answer:
      'Find us on the Tabarbour Commercial Strip in the Tariq District, Amman, near Tariq Mall and Queen Alia Hospital (32.0032° N, 35.9368° E), with free street and lot parking right out front.',
  },
  {
    id: 'faq-ordering',
    question: 'How can I order and what is the menu price range?',
    answer:
      'Signature shawarma platters, smashed burgers, and stuffed calzones range from 1 to 5 JOD. Order directly on this site for pickup or Tabarbour delivery (free delivery on orders 10 JOD+), call or WhatsApp 07 9069 9111, or order via Talabat and Careem.',
  },
  {
    id: 'faq-reservations',
    question: 'Do I need a reservation or does Hysteria offer curbside pickup?',
    answer:
      'No reservations are needed — our dining booths and outdoor seating are first-come, first-served. We also offer fast drive-by curbside pickup when you call ahead.',
  },
];

export function normalizeCanonicalUrl(rawUrl?: string): string {
  if (!rawUrl || !rawUrl.trim()) {
    return '/';
  }
  try {
    const parsed = new URL(rawUrl);
    return `${parsed.origin}${parsed.pathname}`;
  } catch {
    return rawUrl.trim();
  }
}

export interface StructuredDataOptions {
  canonicalUrl: string;
  catalog?: MenuItem[];
  reviews?: ReviewItem[];
  averageRating?: number;
}

export function buildStructuredDataGraph({
  canonicalUrl,
  catalog = MENU_CATALOG,
  reviews = INITIAL_REVIEWS,
  averageRating = STORE_INFO.rating,
}: StructuredDataOptions) {
  const normalizedUrl = normalizeCanonicalUrl(canonicalUrl);
  const restaurantId = `${normalizedUrl}#restaurant`;
  const websiteId = `${normalizedUrl}#website`;
  const menuId = `${normalizedUrl}#menu`;

  const sectionDefs: Array<{
    name: string;
    description: string;
    categories: Array<MenuItem['category']>;
  }> = [
    {
      name: 'Shawarma & Super Saj',
      description: 'Fire-roasted chicken & beef saj shawarma rolls and stone-oven shawarma pockets.',
      categories: ['shawarma'],
    },
    {
      name: 'Smashed Street Burgers',
      description: 'Crispy-edged smashed beef burgers including the signature Michigan Mushroom Burger.',
      categories: ['burgers'],
    },
    {
      name: 'Stuffed Calzones',
      description: 'Stone-baked mozzarella cheese-pull calzones with shawarma or spiced beef.',
      categories: ['calzones'],
    },
    {
      name: 'Counter Sides & Cold Drinks',
      description: 'Spicy dynamite potatoes, house-whipped garlic toum, and ice-cold Sinalco cans.',
      categories: ['sides', 'drinks'],
    },
  ];

  const hasMenuSection = sectionDefs
    .map((section) => {
      const sectionItems = catalog.filter((item) => section.categories.includes(item.category));
      if (sectionItems.length === 0) return null;
      return {
        '@type': 'MenuSection',
        name: section.name,
        description: section.description,
        hasMenuItem: sectionItems.map((item) => ({
          '@type': 'MenuItem',
          name: item.name,
          alternateName: item.arabicName,
          description: item.description,
          image: item.imageUrl,
          offers: {
            '@type': 'Offer',
            price: item.priceJod.toFixed(2),
            priceCurrency: 'JOD',
            availability: 'https://schema.org/InStock',
          },
        })),
      };
    })
    .filter(Boolean);

  const schemaReviews = reviews.slice(0, 10).map((rev) => ({
    '@type': 'Review',
    author: {
      '@type': 'Person',
      name: rev.author,
    },
    datePublished: rev.createdAt.slice(0, 10),
    reviewBody: rev.comment,
    reviewRating: {
      '@type': 'Rating',
      ratingValue: rev.rating,
      bestRating: 5,
      worstRating: 1,
    },
  }));

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Restaurant',
        '@id': restaurantId,
        name: SEO_CONFIG.siteName,
        alternateName: [
          'Hysteria - Crazy Taste',
          'Hysteria Restaurant',
          'مطعم هيستيريا طبربور',
          'هيستيريا',
        ],
        description: SEO_CONFIG.description,
        url: normalizedUrl,
        telephone: STORE_INFO.phoneIntl,
        priceRange: STORE_INFO.priceRange,
        currenciesAccepted: 'JOD',
        paymentAccepted: 'Cash, Credit Card, Debit Card, NFC Mobile Payment',
        servesCuisine: [
          'Shawarma',
          'Levantine Street Food',
          'Saj Wraps',
          'Smashed Burgers',
          'Calzones',
        ],
        acceptsReservations: false,
        hasMap: STORE_INFO.googleMapsUrl,
        sameAs: [
          STORE_INFO.googleMapsUrl,
          STORE_INFO.facebookUrl,
          STORE_INFO.talabatUrl,
          STORE_INFO.careemUrl,
        ],
        image: [
          STORE_INFO.images.storefront,
          STORE_INFO.images.michiganBurger,
          STORE_INFO.images.superSaj,
          STORE_INFO.images.calzoneHero,
        ],
        address: {
          '@type': 'PostalAddress',
          streetAddress: STORE_INFO.addressStreet,
          addressLocality: STORE_INFO.addressLocality,
          addressRegion: STORE_INFO.addressRegion,
          addressCountry: STORE_INFO.addressCountry,
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: STORE_INFO.latitude,
          longitude: STORE_INFO.longitude,
        },
        areaServed: STORE_INFO.serviceAreas.map((name) => ({
          '@type': 'AdministrativeArea',
          name,
        })),
        openingHoursSpecification: [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: [
              'Monday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ],
            opens: '11:00',
            closes: '04:00',
          },
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Tuesday'],
            opens: '11:30',
            closes: '04:00',
          },
        ],
        amenityFeature: [
          { '@type': 'LocationFeatureSpecification', name: 'Free Street & Lot Parking', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Late-Night Dining Until 4:00 AM', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Outdoor Seating', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Drive-By Curbside Pickup', value: true },
          { '@type': 'LocationFeatureSpecification', name: 'Dine-In & Takeout', value: true },
        ],
        aggregateRating: {
          '@type': 'AggregateRating',
          ratingValue: Number(averageRating.toFixed(1)),
          bestRating: 5,
          worstRating: 1,
          reviewCount: Math.max(reviews.length, INITIAL_REVIEWS.length),
        },
        review: schemaReviews,
        hasMenu: {
          '@type': 'Menu',
          '@id': menuId,
          name: 'Hysteria Tabarbour Street Food Menu',
          url: `${normalizedUrl}#menu-showcase`,
          hasMenuSection,
        },
        potentialAction: [
          {
            '@type': 'OrderAction',
            target: {
              '@type': 'EntryPoint',
              urlTemplate: `${normalizedUrl}#order-hub`,
              inLanguage: ['en', 'ar'],
              actionPlatform: [
                'https://schema.org/DesktopWebPlatform',
                'https://schema.org/MobileWebPlatform',
              ],
            },
            deliveryMethod: [
              'https://purl.org/goodrelations/v1#DeliveryModePickUp',
              'https://purl.org/goodrelations/v1#DeliveryModeOwnFleet',
            ],
          },
        ],
      },
      {
        '@type': 'WebSite',
        '@id': websiteId,
        name: SEO_CONFIG.siteName,
        url: normalizedUrl,
        inLanguage: ['en', 'ar'],
        about: {
          '@id': restaurantId,
        },
      },
      {
        '@type': 'FAQPage',
        '@id': `${normalizedUrl}#faq`,
        mainEntity: LOCAL_FAQS.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

function upsertMetaTag(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function syncDocumentSeo(options: Omit<StructuredDataOptions, 'canonicalUrl'>): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  const canonicalUrl = normalizeCanonicalUrl(window.location.origin + window.location.pathname);

  let canonicalLink = document.head.querySelector('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.setAttribute('rel', 'canonical');
    document.head.appendChild(canonicalLink);
  }
  canonicalLink.setAttribute('href', canonicalUrl);

  upsertMetaTag('property', 'og:url', canonicalUrl);

  const graph = buildStructuredDataGraph({
    canonicalUrl,
    catalog: options.catalog,
    reviews: options.reviews,
    averageRating: options.averageRating,
  });

  let scriptEl = document.getElementById('hysteria-jsonld');
  if (!scriptEl) {
    scriptEl = document.createElement('script');
    scriptEl.id = 'hysteria-jsonld';
    scriptEl.setAttribute('type', 'application/ld+json');
    document.head.appendChild(scriptEl);
  }
  scriptEl.textContent = JSON.stringify(graph);
}
