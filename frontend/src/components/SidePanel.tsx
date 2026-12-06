// src/components/SidePanel.tsx
import { useEffect, useState } from 'react';
import { fetchSite, resolveUrl } from '../api';
import { CATEGORY_COLORS } from '../categories';
import type { SiteDetail } from '../types';
import {lazy, Suspense} from "react";


export default function SidePanel({ slug, onClose }: { slug: string; onClose: () => void }) {
  const [site, setSite] = useState<SiteDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ModelViewer = lazy(() => import ('./ModelViewer'));

  useEffect(() => {
    const ctrl = new AbortController();
    setSite(null);
    setError(null);
    fetchSite(slug, ctrl.signal)
      .then(setSite)
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message);
      });
    return () => ctrl.abort();
  }, [slug]);

  const heroUrl = site?.heroImageUrl ?? null;

  const gallery = site
    ? (() => {
        const seen = new Set<string>();
        if (heroUrl) seen.add(heroUrl);

        return (site.media ?? []).filter((m) => {
          if (!m.url || seen.has(m.url)) return false;
          seen.add(m.url);
          return true;
        });
      })()
    : [];

  return (
    <aside className="absolute right-0 top-0 z-10 h-full w-full max-w-sm overflow-y-auto bg-white shadow-xl">
      <button
        onClick={onClose}
        className="absolute right-3 top-3 z-20 rounded-full bg-black/50 px-2.5 py-0.5 text-white hover:bg-black/70"
        aria-label="Close"
      >
        ✕
      </button>

      {error && <p className="p-4 text-red-600">Failed to load: {error}</p>}
      {!site && !error && <p className="p-4 text-slate-500">Loading…</p>}

      {site && (
        <>
          {heroUrl && (
            <img
              src={heroUrl}
              alt={site.name}
              className="h-48 w-full object-cover"
              loading="lazy"
            />
          )}

          <div className="space-y-3 p-4">
            <span
              className="inline-block rounded px-2 py-0.5 text-xs font-medium text-white"
              style={{ background: CATEGORY_COLORS[site.category] }}
            >
              {site.category}
            </span>

            <h1 className="text-2xl font-semibold">{site.name}</h1>

            {site.nameLocal && site.nameLocal !== site.name && (
              <p className="text-slate-500">{site.nameLocal}</p>
            )}

            <dl className="grid grid-cols-2 gap-2 text-sm">
              {site.municipality && (
                <>
                  <dt className="text-slate-500">Municipality</dt>
                  <dd>{site.municipality}</dd>
                </>
              )}
              {site.period && (
                <>
                  <dt className="text-slate-500">Period</dt>
                  <dd>{site.period}</dd>
                </>
              )}
              {site.yearBuilt && (
                <>
                  <dt className="text-slate-500">Built</dt>
                  <dd>{site.yearBuilt}</dd>
                </>
              )}
              {site.isNationalMonument && (
                <>
                  <dt className="text-slate-500">Status</dt>
                  <dd>National monument</dd>
                </>
              )}
            </dl>

            {site.description && (
              <p className="text-sm leading-relaxed text-slate-700">{site.description}</p>
            )}

            {site.model && (
            <Suspense fallback={<div className="h-64 animate-pulse rounded-lg bg-slate-100" />}>
              <ModelViewer key={site.id} url={resolveUrl(site.model.url)} />
            </Suspense>
          )}

            {gallery.length > 0 && (
              <section className="space-y-2 pt-2 border-t border-slate-200">
                <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Gallery ({gallery.length})
                </h2>

                <div className="grid grid-cols-2 gap-2">
                  {gallery.map((m) => (
                    <figure key={m.url} className="space-y-1">
                      <img
                        src={m.url}
                        alt={m.caption ?? site.name}
                        className="h-28 w-full rounded object-cover"
                        loading="lazy"
                      />
                      {(m.caption || m.attribution || m.license) && (
                        <figcaption className="text-[11px] leading-tight text-slate-500">
                          {m.caption}
                          {m.attribution ? ` · ${m.attribution}` : ''}
                          {m.license ? ` (${m.license})` : ''}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}
          </div>
        </>
      )}
    </aside>
  );
}