import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Crosshair, Loader2, MapPin, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ChatButton } from "@/components/chat-button";
import {
  buddiesWithCoords,
  trainersWithCoords,
  cityCoords,
  haversineKm,
  type PinPerson,
} from "@/lib/geo";

/// <reference types="google.maps" />

declare global {
  interface Window {
    google?: typeof google;
    __gbInitMap?: () => void;
  }
}

const SCRIPT_ID = "google-maps-script";
const BROWSER_KEY = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY as
  | string
  | undefined;
const TRACKING_ID = import.meta.env.VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID as
  | string
  | undefined;

type Status = "idle" | "loading" | "ready" | "error";

function loadGoogleMaps(): Promise<void> {
  if (typeof window === "undefined") return Promise.reject(new Error("ssr"));
  if (window.google?.maps?.Map) return Promise.resolve();
  if (!BROWSER_KEY) return Promise.reject(new Error("Maps key missing"));
  return new Promise((resolve, reject) => {
    const existing = document.getElementById(SCRIPT_ID);
    const onReady = () => resolve();
    if (existing) {
      const check = setInterval(() => {
        if (window.google?.maps?.Map) {
          clearInterval(check);
          onReady();
        }
      }, 50);
      setTimeout(() => clearInterval(check), 8000);
      return;
    }
    window.__gbInitMap = onReady;
    const s = document.createElement("script");
    s.id = SCRIPT_ID;
    s.async = true;
    s.src = `https://maps.googleapis.com/maps/api/js?key=${BROWSER_KEY}&loading=async&callback=__gbInitMap${TRACKING_ID ? `&channel=${TRACKING_ID}` : ""}`;
    s.onerror = () => reject(new Error("Failed to load Google Maps"));
    document.head.appendChild(s);
  });
}

