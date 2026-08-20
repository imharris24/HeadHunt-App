import { computeGrade } from './grade';
import { computeScoreResult, buildQuickStats, generateRecommendations } from './seoScorer';
import type { Snapshot } from '../model/types';

function deepMerge(base: any, patch: any): any {
  const out: any = { ...base };
  for (const key of Object.keys(patch)) {
    const pv = patch[key];
    const bv = base[key];
    if (
      pv !== null &&
      typeof pv === 'object' &&
      !Array.isArray(pv) &&
      bv !== null &&
      typeof bv === 'object' &&
      !Array.isArray(bv)
    ) {
      out[key] = deepMerge(bv, pv);
    } else {
      out[key] = pv;
    }
  }
  return out;
}

function baseSnapshot(partial: any = {}): Snapshot {
  return deepMerge(
    {
      url: 'https://example.com/',
      finalUrl: 'https://example.com/',
      fetchTimeMs: 420,
      httpStatus: 200,
      responseHeaders: {},
      basic: {
        title: null,
        titleLength: 0,
        metaDescription: null,
        descriptionLength: 0,
        keywords: null,
        keywordCount: 0,
        canonical: null,
        canonicalMatchesFinal: null,
        robots: null,
        googlebot: null,
        viewport: null,
        charset: null,
        language: null,
        themeColor: null,
        author: null,
        generator: null,
        cms: null,
        rating: null,
        revisit: null,
        hreflang: [],
        pagination: { prev: null, next: null },
      },
      openGraph: {},
      twitter: {},
      schema: { jsonLd: [], schemaTypes: [], microdata: {} },
      technical: {
        doctype: null,
        htmlVersion: 'HTML5',
        hasViewport: false,
        hasCharset: false,
        hasCanonical: false,
        hasRobots: false,
        hasSitemap: false,
        hasRSS: false,
        hasAMP: false,
        hasFavicon: false,
        hasManifest: false,
        hasServiceWorker: false,
        sitemapUrl: null,
        rssUrl: null,
        ampUrl: null,
        manifestUrl: null,
        https: true,
        hsts: false,
        xFrameOptions: false,
        xContentTypeOptions: false,
        csp: false,
        referrerPolicy: false,
        permissionsPolicy: false,
        serverInfo: null,
        poweredBy: null,
        wasRedirected: false,
        redirectTarget: null,
        fetchTimeMs: 420,
        httpStatus: 200,
      },
      headings: {
        h1: [],
        h2: [],
        h3: [],
        h4: [],
        h5: [],
        h6: [],
        counts: { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 },
        hierarchyIssues: [],
        order: [],
      },
      images: {
        withAlt: [],
        withoutAlt: [],
        lazyLoaded: [],
        oversized: [],
        counts: { total: 0, withAlt: 0, withoutAlt: 0, lazyLoaded: 0, altCoverage: 100 },
      },
      links: {
        internal: [],
        external: [],
        nofollow: [],
        sponsored: [],
        ugc: [],
        counts: { total: 0, internal: 0, external: 0, nofollow: 0, emptyText: 0 },
      },
      content: {
        wordCount: 0,
        paragraphCount: 0,
        iframeCount: 0,
        estimatedReadingMinutes: 0,
        keywordDensities: {},
        htmlLang: '',
      },
      performance: {
        htmlSizeBytes: 0,
        htmlSizeKB: 0,
        fetchTimeMs: 420,
        totalImages: 0,
        totalScripts: 0,
        totalExternalScripts: 0,
        totalStylesheets: 0,
        totalInlineScripts: 0,
        totalInlineStyles: 0,
        headScripts: 0,
        deferScripts: 0,
        asyncScripts: 0,
        moduleScripts: 0,
        renderBlockingRisk: false,
        estimated: { externalResourcesBytes: 0, totalPageBytes: 0, totalPageKB: 0 },
      },
    },
    partial,
  ) as Snapshot;
}

describe('computeGrade', () => {
  const cases: Array<[number, string]> = [
    [100, 'A+'],
    [90, 'A+'],
    [89, 'A'],
    [85, 'A'],
    [84, 'A-'],
    [80, 'A-'],
    [79, 'B+'],
    [75, 'B+'],
    [74, 'B'],
    [70, 'B'],
    [69, 'B-'],
    [65, 'B-'],
    [64, 'C+'],
    [60, 'C+'],
    [59, 'C'],
    [55, 'C'],
    [54, 'C-'],
    [50, 'C-'],
    [49, 'D'],
    [40, 'D'],
    [39, 'F'],
    [0, 'F'],
  ];

  cases.forEach(([score, expected]) => {
    it(`${score} → ${expected}`, () => {
      expect(computeGrade(score)).toBe(expected);
    });
  });
});

