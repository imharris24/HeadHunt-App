/**
 * Domain model for HeadHunt.
 *
 * The `Snapshot` mirrors the compact JSON contract produced by the injected
 * `seo-extractor.js` (docs/ARCHITECTURE.md §6.3) and consumed by the
 * TypeScript `seoScorer.ts`. The `Report` is the public, app-facing model.
 */

export type Scheme = 'http' | 'https';

export interface PageLink {
  url: string;
  text: string | null;
  rel: string | null;
  isNofollow: boolean;
  isSponsored: boolean;
  isUGC: boolean;
  title: string | null;
  hasText: boolean;
}

export interface ImageInfo {
  src: string;
  alt: string | null;
  hasAlt: boolean;
  altEmpty: boolean;
  isLazy: boolean;
  hasDimensions: boolean;
  hasSrcset: boolean;
  title: string | null;
}

export interface HeadingInfo {
  text: string;
  length: number;
  id: string | null;
}

export interface KeywordDensity {
  count: number;
  density: string;
}

/** Compact snapshot emitted by seo-extractor.js (ARCHITECTURE §6.3). */
export interface Snapshot {
  url: string;
  finalUrl: string;
  timestamp?: string;
  fetchTimeMs: number;
  httpStatus: number | null;
  responseHeaders: {
    'content-type'?: string | null;
    'x-powered-by'?: string | null;
    server?: string | null;
    'cache-control'?: string | null;
    'strict-transport-security'?: string | null;
    'x-frame-options'?: string | null;
    'x-content-type-options'?: string | null;
    'content-security-policy'?: string | null;
    'referrer-policy'?: string | null;
    'permissions-policy'?: string | null;
    [key: string]: string | null | undefined;
  };
  basic: {
    title: string | null;
    titleLength: number;
    metaDescription: string | null;
    descriptionLength: number;
    keywords: string | null;
    keywordCount: number;
    canonical: string | null;
    canonicalMatchesFinal: boolean | null;
    robots: string | null;
    googlebot: string | null;
    viewport: string | null;
    charset: string | null;
    language: string | null;
    themeColor: string | null;
    author: string | null;
    generator: string | null;
    cms: string | null;
    rating: string | null;
    revisit: string | null;
    hreflang: { lang: string; href: string }[];
    pagination: { prev: string | null; next: string | null };
  };
  openGraph: Record<string, string>;
  twitter: Record<string, string>;
  schema: {
    jsonLd: unknown[];
    schemaTypes: string[];
    microdata: Record<string, unknown[]>;
  };
  technical: {
    doctype: string | null;
    htmlVersion: string;
    hasViewport: boolean;
    hasCharset: boolean;
    hasCanonical: boolean;
    hasRobots: boolean;
    hasSitemap: boolean;
    hasRSS: boolean;
    hasAMP: boolean;
    hasFavicon: boolean;
    hasManifest: boolean;
    hasServiceWorker: boolean;
    sitemapUrl: string | null;
    rssUrl: string | null;
    ampUrl: string | null;
    manifestUrl: string | null;
    hasPreconnect: boolean;
    preconnectCount: number;
    https: boolean;
    hsts: boolean;
    xFrameOptions: boolean;
    xContentTypeOptions: boolean;
    csp: boolean;
    referrerPolicy: boolean;
    permissionsPolicy: boolean;
    serverInfo: string | null;
    poweredBy: string | null;
    wasRedirected: boolean;
    redirectTarget: string | null;
    fetchTimeMs: number;
    httpStatus: number | null;
  };
  headings: {
    h1: HeadingInfo[];
    h2: HeadingInfo[];
    h3: HeadingInfo[];
    h4: HeadingInfo[];
    h5: HeadingInfo[];
    h6: HeadingInfo[];
    counts: { h1: number; h2: number; h3: number; h4: number; h5: number; h6: number };
    hierarchyIssues: string[];
    order: { level: number; text: string }[];
  };
  images: {
    skipped?: boolean;
    withAlt: ImageInfo[];
    withoutAlt: ImageInfo[];
    lazyLoaded: ImageInfo[];
    oversized: ImageInfo[];
    counts: {
      total: number;
      withAlt: number;
      withoutAlt: number;
      lazyLoaded: number;
      oversized: number;
      withDimensions: number;
      altCoverage: number;
    };
  };
  links: {
    skipped?: boolean;
    internal: PageLink[];
    external: PageLink[];
    nofollow: PageLink[];
    sponsored: PageLink[];
    ugc: PageLink[];
    counts: {
      total: number;
      internal: number;
      external: number;
      nofollow: number;
      emptyText: number;
    };
  };
  content: {
    wordCount: number;
    paragraphCount: number;
    iframeCount: number;
    estimatedReadingMinutes: number;
    keywordDensities: Record<string, KeywordDensity>;
    htmlLang: string;
  };
  performance: {
    htmlSizeBytes: number;
    htmlSizeKB: number;
    fetchTimeMs: number;
    totalImages: number;
    totalScripts: number;
    totalExternalScripts: number;
    totalStylesheets: number;
    totalInlineScripts: number;
    totalInlineStyles: number;
    headScripts: number;
    deferScripts: number;
    asyncScripts: number;
    moduleScripts: number;
    renderBlockingRisk: boolean;
    estimated: {
      externalResourcesBytes: number;
      totalPageBytes: number;
      totalPageKB: number;
    };
  };
}

