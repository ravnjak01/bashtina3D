import * as maplibregl from 'maplibre-gl';
import type { Map as MapLibreMap } from 'maplibre-gl';

export const MAP_STYLE = 'https://tiles.openfreemap.org/styles/liberty';

export function createMap(container: HTMLElement): MapLibreMap {
  const map = new maplibregl.Map({
    container,
    style: MAP_STYLE,
    center: [17.75, 44.0],
    zoom: 7.4,
    pitch: 38,
    bearing: -8,
    maxPitch: 65,
    minZoom: 7,
    maxZoom: 18,
    attributionControl: false,
  });

  map.addControl(
    new maplibregl.NavigationControl({ visualizePitch: true }),
    'bottom-right'
  );

  return map;
}

export function fitMapToBosnia(map: MapLibreMap): void {
  map.fitBounds(
    [
      [15.65, 42.55], // jugozapad
      [19.65, 45.28], // sjeveroistok
    ],
    {
      padding: { top: 36, bottom: 36, left: 36, right: 380 },
      pitch: 38,
      bearing: -8,
      duration: 0,
    }
  );
}
