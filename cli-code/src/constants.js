const https = require('https');

const httpsAgent = new https.Agent({ rejectUnauthorized: false });
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

const SCORE_WEIGHTS = {
    title: { max: 15, label: 'Title Tag' },
    description: { max: 12, label: 'Meta Description' },
    headings: { max: 10, label: 'Heading Structure' },
    canonical: { max: 5, label: 'Canonical URL' },
    robots: { max: 3, label: 'Robots Meta' },
    openGraph: { max: 8, label: 'Open Graph Tags' },
    twitterCard: { max: 5, label: 'Twitter Card' },
    schema: { max: 8, label: 'Structured Data' },
    images: { max: 8, label: 'Image Optimization' },
    mobile: { max: 5, label: 'Mobile Readiness' },
    performance: { max: 7, label: 'Page Performance' },
    links: { max: 5, label: 'Link Structure' },
    security: { max: 5, label: 'Security Signals' },
    content: { max: 4, label: 'Content Quality' },
};

const PRIORITY = {
    CRITICAL: { label: '\u{1F534} CRITICAL', color: '\x1b[91m' },
    HIGH: { label: '\u{1F7E0} HIGH', color: '\x1b[33m' },
    MEDIUM: { label: '\u{1F7E1} MEDIUM', color: '\x1b[93m' },
    LOW: { label: '\u{1F535} LOW', color: '\x1b[36m' },
    GOOD: { label: '\u2705 PASSED', color: '\x1b[92m' },
};

module.exports = { httpsAgent, USER_AGENT, SCORE_WEIGHTS, PRIORITY };
