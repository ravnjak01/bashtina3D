import type { SiteCategory, HistoricalPeriod } from './types';

export interface SiteFilters {
  q: string;
  categories: SiteCategory[];          // prazno = sve vrste
  period: HistoricalPeriod | null;     // null = Svi periodi
  nationalMonumentsOnly: boolean;
  with3dModelOnly: boolean;
}

export const defaultFilters: SiteFilters = {
  q: '',
  categories: [],
  period: null,
  nationalMonumentsOnly: false,
  with3dModelOnly: false,
};

export const CATEGORY_OPTIONS: { value: SiteCategory; label: string }[] = [
  { value: 'Fortress', label: 'Tvrđava' },
  { value: 'Bridge', label: 'Most' },
  { value: 'Mosque', label: 'Džamija' },
  { value: 'Church', label: 'Crkva ' },
  { value: 'Monastery', label: 'Manastir' },

  { value: 'Necropolis', label: 'Nekropola stećaka' },
  { value: 'Archaeological', label: 'Arheološko nalazište' },
  { value: 'OldTown', label: 'Stari grad' },
  { value: 'Museum', label: 'Muzej' },
];

export const PERIOD_OPTIONS: { value: HistoricalPeriod | null; label: string }[] = [
  { value: null, label: 'Svi periodi' },
  { value: 'Medieval', label: 'Srednji vijek' },
  { value: 'Ottoman', label: 'Osmanski period' },
  { value: 'AustroHungarian', label: 'Austrougarski period' },
  { value: 'Twentieth', label: '20. stoljeće' },
];

export const isDirty = (f: SiteFilters) =>
  JSON.stringify(f) !== JSON.stringify(defaultFilters);