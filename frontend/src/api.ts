// src/api.ts
import type { FeatureCollection } from 'geojson';
import type { SiteCategory, SiteDetail } from './types';
import type { SiteFilters } from './filterConfig';

const BASE = (import.meta.env.VITE_API_URL ?? 'http://192.168.100.9:5055').replace(/\/+$/, '');

export const resolveUrl = (u: string): string => {
  if (!u) return '';
  if (/^https?:\/\//i.test(u)) return u;
  const cleanPath = u.replace(/^\/+/, '');
  return `${BASE}/${cleanPath}`;
};


async function get<T>(path: string, signal?: AbortSignal): Promise<T> {
  const res = await fetch(`${BASE}${path}`, { signal });
   if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

export function fetchSitesGeoJson(f: SiteFilters, signal?: AbortSignal) {
  const qs = new URLSearchParams();
  if (f.q.trim()) qs.set('q', f.q.trim());
  f.categories.forEach(c => qs.append('categories', c));   // ?categories=Fortress&categories=Bridge
  if (f.period) qs.append('periods', f.period);
  if (f.nationalMonumentsOnly) qs.set('nationalMonumentsOnly', 'true');
  if (f.with3dModelOnly) qs.set('with3dModelOnly', 'true');
  return get<FeatureCollection>(`/api/sites/geojson?${qs}`, signal);
}

export const fetchSite = (slug: string, signal?: AbortSignal) =>
  get<SiteDetail>(`/api/sites/by-slug/${encodeURIComponent(slug)}`, signal);