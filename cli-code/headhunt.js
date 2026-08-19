#!/usr/bin/env node

const SEOScraper = require('./src/scraper');
const main = require('./src/cli');

if (require.main === module) {
    main();
}

module.exports = SEOScraper;
