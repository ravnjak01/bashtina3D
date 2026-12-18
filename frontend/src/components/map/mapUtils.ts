import type {
  Feature,
  MultiPolygon,
  Polygon,
  Position,
} from 'geojson';

/** Izračunava orijentaciju prstena radi ispravnog GeoJSON prikaza rupe. */
function signedArea(ring: Position[]): number {
  return ring.reduce((sum, [x1, y1], index) => {
    const [x2, y2] = ring[(index + 1) % ring.length];
    return sum + (x2 - x1) * (y2 + y1);
  }, 0);
}

function ensureClockwise(ring: Position[]): Position[] {
  return signedArea(ring) > 0 ? ring : [...ring].reverse();
}

function ensureCounterClockwise(ring: Position[]): Position[] {
  return signedArea(ring) < 0 ? ring : [...ring].reverse();
}

/**
 * Kreira poligon koji pokriva svijet, a geometrija BiH predstavlja rupu.
 * Time se može obojiti područje izvan granica BiH bez prekrivanja BiH.
 */
export function createCountryMaskGeoJSON(
  countryGeoJson: Feature<Polygon | MultiPolygon> | Polygon | MultiPolygon
): GeoJSON.FeatureCollection<Polygon> {
  const geometry =
    'geometry' in countryGeoJson
      ? countryGeoJson.geometry
      : countryGeoJson;

  const polygons =
    geometry.type === 'Polygon'
      ? [geometry.coordinates]
      : geometry.coordinates;

  const holes: Position[][] = [];

  for (const polygon of polygons) {
    const outerRing = polygon[0];

    if (outerRing && outerRing.length >= 4) {
      holes.push(ensureClockwise(outerRing));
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
