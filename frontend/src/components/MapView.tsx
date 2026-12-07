// src/components/MapView.tsx
import { useEffect, useRef ,useState} from 'react';
import * as maplibregl from 'maplibre-gl';
import type { ExpressionSpecification, FillLayerSpecification, GeoJSONSource } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { FeatureCollection, Point, Polygon, MultiPolygon, Position, Feature } from 'geojson';
import { CATEGORY_COLORS } from '../categories';
import bihGeoJson from '../assets/geoBoundaries-BIH.geo.json';

maplibregl.setWorkerUrl(mapLibreWorkerUrl);

const VIGNETTE_SOURCE_ID = 'country-vignette-source';
const VIGNETTE_LAYER_ID = 'country-vignette-fill';

export function applyCountryVignette(
  map: maplibregl.Map,
  countryGeoJson: Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon,
  beforeLayerId?: string
) {
  const maskData = createCountryMaskGeoJSON(countryGeoJson);
  const existingSource = map.getSource(VIGNETTE_SOURCE_ID) as maplibregl.GeoJSONSource | undefined;

  if (existingSource) {
    existingSource.setData(maskData);
  } else {
    map.addSource(VIGNETTE_SOURCE_ID, {
      type: 'geojson',
      data: maskData,
    });
  }

  const layerSpec: FillLayerSpecification = {
    id: VIGNETTE_LAYER_ID,
    type: 'fill',
    source: VIGNETTE_SOURCE_ID,
    paint: {
      'fill-color': '#0b1120',
      'fill-opacity': [
        'interpolate',
        ['linear'],
        ['zoom'],
        6, 0.42,
        8, 0.34,
        11, 0.22,
      ],
    },
  };

  if (!map.getLayer(VIGNETTE_LAYER_ID)) {
    const targetBefore =
      beforeLayerId && map.getLayer(beforeLayerId)
        ? beforeLayerId
        : map.getLayer('site-points')
          ? 'site-points'
          : undefined;

    map.addLayer(layerSpec, targetBefore);
  }
}

const EMPTY: FeatureCollection = { type: 'FeatureCollection', features: [] };
const colorExpr = [
  'match', ['get', 'category'],
  ...Object.entries(CATEGORY_COLORS).flat(),
  '#6b7280',
] as unknown as ExpressionSpecification;

const TIERS: [number, number][] = [
  [0, 80],
  [6, 60],
  [8, 40],
  [10, 20],
  [12, 0],
];

const rankFilter = (): ExpressionSpecification => [
  'step',
  ['zoom'],
  ['>=', ['get', 'rank'], TIERS[0][1]],
  ...TIERS.slice(1).flatMap(([z, r]) => [z, ['>=', ['get', 'rank'], r]]),
] as unknown as ExpressionSpecification;

const labelFilter: maplibregl.FilterSpecification = [
  'step',
  ['zoom'],
  ['>=', ['get', 'rank'], 80],
  6, ['>=', ['get', 'rank'], 60],
  8, ['>=', ['get', 'rank'], 40],
  10, ['>=', ['get', 'rank'], 20],
  12, ['>=', ['get', 'rank'], 0],
];

// Osigurava da prsten bude u smjeru kazaljke na satu (clockwise) za GeoJSON rupu
const signedArea = (ring: Position[]) =>
  ring.reduce((s, [x1, y1], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    return s + (x2 - x1) * (y2 + y1);
  }, 0); // > 0 = clockwise

const ensureClockwise = (r: Position[]) => (signedArea(r) > 0 ? r : [...r].reverse());
const ensureCounterClockwise = (r: Position[]) => (signedArea(r) < 0 ? r : [...r].reverse());

// Funkcija koja stvara GeoJSON za masku zemlje, gdje je vanjski prsten svijeta i unutarnji prstenovi su rupe (granice zemlje)
export function createCountryMaskGeoJSON(
  countryGeoJson: Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon
): GeoJSON.FeatureCollection<Polygon> {
  const geom = 'geometry' in countryGeoJson ? countryGeoJson.geometry : countryGeoJson;

  const polygons: Position[][][] =
    geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;

  const holes: Position[][] = [];
  for (const poly of polygons) {
    if (poly.length > 0 && poly[0].length >= 4) {
      holes.push(ensureClockwise(poly[0]));
    }
  }

  const worldRing: Position[] = ensureCounterClockwise([
    [-180, -85.05112878],
    [180, -85.05112878],
    [180, 85.05112878],
    [-180, 85.05112878],
    [-180, -85.05112878],
  ]);

  return {
    type: 'FeatureCollection',
    features: [
      {
        type: 'Feature',
        properties: {},
        geometry: {
          type: 'Polygon',
          coordinates: [worldRing, ...holes],
        },
      },
    ],
  };
}

interface Props {
  data: FeatureCollection;
  onSelect: (slug: string) => void;
    focusSlug?: string | null;
}

