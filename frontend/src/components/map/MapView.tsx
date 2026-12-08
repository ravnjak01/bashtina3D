import { useEffect, useRef, useState } from 'react';
import type { FeatureCollection, Feature, Polygon, MultiPolygon } from 'geojson';
import type { Map as MapLibreMap } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';

import bihGeoJson from '../../assets/geoBoundaries-BIH.geo.json';
import { createMap, fitMapToBosnia } from './mapConfig';
import { addCountryMask, filterBaseMapToBosnia } from './countryLayers';
import { addSiteLayers, updateSiteData } from './siteLayers';
import { setupMapInteractions } from './mapInteractions';
import { focusSite } from './mapFocus';

import * as maplibregl from 'maplibre-gl';

maplibregl.setWorkerUrl(mapLibreWorkerUrl);

interface Props {
  data: FeatureCollection;
  onSelect: (slug: string) => void;
  focusSlug?: string | null;
}

export default function MapView({ data, onSelect, focusSlug }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const dataRef = useRef(data);
  const onSelectRef = useRef(onSelect);
  const [mapReady, setMapReady] = useState(false);

  // Ove reference uvijek sadrÅ¾e najnovije vrijednosti za MapLibre callbacke.
  dataRef.current = data;
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!containerRef.current) return;

    const map = createMap(containerRef.current);
    mapRef.current = map;

    map.on('load', () => {
      fitMapToBosnia(map);

      const rawCountry = bihGeoJson as unknown as
        | FeatureCollection<Polygon | MultiPolygon>
        | Feature<Polygon | MultiPolygon>;

      const countryFeature =
        rawCountry.type === 'FeatureCollection'
          ? rawCountry.features[0]
          : rawCountry;

      if (!countryFeature) {
        console.error('GeoJSON granica Bosne i Hercegovine nije pronaÄ‘en.');
        return;
      }

      addCountryMask(map, countryFeature);
      filterBaseMapToBosnia(map, countryFeature);
      addSiteLayers(map, dataRef.current);
      setupMapInteractions(map, onSelectRef);

      setMapReady(true);
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // AÅ¾urira GeoJSON source kada API vrati nove podatke ili se promijene filteri.
  useEffect(() => {
    if (!mapReady || !mapRef.current) return;

    updateSiteData(mapRef.current, data);
  }, [data, mapReady]);

  // Fokusiranje odabranog lokaliteta odvojeno je od aÅ¾uriranja source-a.
  useEffect(() => {
    if (!mapReady || !mapRef.current || !focusSlug) return;

    focusSite(mapRef.current, data, focusSlug);
  }, [data, focusSlug, mapReady]);

  return <div ref={containerRef} className="h-full w-full" />;
}