const DARK_STYLE: google.maps.MapTypeStyle[] = [
  { elementType: "geometry", stylers: [{ color: "#1a0e0e" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#0a0606" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#a78989" }] },
  { featureType: "road", elementType: "geometry", stylers: [{ color: "#2a1818" }] },
  { featureType: "road", elementType: "geometry.stroke", stylers: [{ color: "#3a2222" }] },
  { featureType: "water", elementType: "geometry", stylers: [{ color: "#0a0606" }] },
  { featureType: "poi", elementType: "labels", stylers: [{ visibility: "off" }] },
  { featureType: "administrative", elementType: "geometry", stylers: [{ color: "#3a2222" }] },
  { featureType: "transit", stylers: [{ visibility: "off" }] },
];

function pinSvg(color: string) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='32' height='44' viewBox='0 0 32 44'>
      <defs><filter id='g' x='-50%' y='-50%' width='200%' height='200%'><feGaussianBlur stdDeviation='3'/></filter></defs>
      <ellipse cx='16' cy='40' rx='8' ry='2.5' fill='${color}' opacity='.35' filter='url(%23g)'/>
      <path d='M16 0c8.8 0 16 7 16 15.6 0 11.4-16 28.4-16 28.4S0 27 0 15.6C0 7 7.2 0 16 0z' fill='${color}' stroke='white' stroke-width='1.5'/>
      <circle cx='16' cy='15' r='6' fill='white'/>
    </svg>`,
  )}`;
}

type Props = {
  defaultCity?: string;
};

export function BuddyMap({ defaultCity = "Delhi" }: Props) {
  const mapRef = useRef<HTMLDivElement | null>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const userMarker = useRef<google.maps.Marker | null>(null);
  const circleRef = useRef<google.maps.Circle | null>(null);
  const infoRef = useRef<google.maps.InfoWindow | null>(null);

  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);
  const [center, setCenter] = useState<{ lat: number; lng: number }>(
    cityCoords[defaultCity] ?? cityCoords.Delhi,
  );
  const [radiusKm, setRadiusKm] = useState(15);
  const [showTrainers, setShowTrainers] = useState(true);
  const [showBuddies, setShowBuddies] = useState(true);
  const [locating, setLocating] = useState(false);
  const [selected, setSelected] = useState<PinPerson | null>(null);

  // All pins (filtered to current center + radius)
  const allPeople: PinPerson[] = useMemo(() => {
    const arr: PinPerson[] = [];
    if (showTrainers) arr.push(...trainersWithCoords);
    if (showBuddies) arr.push(...buddiesWithCoords);
    return arr
      .map((p) => ({ ...p, distanceKm: haversineKm({ lat: p.lat, lng: p.lng }, center) }))
      .filter((p) => (p.distanceKm ?? 0) <= radiusKm)
      .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0));
  }, [center, radiusKm, showTrainers, showBuddies]);

  // Initialise map once
  useEffect(() => {
    let cancelled = false;
    if (!BROWSER_KEY) {
      setStatus("error");
      setError("Maps key not configured");
      return;
    }
    setStatus("loading");
    loadGoogleMaps()
      .then(() => {
        if (cancelled || !mapRef.current || !window.google) return;
        mapInstance.current = new window.google.maps.Map(mapRef.current, {
          center,
          zoom: 11,
          disableDefaultUI: true,
          zoomControl: true,
          styles: DARK_STYLE,
          backgroundColor: "#0a0606",
          gestureHandling: "greedy",
        });
        infoRef.current = new window.google.maps.InfoWindow();
        setStatus("ready");
      })
      .catch((e: Error) => {
        setStatus("error");
        setError(e.message);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Recenter map / circle
  useEffect(() => {
    if (status !== "ready" || !mapInstance.current || !window.google) return;
    mapInstance.current.panTo(center);
    if (circleRef.current) circleRef.current.setMap(null);
    circleRef.current = new window.google.maps.Circle({
      center,
      radius: radiusKm * 1000,
      strokeColor: "#ff3b3b",
      strokeOpacity: 0.6,
      strokeWeight: 1.5,
      fillColor: "#ff3b3b",
      fillOpacity: 0.08,
      map: mapInstance.current,
      clickable: false,
    });
  }, [center, radiusKm, status]);

  // Update markers
  useEffect(() => {
    if (status !== "ready" || !mapInstance.current || !window.google) return;
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
    allPeople.forEach((p) => {
      const marker = new window.google!.maps.Marker({
        position: { lat: p.lat, lng: p.lng },
        map: mapInstance.current,
        icon: {
          url: pinSvg(p.kind === "trainer" ? "#ff3b3b" : "#3b82f6"),
          scaledSize: new window.google!.maps.Size(28, 38),
        },
        title: p.name,
      });
      marker.addListener("click", () => {
        setSelected(p);
        if (infoRef.current && mapInstance.current) {
          const linkHref = p.kind === "trainer" ? `/trainers/${p.slug}` : `/find-buddy/${p.slug}`;
          const subtitle =
            p.kind === "trainer"
              ? `${(p as typeof p & { specialty: string }).specialty} · ${p.city}`
              : `${(p as typeof p & { goal: string }).goal} · ${p.city}`;
          infoRef.current.setContent(
            `<div style="font-family:Hind,sans-serif;color:#111;min-width:180px"><strong style="text-transform:uppercase;font-family:Archivo Black,sans-serif">${p.name}</strong><br/><span style="color:#666;font-size:.8rem">${subtitle}</span><br/><span style="color:#888;font-size:.75rem">${(p.distanceKm ?? 0).toFixed(1)} km away</span><br/><a href="${linkHref}" style="display:inline-block;margin-top:.5rem;color:#ff3b3b;font-weight:700;text-decoration:none">View profile →</a></div>`,
          );
          infoRef.current.open({ map: mapInstance.current, anchor: marker });
        }
      });
      markersRef.current.push(marker);
    });
  }, [allPeople, status]);

  const useMyLocation = () => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Geolocation not supported");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCenter({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setLocating(false);
      },
      () => {
        setError("Location permission denied");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  return (
    <div className="buddy-map-wrap">
      <div className="buddy-map-controls glass-card">
        <div className="bmc-row">
          <button
            type="button"
            className="bmc-chip"
            data-active={showTrainers}
            onClick={() => setShowTrainers((v) => !v)}
          >
            <i style={{ background: "#ff3b3b" }} /> Trainers
          </button>
          <button
            type="button"
            className="bmc-chip"
            data-active={showBuddies}
            onClick={() => setShowBuddies((v) => !v)}
          >
            <i style={{ background: "#3b82f6" }} /> Buddies
          </button>
        </div>
        <div className="bmc-row">
          <label>
            City
            <select
              value={
                Object.keys(cityCoords).find((c) => cityCoords[c].lat === center.lat) ?? defaultCity
              }
              onChange={(e) => setCenter(cityCoords[e.target.value])}
            >
              {Object.keys(cityCoords).map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
        </div>
        <div className="bmc-row">
          <label>
            Radius · <b>{radiusKm} km</b>
            <input
              type="range"
              min={2}
              max={100}
              value={radiusKm}
              onChange={(e) => setRadiusKm(+e.target.value)}
            />
          </label>
        </div>
        <Button variant="neon" size="sm" onClick={useMyLocation} disabled={locating}>
          {locating ? <Loader2 className="animate-spin" size={14} /> : <Crosshair size={14} />} Use
          my location
        </Button>
        <div className="bmc-count">
          <Users size={14} /> <b>{allPeople.length}</b> nearby
        </div>
      </div>

      <div className="buddy-map-frame">
        {status === "error" && (
          <div className="buddy-map-error">
            <MapPin size={28} />
            <p>{error ?? "Map unavailable"}</p>
          </div>
        )}
        {status !== "error" && <div ref={mapRef} className="buddy-map-canvas" />}
        {status === "loading" && (
          <div className="buddy-map-loading">
            <Loader2 className="animate-spin" /> Loading map…
          </div>
        )}
      </div>

      {selected && (
        <div className="buddy-map-side glass-card">
          <p className="eyebrow">
            <MapPin size={12} /> Selected · {(selected.distanceKm ?? 0).toFixed(1)} km away
          </p>
          <h3>{selected.name}</h3>
          <p className="bms-meta">
            {selected.kind === "trainer"
              ? `${selected.specialty} · ${selected.city}`
              : `${selected.goal} · ${selected.level} · ${selected.city}`}
          </p>
          {selected.kind === "trainer" ? (
            <ChatButton to="/trainers/$slug" params={{ slug: selected.slug }} />
          ) : (
            <ChatButton to="/chat/$slug" params={{ slug: selected.slug }} />
          )}
        </div>
      )}
    </div>
  );
}