export default function MapView({ data, onSelect,focusSlug }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);

  const [mapReady, setMapReady] = useState(false);
  const dataRef = useRef(data);

  const onSelectRef = useRef(onSelect);
  dataRef.current = data;
  onSelectRef.current = onSelect;

  // init once
  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current!,
      style: 'https://tiles.openfreemap.org/styles/liberty',
      center: [17.75, 44.0],
      zoom: 7.4,
      pitch: 38,
      bearing: -8,
      maxPitch: 65,
      minZoom: 7,
      maxZoom: 18,
      attributionControl: false,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');

    const demTiles = ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'];
    const demSource = {
      type: 'raster-dem' as const,
      encoding: 'terrarium' as const,
      tileSize: 256,
      maxzoom: 15,
      tiles: demTiles,
      attribution: 'Terrain: Mapzen / AWS Open Data',
    };

    map.on('load', async () => {
      map.fitBounds(
        [
          [15.65, 42.55], // [minLon, minLat] jugozapad
          [19.65, 45.28], // [maxLon, maxLat] sjeveroistok
        ],
        {
          padding: { top: 36, bottom: 36, left: 36, right: 380 },
          pitch: 38,
          bearing: -8,
          duration: 0,
        }
      );

      // Maska za BiH
      const rawCountry = bihGeoJson as unknown as
        | FeatureCollection<Polygon | MultiPolygon>
        | Feature<Polygon | MultiPolygon>;
      const countryFeature =
        rawCountry.type === 'FeatureCollection' ? rawCountry.features[0] : rawCountry;
      const maskData = createCountryMaskGeoJSON(countryFeature);

      map.addSource('country-mask', {
        type: 'geojson',
        data: maskData,
      });

      map.addLayer({
        id: 'country-mask-fill',
        type: 'fill',
        source: 'country-mask',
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

      // Filtriranje baznih slojeva unutar 'load' callbacka
      const bihGeometry = countryFeature.geometry;
      const withinBiHFilter: maplibregl.FilterSpecification = [
        'within',
        bihGeometry,
      ];

      const style = map.getStyle();
      if (style?.layers) {
        for (const layer of style.layers) {
          if (layer.type === 'line' && layer.id.toLowerCase().includes('boundary')) {
            map.setLayoutProperty(layer.id, 'visibility', 'none');
            continue;
          }

          if (layer.type !== 'symbol') continue;
          if (layer.id === 'site-labels' || layer.id === 'site-points') continue;

          if (
            layer.id.toLowerCase().includes('country') ||
            layer.id.includes('place_village') ||
            layer.id.includes('place_hamlet') ||
            layer.id.includes('place_suburb')
          ) {
            map.setLayoutProperty(layer.id, 'visibility', 'none');
            continue;
          }

          if (layer.id.includes('place_town') || layer.id.includes('place_city')) {
            map.setLayoutProperty(layer.id, 'text-optional', true);
            map.setLayerZoomRange(layer.id, 7.5, 22);
          }

          const existingFilter = map.getFilter(layer.id);
          map.setFilter(
            layer.id,
            existingFilter ? ['all', existingFilter, withinBiHFilter] : withinBiHFilter
          );
        }
      }

      // --- sites ---
      map.addSource('sites', { type: 'geojson', data: dataRef.current });

      map.addLayer({
        id: 'site-points',
        type: 'circle',
        source: 'sites',
        filter: ['all', ['has', 'name'], rankFilter()] as unknown as maplibregl.FilterSpecification,
        paint: {
          'circle-color': colorExpr,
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
        source: 'sites',
        filter: labelFilter,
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

      map.on('click', 'site-points', (e) => {
        const f = e.features![0];
        map.flyTo({
          center: (f.geometry as Point).coordinates as [number, number],
          zoom: Math.max(map.getZoom(), 15),
          pitch: 65,
          duration: 1800,
        });
        onSelectRef.current(f.properties!.slug);
      });

      map.on('mouseenter', 'site-points', () => {
        map.getCanvas().style.cursor = 'pointer';
      });
      map.on('mouseleave', 'site-points', () => {
        map.getCanvas().style.cursor = '';
      });

      readyRef.current = true;
      (map.getSource('sites') as GeoJSONSource).setData(dataRef.current);
      setMapReady(true);
    });

    return () => {
      readyRef.current = false;
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // push new data into the source when filters change

useEffect(() => {
  if (!mapReady || !readyRef.current || !mapRef.current) {
    return;
  }

  const map = mapRef.current;

  // Ažuriranje GeoJSON source-a
  const source = map.getSource('sites') as GeoJSONSource | undefined;

  source?.setData(data);

  if (!data.features.length) return;

  // Rank statistika
  const ranked = data.features
    .map((f) => ({
      name: f.properties?.name,
      rank: Number(f.properties?.rank ?? 0),
      category: f.properties?.category,
    }))
    .sort((a, b) => b.rank - a.rank);

  console.log(
    'Ukupno:',
    ranked.length,
    '| rank >= 40:',
    ranked.filter((x) => x.rank >= 40).length
  );

  console.table(ranked.filter((x) => x.rank >= 40));

  // Automatski zoom na odabrani lokalitet
  if (!focusSlug) return;

  const feature = data.features.find(
    (f) => f.properties?.slug === focusSlug
  );

  if (!feature) {
    console.warn(`Lokalitet nije pronađen: ${focusSlug}`);
    return;
  }

  if (feature.geometry.type !== 'Point') return;

  const [lng, lat] = feature.geometry.coordinates;

  console.log('Zumiranje na:', feature.properties?.name, lng, lat);

  map.flyTo({
    center: [lng, lat],
    zoom: 15,
    pitch: 60,
    bearing: -8,
    speed: 1.2,
    essential: true,
  });

}, [data, focusSlug, mapReady]);


  return <div ref={containerRef} className="h-full w-full" />;
}