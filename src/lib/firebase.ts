import { initializeApp, getApps, getApp, deleteApp } from "firebase/app";
import { getAuth, onAuthStateChanged, User, createUserWithEmailAndPassword, signInWithEmailAndPassword, updatePassword, signOut as authSignOut } from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  arrayUnion,
  deleteDoc,
} from "firebase/firestore";

export type AppRole = "user" | "trainer" | "admin";

export interface DashboardPlan {
  slug: string;
  name: string;
  price: string;
  trainer: string;
  enrolledAt: string;
}

export interface UserDashboard {
  workoutsLogged: number;
  caloriesBurned: number;
  activeStreak: number;
  badges: string[];
  activePlans: DashboardPlan[];
  lastCheckIn?: string;
}

export interface EventItem {
  id: string;
  title: string;
  description: string;
  image: string;
  category: string;
  location: string;
  date: string;
  time: string;
  rewardPoints: number;
  difficulty: string;
  status: "upcoming" | "active" | "completed";
  participants: string[];
  created_at: string;
  rules?: string[];
  benefits?: string[];
}

export interface JoinedEventItem extends EventItem {
  joined_at: string;
  rewarded?: boolean;
  awarded_at?: string | null;
  progress?: number;
  daysRemaining?: number;
}

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "dummy-api-key-placeholder",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "dummy-auth-domain-placeholder",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "dummy-project-id",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "dummy-storage-bucket",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "dummy-sender-id",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "dummy-app-id",
};

// Log warning if config values are not set
if (!import.meta.env.VITE_FIREBASE_API_KEY) {
  console.warn(
    "Firebase configuration environment variables are missing. Using mock/placeholder values.",
  );
}

const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);

export { app, auth, db };

/**
 * Resolves with the current authenticated user once Firebase Auth initializes.
 */
export function getCurrentUser(): Promise<User | null> {
  return new Promise((resolve) => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      unsubscribe();
      resolve(user);
    });
  });
}

/**
 * Fetches the user profile from Firestore.
 */
