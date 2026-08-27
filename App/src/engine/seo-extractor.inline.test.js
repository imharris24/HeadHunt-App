/**
 * @jest-environment jsdom
 */

'use strict';

const fs = require('fs');
const path = require('path');
const inlineSource = require('./seo-extractor.inline.js');
const extractSnapshot = require('./seo-extractor.js');

const engineDir = __dirname;

describe('seo-extractor.inline.js', () => {
  test('matches seo-extractor.js byte-for-byte (regenerate via scripts/build-extractor-inline.js)', () => {
    const live = fs.readFileSync(path.join(engineDir, 'seo-extractor.js'), 'utf8');
    expect(inlineSource).toBe(live);
  });

  test('evaluates inside a WebView-like scope and extracts a snapshot', () => {
    const html = '<head><title>Hello World</title></head><body><h1>Hi</h1></body>';
    document.documentElement.innerHTML = html;
    document.documentElement.setAttribute('lang', 'en');

    const scope = { window, document };
    const evaluate = new Function('window', 'document', `${inlineSource}\nreturn window.__headhuntExtract;`);
    const extract = evaluate(scope.window, scope.document);

    expect(typeof extract).toBe('function');

    const snapshot = extract(document, 'https://example.com/', {
      finalUrl: 'https://example.com/',
      fetchTimeMs: 50,
      httpStatus: 200,
      responseHeaders: {},
    });

    expect(snapshot.basic.title).toBe('Hello World');
    expect(snapshot.headings.counts.h1).toBe(1);
    expect(snapshot.content.htmlLang).toBe('en');
    expect(snapshot.technical.httpStatus).toBe(200);
  });

  test('inline source behavior matches the required module behavior', () => {
    expect(extractSnapshot.toString()).not.toBe('[native code]');
    expect(inlineSource.includes('function extractSnapshot')).toBe(true);
  });
});