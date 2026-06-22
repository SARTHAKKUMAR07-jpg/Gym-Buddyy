import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  Timestamp,
  onSnapshot,
} from "firebase/firestore";
import {
  Activity,
  Award,
  BarChart3,
  Bell,
  Calendar,
  CreditCard,
  Dumbbell,
  Flame,
  LogOut,
  MessageCircle,
  Settings,
  Trophy,
  Users,
  Shield,
  UserCog,
  Loader2,
  Zap,
  MapPin,
  Gauge,
  Clock,
} from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { userStore, useStoreVersion } from "@/lib/user-store";
import {
  auth,
  db,
  getProfile,
  getUserRoles,
  updateProfile,
  upsertUserRole,
  EventItem,
  JoinedEventItem,
  joinEvent,
  markCompletedJoinedEvents,
  ensureSampleEvents,
  UserChallenge,
  joinChallenge,
  SAMPLE_EVENTS,
} from "@/lib/firebase";
import { signOut } from "firebase/auth";
import { toast } from "sonner";
type AppRole = "user" | "trainer" | "admin";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "My Dashboard — GymBuddy" },
      {
        name: "description",
        content: "Your workouts, plans, buddies, trainers, and progress in one premium dashboard.",
      },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  useStoreVersion();
  const { user } = Route.useRouteContext();
  const plans = userStore.getPlans();
  const bookings = userStore.getBookings();
  const buddies = userStore.getBuddies();
  const challenges = userStore.getChallenges();
  const badges = userStore.getBadges();

  const [profile, setProfile] = useState<{
    display_name: string | null;
    city: string | null;
    bio: string | null;
    avatar_url: string | null;
  } | null>(null);
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalLogins, setTotalLogins] = useState(0);
  const [activeUsersToday, setActiveUsersToday] = useState(0);
  const [newUsersToday, setNewUsersToday] = useState(0);
  const [recentLogins, setRecentLogins] = useState<
    Array<{ uid: string; email: string; time: string | null }>
  >([]);
  const [recentSignups, setRecentSignups] = useState<
    Array<{ uid: string; email: string; time: string | null }>
  >([]);
  const [activeRole, setActiveRole] = useState<AppRole>("user");
  const [events, setEvents] = useState<EventItem[]>([]);
  const [joinedEvents, setJoinedEvents] = useState<UserChallenge[]>([]);
  const [eventLoading, setEventLoading] = useState(true);
  const [eventError, setEventError] = useState<string | null>(null);
  const [joiningEventIds, setJoiningEventIds] = useState<string[]>([]);
  const [joinedLocallyIds, setJoinedLocallyIds] = useState<string[]>([]);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draft, setDraft] = useState({ display_name: "", city: "", bio: "" });

  useEffect(() => {
    (async () => {
      const [p, r] = await Promise.all([getProfile(user.id), getUserRoles(user.id)]);

      if (p) {
        setProfile({
          display_name: p.display_name ?? null,
          city: p.city ?? null,
          bio: p.bio ?? null,
          avatar_url: p.avatar_url ?? null,
        });
        setDraft({ display_name: p.display_name ?? "", city: p.city ?? "", bio: p.bio ?? "" });
      }

      const userRoles = (r ?? []).map((x: { role: AppRole }) => x.role);
      const expectedRole =
        user.email === "admin@gymbuddy.com" ? ("admin" as AppRole) : ("user" as AppRole);

      let finalRoles = userRoles;
      if (!userRoles.includes(expectedRole)) {
        finalRoles = [...userRoles.filter((role) => role !== expectedRole), expectedRole];
        // Sync to DB in the background
        upsertUserRole(user.id, expectedRole).catch((err) => {
          console.error("Failed to upsert expected role:", err);
        });
      }

      if (finalRoles.length === 0) {
        finalRoles = ["user" as AppRole];
      }
      setRoles(finalRoles);

      const isAdmin = finalRoles.includes("admin");
      if (isAdmin) {
        setActiveRole("admin");
      } else {
        setActiveRole(finalRoles[0]);
      }

      if (isAdmin) {
        try {
          // Total users
          const usersSnapshot = await getDocs(collection(db, "profiles"));
          setTotalUsers(usersSnapshot.size);
        } catch (err) {
          console.error("Failed to fetch total users:", err);
        }

        try {
          // Total log entries
          const loginSnapshot = await getDocs(collection(db, "activity_logs"));
          setTotalLogins(loginSnapshot.size);
        } catch (err) {
          console.error("Failed to fetch total logins:", err);
        }

        // Today's window start (local) for ISO and Firestore Timestamp
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayISO = today.toISOString();

        // Active users today: unique UIDs with Login action since today
        try {
          const loginTodayQ = query(
            collection(db, "activity_logs"),
            where("action", "==", "Login"),
            where("time", ">=", Timestamp.fromDate(today)),
          );
          const loginTodaySnap = await getDocs(loginTodayQ);
          const unique = new Set<string>();
          loginTodaySnap.forEach((d) => {
            const data = d.data();
            if (data?.uid) unique.add(data.uid);
          });
          setActiveUsersToday(unique.size);
        } catch (err) {
          console.error("Failed to compute active users today:", err);
        }

        // New users today: profiles with created_at >= todayISO (ISO strings are comparable)
        try {
          const newUsersQ = query(collection(db, "profiles"), where("created_at", ">=", todayISO));
          const newUsersSnap = await getDocs(newUsersQ);
          setNewUsersToday(newUsersSnap.size);
        } catch (err) {
          console.error("Failed to compute new users today:", err);
        }

        // Recent login activity
        try {
          const recentLoginsQ = query(
            collection(db, "activity_logs"),
            where("action", "==", "Login"),
            orderBy("time", "desc"),
            limit(10),
          );
          const recentLoginsSnap = await getDocs(recentLoginsQ);
          const logArr: Array<{ uid: string; email: string; time: string | null }> = [];
          recentLoginsSnap.forEach((d) => {
            const data: any = d.data();
            const timeField = data?.time;
            const time =
              timeField && typeof timeField.toDate === "function"
                ? timeField.toDate().toISOString()
                : null;
            logArr.push({ uid: data?.uid || "", email: data?.email || "", time });
          });
          setRecentLogins(logArr);
        } catch (err) {
          console.error("Failed to load recent logins:", err);
        }

        // Recent signup activity
        try {
          const recentSignupsQ = query(
            collection(db, "activity_logs"),
            where("action", "==", "Signup"),
            orderBy("time", "desc"),
            limit(10),
          );
          const recentSignupsSnap = await getDocs(recentSignupsQ);
          const signupArr: Array<{ uid: string; email: string; time: string | null }> = [];
          recentSignupsSnap.forEach((d) => {
            const data: any = d.data();
            const timeField = data?.time;
            const time =
              timeField && typeof timeField.toDate === "function"
                ? timeField.toDate().toISOString()
                : null;
            signupArr.push({ uid: data?.uid || "", email: data?.email || "", time });
          });
          setRecentSignups(signupArr);
        } catch (err) {
          console.error("Failed to load recent signups:", err);
        }
      }
    })();
  }, [user.id, user.email]);

  useEffect(() => {
    let unsubEvents = () => {};
    let unsubJoined = () => {};
    let canceled = false;

    const loadEvents = async () => {
      try {
        setEventError(null);
        setEventLoading(true);
        await ensureSampleEvents().catch(() => {});
        const eventsRef = collection(db, "events");
        const eventsQuery = query(eventsRef, orderBy("date", "asc"));
        unsubEvents = onSnapshot(
          eventsQuery,
          (snapshot) => {
            if (canceled) return;
            const eventList = snapshot.docs.map((docSnap) => {
              const data: any = docSnap.data();
              return {
                id: docSnap.id,
                title: data.title || "Untitled event",
                description: data.description || "No description available.",
                image:
                  data.image ||
                  "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=1200&q=80",
                category: data.category || "General",
                location: data.location || "Online",
                date: data.date || "",
                time: data.time || "TBD",
                rewardPoints: typeof data.rewardPoints === "number" ? data.rewardPoints : 0,
                difficulty: data.difficulty || "All levels",
                status: data.status || "upcoming",
                participants: Array.isArray(data.participants) ? data.participants : [],
                created_at: data.created_at || new Date().toISOString(),
              };
            });
            setEvents(eventList);
          },
          (error) => {
            console.error("Failed to subscribe to events, utilizing local fallback:", error);
            if (!canceled) {
              setEvents(SAMPLE_EVENTS);
            }
          },
        );

        const joinedRef = collection(db, "userChallenges");
        const joinedQuery = query(joinedRef, where("userId", "==", user.id));
        unsubJoined = onSnapshot(
          joinedQuery,
          (snapshot) => {
            if (canceled) return;
            setJoinedEvents(
              snapshot.docs.map((docSnap) => {
                const data: any = docSnap.data();
                return {
                  id: docSnap.id,
                  userId: data.userId || "",
                  eventId: data.eventId || "",
                  title: data.title || "Untitled challenge",
                  progress: typeof data.progress === "number" ? data.progress : 0,
                  startDate: data.startDate || "",
                  rewardPoints: typeof data.rewardPoints === "number" ? data.rewardPoints : 0,
                  status: data.status || "Active",
                };
              }),
            );
          },
          (error) => {
            console.error(
              "Failed to subscribe to user challenges, utilizing localStorage fallback:",
              error,
            );
            if (!canceled) {
              const localData = localStorage.getItem(`gymbuddy_challenges_${user.id}`);
              if (localData) {
                try {
                  setJoinedEvents(JSON.parse(localData));
                } catch {
                  setJoinedEvents([]);
                }
              } else {
                setJoinedEvents([]);
              }
            }
          },
        );
      } catch (error) {
        console.error("Failed to initialize event subscription:", error);
        if (!canceled) {
          setEvents(SAMPLE_EVENTS);
        }
      } finally {
        if (!canceled) setEventLoading(false);
      }
    };

    loadEvents();
    return () => {
      canceled = true;
      unsubEvents();
      unsubJoined();
    };
  }, [user.id]);

  const joinedIds = useMemo(() => new Set(joinedEvents.map((c) => c.eventId)), [joinedEvents]);

  const upcomingEvents = useMemo(() => {
    return events.filter((event) => {
      if (joinedLocallyIds.includes(event.id)) return true;
      return !joinedIds.has(event.id);
    });
  }, [events, joinedIds, joinedLocallyIds]);

  const totalRewardPoints = useMemo(() => {
    return joinedEvents.reduce((sum, c) => sum + (c.rewardPoints || 0), 0);
  }, [joinedEvents]);

  const stats = useMemo(() => {
    const totalCheckins = challenges.reduce((sum, c) => sum + c.checkins.length, 0);
    const workouts = totalCheckins + plans.length * 4 + bookings.length;
    return {
      workouts,
      calories: workouts * 420,
      streak: challenges[0]?.checkins.length ?? 0,
      badges: badges.length,
    };
  }, [challenges, plans, bookings, badges]);

  const onSignOut = async () => {
    await signOut(auth);
    toast.success("Signed out");
    window.location.href = "/";
  };

  const saveProfile = async () => {
    setSaving(true);
    try {
      await updateProfile(user.id, {
        display_name: draft.display_name || null,
        city: draft.city || null,
        bio: draft.bio || null,
        updated_at: new Date().toISOString(),
      });
      setProfile((p) => ({
        ...(p ?? { avatar_url: null }),
        display_name: draft.display_name,
        city: draft.city,
        bio: draft.bio,
      }));
      setEditing(false);
      toast.success("Profile updated");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  const onJoinEvent = async (event: EventItem) => {
    if (joiningEventIds.includes(event.id) || joinedLocallyIds.includes(event.id)) return;
    setJoiningEventIds((current) => [...current, event.id]);
    try {
      try {
        await joinChallenge(user.id, event);
      } catch (dbErr) {
        console.warn(
          "Firestore join failed (permissions/offline), utilizing localStorage fallback:",
          dbErr,
        );
        const key = `gymbuddy_challenges_${user.id}`;
        const localData = localStorage.getItem(key);
        let currentChallenges: any[] = [];
        if (localData) {
          try {
            currentChallenges = JSON.parse(localData);
          } catch {}
        }
        if (!currentChallenges.some((c: any) => c.eventId === event.id)) {
          const newChallenge = {
            id: `local-${event.id}-${Date.now()}`,
            userId: user.id,
            eventId: event.id,
            title: event.title,
            progress: 0,
            startDate: new Date().toISOString().split("T")[0],
            rewardPoints: event.rewardPoints,
            status: "Active",
          };
          currentChallenges.push(newChallenge);
          localStorage.setItem(key, JSON.stringify(currentChallenges));
          setJoinedEvents(currentChallenges);
        }
      }
      setJoinedLocallyIds((current) => [...current, event.id]);
      toast.success(`Joined ${event.title}`);
      // Remove from upcoming list after 1.2 seconds so the user sees the "Joined" state transition
      setTimeout(() => {
        setJoinedLocallyIds((current) => current.filter((id) => id !== event.id));
      }, 1200);
    } catch (error) {
      console.error("Failed to join challenge:", error);
      toast.error(error instanceof Error ? error.message : "Unable to join challenge.");
    } finally {
      setJoiningEventIds((current) => current.filter((id) => id !== event.id));
    }
  };

  const displayName = profile?.display_name || user.email?.split("@")[0] || "Athlete";

  return (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "8rem" }}>
        <Reveal>
          {/* Profile header */}
          <div className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] md:p-8">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 md:flex md:flex-wrap md:justify-between md:gap-6">
              <div className="flex min-w-0 items-center gap-4">
                <div className="grid size-16 shrink-0 place-items-center rounded-full bg-primary text-2xl font-extrabold text-primary-foreground shadow-neon">
                  {displayName.slice(0, 1).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="eyebrow">
                    <Activity size={14} /> Welcome back
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="truncate font-display text-2xl font-extrabold tracking-tight md:text-3xl">
                      {displayName}
                    </h1>
                    {roles.includes("admin") && (
                      <span className="inline-flex items-center rounded-full bg-primary/20 px-2 py-0.5 text-xs font-semibold text-primary">
                        Admin
                      </span>
                    )}
                  </div>
                  <p className="truncate text-sm text-muted-foreground flex items-center gap-2 flex-wrap mt-1">
                    <span>
                      {user.email}
                      {profile?.city ? ` · ${profile.city}` : ""}
                    </span>
                    {totalRewardPoints > 0 && (
                      <>
                        <span className="opacity-40">·</span>
                        <span className="inline-flex items-center gap-1 text-yellow-500 font-bold bg-yellow-500/10 px-2 py-0.5 rounded-full text-xs">
                          <Trophy size={12} className="fill-yellow-500" /> {totalRewardPoints} pts
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Button variant="glass" size="sm" onClick={() => setEditing((v) => !v)}>
                  <Settings size={14} /> {editing ? "Cancel" : "Edit profile"}
                </Button>
                <Button variant="glass" size="sm" onClick={onSignOut}>
                  <LogOut size={14} /> Sign out
                </Button>
              </div>
            </div>

            {editing && (
              <div className="mt-6 grid gap-3 md:grid-cols-3">
                <Input
                  placeholder="Display name"
                  value={draft.display_name}
                  onChange={(e) => setDraft({ ...draft, display_name: e.target.value })}
                />
                <Input
                  placeholder="City"
                  value={draft.city}
                  onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                />
                <Input
                  placeholder="Short bio"
                  value={draft.bio}
                  onChange={(e) => setDraft({ ...draft, bio: e.target.value })}
                />
                <div className="md:col-span-3">
                  <Button variant="neon" size="sm" onClick={saveProfile} disabled={saving}>
                    {saving ? <Loader2 className="animate-spin" size={14} /> : "Save"}
                  </Button>
                </div>
              </div>
            )}

            {/* Role switcher */}
            {roles.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {(["user", "trainer", "admin"] as AppRole[]).map((r) => {
                  const has = roles.includes(r);
                  const active = activeRole === r;
                  return (
                    <button
                      key={r}
                      type="button"
                      disabled={!has}
                      onClick={() => has && setActiveRole(r)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider transition ${
                        active
                          ? "border-primary/60 bg-primary/20 text-foreground shadow-neon"
                          : has
                            ? "border-white/10 bg-background/40 text-muted-foreground hover:text-foreground"
                            : "border-white/5 bg-background/20 text-muted-foreground/40"
                      }`}
                    >
                      {r === "user" && <UserCog size={12} />}
                      {r === "trainer" && <Dumbbell size={12} />}
                      {r === "admin" && <Shield size={12} />}
                      {r}
                      {!has && " · locked"}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="dash-stats mt-8">
            <div>
              <strong>{stats.workouts}</strong>
              <span>Workouts logged</span>
              <p>Across plans + check-ins</p>
            </div>
            <div>
              <strong>{stats.calories.toLocaleString("en-IN")}</strong>
              <span>Calories burned</span>
              <p>Estimated · 420 kcal / session</p>
            </div>
            <div>
              <strong>{stats.streak} days</strong>
              <span>Active streak</span>
              <p>Iron Streak challenge</p>
            </div>
            <div>
              <strong>{stats.badges}</strong>
              <span>Badges earned</span>
              <p>Verified milestones</p>
            </div>
          </div>
        </Reveal>

        {activeRole === "user" && (
          <Reveal className="mt-10 grid gap-6 lg:grid-cols-3">
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-2">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-extrabold tracking-tight">
                  <Dumbbell size={16} className="inline text-primary" /> Active plans
                </h2>
                <Button variant="glass" size="sm" asChild>
                  <Link to="/workout-plans">Browse plans</Link>
                </Button>
              </div>
              {plans.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  No active plans yet. Pick one from the catalog to begin.
                </p>
              ) : (
                <ul className="mt-4 grid gap-3">
                  {plans.map((p) => (
                    <li
                      key={p.slug}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-background/30 p-4"
                    >
                      <div>
                        <b className="block">{p.name}</b>
                        <span className="text-xs text-muted-foreground">
                          Enrolled {new Date(p.enrolledAt).toLocaleDateString("en-IN")}
                        </span>
                      </div>
                      <span className="text-xs uppercase tracking-widest text-primary">Active</span>
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <Zap size={16} className="inline text-primary" /> Upcoming Events
              </h2>
              {eventError ? (
                <p className="mt-4 text-sm text-destructive">{eventError}</p>
              ) : eventLoading ? (
                <p className="mt-4 text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="animate-spin" size={14} /> Loading events...
                </p>
              ) : upcomingEvents.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  All available events are joined or no events available.
                </p>
              ) : (
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  {upcomingEvents.map((event) => (
                    <Link
                      key={event.id}
                      to="/events/$id"
                      params={{ id: event.id }}
                      className="group relative overflow-hidden rounded-2xl border border-white/10 bg-background/30 transition-all hover:border-primary/50 hover:shadow-[0_0_30px_rgba(239,68,68,0.3)] block"
                    >
                      <div className="aspect-video overflow-hidden bg-background/50">
                        <img
                          src={event.image}
                          alt={event.title}
                          className="h-full w-full object-cover transition-transform group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4">
                        <div className="mb-2 flex items-start justify-between gap-2">
                          <h3 className="line-clamp-2 font-display text-sm font-bold leading-tight group-hover:text-primary transition-colors">
                            {event.title}
                          </h3>
                          <span className="inline-flex shrink-0 items-center rounded-full bg-primary/20 px-2 py-1 text-xs font-semibold text-primary">
                            +{event.rewardPoints}
                          </span>
                        </div>
                        <p className="mb-3 line-clamp-2 text-xs text-muted-foreground">
                          {event.description}
                        </p>
                        <div className="mb-3 space-y-1 text-xs">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar size={12} /> {event.date} at {event.time}
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <MapPin size={12} /> {event.location}
                          </div>
                          <div className="flex items-center gap-2">
                            <Gauge size={12} className="text-primary" />
                            <span className="font-semibold text-primary">
                              {event.difficulty}
                            </span>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="glass"
                          className="w-full mt-2 pointer-events-none"
                        >
                          <Zap size={14} className="mr-2" /> View Details
                        </Button>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <Users size={16} className="inline text-primary" /> Buddies
              </h2>
              {buddies.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  Connect with a buddy to see them here.
                </p>
              ) : (
                <ul className="mt-4 grid gap-2 text-sm">
                  {buddies.slice(0, 4).map((b) => (
                    <li
                      key={b.slug}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-background/30 px-3 py-2"
                    >
                      <span className="truncate">{b.name}</span>
                      <MessageCircle size={14} className="text-muted-foreground" />
                    </li>
                  ))}
                </ul>
              )}
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight mb-4 flex items-center gap-2">
                <Trophy size={16} className="text-primary" /> Your Challenges
              </h2>
              {eventLoading ? (
                <p className="text-sm text-muted-foreground flex items-center gap-2">
                  <Loader2 className="animate-spin" size={14} /> Loading challenges...
                </p>
              ) : joinedEvents.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No active challenges. Join an event to get started!
                </p>
              ) : (
                <div className="space-y-3">
                  {joinedEvents.map((challenge) => (
                    <div
                      key={challenge.id}
                      className="rounded-2xl border border-white/10 bg-background/30 p-4 transition-all hover:border-primary/50 hover:shadow-[0_0_20px_rgba(239,68,68,0.15)]"
                    >
                      <div className="mb-3 flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-display font-bold text-sm text-foreground">
                            {challenge.title}
                          </h3>
                          <p className="text-[11px] text-muted-foreground mt-1 flex items-center gap-1.5">
                            <Calendar size={12} className="text-primary/75" />
                            <span>Start Date: {challenge.startDate}</span>
                          </p>
                        </div>
                        <div className="flex shrink-0 items-center gap-2">
                          <span className="inline-flex items-center rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-semibold text-primary uppercase tracking-wide">
                            {challenge.status}
                          </span>
                          <span className="inline-flex items-center rounded-full bg-yellow-500/20 px-2 py-0.5 text-[10px] font-semibold text-yellow-400">
                            +{challenge.rewardPoints} pts
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="mb-1 flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-semibold">{challenge.progress}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-background/50 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-primary to-orange-500 transition-all duration-500"
                            style={{ width: `${challenge.progress}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <Bell size={16} className="inline text-primary" /> Notifications
              </h2>
              <ul className="mt-4 grid gap-2 text-sm">
                <li className="rounded-xl border border-white/10 bg-background/30 px-3 py-2">
                  Riya liked your check-in <span className="text-muted-foreground">· 2h</span>
                </li>
                <li className="rounded-xl border border-white/10 bg-background/30 px-3 py-2">
                  New trainer in your city: Coach Arjun{" "}
                  <span className="text-muted-foreground">· 1d</span>
                </li>
                <li className="rounded-xl border border-white/10 bg-background/30 px-3 py-2">
                  30-Day Iron Streak: 6 days to go{" "}
                  <span className="text-muted-foreground">· 1d</span>
                </li>
              </ul>
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <CreditCard size={16} className="inline text-primary" /> Subscriptions & payments
              </h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-background/30 p-4">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">
                    Active plan
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold">
                    Performance · ₹1,499/mo
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">Renews on the 1st</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-background/30 p-4">
                  <p className="text-xs uppercase tracking-widest text-muted-foreground">
                    Last payment
                  </p>
                  <p className="mt-1 font-display text-xl font-extrabold">₹1,499</p>
                  <p className="mt-1 text-xs text-muted-foreground">UPI · 3 days ago</p>
                </div>
              </div>
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <Award size={16} className="inline text-primary" /> Achievements
              </h2>
              <div className="mt-4 flex flex-wrap gap-2">
                {(badges.length
                  ? badges
                  : ["First workout", "7-day streak", "Buddy connected"]
                ).map((b) => (
                  <span
                    key={b}
                    className="inline-flex items-center gap-1.5 rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-semibold text-foreground"
                  >
                    <Flame size={12} className="text-primary" /> {b}
                  </span>
                ))}
              </div>
            </article>
          </Reveal>
        )}

        {activeRole === "trainer" && (
          <Reveal className="mt-10 grid gap-6 lg:grid-cols-3">
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-2">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <Users size={16} className="inline text-primary" /> Your clients (mock)
              </h2>
              <ul className="mt-4 grid gap-2 text-sm">
                {["Ananya K.", "Rohit S.", "Mehul P.", "Sara V."].map((n) => (
                  <li
                    key={n}
                    className="flex items-center justify-between rounded-xl border border-white/10 bg-background/30 px-3 py-2"
                  >
                    <span>{n}</span>
                    <span className="text-xs text-muted-foreground">
                      Next session · Tomorrow 7am
                    </span>
                  </li>
                ))}
              </ul>
            </article>
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <BarChart3 size={16} className="inline text-primary" /> This month
              </h2>
              <p className="mt-3 font-display text-3xl font-extrabold">₹84,200</p>
              <p className="text-xs text-muted-foreground">Earnings · 28 sessions</p>
            </article>
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-3">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <Calendar size={16} className="inline text-primary" /> Schedule
              </h2>
              <p className="mt-4 text-sm text-muted-foreground">
                Connect a calendar to manage sessions and payouts.
              </p>
            </article>
          </Reveal>
        )}

        {roles.includes("admin") && (
          <Reveal className="mt-10 grid gap-6 lg:grid-cols-4">
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">Total users</p>
              <p className="mt-2 font-display text-3xl font-extrabold">{totalUsers}</p>
            </article>
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                Total log entries
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold">{totalLogins}</p>
            </article>
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                Active users today
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold">{activeUsersToday}</p>
            </article>
            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <p className="text-xs uppercase tracking-widest text-muted-foreground">
                New users today
              </p>
              <p className="mt-2 font-display text-3xl font-extrabold">{newUsersToday}</p>
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-4">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                <Shield size={16} className="inline text-primary" /> Admin tools
              </h2>
              <p className="mt-3 text-sm text-muted-foreground">
                Moderation, payouts, and platform analytics live here.
              </p>
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-4">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                Recent login activity
              </h2>
              <ul className="mt-3 grid gap-2 text-sm">
                {recentLogins.length === 0 ? (
                  <li className="text-muted-foreground">No recent logins.</li>
                ) : (
                  recentLogins.map((r) => (
                    <li
                      key={r.uid + r.time}
                      className="flex justify-between rounded-xl border border-white/10 bg-background/30 px-3 py-2"
                    >
                      <span className="truncate">{r.email}</span>
                      <span className="text-muted-foreground">
                        {r.time ? new Date(r.time).toLocaleString() : "—"}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </article>

            <article className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] lg:col-span-4">
              <h2 className="font-display text-lg font-extrabold tracking-tight">
                Recent signup activity
              </h2>
              <ul className="mt-3 grid gap-2 text-sm">
                {recentSignups.length === 0 ? (
                  <li className="text-muted-foreground">No recent signups.</li>
                ) : (
                  recentSignups.map((r) => (
                    <li
                      key={r.uid + r.time}
                      className="flex justify-between rounded-xl border border-white/10 bg-background/30 px-3 py-2"
                    >
                      <span className="truncate">{r.email}</span>
                      <span className="text-muted-foreground">
                        {r.time ? new Date(r.time).toLocaleString() : "—"}
                      </span>
                    </li>
                  ))
                )}
              </ul>
            </article>
          </Reveal>
        )}
      </section>
    </PageShell>
  );
}
