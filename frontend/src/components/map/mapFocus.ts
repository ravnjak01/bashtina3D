import type { FeatureCollection, Point } from 'geojson';
import type { Map as MapLibreMap } from 'maplibre-gl';

export function focusSite(
  map: MapLibreMap,
  data: FeatureCollection,
  focusSlug: string
): void {
  const feature = data.features.find(
    (item) => item.properties?.slug === focusSlug
  );

  if (!feature) {
    console.warn(`Lokalitet nije pronađen: ${focusSlug}`);
    return;
  }

  if (feature.geometry.type !== 'Point') return;

  const [longitude, latitude] = (feature.geometry as Point).coordinates;

  map.flyTo({
    center: [longitude, latitude],
    zoom: 15,
    pitch: 60,
    bearing: -8,
    speed: 1.2,
    essential: true,
  });
}
