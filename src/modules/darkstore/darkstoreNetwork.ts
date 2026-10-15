/** One main dark store every 5 km, with 9 container stores under it. */
export const DARKSTORE_SPACING_KM = 5;
export const STALLS_PER_DARKSTORE = 9;

export interface StorePoint {
  id: string;
  code: string;
  name: string;
  lat: number;
  lng: number;
}

export function haversineKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function nearestDarkStore(
  lat: number,
  lng: number,
  stores: StorePoint[],
  excludeId?: string,
): { store: StorePoint; distanceKm: number } | null {
  let best: { store: StorePoint; distanceKm: number } | null = null;
  for (const store of stores) {
    if (excludeId && store.id === excludeId) continue;
    if (!Number.isFinite(store.lat) || !Number.isFinite(store.lng)) continue;
    const distanceKm = haversineKm(lat, lng, store.lat, store.lng);
    if (!best || distanceKm < best.distanceKm) best = { store, distanceKm };
  }
  return best;
}

/** Null when the pin is at least 5 km from every other dark store. */
export function spacingError(lat: number, lng: number, stores: StorePoint[], excludeId?: string): string | null {
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180 || (lat === 0 && lng === 0)) {
    return "Enter a real latitude and longitude.";
  }
  const nearest = nearestDarkStore(lat, lng, stores, excludeId);
  if (!nearest || nearest.distanceKm >= DARKSTORE_SPACING_KM) return null;
  const km = (Math.round(nearest.distanceKm * 100) / 100).toFixed(2);
  return `${nearest.store.code} (${nearest.store.name}) is ${km} km away. Dark stores must be at least ${DARKSTORE_SPACING_KM} km apart.`;
}
