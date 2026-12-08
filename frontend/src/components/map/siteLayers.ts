import type { FeatureCollection } from 'geojson';
import type {
  GeoJSONSource,
  Map as MapLibreMap,
} from 'maplibre-gl';

import {
  siteColorExpression,
  siteLabelFilter,
  siteRankFilter,
} from './mapFilters';

export const SITES_SOURCE_ID = 'sites';

export function addSiteLayers(
  map: MapLibreMap,
  data: FeatureCollection
): void {
  map.addSource(SITES_SOURCE_ID, {
    type: 'geojson',
    data,
  });

  map.addLayer({
    id: 'site-points',
    type: 'circle',
    source: SITES_SOURCE_ID,
    filter: siteRankFilter,
    paint: {
      'circle-color': siteColorExpression,
      'circle-radius': [
        'interpolate',
        ['linear'],
        ['get', 'rank'],
        0, 5,
        40, 7,
        70, 10,
        100, 13,
        150, 16,
      ],
      'circle-stroke-color': [
        'case',
        ['to-boolean', ['get', 'hasModel']],
        '#eab308',
        '#ffffff',
      ],
      'circle-stroke-width': [
        'case',
        ['to-boolean', ['get', 'hasModel']],
        3.5,
        2,
      ],
    },
  });

  map.addLayer({
    id: 'site-labels',
    type: 'symbol',
    source: SITES_SOURCE_ID,
    filter: siteLabelFilter,
    layout: {
      'text-field': ['get', 'name'],
      'text-font': ['Noto Sans Regular'],
      'text-size': 12,
      'text-offset': [0, 1.2],
      'text-anchor': 'top',
      'symbol-sort-key': ['*', -1, ['get', 'rank']],
    },
    paint: {
      'text-halo-color': '#ffffff',
      'text-halo-width': 1.75,
    },
    minzoom: 7.5,
  });
}

export function updateSiteData(
  map: MapLibreMap,
  data: FeatureCollection
): void {
  const source = map.getSource(SITES_SOURCE_ID) as GeoJSONSource | undefined;
  source?.setData(data);
}
