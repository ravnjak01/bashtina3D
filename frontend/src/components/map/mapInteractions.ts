import type { Map as MapLibreMap } from 'maplibre-gl';
import type { Point } from 'geojson';

export type OnSelectRef = {
  current: (slug: string) => void;
};

export function setupMapInteractions(
  map: MapLibreMap,
  onSelectRef: OnSelectRef
): void {
  map.on('click', 'site-points', (event) => {
    const feature = event.features?.[0];

    if (!feature || feature.geometry.type !== 'Point') return;

    const slug = feature.properties?.slug;
    if (typeof slug !== 'string' || !slug) return;

    const coordinates = (feature.geometry as Point).coordinates;

    map.flyTo({
      center: [coordinates[0], coordinates[1]],
      zoom: Math.max(map.getZoom(), 15),
      pitch: 0,
      bearing: 0,
      duration: 1800,
    });

    onSelectRef.current(slug);
  });

  map.on('mouseenter', 'site-points', () => {
    map.getCanvas().style.cursor = 'pointer';
  });

  map.on('mouseleave', 'site-points', () => {
    map.getCanvas().style.cursor = '';
  });
}
