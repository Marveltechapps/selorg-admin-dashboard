import { useMemo } from "react";
import { CircleMarker, MapContainer, Polyline, Popup, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export interface TrailPoint {
  latitude: number;
  longitude: number;
  recordedAt: string | null;
}

const DEFAULT_CENTER: [number, number] = [13.0827, 80.2707];

/** GPS breadcrumb trail; `points` are newest-first, as the API returns them. */
export function RiderTrailMap({ points, height = 360 }: { points: TrailPoint[]; height?: number }) {
  const path = useMemo<[number, number][]>(
    () => [...points].reverse().map((p) => [p.latitude, p.longitude]),
    [points],
  );
  const latest = points[0];
  const first = points[points.length - 1];
  const center: [number, number] = latest ? [latest.latitude, latest.longitude] : DEFAULT_CENTER;

  return (
    <MapContainer
      key={`${center[0]}-${center[1]}-${points.length}`}
      center={center}
      zoom={14}
      style={{ height, width: "100%", borderRadius: 12 }}
      scrollWheelZoom
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {path.length > 1 ? <Polyline positions={path} pathOptions={{ color: "#16a34a", weight: 4, opacity: 0.8 }} /> : null}
      {first && first !== latest ? (
        <CircleMarker center={[first.latitude, first.longitude]} radius={6} pathOptions={{ color: "#64748b", fillOpacity: 1 }}>
          <Popup>Start · {first.recordedAt ? new Date(first.recordedAt).toLocaleString("en-IN") : "—"}</Popup>
        </CircleMarker>
      ) : null}
      {latest ? (
        <CircleMarker center={[latest.latitude, latest.longitude]} radius={8} pathOptions={{ color: "#16a34a", fillColor: "#16a34a", fillOpacity: 1 }}>
          <Popup>Latest · {latest.recordedAt ? new Date(latest.recordedAt).toLocaleString("en-IN") : "—"}</Popup>
        </CircleMarker>
      ) : null}
    </MapContainer>
  );
}