export async function getProfile(uid: string) {
  try {
    const docRef = doc(db, "profiles", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch (error) {
    console.error("Error fetching profile from Firestore:", error);
  }
  return null;
}

/**
 * Updates/Sets the user profile in Firestore.
 */
export async function updateProfile(uid: string, data: any) {
  const docRef = doc(db, "profiles", uid);
  await setDoc(docRef, data, { merge: true });
}

/**
 * Ensures a user profile exists in Firestore. Creates one if missing.
 * Used on signup and first login to initialize the profile document.
 */
export async function ensureUserProfile(user: User): Promise<void> {
  try {
    const docRef = doc(db, "profiles", user.uid);
    const docSnap = await getDoc(docRef);
    
    // If profile doesn't exist, create it with Firebase auth data
    if (!docSnap.exists()) {
      await setDoc(docRef, {
        display_name: user.displayName || user.email?.split("@")[0] || "Athlete",
        email: user.email || "",
        avatar_url: user.photoURL || null,
        city: null,
        bio: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error("Error ensuring user profile exists:", error);
  }
}

/**
 * Creates or updates the user document in the "users" collection with base data.
 */
export async function syncUserDocument(user: User, provider: "Google" | "Email", nameFallback?: string): Promise<void> {
  try {
    const docRef = doc(db, "users", user.uid);
    const docSnap = await getDoc(docRef);
    
    const now = serverTimestamp();
    const dataToSet: any = {
      name: user.displayName || nameFallback || "",
      email: user.email || "",
      role: "user",
      photoURL: user.photoURL || "",
      provider: provider,
      lastLoginAt: now,
    };

    if (!docSnap.exists() || !docSnap.data()?.createdAt) {
      dataToSet.createdAt = now;
    }
    
    await setDoc(docRef, dataToSet, { merge: true });
  } catch (error) {
    console.error("Error syncing user document:", error);
  }
}

/**
 * Fetches user roles from Firestore and formats them to match original database return structure.
 */
export async function getUserRoles(uid: string): Promise<{ role: AppRole }[]> {
  try {
    const docRef = doc(db, "user_roles", uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      const data = docSnap.data();
      const roles: AppRole[] = data.roles || [];
      return roles.map((role) => ({ role }));
    }
  } catch (error) {
    console.error("Error fetching roles from Firestore:", error);
  }
  return [];
}

/**
 * Appends/Upserts a user role in Firestore.
 */
export async function upsertUserRole(uid: string, role: AppRole): Promise<void> {
  const docRef = doc(db, "user_roles", uid);
  const docSnap = await getDoc(docRef).catch(() => null);
  let roles: AppRole[] = [role];
  if (docSnap && docSnap.exists()) {
    const existingRoles = docSnap.data().roles || [];
    if (!existingRoles.includes(role)) {
      roles = [...existingRoles, role];
    } else {
      roles = existingRoles;
    }
  }
  await setDoc(docRef, { roles }, { merge: true });
}
export async function logUserActivity(
  uid: string,
  email: string,
  userName: string,
  action: string,
  details: string,
  status: string,
  challengeName?: string,
  dayNumber?: number,
) {
  try {
    await addDoc(collection(db, "activity_logs"), {
      uid,
      email,
      userName,
      action,
      details,
      status,
      challengeName: challengeName || null,
      dayNumber: dayNumber || null,
      time: serverTimestamp(),
    });
  } catch (error) {
    console.error("Activity log failed:", error);
  }
}

export const SAMPLE_EVENTS: EventItem[] = [
  {
    id: "delhi-marathon-2026",
    title: "Delhi Marathon 2026",
    description: "Run through the heart of Delhi and push your endurance with like-minded athletes. Connect with pacing groups and hit your target splits.",
    image: "/images/events/delhi_marathon.jpg",
    category: "Running",
    location: "India Gate, Delhi",
    date: "2026-11-24",
    time: "06:00 AM",
    rewardPoints: 250,
    difficulty: "Advanced",
    status: "upcoming",
    participants: [],
    created_at: new Date().toISOString(),
    rules: [
      "Must display chest number at all times.",
      "Stay strictly on the designated race path.",
      "Self-timing chips are mandatory.",
    ],
    benefits: [
      "Access to premium pacing groups.",
      "Exclusive finisher medal and tee.",
      "Free post-race physio review.",
    ],
  },
  {
    id: "push-up-challenge",
    title: "Push-up Challenge",
    description: "Build upper body strength with a daily push-up target that grows every week. Submit video checks to keep your streak active.",
    image: "/images/events/pushup.jpg",
    category: "Strength",
    location: "Home & Gym",
    date: "2026-07-15",
    time: "Anytime",
    rewardPoints: 150,
    difficulty: "Intermediate",
    status: "upcoming",
    participants: [],
    created_at: new Date().toISOString(),
    rules: [
      "Perform full range of motion (chest to floor).",
      "Log counts daily before midnight.",
      "Provide weekly form check snippets.",
    ],
    benefits: [
      "Increase upper body volume.",
      "Develop solid push-up endurance.",
      "Unlock daily badge achievements.",
    ],
  },
  {
    id: "running-challenge",
    title: "Running Challenge",
    description: "Kickstart your day with a refreshing running program and a focused local training group. Log runs via Strava or local tracking.",
    image: "/images/events/run_5k.jpg",
    category: "Running",
    location: "Lodi Gardens, Delhi",
    date: "2026-07-20",
    time: "06:30 AM",
    rewardPoints: 50,
    difficulty: "Beginner",
    status: "upcoming",
    participants: [],
    created_at: new Date().toISOString(),
    rules: [
      "Log running distance using verified GPS apps.",
      "Maintain active communication in pacing threads.",
    ],
    benefits: [
      "Cardiovascular system conditioning.",
      "Meet pacing buddies in your area.",
    ],
  },
  {
    id: "yoga-wellness-challenge",
    title: "Yoga Wellness Challenge",
    description: "Find balance with guided yoga sessions, breathing practices, and recovery rituals in the heart of Delhi.",
    image: "/images/events/yoga.jpg",
    category: "Flexibility",
    location: "Connaught Place, Delhi",
    date: "2026-07-18",
    time: "08:00 AM",
    rewardPoints: 100,
    difficulty: "All Levels",
    status: "upcoming",
    participants: [],
    created_at: new Date().toISOString(),
    rules: [
      "Arrive with your own yoga mat.",
      "No electronics allowed during active sessions.",
    ],
    benefits: [
      "Decompress mind and body.",
      "Improve range of motion and core stability.",
    ],
  },
  {
    id: "deadlift-challenge",
    title: "Deadlift Challenge",
    description: "Test your strength in a coach-led deadlift challenge with expert form coaching and premium barbell setups.",
    image: "/images/events/deadlift.jpg",
    category: "Strength",
    location: "DLF Cyber City Gym",
    date: "2026-08-03",
    time: "05:00 PM",
    rewardPoints: 300,
    difficulty: "Advanced",
    status: "upcoming",
    participants: [],
    created_at: new Date().toISOString(),
    rules: [
      "Use certified competition bars only.",
      "Follow standard lockout commands from judges.",
    ],
    benefits: [
      "Test your max deadlift safely.",
      "Get hands-on form breakdown from certified coaches.",
    ],
  },
  {
    id: "cycling-challenge",
    title: "Cycling Challenge",
    description: "Ride through scenic routes, increase distance weekly, and score bonus points with your city crew.",
    image: "/images/events/cycling.jpg",
    category: "Endurance",
    location: "NH8 Cycling Track",
    date: "2026-08-10",
    time: "07:00 AM",
    rewardPoints: 180,
    difficulty: "Intermediate",
    status: "upcoming",
    participants: [],
    created_at: new Date().toISOString(),
    rules: [
      "Helmets and safety gear are strictly mandatory.",
      "Log segments via Strava link.",
    ],
    benefits: [
      "Improve leg stamina and aerobic volume.",
      "Group drafting runs on the track.",
    ],
  },
];

// -------- Dashboard helpers --------
/** Returns a reference to the user's dashboard document */
export const getUserDashboardRef = (uid: string) => doc(db, "dashboards", uid);
export const getUserChallengesCollection = (uid: string) => collection(db, "users", uid, "challenges");
export const getUserChallengeMetaRef = (uid: string) => doc(db, "users", uid, "challengeMeta", "meta");
export const getUserBuddiesCollection = (uid: string) => collection(db, "users", uid, "buddies");

/** Ensures a dashboard document exists with default values */
export const initializeUserDashboard = async (uid: string) => {
  const ref = getUserDashboardRef(uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      workoutsLogged: 0,
      caloriesBurned: 0,
      activeStreak: 0,
      badges: [],
      activePlans: [],
      lastCheckIn: null,
    });
  }
};

/** Ensures a per-user challenge space exists to avoid shared documents. */
export const initializeUserChallengeSpace = async (uid: string) => {
  const ref = getUserChallengeMetaRef(uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      initializedAt: serverTimestamp(),
    });
  }
};

/** 
 * Comprehensive user initialization.
 * This creates the unique user container in Firestore.
 */
export const initializeUserAccount = async (uid: string) => {
  await Promise.all([
    initializeUserDashboard(uid),
    initializeUserChallengeSpace(uid),
  ]);
};

export const incrementUserWorkoutLogged = async (uid: string) => {
  const ref = getUserDashboardRef(uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await initializeUserDashboard(uid);
  }
  const current = snap.data() ?? {};
  await setDoc(
    ref,
    {
      workoutsLogged: (current.workoutsLogged ?? 0) + 1,
    },
    { merge: true },
  );
};

export const updateUserDashboardWorkout = async (
  uid: string,
  calories: number,
  checkedInDate: string,
) => {
  const ref = getUserDashboardRef(uid);
  const snapshot = await getDoc(ref);
  if (!snapshot.exists()) {
    await initializeUserDashboard(uid);
  }

  const data = snapshot.data() ?? {};
  const previousDate = typeof data.lastCheckIn === "string" ? data.lastCheckIn : null;
  const streak = typeof data.activeStreak === "number" ? data.activeStreak : 0;
  const consecutive = areDatesConsecutive(previousDate, checkedInDate);
  const sameDay = previousDate === checkedInDate;
  const updatedStreak = previousDate
    ? sameDay
      ? streak
      : consecutive
        ? streak + 1
        : 1
    : 1;

  await setDoc(
    ref,
    {
      workoutsLogged: (data.workoutsLogged ?? 0) + 1,
      caloriesBurned: (data.caloriesBurned ?? 0) + calories,
      activeStreak: updatedStreak,
      lastCheckIn: checkedInDate,
    },
    { merge: true },
  );
};

export const addUserBadge = async (uid: string, badge: string) => {
  const ref = getUserDashboardRef(uid);
  await setDoc(
    ref,
    {
      badges: arrayUnion(badge),
    },
    { merge: true },
  );
};

export const addUserActivePlan = async (uid: string, plan: DashboardPlan) => {
  const ref = getUserDashboardRef(uid);
  await setDoc(
    ref,
    {
      activePlans: arrayUnion(plan),
    },
    { merge: true },
  );
};

export const checkInUserChallenge = async (
  uid: string,
  eventId: string,
  day: number,
  totalDays: number,
  title: string,
  rewardPoints: number,
) => {
  const challengeRef = doc(getUserChallengesCollection(uid), eventId);
  const challengeSnap = await getDoc(challengeRef);
  const checkins: number[] = [];
  let existingData: any = {};

  if (challengeSnap.exists()) {
    existingData = challengeSnap.data();
    if (Array.isArray(existingData.checkins)) {
      checkins.push(...existingData.checkins);
    }
    if (checkins.includes(day)) {
      return;
    }
  }

  const updatedCheckins = [...new Set([...checkins, day])].sort((a, b) => a - b);
  const progress = Math.round((updatedCheckins.length / totalDays) * 100);
  const status = updatedCheckins.length >= totalDays ? "Completed" : "Active";

  await setDoc(
    challengeRef,
    {
      userId: uid,
      eventId,
      title: existingData.title || title,
      progress,
      checkins: updatedCheckins,
      startDate: existingData.startDate || new Date().toISOString().split("T")[0],
      rewardPoints: typeof existingData.rewardPoints === "number" ? existingData.rewardPoints : rewardPoints,
      status,
      joined_at: existingData.joined_at || new Date().toISOString(),
    },
    { merge: true },
  );
};

const areDatesConsecutive = (previousDate: string | null, currentDate: string): boolean => {
  if (!previousDate) return false;
  const prev = new Date(previousDate);
  const curr = new Date(currentDate);
  if (Number.isNaN(prev.getTime()) || Number.isNaN(curr.getTime())) return false;
  const diffDays = Math.round((curr.getTime() - prev.getTime()) / (1000 * 60 * 60 * 24));
  return diffDays === 1;
};

export async function ensureSampleEvents(): Promise<void> {
  try {
    const eventsRef = collection(db, "events");
    const writes = SAMPLE_EVENTS.map((event) =>
      setDoc(doc(db, "events", event.id), { ...event }, { merge: true }),
    );
    await Promise.all(writes);
  } catch (error) {
    console.error("Failed to create sample events:", error);
  }
}

export async function joinEvent(uid: string, event: EventItem): Promise<void> {
  try {
    const joinedRef = doc(db, "users", uid, "joined_events", event.id);
    await setDoc(joinedRef, {
      ...event,
      joined_at: new Date().toISOString(),
      rewarded: false,
    });
  } catch (error) {
    console.error("Failed to join event:", error);
    throw error;
  }
}

export async function markCompletedJoinedEvents(
  uid: string,
  events: JoinedEventItem[],
): Promise<void> {
  try {
    const now = new Date();
    const updates = events
      .filter((event) => {
        const eventDate = new Date(event.date);
        return eventDate.toString() !== "Invalid Date" && now > eventDate && !event.rewarded;
      })
      .map((event) =>
        setDoc(
          doc(db, "users", uid, "joined_events", event.id),
          {
            rewarded: true,
            awarded_at: new Date().toISOString(),
            status: "completed",
          },
          { merge: true },
        ),
      );
    await Promise.all(updates);
  } catch (error) {
    console.error("Failed to mark completed joined events:", error);
  }
}

export interface UserChallenge {
  id: string;
  userId: string;
  eventId: string;
  title: string;
  progress: number;
  startDate: string;
  rewardPoints: number;
  status: string;
}

export async function joinChallenge(uid: string, event: EventItem): Promise<void> {
  try {
    const joinedRef = doc(getUserChallengesCollection(uid), event.id);
    await setDoc(joinedRef, {
      userId: uid,
      eventId: event.id,
      title: event.title,
      progress: 0,
      checkins: [],
      startDate: new Date().toISOString().split("T")[0],
      rewardPoints: event.rewardPoints,
      status: "Active",
      joined_at: new Date().toISOString(),
    });

    // Determine specific challenge type for logging
    let action = "Joined Community Challenge";
    if (event.title.includes("7-Day")) action = "Accepted 7-Day Challenge";
    else if (event.title.includes("14-Day")) action = "Accepted 14-Day Challenge";
    else if (event.title.includes("21-Day")) action = "Accepted 21-Day Challenge";

    const profile = await getProfile(uid);
    await logUserActivity(
      uid,
      profile?.email || "",
      profile?.display_name || "Athlete",
      action,
      `Joined ${event.title}`,
      "Active",
      event.title,
    );
  } catch (error) {
    console.error("Failed to join challenge:", error);
    throw error;
  }
}

export async function getChallengeProgress(uid: string, slug: string) {
  if (!uid) return null;
  try {
    const docRef = doc(db, "users", uid, "challenges", slug);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data();
    }
  } catch (error) {
    console.error("Error fetching challenge progress:", error);
  }
  return null;
}

