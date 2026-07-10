// localStorage-backed mock user state for the demo platform.
// In Phase 2 we'll swap these for Supabase queries.

export type ActivePlan = {
  slug: string;
  name: string;
  price: string;
  trainer: string;
  enrolledAt: string;
};

export type Booking = {
  trainerSlug: string;
  trainerName: string;
  trainerImage: string;
  tier: string;
  price: string;
  slot: string;
  bookedAt: string;
};

export type BuddyConnection = {
  slug: string;
  name: string;
  city: string;
  goal: string;
  status: "pending" | "accepted";
  requestedAt: string;
};

export type ChallengeProgress = {
  slug: string;
  startedAt: string;
  checkins: number[]; // day numbers
};

const KEYS = {
  plans: "gb.plans",
  bookings: "gb.bookings",
  buddies: "gb.buddies",
  challenges: "gb.challenges",
  badges: "gb.badges",
} as const;

const isBrowser = () => typeof window !== "undefined";

function read<T>(key: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write<T>(key: string, value: T) {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new CustomEvent("gb:store", { detail: { key } }));
  } catch {
    // ignore quota errors
  }
}

export const userStore = {
  getPlans: () => read<ActivePlan[]>(KEYS.plans, []),
  addPlan: (plan: ActivePlan) => {
    const list = userStore.getPlans().filter((p) => p.slug !== plan.slug);
    list.unshift(plan);
    write(KEYS.plans, list);
  },

  getBookings: () => read<Booking[]>(KEYS.bookings, []),
  addBooking: (b: Booking) => {
    const list = userStore.getBookings();
    list.unshift(b);
    write(KEYS.bookings, list);
  },

  getBuddies: () => read<BuddyConnection[]>(KEYS.buddies, []),
  addBuddy: (b: BuddyConnection) => {
    const list = userStore.getBuddies().filter((x) => x.slug !== b.slug);
    list.unshift(b);
    write(KEYS.buddies, list);
  },
  acceptBuddy: (slug: string) => {
    const list = userStore
      .getBuddies()
      .map((b) => (b.slug === slug ? { ...b, status: "accepted" as const } : b));
    write(KEYS.buddies, list);
  },

  getChallenge: (slug: string): ChallengeProgress | null => {
    const list = read<ChallengeProgress[]>(KEYS.challenges, []);
    return list.find((c) => c.slug === slug) ?? null;
  },
  getChallenges: () => read<ChallengeProgress[]>(KEYS.challenges, []),
  checkInChallenge: (slug: string, day: number) => {
    const list = read<ChallengeProgress[]>(KEYS.challenges, []);
    const existing = list.find((c) => c.slug === slug);
    if (existing) {
      if (!existing.checkins.includes(day)) existing.checkins.push(day);
    } else {
      list.push({ slug, startedAt: new Date().toISOString(), checkins: [day] });
    }
    write(KEYS.challenges, list);
  },

  getBadges: () => read<string[]>(KEYS.badges, []),
  awardBadge: (badge: string) => {
    const list = userStore.getBadges();
    if (!list.includes(badge)) {
      list.push(badge);
      write(KEYS.badges, list);
    }
  },
  clearAll: () => {
    if (!isBrowser()) return;
    Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
    window.dispatchEvent(new CustomEvent("gb:store", { detail: { key: "all" } }));
  },
};

import { useEffect, useState } from "react";

export function useStoreVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const handler = () => setV((x) => x + 1);
    window.addEventListener("gb:store", handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener("gb:store", handler);
      window.removeEventListener("storage", handler);
    };
  }, []);
  return v;
}
