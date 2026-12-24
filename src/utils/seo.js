// src/utils/seo.js
const SITE_NAME = 'सनातन ज्ञान कोष';
const DEFAULT_DESC =
  'वेद, उपनिषद, दर्शन, पुराण, रामायण, महाभारत, गीता, पंचांग, संस्कृति और ऐतिहासिक अभिलेखागार का 15-भाग संरचित हिन्दी डिजिटल विश्वकोश।';

function upsertMeta(selector, attrName, attrValue, content) {
  let el = document.head.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(id, data) {
  let script = document.head.querySelector(`script#${id}[type="application/ld+json"]`);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export function updateArticleSEO({ article, meta }) {
  const titleText = article?.title || meta?.titleHi;
  const code = article?.code || meta?.code;
  const partNumber = article?.partNumber || meta?.partNumber;
  const partTitle = article?.partTitle || meta?.partTitle;

  const pageTitle = titleText
    ? `${code ? `${code} ` : ''}${titleText} — ${SITE_NAME}`
    : `${SITE_NAME} — संरचित डिजिटल विश्वकोश`;

  const description =
    article?.subtitle ||
    (titleText && partTitle
      ? `${titleText} — भाग ${partNumber}: ${partTitle} | ${SITE_NAME}`
      : DEFAULT_DESC);

  const canonicalUrl = `${window.location.origin}${window.location.pathname}`;

  document.title = pageTitle;
  upsertMeta('meta[name="description"]', 'name', 'description', description);
  upsertMeta('meta[property="og:type"]', 'property', 'og:type', 'article');
  upsertMeta('meta[property="og:site_name"]', 'property', 'og:site_name', SITE_NAME);
  upsertMeta('meta[property="og:title"]', 'property', 'og:title', pageTitle);
  upsertMeta('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMeta('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertCanonical(canonicalUrl);

  if (titleText) {
    upsertJsonLd('sgk-jsonld', {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Article',
          headline: titleText,
          description,
          inLanguage: 'hi',
          mainEntityOfPage: canonicalUrl,
          publisher: {
            '@type': 'Organization',
            name: SITE_NAME,
          },
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: SITE_NAME,
              item: window.location.origin,
            },
            ...(partTitle
              ? [
                  {
                    '@type': 'ListItem',
                    position: 2,
                    name: `भाग ${partNumber}: ${partTitle}`,
                    item: `${window.location.origin}/gyan/${partNumber}-1`,
                  },
                ]
              : []),
            {
              '@type': 'ListItem',
              position: partTitle ? 3 : 2,
              name: `${code ? `${code} ` : ''}${titleText}`,
              item: canonicalUrl,
            },
          ],
        },
      ],
    });
  }
}