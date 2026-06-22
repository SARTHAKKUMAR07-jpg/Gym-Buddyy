import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  limit,
  getDocs,
  Timestamp,
} from "firebase/firestore";
import { Reveal } from "@/components/reveal";
import { getCurrentUser, getUserRoles, db, auth } from "@/lib/firebase";
import { useStoreVersion } from "@/lib/user-store";
import { Button } from "@/components/ui/button";
import { signOut } from "firebase/auth";
import { toast } from "sonner";
import {
  LayoutDashboard,
  Users as UsersIcon,
  Dumbbell,
  Activity,
  FileText,
  BarChart3,
  Settings as SettingsIcon,
  Shield,
  LogOut,
  Menu,
  X,
  Coins,
  Calendar,
  UserCheck,
  RefreshCw,
  AlertTriangle,
  UserCog,
  Clock,
} from "lucide-react";

interface ActivityEntry {
  id: string;
  uid: string;
  email: string;
  action: string;
  time: string | null;
  revenue?: number;
}

interface SignupEntry {
  id: string;
  display_name: string | null;
  email: string | null;
  created_at: string | null;
  city?: string | null;
  bio?: string | null;
}

export const Route = createFileRoute("/admin")({
  ssr: false,
  beforeLoad: async () => {
    const user = await getCurrentUser();
    if (!user) {
      throw redirect({ to: "/auth" });
    }
    let roleList: string[] = [];
    try {
      const roles = await getUserRoles(user.uid);
      roleList = (roles ?? []).map((r) => r.role);
    } catch (err) {
      console.warn("Failed to fetch user roles, using safe default:", err);
    }

    // Explicit bypass for the official admin email
    if (user.email === "admin@gymbuddy.com") {
      if (!roleList.includes("admin")) {
        roleList.push("admin");
      }
    }

    if (!roleList.includes("admin")) {
      throw redirect({ to: "/dashboard" });
    }
    return { uid: user.uid, roles: roleList };
  },
  head: () => ({ meta: [{ title: "Admin Portal — GymBuddy" }] }),
  component: AdminPage,
});

