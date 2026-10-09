import { useEffect, useMemo, type ReactNode } from "react";
import { Circle, CircleMarker, MapContainer, Polygon, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Zone } from "@/modules/masterdata/hooks/useZones";
import type { DarkStoreRecord } from "@/modules/darkstore/hooks/useStores";

delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;

const CHENNAI: [number, number] = [13.0827, 80.2707];

function Fit({ points }: { points: [number, number][] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length === 0) {
      map.setView(CHENNAI, 11);
      return;
    }
    if (points.length === 1) {
      map.setView(points[0]!, 13);
      return;
    }
    map.fitBounds(points, { padding: [28, 28] });
  }, [map, points]);
  return null;
}

function zonePoint(zone: Zone): [number, number] | null {
  if (zone.center?.lat != null && zone.center.lng != null) return [zone.center.lat, zone.center.lng];
  const first = zone.polygon?.[0];
  if (first) return [first.lat, first.lng];
  return null;
}

export function ZoneMap({
  zones,
  stores,
  focusId,
}: {
  zones: Zone[];
  stores: DarkStoreRecord[];
  focusId?: string | null;
}) {
  const points = useMemo(() => {
    const all: [number, number][] = [];
    for (const zone of zones) {
      const p = zonePoint(zone);
      if (p) all.push(p);
      for (const corner of zone.polygon ?? []) all.push([corner.lat, corner.lng]);
    }
    for (const store of stores) {
      const [lng, lat] = store.location?.coordinates ?? [];
      if (lat != null && lng != null) all.push([lat, lng]);
    }
    return all;
  }, [zones, stores]);

  const focus = zones.find((z) => z.id === focusId);
  const focusPoint = focus ? zonePoint(focus) : null;

  return (
    <MapContainer center={points[0] ?? CHENNAI} zoom={11} style={{ height: 420, width: "100%", borderRadius: 12 }} scrollWheelZoom>
      <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
      <Fit points={focusPoint ? [focusPoint] : points} />
      {stores.flatMap((store) => {
        const [lng, lat] = store.location?.coordinates ?? [];
        if (lat == null || lng == null) return null;
        const radius = Math.max(0.2, store.serviceRadius || 5) * 1000;
        return [
          <Circle key={`${store._id}-radius`} center={[lat, lng]} radius={radius} pathOptions={{ color: "#64748b", weight: 1, fillOpacity: 0.06 }} />,
          <CircleMarker key={`${store._id}-dot`} center={[lat, lng]} radius={7} pathOptions={{ color: "#0f172a", fillColor: "#0f172a", fillOpacity: 0.9 }}>
            <Popup>
              <strong>{store.name}</strong>
              <div>{store.code}</div>
              <div>{store.serviceRadius || 5} km service radius</div>
            </Popup>
          </CircleMarker>,
        ];
      })}
      {zones.flatMap((zone) => {
        const ring = (zone.polygon ?? []).filter((p) => p.lat != null && p.lng != null).map((p) => [p.lat, p.lng] as [number, number]);
        const point = zonePoint(zone);
        const color = zone.color || "#3b82f6";
        const layers: ReactNode[] = [];
        if (ring.length >= 3) {
          layers.push(
            <Polygon key={`${zone.id}-poly`} positions={ring} pathOptions={{ color, weight: focusId === zone.id ? 3 : 2, fillOpacity: 0.25 }}>
              <Popup>
                <strong>{zone.name}</strong>
                <div>{zone.cityName || zone.code || zone.type}</div>
                <div>{zone.status}</div>
              </Popup>
            </Polygon>,
          );
        }
        if (point && ring.length < 3) {
          layers.push(
            <CircleMarker key={`${zone.id}-dot`} center={point} radius={8} pathOptions={{ color, fillColor: color, fillOpacity: 0.85 }}>
              <Popup>
                <strong>{zone.name}</strong>
                <div>{zone.status}</div>
              </Popup>
            </CircleMarker>,
          );
        }
        return layers;
      })}
    </MapContainer>
  );
}