export async function addBuddyToFirestore(uid: string, buddy: any) {
  try {
    const buddyRef = doc(getUserBuddiesCollection(uid), buddy.slug);
    await setDoc(buddyRef, {
      ...buddy,
      requestedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to add buddy:", error);
  }
}

export async function acceptBuddyInFirestore(uid: string, buddySlug: string) {
  try {
    const buddyRef = doc(getUserBuddiesCollection(uid), buddySlug);
    await setDoc(buddyRef, { status: "accepted" }, { merge: true });
  } catch (error) {
    console.error("Failed to accept buddy:", error);
  }
}

export interface TrainerProfile {
  id: string;
  name: string;
  email: string;
  specialization: string;
  imageUrl: string;
  experience: string;
  city: string;
  rating: string;
  availability: "Available" | "Busy" | "Waitlist";
  status: "VERIFIED" | "Pending";
}

export async function ensureSampleTrainers(): Promise<void> {
  try {
    const seedRef = doc(db, "metadata", "seeding");
    const seedSnap = await getDoc(seedRef);
    const seedData = seedSnap.exists() ? seedSnap.data() : {};

    const { trainers } = await import("@/data/trainers");

    // ── Phase 1: Seed trainer profile documents ────────────────────────
    if (!seedData.trainersDataSeeded) {
      console.log("[Seed] Phase 1: Seeding trainer profile data…");
      const writes = trainers.map((t) => {
        const docRef = doc(db, "trainers", t.slug);
        return setDoc(docRef, {
          name: t.name,
          email: `${t.slug}@gymbuddy.in`,
          slug: t.slug,
          specialization: t.specialty,
          experience: t.experience,
          city: t.place.split(",")[0].trim(),
          rating: Number(t.rating) || 0,
          imageUrl: t.image || "",
          availability: t.availability === "Waitlist" ? "Waitlist" : t.availability === "Limited" ? "Busy" : "Available",
          status: "VERIFIED",
          published: true,
          about: t.bio || "",
          discipline: t.discipline || "",
          gym: t.gym || "",
          certification: t.certification || "",
          style: t.style || "",
          certifications: t.certifications || [],
          achievements: t.achievements || [],
          reviews: t.reviews || [],
          pricing: {
            session: t.pricing?.session || "₹999",
            monthly: t.pricing?.monthly || "₹4,999",
            premium: t.pricing?.premium || "₹9,999",
          },
          timings: t.timings || { morning: "", evening: "" },
          created_at: serverTimestamp(),
        }, { merge: true });
      });
      await Promise.all(writes);
      await setDoc(seedRef, { trainersDataSeeded: true, defaultTrainersSeeded: true }, { merge: true });
      console.log("[Seed] Phase 1 done: trainer data written.");
    }

    // ── Phase 2: Create Firebase Auth credentials & re-key docs ────────
    // Run this Phase 2 check to ensure all default trainers actually exist in Firebase Auth
    console.log("[Seed] Phase 2: Ensuring default trainers exist in Firebase Auth…");
    for (const t of trainers) {
      try {
        const email = `${t.slug}@gymbuddy.in`;
        const result = await ensureTrainerCredentials(email, "Password123", t.slug);
        const uid = result.uid;

        if (uid === "link-only" || uid === "unknown") {
          console.warn(`[Seed] Skipped credential linking for ${t.name} (conflict or unknown UID)`);
          continue;
        }

        // Re-key: copy slug-keyed doc to uid-keyed doc
        const slugDocRef = doc(db, "trainers", t.slug);
        const slugSnap = await getDoc(slugDocRef);
        if (slugSnap.exists()) {
          const data = slugSnap.data();
          await setDoc(doc(db, "trainers", uid), {
            ...data,
            id: uid,
            slug: t.slug,
          });
          // Only delete the old doc if it's not the same key
          if (t.slug !== uid) {
            await deleteDoc(slugDocRef);
          }
        } else {
          // The doc might already be keyed by uid from a partial prior run
          const uidDocRef = doc(db, "trainers", uid);
          const uidSnap = await getDoc(uidDocRef);
          if (!uidSnap.exists()) {
            // Neither exists – recreate under uid
            await setDoc(uidDocRef, {
              name: t.name,
              email,
              slug: t.slug,
              id: uid,
              specialization: t.specialty,
              experience: t.experience,
              city: t.place.split(",")[0].trim(),
              rating: Number(t.rating) || 0,
              imageUrl: t.image || "",
              availability: "Available",
              status: "VERIFIED",
              published: true,
              pricing: {
                session: t.pricing?.session || "₹999",
                monthly: t.pricing?.monthly || "₹4,999",
                premium: t.pricing?.premium || "₹9,999",
              },
              created_at: serverTimestamp(),
            });
          }
        }
        console.log(`[Seed] ✓ ${t.name} → uid ${uid}`);
      } catch (err) {
        console.error(`[Seed] ✗ Failed credentials for ${t.name}:`, err);
      }
    }
    await setDoc(seedRef, { trainersCredsSeeded: true }, { merge: true });
    console.log("[Seed] Phase 2 done: credentials checked.");

    // ── Phase 3: Seed mock bookings ───────────────────────────────────
    if (!seedData.trainersBookingsSeeded) {
      console.log("[Seed] Phase 3: Seeding mock bookings…");
      const bookingsRef = collection(db, "bookings");
      const mockClients = [
        { name: "Arjun Mehta", email: "arjun@mehta.com" },
        { name: "Meera Joshi", email: "meera@joshi.com" },
        { name: "Karan Bhatia", email: "karan@bhatia.com" },
        { name: "Ishita Rao", email: "ishita@rao.com" },
        { name: "Aditya Nair", email: "aditya@nair.com" },
      ];

      const bookingWrites: Promise<void>[] = [];
      const trainersSnap = await getDocs(collection(db, "trainers"));
      trainersSnap.docs.forEach((docSnap, tIdx) => {
        const t = docSnap.data();
        const tId = docSnap.id;

        const mockStats = [
          { status: "Completed", tier: "Personal Training", price: t.pricing?.session || "₹999", daysAgo: 5 },
          { status: "Completed", tier: "Monthly Plan", price: t.pricing?.monthly || "₹4,999", daysAgo: 3 },
          { status: "Completed", tier: "Premium Coaching", price: t.pricing?.premium || "₹9,999", daysAgo: 1 },
          { status: "Accepted", tier: "Personal Training", price: t.pricing?.session || "₹999", daysAgo: 0 },
          { status: "Pending", tier: "Monthly Plan", price: t.pricing?.monthly || "₹4,999", daysAgo: 0 },
        ];

        mockStats.forEach((stat, sIdx) => {
          const client = mockClients[(tIdx + sIdx) % mockClients.length];
          const bookedDate = new Date();
          bookedDate.setDate(bookedDate.getDate() - stat.daysAgo);

          const bookingDocRef = doc(bookingsRef, `${t.slug || tId}-mock-${sIdx}`);
          bookingWrites.push(setDoc(bookingDocRef, {
            trainerSlug: t.slug || tId,
            trainerId: tId,
            trainerName: t.name,
            trainerImage: t.imageUrl || "",
            tier: stat.tier,
            price: stat.price,
            slot: "Morning · 6:00 AM – 10:00 AM",
            bookedAt: bookedDate.toISOString(),
            status: stat.status,
            clientName: client.name,
            clientEmail: client.email,
            clientId: `mock-client-${tIdx}-${sIdx}`,
          }));
        });
      });

      await Promise.all(bookingWrites);
      await setDoc(seedRef, { trainersBookingsSeeded: true }, { merge: true });
      console.log("[Seed] Phase 3 done: mock bookings created.");
    }
  } catch (error) {
    console.error("[Seed] ensureSampleTrainers failed:", error);
  }
}

/**
 * Helper to sync trainer credentials with Firebase Auth and our database securely.
 */
export async function syncTrainerAuth(
  email: string,
  targetPassword: string,
  slug: string
): Promise<{ uid: string; syncError?: string }> {
  const firebaseConfig = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };

  const appName = `TempAuthSync-${Date.now()}-${Math.floor(Math.random() * 1000000)}`;
  const tempApp = initializeApp(firebaseConfig, appName);
  const tempAuth = getAuth(tempApp);

  try {
    // 1. Try to create the user in Firebase Auth
    try {
      const userCredential = await createUserWithEmailAndPassword(tempAuth, email, targetPassword);
      const uid = userCredential.user.uid;
      
      // Assign role (stored in user_roles Firestore collection)
      await upsertUserRole(uid, "trainer");
      
      await authSignOut(tempAuth);
      await deleteApp(tempApp);
      return { uid };
    } catch (createErr: any) {
      if (createErr.code !== "auth/email-already-in-use") {
        throw createErr;
      }
      // User already exists in Firebase Auth!
    }

    // 2. Since user exists, try to authenticate with candidate passwords to update it if needed.
    // If we don't store passwords in Firestore, the candidates we can try are:
    // - the requested targetPassword
    // - the default seeded password ("Password123")
    let loggedInUser: any = null;
    let uid = "";

    // Candidate passwords to try
    const candidates = [targetPassword];
    if (!candidates.includes("Password123")) {
      candidates.push("Password123");
    }

    // Look up existing uid from trainers collection
    try {
      const trainersQ = query(collection(db, "trainers"), where("email", "==", email), limit(1));
      const qSnap = await getDocs(trainersQ);
      if (!qSnap.empty) {
        uid = qSnap.docs[0].id;
      }
    } catch (e) {
      console.warn("Failed to check trainers collection:", e);
    }

    // Try signing in with candidate passwords
    for (const pwd of candidates) {
      try {
        const credential = await signInWithEmailAndPassword(tempAuth, email, pwd);
        loggedInUser = credential.user;
        uid = loggedInUser.uid;
        
        // If password is not targetPassword, update it in Firebase Auth
        if (pwd !== targetPassword) {
          await updatePassword(loggedInUser, targetPassword);
          console.log(`Successfully updated password in Firebase Auth for ${email}`);
        }
        break; // Successfully signed in and synced/updated password
      } catch (loginErr) {
        // Try next candidate
      }
    }

    if (loggedInUser) {
      await upsertUserRole(uid, "trainer");
      await authSignOut(tempAuth);
      await deleteApp(tempApp);
      return { uid };
    }

    // If all sign-ins fail, we cannot update their Firebase Auth password.
    // However, if we found their UID, we should still return it so they don't lose association.
    await deleteApp(tempApp).catch(() => {});
    if (uid) {
      return {
        uid,
        syncError: "Credentials exist in Auth with a custom password. Password could not be updated automatically by admin."
      };
    }

    return {
      uid: "unknown",
      syncError: "Account exists in Firebase Auth but could not be logged in or matched to a trainer profile."
    };

  } catch (err: any) {
    await deleteApp(tempApp).catch(() => {});
    throw err;
  }
}

/**
 * Creates Firebase Auth credentials for a trainer without logging out the current admin.
 * If the user already exists, it attempts to sync the password if it has changed in our local store.
 */
export async function ensureTrainerCredentials(
  email: string,
  password: string,
  slug: string,
): Promise<{ uid: string; syncError?: string }> {
  return syncTrainerAuth(email, password, slug);
}

/**
 * Reset trainer password from Admin panel (temporary sign in, change password, write back).
 */
export async function updateTrainerPasswordFromAdmin(
  uid: string,
  email: string,
  newPassword?: string,
): Promise<void> {
  if (!newPassword) return;

  // Retrieve slug from trainer doc
  let slug = "";
  const trainerSnap = await getDoc(doc(db, "trainers", uid));
  if (trainerSnap.exists()) {
    slug = trainerSnap.data().slug || "";
  }

  const result = await syncTrainerAuth(email, newPassword, slug);
  if (result.syncError && result.uid === "unknown") {
    throw new Error(result.syncError);
  }
}

// ---------- Booking helpers ----------
import type { Booking } from '@/models/booking';

/**
 * Creates a new booking document in the `bookings` collection.
 * Returns the generated Firestore document ID.
 */
export async function createBooking(booking: Omit<Booking, 'id'>): Promise<string> {
  const docRef = await addDoc(collection(db, 'bookings'), {
    ...booking,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
}

/**
 * Updates the status of an existing booking.
 */
export async function updateBookingStatus(
  bookingId: string,
  status: 'pending' | 'approved' | 'rejected',
): Promise<void> {
  const ref = doc(db, 'bookings', bookingId);
  await setDoc(
    ref,
    { status, updatedAt: serverTimestamp() },
    { merge: true },
  );
}
