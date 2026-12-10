import type { FeatureCollection } from 'geojson';
import type {
  GeoJSONSource,
  Map as MapLibreMap,
} from 'maplibre-gl';

import {
  siteLabelFilter,
} from './mapFilters';

export const SITES_SOURCE_ID = 'sites';
const NEEDLE_PIN_ID = 'site-needle-balloon-pin';

function registerNeedleBalloonPin(map: MapLibreMap): Promise<void> {
  if (map.hasImage(NEEDLE_PIN_ID)) return Promise.resolve();

  // 84x116 na pixelRatio: 2 -> renderuje se kao 42x58px iglica sa balonom
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="84" height="116" viewBox="0 0 84 116" fill="none">
      <defs>
        <filter id="balloonShadow" x="4" y="2" width="76" height="110" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="5" stdDeviation="4" flood-color="#0f172a" flood-opacity="0.38" />
        </filter>
        <linearGradient id="balloonFill" x1="42" y1="8" x2="42" y2="58" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#f59e0b" />
          <stop offset="100%" stop-color="#c2410c" />
        </linearGradient>
      </defs>

      <g filter="url(#balloonShadow)">
        <!-- Iglica (tanak vrh pri dnu) -->
        <path
          d="M39.5 56H44.5L42.6 104H41.4L39.5 56Z"
          fill="#1e293b"
          stroke="#ffffff"
          stroke-width="1.5"
          stroke-linejoin="round"
        />

        <!-- Okrugli balon na vrhu iglice -->
        <circle
          cx="42"
          cy="33"
          r="24"
          fill="url(#balloonFill)"
          stroke="#ffffff"
          stroke-width="4"
        />
      </g>

      <!-- Unutrašnji detalj balona -->
      <circle cx="42" cy="33" r="9" fill="#ffffff" />
      <circle cx="42" cy="33" r="4.5" fill="#9a3412" />
    </svg>
  `;

  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      if (!map.hasImage(NEEDLE_PIN_ID)) {
        map.addImage(NEEDLE_PIN_ID, img, { pixelRatio: 2 });
      }
      resolve();
    };
    img.onerror = reject;
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
}

export async function addSiteLayers(
  map: MapLibreMap,
  data: FeatureCollection
): Promise<void> {
  await registerNeedleBalloonPin(map);

  if (!map.getSource(SITES_SOURCE_ID)) {
    map.addSource(SITES_SOURCE_ID, {
      type: 'geojson',
      data,
    });
  }

  if (!map.getLayer('site-points')) {
    map.addLayer({
      id: 'site-points',
      type: 'symbol',
      source: SITES_SOURCE_ID,
      minzoom: 0,
      maxzoom: 24,
      layout: {
        'icon-image': NEEDLE_PIN_ID,
        // Vrh iglice (y=104) stoji tačno na koordinati lokacije
        'icon-anchor': 'bottom',
        'icon-allow-overlap': true,
        'icon-ignore-placement': true,
        'symbol-sort-key': ['*', -1, ['coalesce', ['get', 'rank'], 0]],
        // Ostaje uočljiva i kad je mapa skroz odzumirana
        'icon-size': [
          'interpolate',
          ['linear'],
          ['coalesce', ['get', 'rank'], 0],
          0, 0.85,
          40, 1.0,
          70, 1.15,
          100, 1.3,
          150, 1.45,
        ],
      },
    });
  }

  if (!map.getLayer('site-labels')) {
    map.addLayer({
      id: 'site-labels',
      type: 'symbol',
      source: SITES_SOURCE_ID,
      filter: siteLabelFilter,
      layout: {
        'text-field': ['get', 'name'],
        'text-font': ['Noto Sans Regular'],
        'text-size': 12.5,
        'text-offset': [0, 0.45],
        'text-anchor': 'top',
        'symbol-sort-key': ['*', -1, ['coalesce', ['get', 'rank'], 0]],
      },
      paint: {
        'text-halo-color': '#ffffff',
        'text-halo-width': 1.75,
      },
      minzoom: 7.5,
    });
  }
}

export function updateSiteData(
  map: MapLibreMap,
  data: FeatureCollection
): void {
  const source = map.getSource(SITES_SOURCE_ID) as GeoJSONSource | undefined;
  source?.setData(data);
}