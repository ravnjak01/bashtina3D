
// src/components/MapPage.tsx

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { FeatureCollection } from 'geojson';

import { fetchSitesGeoJson } from '../api';
import FilterBar from '../components/FilterBar';
import MapView from '../components/MapView';
import SidePanel from '../components/SidePanel';
import type { SiteCategory } from '../types';

const EMPTY: FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export default function MapPage() {
  const [q, setQ] = useState('');
  const [category, setCategory] = useState<SiteCategory | ''>('');
  const [data, setData] = useState<FeatureCollection>(EMPTY);
  const [selected, setSelected] = useState<string | null>(null);

  const [searchParams] = useSearchParams();
  const siteSlug = searchParams.get('site');

  useEffect(() => {
    setSelected(siteSlug);
  }, [siteSlug]);

  useEffect(() => {
    const ctrl = new AbortController();

    const t = setTimeout(() => {
      fetchSitesGeoJson({ q, category }, ctrl.signal)
        .then(setData)
        .catch(e => {
          if (e.name !== 'AbortError') console.error(e);
        });
    }, 250);

    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q, category]);

  return (
    <div className="relative h-full w-full">
      <MapView
        data={data}
        onSelect={setSelected}
        focusSlug={siteSlug}
      />

      <FilterBar
        q={q}
        category={category}
        onQ={setQ}
        onCategory={setCategory}
        count={data.features.length}
      />

      {selected && (
        <SidePanel
          slug={selected}
          onClose={() => setSelected(null)}
        />
      )}
    </div>
  );
}
