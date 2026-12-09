// src/components/SidePanel.tsx
import { useEffect, useState } from 'react';
import { fetchSite, resolveUrl } from '../api';
import { CATEGORY_COLORS } from '../categories';
import type { SiteDetail } from '../types';
import {lazy, Suspense} from "react";
  const ModelViewer = lazy(() => import ('./ModelViewer'));


export default function SidePanel({ slug, onClose }: { slug: string; onClose: () => void }) {
  const [site, setSite] = useState<SiteDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [descriptionExpanded, setDescriptionExpanded] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    setSite(null);
    setError(null);
    setDescriptionExpanded(false);
    fetchSite(slug, ctrl.signal)
      .then(setSite)
      .catch((e) => {
        if (e.name !== 'AbortError') setError(e.message);
      });
    return () => ctrl.abort();
  }, [slug]);

  const heroUrl = site?.heroImageUrl
  ? resolveUrl(site.heroImageUrl)
  : null;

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
  <figure className="space-y-1">
    <img
      src={heroUrl}
      alt={site.name}
      className="h-56 w-full object-cover"
    />

    {(site.heroImageAttribution || site.heroImageLicense) && (
      <figcaption className="px-3 text-[11px] leading-relaxed text-slate-500">
        {site.heroImageAttribution && (
          <p>
            Photo by: {site.heroImageAttribution}
          </p>
        )}

        {site.heroImageLicense && (
          <p>
            License: {site.heroImageLicense}
          </p>
        )}

        {site.heroImageSourceUrl && (
          <a
            href={site.heroImageSourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-blue-700"
          >
            View original source
          </a>
        )}
      </figcaption>
    )}
  </figure>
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
                  <dt className="text-slate-500">Općina</dt>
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
                  <dd>Nacionalni spomenik</dd>
                </>
              )}
            </dl>

            {site.description && (
              <div className="space-y-1">
                <p
                  className={`text-sm leading-relaxed text-slate-700 ${
                    !descriptionExpanded ? 'line-clamp-4' : ''
                  }`}
                >
                  {site.description}
                </p>
                {site.description.length > 260 && (
                  <button
                    type="button"
                    onClick={() => setDescriptionExpanded((expanded) => !expanded)}
                    className="text-sm font-medium text-blue-700 hover:text-blue-900"
                    aria-expanded={descriptionExpanded}
                  >
                    {descriptionExpanded ? 'Show less' : 'Show more'}
                  </button>
                )}
              </div>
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
                        src={resolveUrl(m.url)}
                        alt={m.caption ?? site.name}
                        className="h-28 w-full rounded object-cover"
                        loading="lazy"
                      />
    {(m.caption || m.attribution || m.license) && (
  <figcaption className="space-y-1 text-[11px] leading-relaxed text-slate-500">



    {m.caption && (
      <p className="font-medium text-slate-700">
        {m.caption}
      </p>
    )}

    {m.attribution && (
      <p>
        Photo by:{' '}
        {m.sourceUrl ? (
          <a
            href={m.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-blue-700"
          >
            {m.attribution}
          </a>
        ) : (
          m.attribution
        )}
      </p>
    )}

    {m.license && (
      <p>
        License: {m.license}
      </p>
    )}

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