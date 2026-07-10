import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { auth, db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Link } from "@tanstack/react-router";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import {
  CalendarCheck2, Users, Clock, CheckCircle2, Star, IndianRupee,
  TrendingUp, Dumbbell, ArrowRight, LogOut, UserCircle, Settings, CalendarDays
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { signOut } from "firebase/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/dashboard")({
  component: TrainerDashboard,
});

function parsePrice(price: string): number {
  const num = price.replace(/[^\d.]/g, "");
  return parseFloat(num) || 0;
}

function TrainerDashboard() {
  const [trainer, setTrainer] = useState<any>(null);
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) return;
      
      let trainerDoc: any = null;
      let resolvedTrainerId = user.uid;
      
      try {
        // Try UID-keyed doc first
        const snap = await getDoc(doc(db, "trainers", user.uid));
        if (snap.exists()) {
          trainerDoc = { id: snap.id, ...snap.data() };
        } else if (user.email) {
          // Fallback: query by email
          const { query: q, where: w, getDocs: gd, limit: lim } = await import("firebase/firestore");
          const trainersQ = q(collection(db, "trainers"), w("email", "==", user.email), lim(1));
          const qSnap = await gd(trainersQ);
          if (!qSnap.empty) {
            trainerDoc = { id: qSnap.docs[0].id, ...qSnap.docs[0].data() };
            resolvedTrainerId = qSnap.docs[0].id;
          }
        }
        if (trainerDoc) setTrainer(trainerDoc);
      } catch (e) {
        console.error("Failed to load trainer profile:", e);
      }

      // Subscribe to bookings for this trainer
      const bookingsQuery = query(
        collection(db, "bookings"),
        where("trainerId", "==", resolvedTrainerId)
      );
      const unsubBookings = onSnapshot(bookingsQuery, (snapshot) => {
        const list = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
        setBookings(list);
        setLoading(false);
      });

      return () => unsubBookings();
    });
    return () => unsub();
  }, []);

  const totalBookings = bookings.length;
  const todayStr = new Date().toISOString().slice(0, 10);
  const todaySessions = bookings.filter(
    (b) => b.bookedAt?.slice(0, 10) === todayStr && b.status === "Accepted"
  ).length;
  const pendingRequests = bookings.filter((b) => b.status === "Pending").length;
  const completedSessions = bookings.filter((b) => b.status === "Completed").length;
  const avgRating = trainer?.rating ? Number(trainer.rating).toFixed(1) : "0.0";

  const totalEarnings = bookings
    .filter((b) => b.status === "Completed")
    .reduce((sum, b) => sum + parsePrice(b.price || "0"), 0);

  const recentClients = bookings
    .sort((a, b) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime())
    .slice(0, 6);

  const handleSignOut = async () => {
    await signOut(auth);
    toast.success("Signed out successfully.");
    window.location.href = "/trainer/login";
  };

  const statCards = [
    { label: "Total Bookings", value: totalBookings, icon: CalendarCheck2, color: "text-sky-400", bg: "bg-sky-500/10" },
    { label: "Today's Sessions", value: todaySessions, icon: Clock, color: "text-amber-400", bg: "bg-amber-500/10" },
    { label: "Pending Requests", value: pendingRequests, icon: Users, color: "text-orange-400", bg: "bg-orange-500/10" },
    { label: "Completed", value: completedSessions, icon: CheckCircle2, color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { label: "Avg. Rating", value: avgRating, icon: Star, color: "text-yellow-400", bg: "bg-yellow-500/10" },
    { label: "Total Earnings", value: `₹${totalEarnings.toLocaleString("en-IN")}`, icon: IndianRupee, color: "text-green-400", bg: "bg-green-500/10" },
  ];

  return (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
        {/* Top Bar */}
        <Reveal>
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 shadow-neon">
                <Dumbbell size={28} className="text-primary" />
              </div>
              <div>
                <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight text-foreground uppercase">
                  Coach Dashboard
                </h1>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Welcome back, <span className="text-primary font-semibold">{trainer?.name || "Coach"}</span>
                </p>
              </div>
            </div>
            <div className="flex gap-2 flex-wrap">
              <Link to="/trainer/bookings">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <CalendarDays size={14} /> Bookings
                </Button>
              </Link>
              <Link to="/trainer/profile">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <UserCircle size={14} /> Profile
                </Button>
              </Link>
              <Link to="/trainer/settings">
                <Button variant="secondary" size="sm" className="gap-1.5">
                  <Settings size={14} /> Settings
                </Button>
              </Link>
              <Button variant="destructive" size="sm" className="gap-1.5" onClick={handleSignOut}>
                <LogOut size={14} /> Sign Out
              </Button>
            </div>
          </div>
        </Reveal>

        {/* Stat Cards */}
        <Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-10">
            {statCards.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-white/10 bg-card/50 backdrop-blur-md p-4 flex flex-col items-start gap-2 hover:border-primary/30 transition-all duration-300"
              >
                <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${stat.bg}`}>
                  <stat.icon size={18} className={stat.color} />
                </div>
                <p className="text-xs text-muted-foreground uppercase tracking-wider font-semibold">{stat.label}</p>
                <p className="text-xl font-extrabold text-foreground tracking-tight">{stat.value}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* Recent Clients */}
        <Reveal>
          <div className="rounded-3xl border border-white/10 bg-card/40 backdrop-blur-md p-6 md:p-8 shadow-xl">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2">
                <TrendingUp size={18} className="text-primary" />
                <h2 className="font-display text-lg font-extrabold uppercase tracking-tight">Recent Clients</h2>
              </div>
              <Link to="/trainer/bookings">
                <Button variant="ghost" size="sm" className="gap-1 text-primary hover:text-primary/80 text-xs">
                  View All <ArrowRight size={12} />
                </Button>
              </Link>
            </div>

            {loading ? (
              <div className="text-center py-10 text-muted-foreground text-sm">Loading bookings…</div>
            ) : recentClients.length === 0 ? (
              <div className="text-center py-10 text-muted-foreground text-sm">No bookings yet. Share your profile to start receiving clients!</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-muted-foreground text-[10px] uppercase tracking-wider">
                      <th className="py-2 text-left">Client</th>
                      <th className="py-2 text-left">Plan</th>
                      <th className="py-2 text-left">Price</th>
                      <th className="py-2 text-left">Status</th>
                      <th className="py-2 text-left">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentClients.map((b) => (
                      <tr key={b.id} className="border-b border-white/5 hover:bg-white/[2%] transition-colors">
                        <td className="py-3">
                          <p className="font-semibold text-foreground">{b.clientName || "Athlete"}</p>
                          <p className="text-[10px] text-muted-foreground">{b.clientEmail || ""}</p>
                        </td>
                        <td className="py-3 text-muted-foreground">{b.tier}</td>
                        <td className="py-3 text-foreground font-semibold">{b.price}</td>
                        <td className="py-3">
                          <span
                            className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter ${
                              b.status === "Completed"
                                ? "bg-emerald-500/10 text-emerald-400"
                                : b.status === "Accepted"
                                ? "bg-sky-500/10 text-sky-400"
                                : b.status === "Rejected"
                                ? "bg-red-500/10 text-red-400"
                                : "bg-amber-500/10 text-amber-400"
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 text-muted-foreground text-xs">
                          {new Date(b.bookedAt).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short", year: "numeric"
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
