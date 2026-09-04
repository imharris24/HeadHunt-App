'use client'

import { useState } from 'react'
import {
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronDown,
  ExternalLink,
  FileSearch,
  Gauge,
  Globe2,
  LockKeyhole,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react'

const categories = [
  ['Title Tag', '15 pts', "The page's title element. Critical for search snippets."],
  ['Meta Description', '12 pts', 'Description tag. Appears in search results.'],
  ['Heading Structure', '10 pts', 'H1-H6 hierarchy. Exactly 1 H1, proper nesting.'],
  ['Canonical URL', '5 pts', 'Prevents duplicate content penalties.'],
  ['Robots Meta', '3 pts', 'Controls indexing behavior.'],
  ['Open Graph Tags', '8 pts', 'Controls social sharing previews.'],
  ['Twitter Card', '5 pts', 'Controls Twitter link previews.'],
  ['Structured Data', '8 pts', 'Enables rich results in Google.'],
  ['Image Optimization', '8 pts', 'Alt text, lazy loading, dimensions.'],
  ['Mobile Readiness', '5 pts', 'Viewport tag for mobile-first indexing.'],
  ['Page Performance', '7 pts', 'HTML size, script strategy, render-blocking.'],
  ['Link Structure', '5 pts', 'Internal vs external links, anchor text.'],
  ['Security Signals', '5 pts', 'HTTPS, HSTS, CSP headers.'],
  ['Content Quality', '4 pts', 'Word count, paragraphs, language.'],
]

const features = [
  [Gauge, '100-Point Score', 'Every page is scored across 14 weighted SEO categories with a letter grade from A+ to F.'],
  [Sparkles, 'Prioritized Fixes', 'Get actionable recommendations ranked by impact and effort. Know exactly what to fix first.'],
  [LockKeyhole, '100% Private', 'No accounts. No backend. No telemetry. The analysis runs entirely on your device.'],
  [FileSearch, 'Scan History', 'All scans saved locally. Re-open any past audit instantly.'],
  [Globe2, 'Works Everywhere', 'Any public URL. Any CMS. HeadHunt sees what Google sees.'],
  [Zap, 'Smart & Fast', 'Network-adaptive timeouts, SPA hydration detection, and intelligent retry logic.'],
]

export default function Page() {
  const [openCategory, setOpenCategory] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <main>
      <nav className="site-nav" aria-label="Main navigation">
        <a className="brand" href="#top" onClick={() => setMenuOpen(false)}>
          <img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/icon-QQlcC78vEPnG1KTVguKcsHpnZT8FwD.png" alt="HeadHunt" />
          <span>Head<span>Hunt</span></span>
        </a>
        <button className="menu-button" aria-label="Toggle navigation" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
        <div className={`nav-links ${menuOpen ? 'is-open' : ''}`}>
          <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
          <a href="#how-it-works" onClick={() => setMenuOpen(false)}>How it works</a>
          <a href="#categories" onClick={() => setMenuOpen(false)}>Categories</a>
          <a className="nav-download" href="https://play.google.com/store/apps/details?id=com.peachxtechnologies.headhunt" target="_blank" rel="noreferrer" onClick={() => setMenuOpen(false)}>Get the app <ArrowUpRight size={15} /></a>
        </div>
      </nav>

      <section className="hero" id="top">
        <div className="hero-copy">
          <div className="eyebrow"><span className="eyebrow-dot" /> SEO AUDIT ENGINE</div>
          <h1>Make your next<br /><em>move count.</em></h1>
          <p className="hero-subtitle">Paste a URL. Get a 100-point SEO audit. <strong>All on your phone.</strong></p>
          <div className="hero-actions">
            <a className="button button-primary" href="https://play.google.com/store/apps/details?id=com.peachxtechnologies.headhunt" target="_blank" rel="noreferrer">Get it on Google Play <ArrowUpRight size={17} /></a>
            <a className="text-link" href="#features">Learn more <span>↓</span></a>
          </div>
          <div className="hero-note"><ShieldCheck size={15} /> Private by design · no account required</div>
        </div>
        <div className="hero-visual" aria-label="Example HeadHunt SEO score of 87, grade A">
          <div className="visual-label label-top">LIVE AUDIT <span>●</span></div>
          <div className="score-card">
            <div className="score-card-top"><span className="traffic-lights"><i /><i /><i /></span><span className="address-bar"><LockKeyhole size={11} /> headhunt.app</span></div>
            <div className="score-card-body">
              <div className="mini-title">SEO HEALTH CHECK</div>
              <div className="score-row"><div className="score-ring"><svg viewBox="0 0 120 120"><circle className="ring-track" cx="60" cy="60" r="48" /><circle className="ring-progress" cx="60" cy="60" r="48" /></svg><span>87<small>/100</small></span></div><div className="grade-block"><span className="grade">A</span><span className="grade-label">EXCELLENT</span></div></div>
              <div className="metric-list"><span><b className="mint-bar" /> Technical SEO <strong>92</strong></span><span><b className="teal-bar" /> Content quality <strong>84</strong></span><span><b className="gold-bar" /> Performance <strong>86</strong></span></div>
            </div>
          </div>
          <div className="visual-label label-bottom"><span>14 CATEGORIES</span><b>·</b> 100 POINTS</div>
        </div>
      </section>

      <section className="trust-strip"><span>BUILT FOR CURIOUS MAKERS</span><span>ON-DEVICE ANALYSIS</span><span>NO TRACKING</span><span>ANDROID · FREE</span></section>

      <section className="section features-section" id="features">
        <div className="section-intro"><div className="kicker">WHY HEADHUNT</div><h2>Clarity for every<br /><em>search signal.</em></h2><p>SEO is full of noise. HeadHunt turns a page into a clear, prioritized plan you can act on.</p></div>
        <div className="feature-grid">{features.map(([Icon, title, text]) => <article className="feature-card" key={title as string}><div className="feature-icon"><Icon size={21} /></div><h3>{title as string}</h3><p>{text as string}</p></article>)}</div>
      </section>

      <section className="section steps-section" id="how-it-works">
        <div className="section-heading"><div><div className="kicker">THREE STEPS</div><h2>From URL to<br /><em>aha moment.</em></h2></div><p>No dashboards. No setup. Just the signal you need to make your page better.</p></div>
        <div className="steps-grid"><article><span className="step-number">01</span><div className="step-icon"><Globe2 /></div><h3>Paste a URL</h3><p>Drop in any public page you want to understand.</p></article><article><span className="step-number">02</span><div className="step-icon"><FileSearch /></div><h3>HeadHunt analyzes</h3><p>HTML is fetched and assessed on-device, privately.</p></article><article><span className="step-number">03</span><div className="step-icon"><BarChart3 /></div><h3>Get your game plan</h3><p>See your score, breakdown, and highest-impact fixes.</p></article></div>
      </section>

      <section className="section categories-section" id="categories">
        <div className="section-heading"><div><div className="kicker">THE AUDIT ENGINE</div><h2>14 signals.<br /><em>One clear score.</em></h2></div><p>HeadHunt checks the fundamentals that help search engines understand, trust, and surface your pages.</p></div>
        <div className="category-list">{categories.map(([name, points, description], index) => <div className={`category-item ${openCategory === index ? 'open' : ''}`} key={name}><button onClick={() => setOpenCategory(openCategory === index ? -1 : index)} aria-expanded={openCategory === index}><span className="category-index">{String(index + 1).padStart(2, '0')}</span><strong>{name}</strong><span className="points">{points}</span><ChevronDown className="chevron" size={18} /></button>{openCategory === index && <p>{description}</p>}</div>)}</div>
      </section>

      <section className="privacy-section"><div className="privacy-mark"><LockKeyhole size={31} /></div><div><div className="kicker">YOUR DATA, YOUR DEVICE</div><h2>Privacy isn&apos;t a feature.<br /><em>It&apos;s the default.</em></h2><p>HeadHunt has no account system, no backend, and no analytics. Your scans live in your phone&apos;s local storage and nowhere else. The only network request is the page you choose to audit.</p><div className="privacy-badges"><span><Check size={14} /> No account required</span><span><Check size={14} /> No data leaves your device</span><span><Check size={14} /> No analytics or tracking</span></div></div></section>

      <section className="download-section"><div className="download-orbit orbit-one" /><div className="download-orbit orbit-two" /><div className="kicker">READY WHEN YOU ARE</div><h2>Start auditing SEO<br /><em>for free.</em></h2><p>See what Google sees. Fix what matters.</p><a className="play-badge" href="https://play.google.com/store/apps/details?id=com.peachxtechnologies.headhunt" target="_blank" rel="noreferrer"><span className="play-triangle">▶</span><span><small>GET IT ON</small><b>Google Play</b></span></a><div className="availability">Available on Android · iOS coming soon</div></section>

      <section className="legal-section" id="privacy"><div className="kicker">LEGAL</div><h2>Privacy, plainly stated.</h2><p className="legal-updated">Last updated: September 4, 2026</p><div className="legal-columns"><article><h3>Privacy Policy</h3><p>PeachX Technologies operates HeadHunt. The App does not require an account or collect personal information. URLs and scan results are processed and stored locally on your device using SQLite. They are never uploaded, shared, or stored on our servers.</p><p>HeadHunt uses Google AdMob to display advertisements. AdMob may process device information, advertising identifiers, IP address, and ad interaction data for delivery and measurement. See Google&apos;s <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Privacy Policy</a> for details. You can opt out of personalized ads in Android settings.</p><p>You may delete your scan history through the App or uninstall the App to remove all local data. Questions? <a href="mailto:support@headhunt.app">support@headhunt.app</a>.</p></article><article id="terms"><h3>Terms &amp; Conditions</h3><p>By downloading or using HeadHunt, you agree to these Terms. HeadHunt fetches publicly available webpages, analyzes HTML for SEO signals, generates heuristic guidance, and stores results locally. Use the App only to audit websites you own or are authorized to access.</p><p>Scores and recommendations are approximate and do not guarantee ranking improvements. The App is provided “as is” without warranties. PeachX Technologies is not liable for indirect damages, loss of data, or outcomes resulting from reliance on an audit.</p><p>You agree not to abuse the App, make excessive requests, reverse engineer it, or remove proprietary notices. We may update these Terms by posting a revised version here. Contact <a href="mailto:support@headhunt.app">support@headhunt.app</a> with questions.</p></article></div></section>

      <footer><div className="footer-brand"><img src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/icon-QQlcC78vEPnG1KTVguKcsHpnZT8FwD.png" alt="" /><strong>HeadHunt</strong><span>by PeachX Technologies</span></div><div className="footer-links"><a href="#privacy">Privacy Policy</a><a href="#terms">Terms &amp; Conditions</a><a href="mailto:support@headhunt.app">Contact</a><a href="/.well-known/app-ads.txt">app-ads.txt</a></div><div className="footer-copy">© 2026 PeachX Technologies · Made for better pages.</div></footer>
    </main>
  )
}
