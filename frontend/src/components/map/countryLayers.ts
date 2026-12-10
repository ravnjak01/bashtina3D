import type {
  Feature,
  MultiPolygon,
  Polygon,
} from 'geojson';
import type { Map as MapLibreMap, FilterSpecification, ExpressionSpecification } from 'maplibre-gl';
import { createCountryMaskGeoJSON } from './mapUtils';

const COUNTRY_MASK_SOURCE_ID = 'country-mask';
const COUNTRY_MASK_LAYER_ID = 'country-mask-fill';

export function addCountryMask(
  map: MapLibreMap,
  countryFeature: Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon
): void {
  const maskData = createCountryMaskGeoJSON(countryFeature);

  map.addSource(COUNTRY_MASK_SOURCE_ID, {
    type: 'geojson',
    data: maskData,
  });

  map.addLayer({
    id: COUNTRY_MASK_LAYER_ID,
    type: 'fill',
    source: COUNTRY_MASK_SOURCE_ID,
    paint: {
      'fill-color': '#0f172a',
      'fill-opacity': [
        'interpolate',
        ['linear'],
        ['zoom'],
        7, 0.45,
        9, 0.35,
        11, 0.22,
      ],
    },
  });
}

/** Sakriva neželjene slojeve i ograničava tekstualne slojeve na BiH. */
export function filterBaseMapToBosnia(
  map: MapLibreMap,
  countryFeature: Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon
): void {
  const geometry =
    'geometry' in countryFeature
      ? countryFeature.geometry
      : countryFeature;

  const withinBosniaFilter: FilterSpecification = [
    'within',
    geometry,
  ];

  const layers = map.getStyle().layers ?? [];

  for (const layer of layers) {
    if (layer.type === 'fill-extrusion') {
      map.setLayoutProperty(layer.id, 'visibility', 'none');
      continue;
    }

    if (
      layer.type === 'line' &&
      layer.id.toLowerCase().includes('boundary')
    ) {
      map.setLayoutProperty(layer.id, 'visibility', 'none');
      continue;
    }

    if (layer.type !== 'symbol') continue;

    if (layer.id === 'site-labels' || layer.id === 'site-points') {
      continue;
    }

    if (
      layer.id.toLowerCase().includes('country') ||
      layer.id.includes('place_village') ||
      layer.id.includes('place_hamlet') ||
      layer.id.includes('place_suburb')
    ) {
      map.setLayoutProperty(layer.id, 'visibility', 'none');
      continue;
    }

    if (
      layer.id.includes('place_town') ||
      layer.id.includes('place_city')
    ) {
      map.setLayoutProperty(layer.id, 'text-optional', true);
      map.setLayerZoomRange(layer.id, 7.5, 22);
    }

    const existingFilter = map.getFilter(layer.id);
    const withinBosniaExpr = ['within', geometry] as unknown as ExpressionSpecification;

    if (Array.isArray(existingFilter)) {
      const nextFilter = [
        'all',
        existingFilter as unknown as ExpressionSpecification,
        withinBosniaExpr,
      ] as FilterSpecification;

      map.setFilter(layer.id, nextFilter);
    } else if (existingFilter === true || existingFilter === null || existingFilter === undefined) {
      map.setFilter(layer.id, withinBosniaFilter);
    } else if (existingFilter === false) {
      // Sloj je već isključen – ostavi ga isključenim.
      map.setFilter(layer.id, false);
    }
  }
}