describe('computeScoreResult', () => {
  it('scores a healthy page', () => {
    const snapshot = baseSnapshot({
      basic: {
        title: 'A Perfectly Optimized Title For SEO Testing',
        titleLength: 42,
        metaDescription: 'A reasonably long meta description that sits comfortably inside the ideal range for search engine result pages.',
        descriptionLength: 118,
        canonical: 'https://example.com/',
        canonicalMatchesFinal: true,
        viewport: 'width=device-width, initial-scale=1',
        language: 'en',
        charset: 'utf-8',
        robots: 'index,follow',
        hreflang: [{ lang: 'en', href: 'https://example.com/' }],
        pagination: { prev: null, next: null },
      },
      openGraph: { title: 'Test', type: 'website', url: 'https://example.com/' },
      twitter: { card: 'summary' },
      schema: {
        jsonLd: [{ '@type': 'WebPage', name: 'Test' }],
        schemaTypes: ['WebPage'],
        microdata: {},
      },
      technical: {
        hasViewport: true,
        hasCharset: true,
        hasCanonical: true,
        hasRobots: true,
        hasFavicon: true,
        hasManifest: false,
        https: true,
        hsts: true,
        xFrameOptions: true,
        xContentTypeOptions: true,
        fetchTimeMs: 100,
        httpStatus: 200,
      },
      headings: {
        h1: [{ text: 'A Perfectly Optimized Title', length: 25, id: null }],
        h2: [{ text: 'Sub', length: 3, id: null }],
        counts: { h1: 1, h2: 1, h3: 0, h4: 0, h5: 0, h6: 0 },
      },
      content: { wordCount: 500, paragraphCount: 4, iframeCount: 0, estimatedReadingMinutes: 3, keywordDensities: {}, htmlLang: 'en' },
      performance: { htmlSizeKB: 60, fetchTimeMs: 100, totalImages: 0, headScripts: 0, renderBlockingRisk: false },
    } as any,
    );

    const result = computeScoreResult(snapshot as Snapshot);

expect(result.overallScore).toBeGreaterThanOrEqual(85);
    expect(result.grade).toMatch(/^A/);
    expect(result.summary).toContain('Excellent SEO foundation');
    expect(result.recommendations.length).toBeGreaterThanOrEqual(0);
  });

  it('scores a bare page harshly and recommends fixes', () => {
    const snapshot = baseSnapshot();
    const result = computeScoreResult(snapshot);

expect(result.scores.title.score).toBe(0);
    expect(result.scores.title.max).toBe(15);
    // Empty heading hierarchy (no issues) earns the CLI's 2-point bonus.
    expect(result.scores.headings.score).toBe(2);
    expect(result.scores.content.score).toBe(0);

    const priorities = result.recommendations.map((r) => r.priority);
    expect(priorities[0]).toBe('CRITICAL');
    expect(result.recommendations.some((r) => r.issue.includes('No H1 tag found'))).toBe(true);
    expect(result.recommendations.some((r) => r.issue.includes('missing a <title>'))).toBe(true);
  });

  it('computes quick stats from the snapshot', () => {
    const snapshot = baseSnapshot({
      basic: { title: 'My Title', titleLength: 8, metaDescription: 'Desc', descriptionLength: 4 },
      content: { wordCount: 1200, paragraphCount: 8, iframeCount: 0, estimatedReadingMinutes: 6, keywordDensities: {}, htmlLang: 'en' },
      images: { counts: { total: 12, withAlt: 8, withoutAlt: 4, lazyLoaded: 6, altCoverage: 67 } },
      fetchTimeMs: 420,
    } as any);

    const stats = buildQuickStats(snapshot as Snapshot);

    expect(stats.titleLength).toBe(8);
    expect(stats.descriptionLength).toBe(4);
    expect(stats.wordCount).toBe(1200);
    expect(stats.imageCount).toBe(12);
    expect(stats.https).toBe(true);
    expect(stats.latencyMs).toBe(420);
  });

  it('generates recommendations in priority order', () => {
    const snapshot = baseSnapshot({
      basic: { title: null, metaDescription: null, canonical: null },
      headings: { counts: { h1: 0 } },
    } as any);

    const result = generateRecommendations(snapshot as Snapshot);

    const order: Record<string, number> = { CRITICAL: 0, HIGH: 1, MEDIUM: 2, LOW: 3, PASSED: 4 };
    for (let i = 1; i < result.length; i++) {
      const prev = order[result[i - 1].priority];
      const curr = order[result[i].priority];
      expect(prev).toBeLessThanOrEqual(curr);
    }
  });
});
