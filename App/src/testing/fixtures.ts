/**
 * Shared test fixtures: a full, valid `Snapshot` factory with deep merging so
 * tests can override just the fields they care about.
 */

import type { Snapshot } from '../domain/model/types';

type DeepPartial<T> = T extends (infer U)[]
  ? DeepPartial<U>[]
  : T extends object
    ? { [K in keyof T]?: DeepPartial<T[K]> }
    : T;

export function deepMerge(base: Record<string, unknown>, patch: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = { ...base };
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
      out[key] = deepMerge(bv as Record<string, unknown>, pv as Record<string, unknown>);
    } else {
      out[key] = pv;
    }
  }
  return out;
}

export function makeSnapshot(partial: DeepPartial<Snapshot> = {}): Snapshot {
  return deepMerge(
    {
      url: 'https://example.com/',
      finalUrl: 'https://example.com/',
      timestamp: '2026-01-01T00:00:00.000Z',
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
    partial as Record<string, unknown>,
  ) as unknown as Snapshot;
}