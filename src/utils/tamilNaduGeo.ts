import {TAMIL_NADU_BOUNDARY_COORDS} from '../data/tamilNaduData';
import {TamilNaduDistrict} from '../types/supplyChain';

// Geographic bounding box strictly enclosing Tamil Nadu, India
const MIN_LAT = 7.95;
const MAX_LAT = 13.65;
const MIN_LNG = 76.10;
const MAX_LNG = 80.50;

export const MAP_VIEWBOX_WIDTH = 560;
export const MAP_VIEWBOX_HEIGHT = 680;
const PAD_X = 44;
const PAD_Y = 38;

export function projectTamilNaduPoint(lat: number, lng: number): {x: number; y: number} {
  const usableW = MAP_VIEWBOX_WIDTH - PAD_X * 2;
  const usableH = MAP_VIEWBOX_HEIGHT - PAD_Y * 2;

  const normX = (lng - MIN_LNG) / (MAX_LNG - MIN_LNG);
  const normY = 1 - (lat - MIN_LAT) / (MAX_LAT - MIN_LAT);

  return {
    x: Number((PAD_X + normX * usableW).toFixed(2)),
    y: Number((PAD_Y + normY * usableH).toFixed(2)),
  };
}

export function getTamilNaduBoundarySvgPath(): string {
  if (TAMIL_NADU_BOUNDARY_COORDS.length === 0) return '';
  const points = TAMIL_NADU_BOUNDARY_COORDS.map(([lat, lng]) => projectTamilNaduPoint(lat, lng));
  return (
    points
      .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
      .join(' ') + ' Z'
  );
}

// Haversine great-circle distance in km multiplied by a fixed simulated corridor factor (1.22x)
// Explicitly an estimated distance, not live road routing.
export function estimateRegionalDistanceKm(
  origin: Pick<TamilNaduDistrict, 'lat' | 'lng'>,
  destination: Pick<TamilNaduDistrict, 'lat' | 'lng'>
): number {
  if (origin.lat === destination.lat && origin.lng === destination.lng) return 0;

  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(destination.lat - origin.lat);
  const dLng = toRad(destination.lng - origin.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(origin.lat)) *
      Math.cos(toRad(destination.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const straightLineKm = earthRadiusKm * c;
  const simulatedCorridorFactor = 1.22;

  return Math.round(straightLineKm * simulatedCorridorFactor);
}
