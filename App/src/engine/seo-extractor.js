/**
 * seo-extractor.js — On-device DOM extractor for HeadHunt.
 *
 * A direct DOM port of cli-code/src/scraper.js (extractBasicMetadata,
 * extractOpenGraphMetadata, extractTwitterMetadata, extractSchemaMetadata,
 * extractTechnicalMetadata, extractHeadings, extractImages, extractLinks,
 * extractContentMetadata, extractPerformanceMetrics).
 *
 * Runs inside the hidden WebView (browser DOM) and inside Jest (jsdom). The
 * single exported function is self-contained so its source can be injected
 * verbatim into the WebView via Function.prototype.toString().
 *
 *   extractSnapshot(document, url, meta) -> Snapshot | { error, message }
 *
 * meta = { finalUrl, fetchTimeMs, httpStatus, responseHeaders }
 */

'use strict';

var MAX_LINKS = 2000;
var MAX_IMAGES = 500;
var MAX_HTML_BYTES = 5 * 1024 * 1024;

function extractSnapshot(doc, url, meta) {
var m = meta || {};

  function htmlBytes(html) {
    try {
      return new Blob([html]).size;
    } catch (e) {
      return new TextEncoder().encode(html).length;
    }
  }

  function getDoctype() {
    var dt = doc.doctype;
    if (!dt) return null;
    var s = '<!DOCTYPE ' + dt.name;
    if (dt.publicId) s += ' PUBLIC "' + dt.publicId + '"';
    if (dt.systemId) s += ' "' + dt.systemId + '"';
    return s + '>';
  }

  var doctype = getDoctype();
  var html = (doctype || '') + (doc.documentElement ? doc.documentElement.outerHTML : '');

  if (htmlBytes(html) > MAX_HTML_BYTES) {
    return { error: 'PAGE_TOO_LARGE', message: 'This page exceeds the analysis limit' };
  }

  function detectCMS(generator) {
    var h = html.toLowerCase();
    if (h.indexOf('wp-content') !== -1 || h.indexOf('wp-json') !== -1) return 'WordPress';
    if (h.indexOf('shopify') !== -1) return 'Shopify';
    if (h.indexOf('drupal') !== -1) return 'Drupal';
    if (h.indexOf('joomla') !== -1) return 'Joomla';
    if (h.indexOf('squarespace') !== -1) return 'Squarespace';
    if (h.indexOf('webflow') !== -1) return 'Webflow';
    if (h.indexOf('wix.com') !== -1) return 'Wix';
    if (h.indexOf('ghost') !== -1) return 'Ghost';
    if (h.indexOf('nextjs') !== -1 || h.indexOf('__next') !== -1) return 'Next.js';
    if (h.indexOf('nuxt') !== -1 || h.indexOf('__nuxt') !== -1) return 'Nuxt.js';
    if (generator) return String(generator).split(' ')[0];
    return null;
  }

function splitUrl(u) {
    var m = String(u).match(/^([a-z][a-z0-9+.-]*):\/\/([^/?#]*)([^?#]*)(.*)$/i);
    if (!m) return null;
    return { protocol: m[1].toLowerCase(), host: m[2], pathname: m[3] };
  }

  function hostOf(u) {
    var p = splitUrl(u);
    return p ? p.host.split(':')[0].toLowerCase().replace(/\.$/, '') : null;
  }

  function urlsMatch(a, b) {
    var ha = hostOf(a);
    var hb = hostOf(b);
    var pa = splitUrl(a);
    var pb = splitUrl(b);
    if (ha === null || hb === null || !pa || !pb) return null;
    return ha === hb && pa.pathname.replace(/\/$/, '') === pb.pathname.replace(/\/$/, '');
  }

  function getHtmlVersion() {
    var d = (html.match(/<!DOCTYPE[^>]*>/i) || [''])[0].toLowerCase();
    if (!d) return 'Unknown';
    if (d === '<!doctype html>') return 'HTML5';
    if (d.indexOf('html 4.01') !== -1) return 'HTML 4.01';
    if (d.indexOf('xhtml 1.0') !== -1) return 'XHTML 1.0';
    if (d.indexOf('xhtml 1.1') !== -1) return 'XHTML 1.1';
    return 'Unknown';
  }

  var finalUrl = m.finalUrl || url;
  var responseHeaders = m.responseHeaders || {};

  /* ---------------- Basic metadata ---------------- */
  var titleEl = doc.querySelector('title');
  var title = titleEl ? (titleEl.textContent || '').trim() || null : null;

  var descEl = doc.querySelector('meta[name="description"]');
  var desc = descEl ? descEl.getAttribute('content') : null;
  var keywordsEl = doc.querySelector('meta[name="keywords"]');
  var keywords = keywordsEl ? keywordsEl.getAttribute('content') : null;
  var canonicalEl = doc.querySelector('link[rel="canonical"]');
  var canonical = canonicalEl ? canonicalEl.getAttribute('href') : null;
  var robotsEl = doc.querySelector('meta[name="robots"]');
  var robots = robotsEl ? robotsEl.getAttribute('content') : null;
  var googlebotEl = doc.querySelector('meta[name="googlebot"]');
  var googlebot = googlebotEl ? googlebotEl.getAttribute('content') : null;
  var viewportEl = doc.querySelector('meta[name="viewport"]');
  var viewport = viewportEl ? viewportEl.getAttribute('content') : null;
  var charset = null;
  var charsetEl = doc.querySelector('meta[charset]');
  if (charsetEl) {
    charset = charsetEl.getAttribute('charset');
  } else {
    var contentTypeEl = doc.querySelector('meta[http-equiv="Content-Type"]');
    var ct = contentTypeEl ? contentTypeEl.getAttribute('content') : '';
    var cm = String(ct).match(/charset=([^\s;]+)/i);
    if (cm) charset = cm[1];
  }
  var language = doc.documentElement ? doc.documentElement.getAttribute('lang') : null;
  var themeColorEl = doc.querySelector('meta[name="theme-color"]');
  var themeColor = themeColorEl ? themeColorEl.getAttribute('content') : null;
  var authorEl = doc.querySelector('meta[name="author"]');
  var author = authorEl ? authorEl.getAttribute('content') : null;
  var generatorEl = doc.querySelector('meta[name="generator"]');
  var generator = generatorEl ? generatorEl.getAttribute('content') : null;
  var ratingEl = doc.querySelector('meta[name="rating"]');
  var rating = ratingEl ? ratingEl.getAttribute('content') : null;
  var revisitEl = doc.querySelector('meta[name="revisit-after"]');
  var revisit = revisitEl ? revisitEl.getAttribute('content') : null;

  var cms = detectCMS(generator);

  var hreflang = [];
  var altEls = doc.querySelectorAll('link[rel="alternate"][hreflang]');
  for (var hi = 0; hi < altEls.length; hi++) {
    var altEl = altEls[hi];
    hreflang.push({
      lang: altEl.getAttribute('hreflang'),
      href: altEl.getAttribute('href'),
    });
  }

  var prevEl = doc.querySelector('link[rel="prev"]');
  var nextEl = doc.querySelector('link[rel="next"]');

  var basic = {
    title: title,
    titleLength: title ? title.length : 0,
    metaDescription: desc,
    descriptionLength: desc ? desc.length : 0,
    keywords: keywords,
    keywordCount: keywords ? keywords.split(',').length : 0,
    canonical: canonical,
    canonicalMatchesFinal: canonical ? urlsMatch(canonical, finalUrl) : null,
    robots: robots,
    googlebot: googlebot,
    viewport: viewport,
    charset: charset,
    language: language,
    themeColor: themeColor,
    author: author,
    generator: generator,
    cms: cms,
    rating: rating,
    revisit: revisit,
    hreflang: hreflang,
    pagination: { prev: prevEl ? prevEl.getAttribute('href') : null, next: nextEl ? nextEl.getAttribute('href') : null },
  };

  /* ---------------- Open Graph ---------------- */
  var openGraph = {};
  var ogEls = doc.querySelectorAll('meta[property^="og:"]');
  for (var oi = 0; oi < ogEls.length; oi++) {
    var ogEl = ogEls[oi];
    var ogProp = (ogEl.getAttribute('property') || '').replace(/^og:/, '');
    var ogContent = ogEl.getAttribute('content');
    if (ogProp && ogContent) openGraph[ogProp] = ogContent;
  }

  /* ---------------- Twitter ---------------- */
  var twitter = {};
  var twEls = doc.querySelectorAll('meta[name^="twitter:"]');
  for (var ti = 0; ti < twEls.length; ti++) {
    var twEl = twEls[ti];
    var twName = (twEl.getAttribute('name') || '').replace(/^twitter:/, '');
    var twContent = twEl.getAttribute('content');
    if (twName && twContent) twitter[twName] = twContent;
  }

  /* ---------------- Schema ---------------- */
  var jsonLd = [];
  var schemaTypes = [];
  var ldEls = doc.querySelectorAll('script[type="application/ld+json"]');
  for (var li = 0; li < ldEls.length; li++) {
    try {
      var parsed = JSON.parse(ldEls[li].textContent);
      jsonLd.push(parsed);
      var type = parsed['@type'];
      if (type) schemaTypes.push(Array.isArray(type) ? type.join(', ') : type);
    } catch (e) {}
  }

  var microdata = {};
  var scopeEls = doc.querySelectorAll('[itemscope]');
  for (var mi = 0; mi < scopeEls.length; mi++) {
    var scopeEl = scopeEls[mi];
    var itemtype = scopeEl.getAttribute('itemtype');
    if (!itemtype) continue;
    var microType = itemtype.split('/').pop();
    if (!microdata[microType]) microdata[microType] = [];
    var item = {};
    var propEls = scopeEl.querySelectorAll('[itemprop]');
    for (var pi = 0; pi < propEls.length; pi++) {
      var propEl = propEls[pi];
      var propName = propEl.getAttribute('itemprop');
      item[propName] = propEl.getAttribute('content') || (propEl.textContent || '').trim().substring(0, 200);
    }
    microdata[microType].push(item);
  }

  var schema = { jsonLd: jsonLd, schemaTypes: schemaTypes, microdata: microdata };

  /* ---------------- Technical ---------------- */
  var technical = {
    doctype: doctype,
    htmlVersion: getHtmlVersion(),
    hasViewport: doc.querySelector('meta[name="viewport"]') !== null,
    hasCharset: doc.querySelector('meta[charset]') !== null,
    hasCanonical: canonicalEl !== null,
    hasRobots: robotsEl !== null,
    hasSitemap: doc.querySelector('link[rel="sitemap"]') !== null,
    hasRSS: doc.querySelector('link[type="application/rss+xml"]') !== null,
    hasAMP: doc.querySelector('link[rel="amphtml"]') !== null,
    hasFavicon: doc.querySelector('link[rel="icon"], link[rel="shortcut icon"]') !== null,
    hasManifest: doc.querySelector('link[rel="manifest"]') !== null,
hasServiceWorker: html.indexOf('serviceWorker') !== -1 || html.indexOf('service-worker') !== -1,
    hasPreconnect: (function () { return doc.querySelectorAll('link[rel="preconnect"], link[rel="dns-prefetch"]').length > 0; })(),
    preconnectCount: doc.querySelectorAll('link[rel="preconnect"], link[rel="dns-prefetch"]').length,
    sitemapUrl: (function () { var el = doc.querySelector('link[rel="sitemap"]'); return el ? el.getAttribute('href') : null; })(),
    rssUrl: (function () { var el = doc.querySelector('link[type="application/rss+xml"]'); return el ? el.getAttribute('href') : null; })(),
    ampUrl: (function () { var el = doc.querySelector('link[rel="amphtml"]'); return el ? el.getAttribute('href') : null; })(),
    manifestUrl: (function () { var el = doc.querySelector('link[rel="manifest"]'); return el ? el.getAttribute('href') : null; })(),
    https: url.startsWith('https://'),
    hsts: !!responseHeaders['strict-transport-security'],
    xFrameOptions: !!responseHeaders['x-frame-options'],
    xContentTypeOptions: !!responseHeaders['x-content-type-options'],
    csp: !!responseHeaders['content-security-policy'],
    referrerPolicy: !!responseHeaders['referrer-policy'],
    permissionsPolicy: !!responseHeaders['permissions-policy'],
    serverInfo: responseHeaders['server'] || null,
    poweredBy: responseHeaders['x-powered-by'] || null,
    wasRedirected: finalUrl !== url,
    redirectTarget: finalUrl !== url ? finalUrl : null,
    fetchTimeMs: m.fetchTimeMs || 0,
    httpStatus: m.httpStatus !== undefined && m.httpStatus !== null ? m.httpStatus : null,
  };

  /* ---------------- Headings ---------------- */
  var headings = { h1: [], h2: [], h3: [], h4: [], h5: [], h6: [], counts: {}, hierarchyIssues: [], order: [] };
  var order = [];

  for (var level = 1; level <= 6; level++) {
    var tag = 'h' + level;
    var headingEls = doc.querySelectorAll(tag);
    for (var hidx = 0; hidx < headingEls.length; hidx++) {
      var headEl = headingEls[hidx];
      var headText = (headEl.textContent || '').trim();
      var headId = headEl.getAttribute('id');
      if (headText) {
        headings[tag].push({ text: headText.substring(0, 200), length: headText.length, id: headId });
        order.push({ level: level, text: headText.substring(0, 100) });
      }
    }
    headings.counts[tag] = headings[tag].length;
  }

  var lastLevel = 0;
  for (var oi2 = 0; oi2 < order.length; oi2++) {
    var h = order[oi2];
    if (lastLevel && h.level > lastLevel + 1) {
      headings.hierarchyIssues.push('Skipped from H' + lastLevel + ' to H' + h.level + ': "' + h.text.substring(0, 60) + '"');
    }
    lastLevel = h.level;
  }
  headings.order = order.slice(0, 30);

  /* ---------------- Images ---------------- */
  var images = { withAlt: [], withoutAlt: [], lazyLoaded: [], oversized: [], counts: {} };
  var imgEls = doc.querySelectorAll('img');
  var imgTotal = 0;
  for (var ii = 0; ii < imgEls.length && images.withAlt.length + images.withoutAlt.length < MAX_IMAGES; ii++) {
    var imgEl = imgEls[ii];
    var src = imgEl.getAttribute('src') || imgEl.getAttribute('data-src');
    var alt = imgEl.getAttribute('alt');
    var loading = imgEl.getAttribute('loading');
    var width = parseInt(imgEl.getAttribute('width') || '0', 10) || 0;
    var height = parseInt(imgEl.getAttribute('height') || '0', 10) || 0;
    var srcset = imgEl.getAttribute('srcset');

    if (!src) continue;

    var img = {
      src: src.substring(0, 300),
      alt: alt !== null ? alt : null,
      hasAlt: alt !== undefined && alt !== null,
      altEmpty: alt === '',
      isLazy: loading === 'lazy',
      hasDimensions: width > 0 && height > 0,
      hasSrcset: !!srcset,
      title: imgEl.getAttribute('title'),
    };

if (img.hasAlt && !img.altEmpty) images.withAlt.push(img);
    else images.withoutAlt.push(img);
    if (img.isLazy) images.lazyLoaded.push(img);
    if (!img.hasDimensions) images.oversized.push(img);
    imgTotal++;
  }

  var imagesTotal = images.withAlt.length + images.withoutAlt.length;
  images.counts = {
    total: imagesTotal,
    withAlt: images.withAlt.length,
    withoutAlt: images.withoutAlt.length,
    lazyLoaded: images.lazyLoaded.length,
    oversized: images.oversized.length,
    withDimensions: imagesTotal - images.oversized.length,
    altCoverage: imagesTotal > 0 ? Math.round((images.withAlt.length / imagesTotal) * 100) : 100,
  };

  /* ---------------- Links ---------------- */
  var links = { internal: [], external: [], nofollow: [], sponsored: [], ugc: [] };
  var seen = {};
  var linkEls = doc.querySelectorAll('a[href]');
  for (var ai = 0; ai < linkEls.length && links.internal.length + links.external.length < MAX_LINKS; ai++) {
    var linkEl = linkEls[ai];
    var href = linkEl.getAttribute('href') || '';
    var rel = (linkEl.getAttribute('rel') || '').toLowerCase();
    var text = (linkEl.textContent || '').trim().substring(0, 100);

    if (!href || href.charAt(0) === '#' || href.indexOf('javascript:') === 0 || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) continue;

    var link = {
      url: href.substring(0, 500),
      text: text || null,
      rel: linkEl.getAttribute('rel') || null,
      isNofollow: rel.indexOf('nofollow') !== -1,
      isSponsored: rel.indexOf('sponsored') !== -1,
      isUGC: rel.indexOf('ugc') !== -1,
      title: linkEl.getAttribute('title') || null,
      hasText: !!text,
    };

if (!seen[href]) {
      seen[href] = true;
      if (href.indexOf('http') === 0) {
        var linkHost = hostOf(href);
        if (linkHost !== null && linkHost === hostOf(url)) links.internal.push(link);
        else links.external.push(link);
      } else {
        links.internal.push(link);
      }
    }

    if (link.isNofollow) links.nofollow.push(link);
    if (link.isSponsored) links.sponsored.push(link);
    if (link.isUGC) links.ugc.push(link);
  }

  var emptyTextLinks = 0;
  var allLinks = links.internal.concat(links.external);
  for (var ei = 0; ei < allLinks.length; ei++) {
    if (!allLinks[ei].hasText) emptyTextLinks++;
  }

  links.counts = {
    total: links.internal.length + links.external.length,
    internal: links.internal.length,
    external: links.external.length,
    nofollow: links.nofollow.length,
    emptyText: emptyTextLinks,
  };

  /* ---------------- Content ---------------- */
  var bodyClone = null;
  if (doc.body) {
    bodyClone = doc.body.cloneNode(true);
    var strip = bodyClone.querySelectorAll('script, style, noscript, nav, footer, header');
    for (var si = 0; si < strip.length; si++) {
      var el = strip[si];
      if (el.parentNode) el.parentNode.removeChild(el);
    }
  }
  var bodyText = bodyClone ? (bodyClone.textContent || '').replace(/\s+/g, ' ').trim() : '';
  var wordCount = bodyText ? bodyText.split(/\s+/).length : 0;

  var titleForDensity = title || '';
  var titleWords = titleForDensity.toLowerCase().split(/\s+/).filter(function (w) { return w.length > 3; });
  var densities = {};
  if (bodyText && titleWords.length) {
    var lowerText = bodyText.toLowerCase();
    for (var wi = 0; wi < titleWords.length; wi++) {
      var word = titleWords[wi];
      var escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      var re;
      try {
        re = new RegExp('\\b' + escaped + '\\b', 'g');
      } catch (e) {
        continue;
      }
      var count = (lowerText.match(re) || []).length;
      densities[word] = {
        count: count,
        density: wordCount > 0 ? ((count / wordCount) * 100).toFixed(2) + '%' : '0%',
      };
    }
  }

  var paragraphs = 0;
  var pEls = doc.querySelectorAll('p');
  for (var pi2 = 0; pi2 < pEls.length; pi2++) {
    if ((pEls[pi2].textContent || '').trim().length > 50) paragraphs++;
  }
  var iframes = doc.querySelectorAll('iframe').length;
  var htmlLang = language || '';

  var content = {
    wordCount: wordCount,
    paragraphCount: paragraphs,
    iframeCount: iframes,
    estimatedReadingMinutes: Math.ceil(wordCount / 200),
    keywordDensities: densities,
    htmlLang: htmlLang,
  };

  /* ---------------- Performance ---------------- */
  var scriptSrcs = [];
  var scriptEls = doc.querySelectorAll('script[src]');
  for (var sci = 0; sci < scriptEls.length; sci++) {
    var srcAttr = scriptEls[sci].getAttribute('src');
    if (srcAttr) scriptSrcs.push(srcAttr);
  }

  var styles = [];
  var styleEls = doc.querySelectorAll('link[rel="stylesheet"]');
  for (var sti = 0; sti < styleEls.length; sti++) {
    var styleHref = styleEls[sti].getAttribute('href');
    if (styleHref) styles.push(styleHref);
  }

  var renderBlocking = {
    scripts: scriptSrcs.length,
    styles: styles.length,
  };

  var headScripts = 0;
  var headEl = doc.head;
  if (headEl) {
    var headScriptEls = headEl.querySelectorAll('script[src]:not([defer]):not([async])');
    headScripts = headScriptEls.length;
  }
  var deferScripts = doc.querySelectorAll('script[defer]').length;
  var asyncScripts = doc.querySelectorAll('script[async]').length;
  var moduleScripts = doc.querySelectorAll('script[type="module"]').length;

  var htmlSize = htmlBytes(html);
  var estimatedResources = renderBlocking.styles * 15000 + renderBlocking.scripts * 50000 + doc.querySelectorAll('img').length * 80000;

  var performance = {
    htmlSizeBytes: htmlSize,
    htmlSizeKB: Math.round(htmlSize / 1024),
    fetchTimeMs: m.fetchTimeMs || 0,
    totalImages: doc.querySelectorAll('img').length,
    totalScripts: doc.querySelectorAll('script').length,
    totalExternalScripts: scriptSrcs.length,
    totalStylesheets: styles.length,
    totalInlineScripts: doc.querySelectorAll('script:not([src])').length,
    totalInlineStyles: doc.querySelectorAll('style').length,
    headScripts: headScripts,
    deferScripts: deferScripts,
    asyncScripts: asyncScripts,
    moduleScripts: moduleScripts,
    renderBlockingRisk: headScripts > 0,
    estimated: {
      externalResourcesBytes: estimatedResources,
      totalPageBytes: htmlSize + estimatedResources,
      totalPageKB: Math.round((htmlSize + estimatedResources) / 1024),
    },
  };

  return {
    url: url,
    finalUrl: finalUrl,
    fetchTimeMs: m.fetchTimeMs || 0,
    httpStatus: m.httpStatus !== undefined && m.httpStatus !== null ? m.httpStatus : null,
    responseHeaders: responseHeaders,
    basic: basic,
    openGraph: openGraph,
    twitter: twitter,
    schema: schema,
    technical: technical,
    headings: headings,
    images: images,
    links: links,
    content: content,
    performance: performance,
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = extractSnapshot;
  module.exports.MAX_LINKS = MAX_LINKS;
  module.exports.MAX_IMAGES = MAX_IMAGES;
  module.exports.MAX_HTML_BYTES = MAX_HTML_BYTES;
} else if (typeof window !== 'undefined') {
  window.__headhuntExtract = extractSnapshot;
  window.__HEADHUNT_LIMITS = { MAX_LINKS: MAX_LINKS, MAX_IMAGES: MAX_IMAGES, MAX_HTML_BYTES: MAX_HTML_BYTES };
}
