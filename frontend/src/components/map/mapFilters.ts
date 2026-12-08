import type {
  ExpressionSpecification,
  FilterSpecification,
} from 'maplibre-gl';
import { CATEGORY_COLORS } from '../../categories';

const RANK_TIERS: [number, number][] = [
  [0, 80],
  [6, 60],
  [8, 40],
  [10, 20],
  [12, 0],
];

export const siteColorExpression = [
  'match',
  ['get', 'category'],
  ...Object.entries(CATEGORY_COLORS).flat(),
  '#6b7280',
] as unknown as ExpressionSpecification;

/** Pinovi se pojavljuju postepeno kako korisnik zumira. */
export const siteRankFilter: FilterSpecification = [
  'all',
  ['has', 'name'],
  [
    'step',
    ['zoom'],
    ['>=', ['get', 'rank'], RANK_TIERS[0][1]],
    ...RANK_TIERS.slice(1).flatMap(([zoom, rank]) => [
      zoom,
      ['>=', ['get', 'rank'], rank],
    ]),
  ],
] as unknown as FilterSpecification;

/** Nazivi lokaliteta imaju zaseban prag prikaza. */
export const siteLabelFilter: FilterSpecification = [
  'step',
  ['zoom'],
  ['>=', ['get', 'rank'], 80],
  6, ['>=', ['get', 'rank'], 60],
  8, ['>=', ['get', 'rank'], 40],
  10, ['>=', ['get', 'rank'], 20],
  12, ['>=', ['get', 'rank'], 0],
] as unknown as FilterSpecification;
