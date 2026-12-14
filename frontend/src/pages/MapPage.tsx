// src/pages/MapPage.tsx

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { FeatureCollection } from 'geojson';

import { fetchSitesGeoJson } from '../api';
import FilterBar from '../components/FilterBar';
import SidePanel from '../components/SidePanel';
import MapView from '../components/map/MapView';
import { defaultFilters, type SiteFilters } from '../filterConfig';

const EMPTY: FeatureCollection = {
  type: 'FeatureCollection',
  features: [],
};

export default function MapPage() {
  const [filters, setFilters] = useState<SiteFilters>(defaultFilters);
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
      fetchSitesGeoJson(filters, ctrl.signal)
        .then(setData)
        .catch(e => {
          if (e.name !== 'AbortError') console.error(e);
        });
    }, 250);

    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [filters]);

  return (
    <div className="relative h-full w-full">
      <MapView
        data={data}
        onSelect={setSelected}
        focusSlug={siteSlug}
      />

      <FilterBar
        filters={filters}
        onChange={setFilters}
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