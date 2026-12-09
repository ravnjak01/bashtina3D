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
  const [activeImageIndex, setActiveImageIndex] = useState<number | null>(null);

  useEffect(() => {
    const ctrl = new AbortController();
    setActiveImageIndex(null);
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

    const images = site
  ? [
      ...(heroUrl
        ? [{
            url: heroUrl,
            caption: site.name,
            attribution: site.heroImageAttribution,
            license: site.heroImageLicense,
            sourceUrl: site.heroImageSourceUrl ?? null,
          }]
        : []),
      ...gallery.map((m) => ({
        url: resolveUrl(m.url),
        caption: m.caption,
        attribution: m.attribution,
        license: m.license,
        sourceUrl: m.sourceUrl,
      })),
    ]
  : [];

const closeLightbox = () => setActiveImageIndex(null);

const showPrevious = () => {
  setActiveImageIndex((current) =>
    current === null
      ? null
      : (current - 1 + images.length) % images.length
  );
};

const showNext = () => {
  setActiveImageIndex((current) =>
    current === null
      ? null
      : (current + 1) % images.length
  );
};

useEffect(() => {
  if (activeImageIndex === null) return;

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrevious();
    if (e.key === 'ArrowRight') showNext();
  };

  document.addEventListener('keydown', handleKeyDown);

  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}, [activeImageIndex, images.length]);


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

  {images.length > 0 && (
  <section className="space-y-3 border-t border-slate-200 pt-4">
    <div className="flex items-center justify-between">
      <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        Photo gallery
      </h2>

      <span className="text-xs text-slate-400">
        {images.length} photos
      </span>
    </div>

    <div className="grid grid-cols-2 gap-2">
      {images.map((image, index) => (
        <button
          key={`${image.url}-${index}`}
          type="button"
          onClick={() => setActiveImageIndex(index)}
          className="group relative overflow-hidden rounded-lg bg-slate-100 text-left"
          aria-label={`Open photo ${index + 1}`}
        >
          <img
            src={image.url}
            alt={image.caption ?? site.name}
            loading="lazy"
            className="h-32 w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />

          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/25">
            <span className="rounded-full bg-black/50 p-2 text-white opacity-0 transition-opacity group-hover:opacity-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.35-4.35" />
                <path d="M11 8v6M8 11h6" />
              </svg>
            </span>
          </div>
        </button>
      ))}
    </div>
  </section>
)}
          </div>
        </>
      )}

      {activeImageIndex !== null && images[activeImageIndex] && (
  <div
    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4"
    onClick={closeLightbox}
    role="dialog"
    aria-modal="true"
    aria-label="Photo gallery"
  >
    {/* Close */}
    <button
      type="button"
      onClick={closeLightbox}
      className="absolute right-5 top-5 z-20 rounded-full bg-white/10 p-3 text-white hover:bg-white/20"
      aria-label="Close gallery"
    >
      ✕
    </button>

    {/* Counter */}
    <div className="absolute left-5 top-6 text-sm text-white/70">
      {activeImageIndex + 1} / {images.length}
    </div>

    {/* Previous */}
    {images.length > 1 && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          showPrevious();
        }}
        className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 px-4 py-3 text-2xl text-white hover:bg-white/20"
        aria-label="Previous photo"
      >
        ‹
      </button>
    )}

    {/* Image and information */}
    <div
      className="flex max-h-full w-full max-w-5xl flex-col items-center gap-3"
      onClick={(e) => e.stopPropagation()}
    >
      <img
        src={images[activeImageIndex].url}
        alt={images[activeImageIndex].caption ?? site?.name ?? ''}
        className="max-h-[75vh] max-w-full rounded object-contain"
      />

      <div className="w-full max-w-3xl text-center text-sm text-white/80">
        {images[activeImageIndex].caption && (
          <p className="font-medium text-white">
            {images[activeImageIndex].caption}
          </p>
        )}

        {images[activeImageIndex].attribution && (
          <p className="mt-1">
            Photo by: {images[activeImageIndex].attribution}
          </p>
        )}

        {images[activeImageIndex].license && (
          <p className="mt-1 text-xs text-white/50">
            License: {images[activeImageIndex].license}
          </p>
        )}

        {images[activeImageIndex].sourceUrl && (
          <a
            href={images[activeImageIndex].sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-block text-xs text-blue-300 underline hover:text-blue-200"
          >
            View original source
          </a>
        )}
      </div>
    </div>

    {/* Next */}
    {images.length > 1 && (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          showNext();
        }}
        className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-white/10 px-4 py-3 text-2xl text-white hover:bg-white/20"
        aria-label="Next photo"
      >
        ›
      </button>
    )}
  </div>
)}


    </aside>
  );
}