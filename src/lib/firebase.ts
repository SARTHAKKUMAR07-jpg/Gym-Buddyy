import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, onAuthStateChanged, User } from "firebase/auth";
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  addDoc,
  collection,
  serverTimestamp,
  query,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";

export type AppRole = "user" | "trainer" | "admin";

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
  const docRef = doc(db, "users", uid);
  await setDoc(docRef, data, { merge: true });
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
export async function logUserActivity(uid: string, email: string, action: string) {
  try {
    await addDoc(collection(db, "activity_logs"), {
      uid,
      email,
      action,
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
    const joinedRef = doc(collection(db, "userChallenges"));
    await setDoc(joinedRef, {
      userId: uid,
      eventId: event.id,
      title: event.title,
      progress: 0,
      startDate: new Date().toISOString().split("T")[0],
      rewardPoints: event.rewardPoints,
      status: "Active",
      joined_at: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Failed to join challenge:", error);
    throw error;
  }
}
