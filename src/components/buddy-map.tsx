import { useEffect, useMemo, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { buddies, type Buddy } from "@/data/trainers";
import "leaflet/dist/leaflet.css";

// ---- Lazy-loaded Leaflet (SSR safe) ----
type LeafletModule = typeof import("leaflet");
type ReactLeafletModule = typeof import("react-leaflet");

let _L: LeafletModule | null = null;
let _RL: ReactLeafletModule | null = null;

async function loadLeaflet() {
  if (_L && _RL) return { L: _L, RL: _RL };
  const [L, RL] = await Promise.all([import("leaflet"), import("react-leaflet")]);
  _L = L;
  _RL = RL;

  // Fix default marker icon paths for bundlers
  delete (L.Icon.Default.prototype as any)._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
    iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
    shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  });

  return { L, RL };
}

// ---- Precise coordinates for each buddy ----
const buddyCoords: Record<string, { lat: number; lng: number }> = {
  "aditya-malhotra": { lat: 28.4595, lng: 77.0266 },   // Gurugram
  "simran-kaur":     { lat: 30.7333, lng: 76.7794 },   // Chandigarh
  "karthik-iyer":    { lat: 12.9716, lng: 77.5946 },   // Bengaluru
  "ritika-sen":      { lat: 19.0596, lng: 72.8295 },   // Mumbai – Bandra West
  "devansh-roy":     { lat: 28.5494, lng: 77.2001 },   // Delhi – Hauz Khas
  "ayesha-khan":     { lat: 17.4325, lng: 78.4076 },   // Hyderabad – Jubilee Hills
  "yuvraj-patel":    { lat: 18.5362, lng: 73.8939 },   // Pune – Koregaon Park
  "tanya-gupta":     { lat: 28.5706, lng: 77.3215 },   // Noida – Sector 18
  "aman-verma":      { lat: 19.0620, lng: 72.8350 },   // Mumbai – Bandra West (slightly offset)
};

type BuddyPin = Buddy & { lat: number; lng: number };

// ---- Component to auto-fit bounds ----
function FitBounds({ pins, L }: { pins: BuddyPin[]; L: LeafletModule }) {
  // We need useMap from react-leaflet, but we import it dynamically.
  // This component is only rendered after modules are loaded so we
  // access useMap via the cached _RL reference.
  const useMap = _RL!.useMap;
  const map = useMap();

  useEffect(() => {
    if (pins.length === 0) return;
    const bounds = L.latLngBounds(pins.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 14, animate: true });
  }, [pins, L, map]);

  return null;
}

export function BuddyMap() {
  const [ready, setReady] = useState(false);
  const [modules, setModules] = useState<{ L: LeafletModule; RL: ReactLeafletModule } | null>(null);

  // Load Leaflet dynamically
  useEffect(() => {
    loadLeaflet().then((m) => {
      setModules(m);
      setReady(true);
    });
  }, []);

  // Build pins from the buddies array – only those with known coordinates
  const pins: BuddyPin[] = useMemo(() => {
    return buddies
      .filter((b) => buddyCoords[b.slug])
      .map((b) => ({
        ...b,
        lat: buddyCoords[b.slug].lat,
        lng: buddyCoords[b.slug].lng,
      }));
  }, []);

  // Build custom marker icon once Leaflet is loaded
  const markerIcon = useMemo(() => {
    if (!modules) return undefined;
    return new modules.L.DivIcon({
      className: "leaflet-buddy-pin",
      html: `<div style="
        width:36px;height:36px;border-radius:50%;
        background:linear-gradient(135deg,#ff3b3b,#ff6b3b);
        border:3px solid white;
        box-shadow:0 2px 12px rgba(255,59,59,.55);
        display:flex;align-items:center;justify-content:center;
      "><svg xmlns='http://www.w3.org/2000/svg' width='18' height='18' fill='white' viewBox='0 0 24 24'><path d='M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z'/></svg></div>`,
      iconSize: [36, 36],
      iconAnchor: [18, 36],
      popupAnchor: [0, -36],
    });
  }, [modules]);

  // ---- Loading state ----
  if (!ready || !modules) {
    return (
      <div className="buddy-map-wrap">
        <div
          className="buddy-map-frame"
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: 500,
            background: "rgba(10,6,6,.8)",
            borderRadius: "1.5rem",
          }}
        >
          <Loader2 className="animate-spin text-primary" size={32} />
          <span className="ml-3 text-muted-foreground">Loading map…</span>
        </div>
      </div>
    );
  }

  const { MapContainer, TileLayer, Marker, Popup } = modules.RL;

  // Default center (India center – will be overridden by fitBounds)
  const defaultCenter: [number, number] = [22.5, 78.5];

  return (
    <div className="buddy-map-wrap">
      <div className="buddy-map-frame" style={{ borderRadius: "1.5rem", overflow: "hidden" }}>
        <MapContainer
          center={defaultCenter}
          zoom={5}
          scrollWheelZoom={true}
          zoomControl={true}
          dragging={true}
          style={{ height: "520px", width: "100%", background: "#0a0606" }}
        >
          {/* Dark CARTO tiles */}
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />

          {/* Auto-fit all markers */}
          <FitBounds pins={pins} L={modules.L} />

          {/* One marker per buddy */}
          {pins.map((buddy) => (
            <Marker key={buddy.slug} position={[buddy.lat, buddy.lng]} icon={markerIcon}>
              <Popup>
                <div style={{ fontFamily: "Hind, sans-serif", minWidth: 220, padding: 6 }}>
                  {/* Avatar + Name */}
                  <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                    <div
                      style={{
                        width: 52,
                        height: 52,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg,#ff3b3b,#ff6b3b)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        color: "white",
                        fontWeight: 800,
                        fontSize: 18,
                        fontFamily: "Archivo Black, sans-serif",
                        flexShrink: 0,
                      }}
                    >
                      {buddy.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <div>
                      <strong style={{ display: "block", fontSize: 15, letterSpacing: "0.02em" }}>
                        {buddy.name}
                      </strong>
                      <span style={{ color: "#a78989", fontSize: 12 }}>
                        {buddy.age} yrs · {buddy.gender}
                      </span>
                    </div>
                  </div>

                  {/* Details */}
                  <div style={{ fontSize: 12, lineHeight: 1.7, color: "#ccc" }}>
                    <p style={{ margin: "2px 0" }}>
                      🎯 <strong style={{ color: "#ff3b3b" }}>{buddy.goal}</strong>
                    </p>
                    <p style={{ margin: "2px 0" }}>
                      📍 {buddy.gym}, {buddy.city}
                    </p>
                    <p style={{ margin: "2px 0" }}>
                      🏋️ {buddy.level}
                    </p>
                  </div>

                  {/* View Profile */}
                  <a
                    href={`/find-buddy/${buddy.slug}`}
                    style={{
                      display: "inline-block",
                      marginTop: 12,
                      padding: "8px 20px",
                      background: "linear-gradient(135deg,#ff3b3b,#b91c1c)",
                      color: "white",
                      borderRadius: 10,
                      fontWeight: 700,
                      fontSize: 12,
                      textDecoration: "none",
                      textAlign: "center",
                      width: "100%",
                      boxSizing: "border-box",
                      letterSpacing: "0.04em",
                      textTransform: "uppercase" as const,
                    }}
                  >
                    View Profile
                  </a>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
