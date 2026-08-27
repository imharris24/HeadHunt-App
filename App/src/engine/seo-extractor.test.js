/**
 * @jest-environment jsdom
 */

const { TextEncoder, TextDecoder } = require('util');
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;

const extractSnapshot = require('./seo-extractor');

function makeDoc(html) {
  return new DOMParser().parseFromString(`<!DOCTYPE html>${html}`, 'text/html');
}

const BASE_HTML = `
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="description" content="A test page about SEO auditing tools and techniques.">
    <title>A Test Page About SEO Auditing</title>
    <link rel="canonical" href="https://example.com/test-page">
    <meta property="og:title" content="A Test Page About SEO Auditing">
    <meta property="og:type" content="article">
    <meta name="twitter:card" content="summary">
  </head>
  <body>
    <h1>The Main Heading</h1>
    <h2>Sub Section One</h2>
    <p>This is a longer paragraph that should be counted as a proper paragraph with more than fifty characters of text content inside it.</p>
    <p>Short.</p>
    <img src="/img/one.jpg" alt="First image">
    <img src="/img/two.jpg" alt="">
    <img src="/img/three.jpg">
    <a href="/internal-link">Internal link</a>
    <a href="https://external.example/x" rel="nofollow">External link</a>
    <script type="application/ld+json">{"@type":"WebPage","name":"Test"}</script>
  </body>
</html>
`;

describe('seo-extractor', () => {
  it('extracts the expected snapshot shape for a tiny fixture', () => {
    const doc = makeDoc(BASE_HTML);
    const snapshot = extractSnapshot(doc, 'https://example.com/test-page', {
      finalUrl: 'https://example.com/test-page',
      fetchTimeMs: 420,
      httpStatus: 200,
      responseHeaders: { server: 'test-server' },
    });

    expect(snapshot.error).toBeUndefined();

    // Basic metadata
    expect(snapshot.basic.title).toBe('A Test Page About SEO Auditing');
    expect(snapshot.basic.titleLength).toBe(30);
    expect(snapshot.basic.metaDescription).toBe('A test page about SEO auditing tools and techniques.');
    expect(snapshot.basic.canonical).toBe('https://example.com/test-page');
    expect(snapshot.basic.canonicalMatchesFinal).toBe(true);
    expect(snapshot.basic.language).toBe('en');
    expect(snapshot.basic.viewport).toBe('width=device-width, initial-scale=1');
    expect(snapshot.basic.charset).toBe('utf-8');

    // Open Graph / Twitter
    expect(snapshot.openGraph.title).toBe('A Test Page About SEO Auditing');
    expect(snapshot.openGraph.type).toBe('article');
    expect(snapshot.twitter.card).toBe('summary');

    // Schema
    expect(snapshot.schema.jsonLd).toHaveLength(1);
    expect(snapshot.schema.schemaTypes).toEqual(['WebPage']);

    // Technical
    expect(snapshot.technical.hasViewport).toBe(true);
    expect(snapshot.technical.hasCanonical).toBe(true);
    expect(snapshot.technical.https).toBe(true);
    expect(snapshot.technical.htmlVersion).toBe('HTML5');
    expect(snapshot.technical.fetchTimeMs).toBe(420);
    expect(snapshot.technical.httpStatus).toBe(200);
    expect(snapshot.technical.serverInfo).toBe('test-server');
    expect(snapshot.technical.hasPreconnect).toBe(false);
    expect(snapshot.technical.preconnectCount).toBe(0);

    // Headings
    expect(snapshot.headings.counts.h1).toBe(1);
    expect(snapshot.headings.counts.h2).toBe(1);
    expect(snapshot.headings.hierarchyIssues).toHaveLength(0);

    // Images — alt coverage
    expect(snapshot.images.counts.total).toBe(3);
    expect(snapshot.images.counts.withAlt).toBe(1);
    expect(snapshot.images.counts.withoutAlt).toBe(2);
    expect(snapshot.images.counts.altCoverage).toBe(33);
    // No width/height attributes in the fixture → all three are dimension-less.
    expect(snapshot.images.counts.withDimensions).toBe(0);
    expect(snapshot.images.counts.oversized).toBe(3);
    expect(snapshot.images.oversized).toHaveLength(3);

    // Links
    expect(snapshot.links.counts.internal).toBe(1);
    expect(snapshot.links.counts.external).toBe(1);
    expect(snapshot.links.nofollow).toHaveLength(1);
    expect(snapshot.links.counts.emptyText).toBe(0);

    // Content
    expect(snapshot.content.wordCount).toBeGreaterThan(20);
    expect(snapshot.content.paragraphCount).toBe(1);
    expect(snapshot.content.htmlLang).toBe('en');

    // Performance
    expect(snapshot.performance.htmlSizeKB).toBeGreaterThan(0);
    expect(snapshot.performance.totalImages).toBe(3);
  });

  it('returns PAGE_TOO_LARGE error for oversized pages', () => {
    const huge = `<html><body><p>${'x'.repeat(6 * 1024 * 1024)}</p></body></html>`;
    const doc = makeDoc(huge);
    const result = extractSnapshot(doc, 'https://example.com/huge');
    expect(result.error).toBe('PAGE_TOO_LARGE');
  });

  it('caps link and image collections', () => {
    let linksHtml = '';
    for (let i = 0; i < 2500; i++) linksHtml += `<a href="/link-${i}">Link ${i}</a>`;
    let imgsHtml = '';
    for (let i = 0; i < 600; i++) imgsHtml += `<img src="/img-${i}.jpg" alt="img ${i}">`;

    const doc = makeDoc(`<html><body>${linksHtml}${imgsHtml}</body></html>`);
    const snapshot = extractSnapshot(doc, 'https://example.com/big');

    expect(snapshot.links.counts.total).toBeLessThanOrEqual(2000);
    expect(snapshot.images.counts.total).toBeLessThanOrEqual(500);
  });

  it('detects CMS markers from the html', () => {
    const doc = makeDoc('<html><body><a href="/wp-content/uploads/x">wp</a></body></html>');
    const snapshot = extractSnapshot(doc, 'https://example.com/cms');
    expect(snapshot.basic.cms).toBe('WordPress');
  });

  it('detects preconnect / dns-prefetch hints', () => {
    const doc = makeDoc(
      '<html><head><link rel="preconnect" href="https://fonts.gstatic.com"><link rel="dns-prefetch" href="//cdn.example.com"></head><body><p>hi</p></body></html>',
    );
    const snapshot = extractSnapshot(doc, 'https://example.com/pre');
    expect(snapshot.technical.hasPreconnect).toBe(true);
    expect(snapshot.technical.preconnectCount).toBe(2);
  });

  it('reports missing title and meta description as null', () => {
    const doc = makeDoc('<html><head></head><body><p>Hello world</p></body></html>');
    const snapshot = extractSnapshot(doc, 'https://example.com/empty');
    expect(snapshot.basic.title).toBeNull();
    expect(snapshot.basic.titleLength).toBe(0);
    expect(snapshot.basic.metaDescription).toBeNull();
    expect(snapshot.basic.canonicalMatchesFinal).toBeNull();
  });
});