// src/components/MapView.tsx
import { useEffect, useRef } from 'react';
import * as maplibregl from 'maplibre-gl';
import type { ExpressionSpecification, GeoJSONSource } from 'maplibre-gl';
import 'maplibre-gl/dist/maplibre-gl.css';
import mapLibreWorkerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { FeatureCollection, Point ,Polygon,MultiPolygon,Position,Feature} from 'geojson';
import { CATEGORY_COLORS } from '../categories';
import bihGeoJson from "../assets/geoBoundaries-BIH.geo.json";
maplibregl.setWorkerUrl(mapLibreWorkerUrl);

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
  [12, 0]
];

const rankFilter = (): ExpressionSpecification => ['step', ['zoom'],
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
  12, ['>=', ['get', 'rank'], 0]
];



// Osigurava da prsten bude u smjeru kazaljke na satu (clockwise) za GeoJSON rupu
const signedArea = (ring: Position[]) =>
  ring.reduce((s, [x1, y1], i) => {
    const [x2, y2] = ring[(i + 1) % ring.length];
    return s + (x2 - x1) * (y2 + y1);
  }, 0); // > 0 = clockwise

const ensureClockwise = (r: Position[]) => (signedArea(r) > 0 ? r : [...r].reverse());
const ensureCounterClockwise = (r: Position[]) => (signedArea(r) < 0 ? r : [...r].reverse());


//funkcija koja stvara GeoJSON za masku zemlje, gdje je vanjski prsten svijeta i unutarnji prstenovi su rupe (granice zemlje)
export function createCountryMaskGeoJSON(
  countryGeoJson: Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon
): GeoJSON.FeatureCollection<Polygon> {
  const geom = "geometry" in countryGeoJson ? countryGeoJson.geometry : countryGeoJson;

  const polygons: Position[][][] =
    geom.type === "Polygon" ? [geom.coordinates] : geom.coordinates;

  // Svaki prsten (vanjski prsten svakog poligona) postaje rupa unutar globalnog poligona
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
    type: "FeatureCollection",
    features: [
      {
        type: "Feature",
        properties: {},
        geometry: {
          type: "Polygon",
          coordinates: [worldRing, ...holes],
        },
      },
    ],
  };
}

interface Props { data: FeatureCollection; onSelect: (slug: string) => void }

export default function MapView({ data, onSelect }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);
  const dataRef = useRef(data);
  const onSelectRef = useRef(onSelect);
  dataRef.current = data;
  onSelectRef.current = onSelect;


 

  // init once
  useEffect(() => {
    const map = new maplibregl.Map({
      container: containerRef.current!,
      style: 'https://tiles.openfreemap.org/styles/liberty',   // 
      center: [17.8, 44.0],                                      // [lon, lat]
      zoom: 7, pitch: 55, bearing: -10, maxPitch: 80,
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'bottom-right');


  
    const demTiles = ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'];
const demSource = {
  type: 'raster-dem' as const, encoding: 'terrarium' as const, tileSize: 256, maxzoom: 15,
  tiles: demTiles, attribution: 'Terrain: Mapzen / AWS Open Data',
};



    map.on('load', async () => {
  


      //dodao masku za BiH
const countryFeature =
    bihGeoJson.type === "FeatureCollection" ? bihGeoJson.features[0] : bihGeoJson;
  const maskData = createCountryMaskGeoJSON(
    countryFeature as Feature<Polygon | MultiPolygon>
  );


        map.addSource("country-mask", {
    type: "geojson",
    data: maskData,
  });

  map.addLayer({
    id: "country-mask-fill",
    type: "fill",
    source: "country-mask",
    paint: {
      "fill-color": "#efeae1",
      "fill-opacity": 0.75, // pojačaj na 1.0 ako želiš potpuno sakriti vanjski dio
    },
  });

  map.addSource('country-boundary', {
    type: 'geojson',
    data: countryFeature as Feature,  // koristi isti maskirani GeoJSON za granicu
  });
  map.addLayer({
  id: 'country-boundary-line', type: 'line', source: 'country-boundary',
  paint: { 'line-color': '#475569', 'line-width': 1.5 },
});

  //kraj dijela za masku

  

      // --- terrain (AWS open Terrarium tiles, no key)---
      /*
      map.addSource('dem', demSource);
      map.addSource('dem-hillshade', demSource);
      const firstSymbol = map.getStyle().layers.find(l => l.type === 'symbol')?.id;  // keep labels on top
      map.addLayer({ id: 'hillshade', type: 'hillshade', source: 'dem-hillshade',
        paint: { 'hillshade-exaggeration': 0.45 } }, firstSymbol);
      map.setTerrain({ source: 'dem', exaggeration: 1.3 });
*/
    
      // --- sites, clustered ---
     map.addSource('sites', { type: 'geojson', data: dataRef.current }); 

     map.addLayer({
  id: 'site-points', type: 'circle', source: 'sites',
  filter: ['all',['has','name'],rankFilter()] as unknown as maplibregl.FilterSpecification,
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
    150, 16
  ],
  // Zlatni obrub ako ima 3D model, bijeli inače
  'circle-stroke-color': [
    'case',
    ['to-boolean', ['get', 'hasModel']],
    '#eab308', // zlatna (možeš i '#d97706' ili '#f59e0b')
    '#ffffff'
  ],
  // Malo deblji obrub za mjesta sa 3D modelom da se lakše uoče
  'circle-stroke-width': [
    'case',
    ['to-boolean', ['get', 'hasModel']],
    3.5,
    2
  ],
},
});

     
  

     
        map.addLayer({
  id: 'site-labels', type: 'symbol', source: 'sites', filter: labelFilter,
  layout: {
    'text-field': ['get', 'name'], 'text-font': ['Noto Sans Regular'],
    'text-size': 12, 'text-offset': [0, 1.2], 'text-anchor': 'top',
    'symbol-sort-key': ['*', -1, ['get', 'rank']],   // higher rank wins label collisions
  },
  paint: { 'text-color': '#1e293b', 'text-halo-color': '#fff', 'text-halo-width': 1.5 },
});


      map.on('click', 'site-points', e => {
        const f = e.features![0];
        map.flyTo({ center: (f.geometry as Point).coordinates as [number, number],
          zoom: Math.max(map.getZoom(), 15), pitch: 65, duration: 1800 });
        onSelectRef.current(f.properties!.slug);
      });

      for (const layer of ['clusters', 'site-points']) {
        map.on('mouseenter', layer, () => (map.getCanvas().style.cursor = 'pointer'));
        map.on('mouseleave', layer, () => (map.getCanvas().style.cursor = ''));
      }

      readyRef.current = true;
      (map.getSource('sites') as GeoJSONSource).setData(dataRef.current); // data may have arrived mid-load
    });


    
    return () => { readyRef.current = false; map.remove(); mapRef.current = null; };
  }, []);

  // push new data into the source when filters change
  useEffect(() => {
    if (!readyRef.current) return;
    (mapRef.current?.getSource('sites') as GeoJSONSource | undefined)?.setData(data ?? EMPTY);

  if (data?.features?.length) {
  const ranked = data.features
    .map(f => ({
      name: f.properties?.name,
      rank: Number(f.properties?.rank ?? 0),
      category: f.properties?.category,
    }))
    .sort((a, b) => b.rank - a.rank);

  console.log('Ukupno:', ranked.length, '| rank >= 40:', ranked.filter(x => x.rank >= 40).length);
  console.table(ranked.filter(x => x.rank >= 40));
}
  }, [data]);
  return <div ref={containerRef} className="h-full w-full" />;
}