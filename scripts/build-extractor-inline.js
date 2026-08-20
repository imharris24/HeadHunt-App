'use strict';

/**
 * Generates src/engine/seo-extractor.inline.js — the extractor source embedded
 * as a string constant for WebView injection.
 *
 * We must NOT rely on Function.prototype.toString() to ship the extractor into
 * the WebView: Hermes strips function source in production bytecode. Instead the
 * source is baked into the bundle as a string. A drift test
 * (seo-extractor.inline.test.js) asserts this file stays byte-identical to
 * seo-extractor.js.
 *
 *   node scripts/build-extractor-inline.js
 */

const fs = require('fs');
const path = require('path');

const engineDir = path.join(__dirname, '..', 'src', 'engine');
const src = fs.readFileSync(path.join(engineDir, 'seo-extractor.js'), 'utf8');

const out = [
  '// AUTO-GENERATED from seo-extractor.js \u2014 do not edit by hand.',
  '// Regenerate: node scripts/build-extractor-inline.js',
  "'use strict';",
  'module.exports = ' + JSON.stringify(src) + ';',
  '',
].join('\n');

fs.writeFileSync(path.join(engineDir, 'seo-extractor.inline.js'), out);
console.log('Wrote src/engine/seo-extractor.inline.js (' + out.length + ' bytes)');