export type CategoryKey =
  | 'title'
  | 'description'
  | 'headings'
  | 'canonical'
  | 'robots'
  | 'openGraph'
  | 'twitterCard'
  | 'schema'
  | 'images'
  | 'mobile'
  | 'performance'
  | 'links'
  | 'security'
  | 'content';

export interface CategoryScore {
  key: CategoryKey;
  label: string;
  score: number;
  max: number;
}

export type RecommendationPriority = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'PASSED';

export interface Recommendation {
  priority: RecommendationPriority;
  category: string;
  issue: string;
  recommendation: string;
  impact: 'Very High' | 'High' | 'Medium' | 'Low';
  effort: 'High' | 'Medium' | 'Low';
}

export interface QuickStats {
  titleLength: number;
  descriptionLength: number;
  hasCanonical: boolean;
  h1Count: number;
  wordCount: number;
  imageCount: number;
  https: boolean;
  latencyMs: number;
}

export interface Report {
  url: string;
  finalUrl: string;
  timestamp: string;
  httpStatus: number | null;
  fetchTimeMs: number;
  responseHeaders: Snapshot['responseHeaders'];
  snapshot: Snapshot;
  scores: Record<CategoryKey, CategoryScore>;
  overallScore: number;
  grade: string;
  summary: string;
  recommendations: Recommendation[];
  quickStats: QuickStats;
}

export type ScanErrorCode =
  | 'NO_NETWORK'
  | 'DNS_FAIL'
  | 'UNREACHABLE'
  | 'TLS_ERROR'
  | 'HTTP_403'
  | 'HTTP_404'
  | 'HTTP_429'
  | 'HTTP_4XX'
  | 'HTTP_5XX'
  | 'NOT_HTML'
  | 'BLANK_PAGE'
  | 'PAGE_TOO_LARGE'
  | 'TIMEOUT'
  | 'EXTRACTION_FAILED'
  | 'INVALID_URL'
  | 'UNKNOWN';

export interface ScanError {
  code: ScanErrorCode;
  message: string;
  httpStatus?: number;
}

export type ScanStage = 'Idle' | 'Validating' | 'Preflight' | 'Loading' | 'Extracting' | 'Scoring';

export type ScanUiState =
  | { stage: 'Idle' }
  | { stage: 'Validating'; url: string }
  | { stage: 'Preflight'; url: string }
  | { stage: 'Loading'; url: string; startedAt: number }
  | { stage: 'Extracting'; url: string; startedAt: number }
  | { stage: 'Scoring'; url: string; startedAt: number }
  | { stage: 'Success'; report: Report; isFromHistory?: boolean }
  | { stage: 'Error'; url: string; error: ScanError };

export interface HistoryEntry {
  id: number;
  url: string;
  finalUrl: string;
  host: string;
  score: number;
  grade: string;
  summary: string | null;
  reportJson: string;
  createdAt: number;
}