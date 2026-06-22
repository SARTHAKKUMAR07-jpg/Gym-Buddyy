import { buddies, trainers, type Buddy, type Trainer } from "@/data/trainers";

export const cityCoords: Record<string, { lat: number; lng: number }> = {
  Delhi: { lat: 28.6139, lng: 77.209 },
  Gurugram: { lat: 28.4595, lng: 77.0266 },
  Noida: { lat: 28.5355, lng: 77.391 },
  Mumbai: { lat: 19.076, lng: 72.8777 },
  Bengaluru: { lat: 12.9716, lng: 77.5946 },
  Pune: { lat: 18.5204, lng: 73.8567 },
  Hyderabad: { lat: 17.385, lng: 78.4867 },
  Chandigarh: { lat: 30.7333, lng: 76.7794 },
};

// Deterministic small jitter from slug so positions are stable.
function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return h;
}
function jitter(slug: string, salt: number) {
  const v = Math.sin(hash(slug + salt)) * 10000;
  return (v - Math.floor(v) - 0.5) * 0.06; // ~±3km
}

function cityFromPlace(place: string): string {
  // "Gurugram, HR" → "Gurugram"
  return place.split(",")[0].trim();
}

export type BuddyWithCoords = Buddy & {
  lat: number;
  lng: number;
  kind: "buddy";
  distanceKm?: number;
};
export type TrainerWithCoords = Trainer & {
  lat: number;
  lng: number;
  city: string;
  kind: "trainer";
  distanceKm?: number;
};
export type PinPerson = BuddyWithCoords | TrainerWithCoords;

export const buddiesWithCoords: BuddyWithCoords[] = buddies.map((b) => {
  const c = cityCoords[b.city] ?? { lat: 20.5937, lng: 78.9629 };
  return { ...b, lat: c.lat + jitter(b.slug, 1), lng: c.lng + jitter(b.slug, 2), kind: "buddy" };
});

export const trainersWithCoords: TrainerWithCoords[] = trainers.map((t) => {
  const city = cityFromPlace(t.place);
  const c = cityCoords[city] ?? { lat: 20.5937, lng: 78.9629 };
  return {
    ...t,
    city,
    lat: c.lat + jitter(t.slug, 3),
    lng: c.lng + jitter(t.slug, 4),
    kind: "trainer",
  };
});

export function haversineKm(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const x = Math.sin(dLat / 2) ** 2 + Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * R * Math.asin(Math.sqrt(x));
}
