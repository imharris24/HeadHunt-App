import type { CategoryKey } from '../model/types';

export interface ScoreWeight {
  max: number;
  label: string;
}

export const SCORE_WEIGHTS: Record<CategoryKey, ScoreWeight> = {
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

export const PRIORITY_ORDER: Record<string, number> = {
  CRITICAL: 0,
  HIGH: 1,
  MEDIUM: 2,
  LOW: 3,
  GOOD: 4,
  PASSED: 4,
};

export const SCORE_WEIGHTS_ORDER: CategoryKey[] = [
  'title',
  'description',
  'headings',
  'canonical',
  'robots',
  'openGraph',
  'twitterCard',
  'schema',
  'images',
  'mobile',
  'performance',
  'links',
  'security',
  'content',
];