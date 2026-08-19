const { URL } = require('url');
const fs = require('fs');
const { fmt } = require('./colors');
const SEOScraper = require('./scraper');
const { printBanner, printReport, printComparison } = require('./reporter');

async function main() {
    const args = process.argv.slice(2);

    if (args.length === 0 || args.includes('--help') || args.includes('-h')) {
        printBanner();
        console.log(`  ${fmt.bold('USAGE')}`);
        console.log(`  headhunt [options] <url>`);
        console.log();
        console.log(`  ${fmt.bold('OPTIONS')}`);
        console.log(`  ${fmt.cyan('--json')}          Output raw JSON to stdout`);
        console.log(`  ${fmt.cyan('--json-file')}     Save full JSON report to file`);
        console.log(`  ${fmt.cyan('--no-links')}      Skip link crawl (faster)`);
        console.log(`  ${fmt.cyan('--no-images')}     Skip image analysis`);
        console.log(`  ${fmt.cyan('--score-only')}    Print score and grade only`);
        console.log(`  ${fmt.cyan('--audit')}         Full recommendations with impact/effort`);
        console.log(`  ${fmt.cyan('--compare <url>')} Compare two URLs side by side`);
        console.log();
        process.exit(0);
    }

    const options = {
        json: args.includes('--json'),
        jsonFile: args.includes('--json-file'),
        noLinks: args.includes('--no-links'),
        noImages: args.includes('--no-images'),
        scoreOnly: args.includes('--score-only'),
        audit: args.includes('--audit'),
    };

    const compareIdx = args.indexOf('--compare');
    const compareUrl = compareIdx !== -1 ? args[compareIdx + 1] : null;

    const urls = args.filter(a => !a.startsWith('--') && a !== compareUrl && (a.startsWith('http://') || a.startsWith('https://')));

    if (urls.length === 0) {
        console.error(fmt.red('  \u2717  No valid URL provided. URLs must start with http:// or https://'));
        process.exit(1);
    }

    const targetUrl = urls[0];

    try { new URL(targetUrl); } catch { console.error(fmt.red('  \u2717  Invalid URL.')); process.exit(1); }

    if (!options.json && !options.scoreOnly) printBanner();

    try {
        if (!compareUrl) {
            const scraper = new SEOScraper(targetUrl, options);
            if (!options.json && !options.scoreOnly) console.log(`  ${fmt.bold('SCANNING...')}\n`);
            await scraper.fetchPage();
            await scraper.analyze();
            const meta = scraper.metadata;

            if (options.json) {
                console.log(JSON.stringify(meta, null, 2));
                return;
            }

            if (options.scoreOnly) {
                console.log(`Score: ${meta.overallScore}/100  Grade: ${meta.grade}`);
                return;
            }

            printReport(meta, options);

            if (options.jsonFile) {
                const fname = `seo-report-${new URL(targetUrl).hostname}-${Date.now()}.json`;
                fs.writeFileSync(fname, JSON.stringify(meta, null, 2));
                console.log(`  ${fmt.green('\u2713')}  JSON report saved \u2192 ${fmt.cyan(fname)}`);
                console.log();
            }
        } else {
            try { new URL(compareUrl); } catch { console.error(fmt.red('  \u2717  Invalid compare URL.')); process.exit(1); }

            console.log(`  ${fmt.bold('SCANNING A...')}\n`);
            const scraperA = new SEOScraper(targetUrl, options);
            await scraperA.fetchPage();
            await scraperA.analyze();

            console.log();
            console.log(`  ${fmt.bold('SCANNING B...')}\n`);
            const scraperB = new SEOScraper(compareUrl, options);
            await scraperB.fetchPage();
            await scraperB.analyze();

            console.log();
            printComparison(scraperA.metadata, scraperB.metadata);

            if (options.jsonFile) {
                const fname = `seo-compare-${Date.now()}.json`;
                fs.writeFileSync(fname, JSON.stringify({ a: scraperA.metadata, b: scraperB.metadata }, null, 2));
                console.log(`  ${fmt.green('\u2713')}  Comparison JSON saved \u2192 ${fmt.cyan(fname)}`);
            }
        }
    } catch (error) {
        console.error(`\n  ${fmt.red('\u2717  Error:')} ${error.message}`);
        if (error.code === 'ECONNREFUSED') console.error(fmt.dim('     Connection refused \u2014 is the server running?'));
        if (error.code === 'ETIMEDOUT') console.error(fmt.dim('     Request timed out \u2014 try again or check network.'));
        if (error.response?.status === 403) console.error(fmt.dim('     403 Forbidden \u2014 server is blocking automated requests.'));
        process.exit(1);
    }
}

if (require.main === module) {
    main();
}

module.exports = main;