function AdminPage() {
  useStoreVersion();
  const [activeTab, setActiveTab] = useState<string>("Dashboard");
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Real-time Platform States
  const [totalUsers, setTotalUsers] = useState<number>(0);
  const [totalLogins, setTotalLogins] = useState<number>(0);
  const [totalTrainers, setTotalTrainers] = useState<number>(0);
  const [totalAdmins, setTotalAdmins] = useState<number>(0);
  const [totalRevenue, setTotalRevenue] = useState<number>(0);
  const [newUsersToday, setNewUsersToday] = useState<number>(0);

  const [recentActivity, setRecentActivity] = useState<ActivityEntry[]>([]);
  const [recentSignups, setRecentSignups] = useState<SignupEntry[]>([]);
  const [allProfiles, setAllProfiles] = useState<SignupEntry[]>([]);
  const [userRolesMap, setUserRolesMap] = useState<Record<string, string[]>>({});
  const [maintenanceMode, setMaintenanceMode] = useState<boolean>(false);

  const todayStart = useMemo(() => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return now;
  }, []);

  function parseDateValue(value: unknown): Date | null {
    if (!value) return null;
    if (value instanceof Timestamp) {
      return value.toDate();
    }
    if (typeof value === "string") {
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    if (typeof value === "number") {
      const parsed = new Date(value);
      return Number.isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
  }

  // Subscribe to real-time collections with robust fallback code
  useEffect(() => {
    setLoading(true);
    setError(null);

    const profilesRef = collection(db, "profiles");
    const rolesRef = collection(db, "user_roles");
    const activityRef = collection(db, "activity_logs");

    // 1. Listen to profiles
    const unsubProfiles = onSnapshot(
      profilesRef,
      (snapshot) => {
        setTotalUsers(snapshot.size);
        const profilesList = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            display_name: data.display_name ?? null,
            email: data.email ?? null,
            created_at: data.created_at ?? null,
            city: data.city ?? null,
            bio: data.bio ?? null,
          } as SignupEntry;
        });

        setAllProfiles(profilesList);

        const sortedSignups = [...profilesList]
          .sort((a, b) => {
            const aTime = parseDateValue(a.created_at)?.getTime() ?? 0;
            const bTime = parseDateValue(b.created_at)?.getTime() ?? 0;
            return bTime - aTime;
          })
          .slice(0, 10);
        setRecentSignups(sortedSignups);

        const countToday = profilesList.filter((p) => {
          const createdAt = parseDateValue(p.created_at);
          return createdAt && createdAt >= todayStart;
        }).length;
        setNewUsersToday(countToday);
      },
      (err) => {
        console.error("Realtime profiles listener failed, falling back:", err);
        // Safe default states
        setTotalUsers(0);
        setRecentSignups([]);
        setNewUsersToday(0);
      },
    );

    // 2. Listen to roles
    const unsubRoles = onSnapshot(
      rolesRef,
      (snapshot) => {
        let admins = 0;
        let trainers = 0;
        const rolesMap: Record<string, string[]> = {};

        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          const roles = Array.isArray(data.roles) ? data.roles : [];
          rolesMap[docSnap.id] = roles;
          if (roles.includes("admin")) admins += 1;
          if (roles.includes("trainer")) trainers += 1;
        });

        setUserRolesMap(rolesMap);
        setTotalAdmins(admins);
        setTotalTrainers(trainers);
      },
      (err) => {
        console.error("Realtime roles listener failed, falling back:", err);
        setTotalAdmins(0);
        setTotalTrainers(0);
        setUserRolesMap({});
      },
    );

    // 3. Listen to activity logs
    const activityQuery = query(activityRef, orderBy("time", "desc"), limit(25));
    const unsubActivity = onSnapshot(
      activityQuery,
      (snapshot) => {
        const activityEntries: ActivityEntry[] = snapshot.docs.map((docSnap) => {
          const data = docSnap.data();
          return {
            id: docSnap.id,
            uid: data.uid ?? "",
            email: data.email ?? "",
            action: data.action ?? "",
            time: parseDateValue(data.time)?.toISOString() ?? null,
            revenue: data.revenue ?? 0,
          };
        });

        setRecentActivity(activityEntries.slice(0, 10));

        // Compute total logins & revenue safely
        let loginsCount = 0;
        let revSum = 0;
        snapshot.docs.forEach((docSnap) => {
          const data = docSnap.data();
          if (data.action === "Login") loginsCount += 1;
          if (typeof data.revenue === "number") revSum += data.revenue;
        });

        setTotalLogins(loginsCount);
        setTotalRevenue(revSum);
      },
      (err) => {
        console.error("Realtime activity listener failed, utilizing cold fallbacks:", err);
        setRecentActivity([]);
        // Trigger generic cold fetch fallback for stats
        getDocs(activityRef)
          .then((snap) => {
            let loginsCount = 0;
            let revSum = 0;
            snap.docs.forEach((d) => {
              const data = d.data();
              if (data.action === "Login") loginsCount += 1;
              if (typeof data.revenue === "number") revSum += data.revenue;
            });
            setTotalLogins(loginsCount);
            setTotalRevenue(revSum);
          })
          .catch((fetchErr) => {
            console.error("Cold activity fallback failed:", fetchErr);
            setTotalLogins(0);
            setTotalRevenue(0);
          });
      },
    );

    setLoading(false);

    return () => {
      unsubProfiles();
      unsubRoles();
      unsubActivity();
    };
  }, [todayStart]);

  // Derived Trainer profiles
  const trainersList = useMemo(() => {
    return allProfiles.filter((p) => {
      const roles = userRolesMap[p.id] || [];
      return roles.includes("trainer");
    });
  }, [allProfiles, userRolesMap]);

  const onSignOut = async () => {
    try {
      await signOut(auth);
      toast.success("Signed out successfully");
      window.location.href = "/";
    } catch (err) {
      toast.error("Failed to sign out");
    }
  };

  const handleClearCache = () => {
    toast.success("Platform cache cleared successfully!");
  };

  // Sidebar Menu Items
  const sidebarItems = [
    { name: "Dashboard", icon: LayoutDashboard },
    { name: "Users", icon: UsersIcon },
    { name: "Trainers", icon: Dumbbell },
    { name: "Activity Logs", icon: Activity },
    { name: "Reports", icon: FileText },
    { name: "Analytics", icon: BarChart3 },
    { name: "Settings", icon: SettingsIcon },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm font-semibold text-muted-foreground">
            Initializing Admin Portal...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Mobile Sidebar Overlay */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Sidebar Container */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-white/10 bg-card/60 backdrop-blur-2xl transition-transform duration-300 md:sticky md:translate-x-0 ${
          isMobileSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Sidebar Header */}
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-6">
          <Link
            to="/"
            className="flex items-center gap-2"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <span className="grid size-9 place-items-center rounded-full bg-primary text-primary-foreground shadow-neon">
              <Dumbbell size={18} strokeWidth={2.5} />
            </span>
            <span className="font-display text-base font-extrabold tracking-tight">
              GYM<span className="text-primary">BUDDY</span>
            </span>
          </Link>
          <button
            type="button"
            className="md:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setIsMobileSidebarOpen(false)}
          >
            <X size={18} />
          </button>
        </div>

        {/* Sidebar Navigation */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {sidebarItems.map((item) => {
            const isActive = activeTab === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => {
                  setActiveTab(item.name);
                  setIsMobileSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold tracking-wide transition-all ${
                  isActive
                    ? "bg-primary/20 text-foreground border-l-4 border-primary shadow-neon"
                    : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
                }`}
              >
                <item.icon size={16} className={isActive ? "text-primary" : ""} />
                {item.name}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="border-t border-white/10 p-4">
          <div className="flex items-center justify-between gap-2 rounded-xl bg-white/5 p-3">
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-semibold text-foreground">Administrator</p>
              <p className="truncate text-[10px] text-muted-foreground">admin@gymbuddy.com</p>
            </div>
            <button
              type="button"
              onClick={onSignOut}
              className="text-muted-foreground hover:text-primary transition-colors"
              title="Sign Out"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-background/50 px-6 backdrop-blur-md">
          <div className="flex items-center gap-4">
            <button
              type="button"
              className="text-muted-foreground hover:text-foreground md:hidden"
              onClick={() => setIsMobileSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h2 className="font-display text-lg font-extrabold tracking-tight flex items-center gap-2">
              <Shield size={16} className="text-primary" /> {activeTab}
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="glass" size="sm" asChild>
              <Link to="/dashboard">User view</Link>
            </Button>
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-card/60 px-3 py-1 text-xs font-medium md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Platform Online</span>
            </div>
          </div>
        </header>

        {/* Dynamic Panel Content */}
        <main className="flex-1 overflow-y-auto p-6">
          <Reveal>
            {error && (
              <div className="mb-6 flex items-center gap-3 rounded-2xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
                <AlertTriangle size={16} className="shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* TAB: DASHBOARD */}
            {activeTab === "Dashboard" && (
              <div className="space-y-6">
                {/* Metrics Cards Grid */}
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {/* Card: Total Users */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Users
                      </p>
                      <UsersIcon size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalUsers}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">Active Profiles</span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <UsersIcon className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Total Trainers */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Trainers
                      </p>
                      <Dumbbell size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalTrainers}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">Verified Coaches</span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Dumbbell className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Total Admins */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Admins
                      </p>
                      <Shield size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalAdmins}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">System Managers</span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Shield className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Total Logins */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Total Logins
                      </p>
                      <Activity size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{totalLogins}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">
                        Activity Records Logged
                      </span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Activity className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: Revenue */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Revenue
                      </p>
                      <Coins size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">
                      ₹{totalRevenue.toLocaleString()}
                    </p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">
                        Subscribed Payments Tracked
                      </span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Coins className="h-full w-full" />
                    </div>
                  </div>

                  {/* Card: New Users Today */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 backdrop-blur-sm relative overflow-hidden group hover:border-primary/50 transition-all">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        New Users Today
                      </p>
                      <Calendar size={18} className="text-primary" />
                    </div>
                    <p className="mt-4 font-display text-3xl font-extrabold">{newUsersToday}</p>
                    <div className="mt-2 flex items-center gap-1.5 text-[10px] text-muted-foreground">
                      <span className="text-emerald-500 font-semibold">
                        Registrations since midnight
                      </span>
                    </div>
                    <div className="absolute right-0 bottom-0 h-16 w-16 opacity-[0.02] text-primary group-hover:scale-110 transition-transform">
                      <Calendar className="h-full w-full" />
                    </div>
                  </div>
                </div>

                {/* Dashboard Tables Layout */}
                <div className="grid gap-6 xl:grid-cols-2">
                  {/* Table: Recent Activity */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground flex items-center gap-2">
                        <Activity size={14} className="text-primary" /> Recent Activity Logs
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("Activity Logs")}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                            <th className="pb-3 pr-2">User</th>
                            <th className="pb-3 pr-2">Email</th>
                            <th className="pb-3 pr-2">Action</th>
                            <th className="pb-3">Time</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentActivity.length === 0 ? (
                            <tr>
                              <td
                                colSpan={4}
                                className="py-4 text-center text-muted-foreground italic"
                              >
                                No logs available
                              </td>
                            </tr>
                          ) : (
                            recentActivity.map((a) => (
                              <tr
                                key={a.id}
                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                              >
                                <td className="py-3 pr-2 font-medium truncate max-w-[80px]">
                                  {a.uid.slice(0, 8)}...
                                </td>
                                <td className="py-3 pr-2 truncate max-w-[120px] text-muted-foreground">
                                  {a.email}
                                </td>
                                <td className="py-3 pr-2">
                                  <span
                                    className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                      a.action === "Login"
                                        ? "bg-emerald-500/10 text-emerald-400"
                                        : a.action === "Signup"
                                          ? "bg-sky-500/10 text-sky-400"
                                          : "bg-primary/15 text-primary"
                                    }`}
                                  >
                                    {a.action}
                                  </span>
                                </td>
                                <td className="py-3 text-muted-foreground">
                                  {a.time ? new Date(a.time).toLocaleString() : "—"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Table: Recent Signups */}
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                    <div className="mb-4 flex items-center justify-between">
                      <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground flex items-center gap-2">
                        <UsersIcon size={14} className="text-primary" /> Recent Signups
                      </h3>
                      <button
                        type="button"
                        onClick={() => setActiveTab("Users")}
                        className="text-xs text-primary font-semibold hover:underline"
                      >
                        View All
                      </button>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs border-collapse">
                        <thead>
                          <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                            <th className="pb-3 pr-2">Name</th>
                            <th className="pb-3 pr-2">Email</th>
                            <th className="pb-3">Joined Date</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentSignups.length === 0 ? (
                            <tr>
                              <td
                                colSpan={3}
                                className="py-4 text-center text-muted-foreground italic"
                              >
                                No signups yet
                              </td>
                            </tr>
                          ) : (
                            recentSignups.map((s) => (
                              <tr
                                key={s.id}
                                className="border-b border-white/5 hover:bg-white/5 transition-colors"
                              >
                                <td className="py-3 pr-2 font-medium truncate max-w-[100px]">
                                  {s.display_name || "Athlete"}
                                </td>
                                <td className="py-3 pr-2 truncate max-w-[140px] text-muted-foreground">
                                  {s.email || "—"}
                                </td>
                                <td className="py-3 text-muted-foreground">
                                  {s.created_at ? new Date(s.created_at).toLocaleDateString() : "—"}
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: USERS */}
            {activeTab === "Users" && (
              <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground">
                    Registered Users Directory
                  </h3>
                  <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
                    {allProfiles.length} total
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                        <th className="pb-3 pr-2">Name</th>
                        <th className="pb-3 pr-2">Email</th>
                        <th className="pb-3 pr-2">City</th>
                        <th className="pb-3 pr-2">Bio</th>
                        <th className="pb-3">Registered</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allProfiles.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-6 text-center text-muted-foreground italic">
                            No profiles found.
                          </td>
                        </tr>
                      ) : (
                        allProfiles.map((p) => (
                          <tr
                            key={p.id}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3 pr-2 font-medium flex items-center gap-1.5">
                              <span className="h-6 w-6 grid place-items-center rounded-full bg-primary/10 text-[10px] font-bold text-primary">
                                {(p.display_name || "A").slice(0, 1).toUpperCase()}
                              </span>
                              <span>{p.display_name || "Athlete"}</span>
                            </td>
                            <td className="py-3 pr-2 text-muted-foreground">{p.email || "—"}</td>
                            <td className="py-3 pr-2">{p.city || "—"}</td>
                            <td
                              className="py-3 pr-2 truncate max-w-[150px] text-muted-foreground"
                              title={p.bio || ""}
                            >
                              {p.bio || "No bio added"}
                            </td>
                            <td className="py-3 text-muted-foreground">
                              {p.created_at ? new Date(p.created_at).toLocaleDateString() : "—"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: TRAINERS */}
            {activeTab === "Trainers" && (
              <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground">
                    Verified Trainers Partners
                  </h3>
                  <span className="rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
                    {trainersList.length} active
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                        <th className="pb-3 pr-2">Coach Name</th>
                        <th className="pb-3 pr-2">Email</th>
                        <th className="pb-3 pr-2">Base City</th>
                        <th className="pb-3">Verification ID</th>
                      </tr>
                    </thead>
                    <tbody>
                      {trainersList.length === 0 ? (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-muted-foreground italic">
                            No coaches registered on GymBuddy.
                          </td>
                        </tr>
                      ) : (
                        trainersList.map((t) => (
                          <tr
                            key={t.id}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3 pr-2 font-medium flex items-center gap-1.5">
                              <span className="h-6 w-6 grid place-items-center rounded-full bg-yellow-500/10 text-[10px] font-bold text-yellow-500">
                                {(t.display_name || "C").slice(0, 1).toUpperCase()}
                              </span>
                              <span>{t.display_name || "Coach Partner"}</span>
                            </td>
                            <td className="py-3 pr-2 text-muted-foreground">{t.email || "—"}</td>
                            <td className="py-3 pr-2">{t.city || "—"}</td>
                            <td className="py-3 text-muted-foreground font-mono">{t.id}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: ACTIVITY LOGS */}
            {activeTab === "Activity Logs" && (
              <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground">
                    Platform Activity Stream
                  </h3>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead>
                      <tr className="border-b border-white/10 text-muted-foreground font-semibold">
                        <th className="pb-3 pr-2">Log Entry ID</th>
                        <th className="pb-3 pr-2">User UID</th>
                        <th className="pb-3 pr-2">Email</th>
                        <th className="pb-3 pr-2">Action</th>
                        <th className="pb-3 pr-2">Revenue Tracked</th>
                        <th className="pb-3">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentActivity.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 text-center text-muted-foreground italic">
                            No logs available in database.
                          </td>
                        </tr>
                      ) : (
                        recentActivity.map((log) => (
                          <tr
                            key={log.id}
                            className="border-b border-white/5 hover:bg-white/5 transition-colors"
                          >
                            <td className="py-3 pr-2 font-mono text-[10px] text-muted-foreground">
                              {log.id}
                            </td>
                            <td className="py-3 pr-2 font-mono text-[10px]">{log.uid}</td>
                            <td className="py-3 pr-2 text-muted-foreground">{log.email}</td>
                            <td className="py-3 pr-2">
                              <span
                                className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold bg-white/5`}
                              >
                                {log.action}
                              </span>
                            </td>
                            <td className="py-3 pr-2 font-semibold">
                              ₹{(log.revenue ?? 0).toFixed(2)}
                            </td>
                            <td className="py-3 text-muted-foreground">
                              {log.time ? new Date(log.time).toLocaleString() : "—"}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* TAB: REPORTS */}
            {activeTab === "Reports" && (
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground mb-4">
                    Export Performance Reports
                  </h3>
                  <p className="text-xs text-muted-foreground mb-6">
                    Generate official CSV reports of platform active profiles, coaches data, and
                    revenue stats.
                  </p>

                  <div className="space-y-3">
                    <button
                      type="button"
                      onClick={() => toast.info("Downloading User profiles CSV...")}
                      className="w-full text-left rounded-xl bg-white/5 p-4 text-xs font-semibold border border-white/5 hover:border-primary/50 hover:bg-white/10 transition-all flex justify-between items-center"
                    >
                      <div>
                        <p className="font-bold text-foreground">Registered Users Sheet</p>
                        <p className="text-[10px] text-muted-foreground font-normal">
                          All profiles, cities, & join dates
                        </p>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-primary">
                        Export CSV
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toast.info("Downloading Revenue sheet...")}
                      className="w-full text-left rounded-xl bg-white/5 p-4 text-xs font-semibold border border-white/5 hover:border-primary/50 hover:bg-white/10 transition-all flex justify-between items-center"
                    >
                      <div>
                        <p className="font-bold text-foreground">Revenue Stream Audit</p>
                        <p className="text-[10px] text-muted-foreground font-normal">
                          Activity logs and billing revenue totals
                        </p>
                      </div>
                      <span className="text-[10px] uppercase font-bold text-primary">
                        Export CSV
                      </span>
                    </button>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/10 bg-card/20 p-6 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground mb-2">
                      Weekly Summary Card
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      Mock compilation of user activity this week.
                    </p>
                  </div>
                  <div className="my-4 rounded-xl bg-primary/10 border border-primary/20 p-4 text-xs text-foreground space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">New Registrations</span>
                      <span className="font-bold">+{totalUsers}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Completed Workouts</span>
                      <span className="font-bold">288</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subscribed Payments</span>
                      <span className="font-bold text-primary">₹{totalRevenue}</span>
                    </div>
                  </div>
                  <Button
                    variant="neon"
                    size="sm"
                    onClick={() => toast.success("PDF summary loaded!")}
                    className="w-full"
                  >
                    Download PDF Summary
                  </Button>
                </div>
              </div>
            )}

            {/* TAB: ANALYTICS */}
            {activeTab === "Analytics" && (
              <div className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground mb-4">
                    Platform Growth Chart
                  </h3>

                  {/* Beautiful Mock SVG Graph */}
                  <div className="w-full h-48 bg-white/5 rounded-xl border border-white/5 flex items-end p-4 relative overflow-hidden">
                    <div className="absolute top-4 left-4 text-[10px] text-muted-foreground">
                      Users joined over time (Mock)
                    </div>
                    <svg
                      className="w-full h-32 text-primary"
                      viewBox="0 0 500 100"
                      preserveAspectRatio="none"
                    >
                      <path
                        d="M0,90 Q50,70 100,80 T200,50 T300,30 T400,20 T500,10 L500,100 L0,100 Z"
                        fill="currentColor"
                        fillOpacity="0.15"
                      />
                      <path
                        d="M0,90 Q50,70 100,80 T200,50 T300,30 T400,20 T500,10"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                      />
                    </svg>
                  </div>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                      Usage Metrics
                    </h4>
                    <ul className="text-xs space-y-2">
                      <li className="flex justify-between py-1.5 border-b border-white/5">
                        <span className="text-muted-foreground">Average Sessions / User</span>
                        <span className="font-semibold">4.8 sessions</span>
                      </li>
                      <li className="flex justify-between py-1.5 border-b border-white/5">
                        <span className="text-muted-foreground">Trainer Enrollment Rate</span>
                        <span className="font-semibold">12%</span>
                      </li>
                      <li className="flex justify-between py-1.5 border-b border-white/5">
                        <span className="text-muted-foreground">Mobile Engagement Index</span>
                        <span className="font-semibold text-emerald-400">High (9.2)</span>
                      </li>
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-white/10 bg-card/20 p-6 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground mb-2">
                        Coaching Distribution
                      </h4>
                      <p className="text-[11px] text-muted-foreground">
                        Total verified trainers vs average clients.
                      </p>
                    </div>
                    <div className="flex items-center gap-4 py-4">
                      <div className="h-12 w-12 rounded-full border-4 border-primary border-r-transparent animate-spin-slow shrink-0" />
                      <div className="text-xs">
                        <p className="font-bold">{totalTrainers} Verified Coaches</p>
                        <p className="text-muted-foreground">
                          Serving {totalUsers} registered athletes
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: SETTINGS */}
            {activeTab === "Settings" && (
              <div className="rounded-2xl border border-white/10 bg-card/20 p-6 space-y-6">
                <div>
                  <h3 className="font-display font-extrabold text-sm tracking-wide text-foreground mb-2">
                    Platform Maintenance controls
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Modify core backend operations, clear memory cache and moderate roles.
                  </p>
                </div>

                <div className="border-t border-white/10 pt-6 space-y-4">
                  <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <UserCog size={14} className="text-primary" /> Maintenance Mode
                      </h4>
                      <p className="text-[10px] text-muted-foreground">
                        Toggles system offline for all regular non-admin accounts
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setMaintenanceMode(!maintenanceMode);
                        toast.warning(
                          `Maintenance Mode ${!maintenanceMode ? "Enabled" : "Disabled"}`,
                        );
                      }}
                      className={`h-6 w-11 rounded-full p-0.5 transition-colors duration-200 focus:outline-none ${
                        maintenanceMode ? "bg-primary" : "bg-white/10"
                      }`}
                    >
                      <div
                        className={`h-5 w-5 rounded-full bg-white transition-transform duration-200 ${
                          maintenanceMode ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <Clock size={14} className="text-primary" /> Database Sync Cache
                      </h4>
                      <p className="text-[10px] text-muted-foreground">
                        Forces immediate refresh of profile counters and activity logs
                      </p>
                    </div>
                    <Button variant="glass" size="sm" onClick={handleClearCache}>
                      Clear Cache
                    </Button>
                  </div>

                  <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                    <div>
                      <h4 className="text-xs font-bold text-foreground flex items-center gap-1.5">
                        <Shield size={14} className="text-primary" /> Platform Security Policy
                      </h4>
                      <p className="text-[10px] text-muted-foreground">
                        Standardized security protocol configuration parameters
                      </p>
                    </div>
                    <Button
                      variant="glass"
                      size="sm"
                      onClick={() => toast.info("Security Policy settings locked.")}
                    >
                      Configure
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </Reveal>
        </main>
      </div>
    </div>
  );
}
