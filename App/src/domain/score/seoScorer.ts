import type { Snapshot, CategoryKey, CategoryScore, Recommendation, RecommendationPriority, QuickStats, Report, ScanError } from '../model/types';
import { SCORE_WEIGHTS, PRIORITY_ORDER } from './scoreConstants';
import { computeGrade } from './grade';

/**
 * TypeScript port of cli-code/src/scraper.js — computeScores, computeSummary,
 * generateRecommendations. Mirrors the CLI line-for-line so both products
 * report the same score for the same page (verified by the parity suite).
 */

export interface ScoreResult {
  scores: Record<CategoryKey, CategoryScore>;
  overallScore: number;
  grade: string;
  summary: string;
  recommendations: Recommendation[];
}

function clamp(score: number, max: number): number {
  return Math.min(score, max);
}

export function computeScores(s: Snapshot): Record<CategoryKey, CategoryScore> {
  const scores = {} as Record<CategoryKey, CategoryScore>;

  {
    let score = 0;
    const max = SCORE_WEIGHTS.title.max;
    const title = s.basic?.title;
    if (title) {
      score += 5;
      if (title.length >= 30 && title.length <= 60) score += 7;
      else if (title.length >= 20 && title.length <= 70) score += 4;
      else score += 1;
      if (title.length > 0) score += 3;
    }
    scores.title = { key: 'title', label: SCORE_WEIGHTS.title.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.description.max;
    const desc = s.basic?.metaDescription;
    if (desc) {
      score += 4;
      if (desc.length >= 120 && desc.length <= 160) score += 6;
      else if (desc.length >= 80 && desc.length <= 200) score += 3;
      else score += 1;
      if (desc.length > 0) score += 2;
    }
    scores.description = { key: 'description', label: SCORE_WEIGHTS.description.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.headings.max;
    const h = s.headings;
    if (h) {
      const h1count = h.counts.h1 || 0;
      if (h1count === 1) score += 5;
      else if (h1count > 1) score += 2;
      if (h.counts.h2 > 0) score += 3;
      if (h.hierarchyIssues?.length === 0) score += 2;
    }
    scores.headings = { key: 'headings', label: SCORE_WEIGHTS.headings.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.canonical.max;
    if (s.basic?.canonical) {
      score += 3;
      if (s.basic.canonicalMatchesFinal) score += 2;
      else score += 1;
    }
    scores.canonical = { key: 'canonical', label: SCORE_WEIGHTS.canonical.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.robots.max;
    const robots = s.basic?.robots;
    if (robots) {
      if (robots.includes('noindex')) score += 1;
      else score += 3;
    } else {
      score += 2;
    }
    scores.robots = { key: 'robots', label: SCORE_WEIGHTS.robots.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.openGraph.max;
    const og = s.openGraph || {};
    if (og.title) score += 2;
    if (og.description) score += 2;
    if (og.image) score += 2;
    if (og.type) score += 1;
    if (og.url) score += 1;
    scores.openGraph = { key: 'openGraph', label: SCORE_WEIGHTS.openGraph.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.twitterCard.max;
    const tw = s.twitter || {};
    if (tw.card) score += 2;
    if (tw.title) score += 1;
    if (tw.description) score += 1;
    if (tw.image) score += 1;
    scores.twitterCard = { key: 'twitterCard', label: SCORE_WEIGHTS.twitterCard.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.schema.max;
    const schema = s.schema;
    if (schema?.jsonLd?.length > 0) {
      score += 5;
      if (schema.jsonLd.length >= 2) score += 2;
      if (schema.schemaTypes?.some((t) => ['WebPage', 'WebSite', 'Article', 'Product', 'Organization', 'LocalBusiness', 'BreadcrumbList'].includes(t))) score += 3;
    }
    if (Object.keys(schema?.microdata || {}).length > 0) score += 2;
    scores.schema = { key: 'schema', label: SCORE_WEIGHTS.schema.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.images.max;
    const img = s.images;
    if (!img || img.skipped) {
      scores.images = { key: 'images', label: SCORE_WEIGHTS.images.label, score: max, max };
    } else {
      const coverage = img.counts.altCoverage || 100;
      if (coverage === 100) score += 4;
      else if (coverage >= 80) score += 3;
      else if (coverage >= 50) score += 1;

      const lazyRatio = img.counts.total > 0 ? img.counts.lazyLoaded / img.counts.total : 1;
      if (lazyRatio >= 0.5) score += 2;
      if (img.counts.total === 0 || coverage >= 80) score += 2;
      scores.images = { key: 'images', label: SCORE_WEIGHTS.images.label, score: clamp(score, max), max };
    }
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.mobile.max;
    if (s.technical?.hasViewport) score += 3;
    const vp = s.basic?.viewport || '';
    if (vp.includes('width=device-width')) score += 2;
    scores.mobile = { key: 'mobile', label: SCORE_WEIGHTS.mobile.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.performance.max;
    const p = s.performance;
    if (p) {
      if (p.htmlSizeKB < 100) score += 2;
      else if (p.htmlSizeKB < 200) score += 1;
      if (p.fetchTimeMs < 2000) score += 2;
      else if (p.fetchTimeMs < 4000) score += 1;
      if (!p.renderBlockingRisk) score += 2;
      else if (p.deferScripts + p.asyncScripts > 0) score += 1;
      if (p.totalImages === 0 || (s.images?.counts?.lazyLoaded || 0) / Math.max(p.totalImages, 1) > 0.3) score += 1;
    }
    scores.performance = { key: 'performance', label: SCORE_WEIGHTS.performance.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.links.max;
    const lk = s.links;
    if (lk && !lk.skipped) {
      if (lk.counts.internal > 0) score += 2;
      if (lk.counts.external > 0) score += 1;
      if (lk.counts.emptyText === 0) score += 2;
      else if (lk.counts.emptyText < 5) score += 1;
    } else {
      score = max;
    }
    scores.links = { key: 'links', label: SCORE_WEIGHTS.links.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.security.max;
    const tech = s.technical;
    if (tech) {
      if (tech.https) score += 2;
      if (tech.hsts) score += 1;
      if (tech.xFrameOptions || tech.csp) score += 1;
      if (tech.xContentTypeOptions) score += 1;
    }
    scores.security = { key: 'security', label: SCORE_WEIGHTS.security.label, score: clamp(score, max), max };
  }

  {
    let score = 0;
    const max = SCORE_WEIGHTS.content.max;
    const c = s.content;
    if (c) {
      if (c.wordCount >= 300) score += 2;
      else if (c.wordCount >= 100) score += 1;
      if (c.paragraphCount >= 3) score += 1;
      if (c.htmlLang) score += 1;
    }
    scores.content = { key: 'content', label: SCORE_WEIGHTS.content.label, score: clamp(score, max), max };
  }

  return scores;
}

export function computeSummary(score: number, scores: Record<CategoryKey, CategoryScore>): string {
  const weakest = Object.entries(scores)
    .map(([k, v]) => ({ key: k as CategoryKey, pct: v.score / v.max }))
    .sort((a, b) => a.pct - b.pct)
    .slice(0, 2)
    .map((v) => SCORE_WEIGHTS[v.key]?.label || v.key);

  if (score >= 85) return `Excellent SEO foundation detected. Minor refinements in ${weakest.join(' and ')} would push this to peak performance.`;
  if (score >= 70) return `Solid SEO signals present. Primary opportunities in ${weakest.join(' and ')} \u2014 addressing these could meaningfully boost rankings.`;
  if (score >= 55) return `Moderate SEO health. Significant gaps in ${weakest.join(' and ')} are likely suppressing organic visibility.`;
  if (score >= 40) return `Below-average SEO configuration. Core issues in ${weakest.join(' and ')} suggest this page is leaving substantial traffic on the table.`;
  return `Critical SEO deficiencies detected. Foundational work needed across multiple categories before this page can effectively compete in search.`;
}

export function generateRecommendations(s: Snapshot): Recommendation[] {
  const recs: Recommendation[] = [];

  const add = (
    priority: RecommendationPriority,
    category: string,
    issue: string,
    recommendation: string,
    impact: Recommendation['impact'],
    effort: Recommendation['effort'],
  ) => {
    recs.push({ priority, category, issue, recommendation, impact, effort });
  };

  const title = s.basic?.title;
  if (!title) {
    add('CRITICAL', 'Title Tag', 'Page is missing a <title> tag.', 'Add a descriptive title tag (50\u201360 characters) containing your primary keyword near the beginning. Search engines use the title as the primary ranking signal and click-through label in SERPs.', 'Very High', 'Low');
  } else if (title.length < 30) {
    add('HIGH', 'Title Tag', `Title is too short (${title.length} chars): "${title}"`, 'Expand your title to 50\u201360 characters. Short titles fail to capture keyword opportunities and may appear truncated or thin to search engines.', 'High', 'Low');
  } else if (title.length > 60) {
    add('MEDIUM', 'Title Tag', `Title may be truncated in SERPs (${title.length} chars).`, 'Trim your title to under 60 characters. Google typically truncates display titles beyond this threshold, reducing click-through rates.', 'Medium', 'Low');
  }

  const desc = s.basic?.metaDescription;
  if (!desc) {
    add('HIGH', 'Meta Description', 'No meta description found.', 'Write a compelling meta description of 120\u2013160 characters that summarizes the page and includes a call-to-action. While not a direct ranking factor, descriptions strongly influence click-through rates.', 'High', 'Low');
  } else if (desc.length < 120) {
    add('MEDIUM', 'Meta Description', `Description is too short (${desc.length} chars).`, 'Expand your meta description to at least 120 characters. Longer descriptions provide more context to searchers and reduce the chance Google auto-generates a less compelling snippet.', 'Medium', 'Low');
  } else if (desc.length > 160) {
    add('LOW', 'Meta Description', `Description may be truncated (${desc.length} chars).`, 'Consider trimming your description to 160 characters to ensure the full text displays in desktop SERPs.', 'Low', 'Low');
  }

  const h1count = s.headings?.counts?.h1 || 0;
  if (h1count === 0) {
    add('CRITICAL', 'Heading Structure', 'No H1 tag found on the page.', 'Add exactly one H1 tag that clearly describes the page topic and includes your primary keyword. The H1 is the strongest on-page heading signal search engines use to understand page context.', 'Very High', 'Low');
  } else if (h1count > 1) {
    add('MEDIUM', 'Heading Structure', `Multiple H1 tags detected (${h1count} found).`, 'Reduce to a single H1 per page. Multiple H1s dilute topical focus and can confuse search engine interpretation of the primary page topic.', 'Medium', 'Low');
  }

  if (s.headings?.hierarchyIssues?.length > 0) {
    add('MEDIUM', 'Heading Structure', `${s.headings.hierarchyIssues.length} heading hierarchy jump(s) detected.`, `Fix heading order to follow a logical H1 \u2192 H2 \u2192 H3 sequence without skipping levels. Issues: ${s.headings.hierarchyIssues.slice(0, 2).join('; ')}`, 'Medium', 'Medium');
  }

  if (!s.basic?.canonical) {
    add('HIGH', 'Canonical URL', 'No canonical tag found.', 'Add a <link rel="canonical"> tag pointing to the preferred version of this URL. This prevents duplicate content penalties from URL parameter variants, trailing slashes, and protocol differences.', 'High', 'Low');
  } else if (s.basic.canonicalMatchesFinal === false) {
    add('HIGH', 'Canonical URL', 'Canonical URL does not match the final URL after redirects.', 'Update your canonical tag to point to the resolved final URL. A mismatched canonical can signal conflicting authority signals to search engines.', 'High', 'Low');
  }

  const og = s.openGraph || {};
  const missingOG = ['title', 'description', 'image', 'type'].filter((k) => !og[k]);
  if (missingOG.length === 4) {
    add('HIGH', 'Open Graph', 'No Open Graph tags found.', 'Implement Open Graph meta tags (og:title, og:description, og:image, og:type). These directly control how your content appears when shared on Facebook, LinkedIn, Slack, and other platforms \u2014 significantly affecting social click-through rates.', 'High', 'Medium');
  } else if (missingOG.length > 0) {
    add('MEDIUM', 'Open Graph', `Missing OG properties: ${missingOG.join(', ')}.`, `Add the missing og:${missingOG[0]} tag${missingOG.length > 1 ? ' (and others)' : ''}. Incomplete Open Graph data often results in poor social sharing previews.`, 'Medium', 'Low');
  }

  const tw = s.twitter || {};
  if (!tw.card) {
    add('MEDIUM', 'Twitter Card', 'No Twitter Card meta tags found.', 'Add twitter:card, twitter:title, twitter:description, and twitter:image tags. These control your content\'s appearance in Twitter/X shares and can significantly increase engagement from social traffic.', 'Medium', 'Low');
  }

  if (!s.schema?.jsonLd?.length && !Object.keys(s.schema?.microdata || {}).length) {
    add('HIGH', 'Structured Data', 'No structured data (schema.org) found.', 'Implement JSON-LD structured data appropriate to your content type (WebPage, Article, Product, Organization, LocalBusiness, BreadcrumbList). Structured data enables rich results in SERPs and is increasingly used by AI search summaries.', 'Very High', 'Medium');
  }

  const img = s.images;
  if (img && !img.skipped) {
    if (img.counts.withoutAlt > 0) {
      const pct = 100 - img.counts.altCoverage;
      const priority: RecommendationPriority = pct > 50 ? 'HIGH' : 'MEDIUM';
      add(priority, 'Image Optimization', `${img.counts.withoutAlt} image(s) missing alt text (${pct}% uncovered).`, 'Add descriptive alt attributes to all meaningful images. Alt text is critical for accessibility, image search visibility, and provides contextual signals to search engines about image content.', 'High', 'Medium');
    }
    if (img.counts.lazyLoaded === 0 && img.counts.total > 2) {
      add('MEDIUM', 'Image Optimization', 'No lazy-loading detected on images.', 'Add loading="lazy" to all below-the-fold images. Lazy loading reduces initial page weight and improves Core Web Vitals scores (LCP, FID), which are Google ranking factors.', 'Medium', 'Low');
    }
  }

  if (!s.technical?.hasViewport) {
    add('CRITICAL', 'Mobile Readiness', 'No viewport meta tag found.', 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to the <head>. Without this, Google\'s mobile-first indexing will penalize this page and mobile users will see a broken zoomed-out layout.', 'Very High', 'Low');
  }

  const perf = s.performance;
  if (perf?.renderBlockingRisk) {
    add('MEDIUM', 'Performance', `${perf.headScripts} render-blocking script(s) in <head>.`, 'Add defer or async attributes to non-critical scripts in <head>. Render-blocking scripts delay First Contentful Paint (FCP) and increase Time to Interactive (TTI), both measured by Core Web Vitals.', 'Medium', 'Low');
  }
  if (perf?.htmlSizeKB > 200) {
    add('MEDIUM', 'Performance', `HTML size is large (${perf.htmlSizeKB}KB).`, 'Investigate opportunities to reduce HTML payload: remove unused markup, minimize inline scripts/styles, and consider server-side rendering optimizations. Large HTML documents increase parse time and bandwidth consumption.', 'Medium', 'High');
  }
  if (perf?.fetchTimeMs > 3000) {
    add('HIGH', 'Performance', `Server response time is slow (${perf.fetchTimeMs}ms TTFB).`, 'Investigate server-side performance: enable caching, use a CDN, optimize database queries, or upgrade hosting. Google\'s recommended TTFB threshold is under 800ms for a good user experience.', 'High', 'High');
  }

  if (!s.technical?.https) {
    add('CRITICAL', 'Security', 'Page is served over HTTP (not HTTPS).', 'Migrate to HTTPS immediately. Google has used HTTPS as a ranking signal since 2014, and browsers now display "Not Secure" warnings on HTTP pages, drastically reducing user trust and conversions.', 'Very High', 'High');
  }
  if (!s.technical?.hsts && s.technical?.https) {
    add('LOW', 'Security', 'HSTS header not detected.', 'Enable HTTP Strict Transport Security (HSTS) on your server. HSTS prevents protocol downgrade attacks and ensures all connections use HTTPS, which signals security maturity to search engines and users.', 'Low', 'Medium');
  }

  if (!s.technical?.hasFavicon) {
    add('LOW', 'Technical', 'No favicon detected.', 'Add a favicon (<link rel="icon">). While not a ranking factor, favicons appear in browser tabs and bookmarks, reinforcing brand recognition and user trust during search result navigation.', 'Low', 'Low');
  }

  if (s.links?.counts?.emptyText > 3) {
    add('MEDIUM', 'Link Structure', `${s.links.counts.emptyText} links have no anchor text.`, 'Add descriptive anchor text to all links. Search engines use anchor text to understand the context and relevance of linked pages \u2014 empty anchors waste this signal entirely.', 'Medium', 'Medium');
  }

  if (s.content?.wordCount < 300 && s.content?.wordCount > 0) {
    add('MEDIUM', 'Content Quality', `Page has low word count (${s.content.wordCount} words).`, 'Expand page content to at least 300 words. Thin content is a known quality signal issue in Google\'s algorithms. More comprehensive content tends to rank for broader keyword sets.', 'High', 'High');
  }

  recs.sort((a, b) => (PRIORITY_ORDER[a.priority] ?? 9) - (PRIORITY_ORDER[b.priority] ?? 9));

  return recs;
}

export function computeScoreResult(s: Snapshot): ScoreResult {
  const scores = computeScores(s);
  const totalScore = Object.values(scores).reduce((sum, v) => sum + v.score, 0);
  const totalMax = Object.values(scores).reduce((sum, v) => sum + v.max, 0);
  const overallPercent = Math.round((totalScore / totalMax) * 100);

  return {
    scores,
    overallScore: overallPercent,
    grade: computeGrade(overallPercent),
    summary: computeSummary(overallPercent, scores),
    recommendations: generateRecommendations(s),
  };
}

export function buildQuickStats(s: Snapshot): QuickStats {
  return {
    titleLength: s.basic?.titleLength ?? 0,
    descriptionLength: s.basic?.descriptionLength ?? 0,
    hasCanonical: !!s.basic?.canonical,
    h1Count: s.headings?.counts?.h1 ?? 0,
    wordCount: s.content?.wordCount ?? 0,
    imageCount: s.images?.counts?.total ?? 0,
    https: !!s.technical?.https,
    latencyMs: s.fetchTimeMs ?? s.performance?.fetchTimeMs ?? 0,
  };
}

export function buildReport(snapshot: Snapshot): Report {
  const result = computeScoreResult(snapshot);
  return {
    url: snapshot.url,
    finalUrl: snapshot.finalUrl || snapshot.url,
    timestamp: snapshot.timestamp || new Date().toISOString(),
    httpStatus: snapshot.httpStatus ?? null,
    fetchTimeMs: snapshot.fetchTimeMs || 0,
    responseHeaders: snapshot.responseHeaders || {},
    snapshot,
    ...result,
    quickStats: buildQuickStats(snapshot),
  };
}

export function scanErrorToError(result: { code: string; message?: string }): ScanError {
  return {
    code: result.code as ScanError['code'],
    message: result.message || 'Something went wrong',
  };
}