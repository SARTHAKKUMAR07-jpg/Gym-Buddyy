import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { auth, db } from "@/lib/firebase";
import { collection, query, where, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Link } from "@tanstack/react-router";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import {
  CalendarCheck2, CheckCircle2, XCircle, Clock, ArrowLeft,
  Dumbbell, Filter
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/bookings")({
  component: TrainerBookings,
});

function TrainerBookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("All");
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) return;
      const bookingsQuery = query(
        collection(db, "bookings"),
        where("trainerId", "==", user.uid)
      );
      const unsubBookings = onSnapshot(bookingsQuery, (snapshot) => {
        const list = snapshot.docs
          .map((d) => ({ id: d.id, ...d.data() }))
          .sort((a: any, b: any) => new Date(b.bookedAt).getTime() - new Date(a.bookedAt).getTime());
        setBookings(list);
        setLoading(false);
      });
      return () => unsubBookings();
    });
    return () => unsub();
  }, []);

  const updateBookingStatus = async (bookingId: string, newStatus: string) => {
    setUpdatingId(bookingId);
    try {
      await updateDoc(doc(db, "bookings", bookingId), { status: newStatus });
      toast.success(`Booking ${newStatus.toLowerCase()} successfully.`);
    } catch (err) {
      console.error("Failed to update booking:", err);
      toast.error("Failed to update booking status.");
    } finally {
      setUpdatingId(null);
    }
  };

  const filters = ["All", "Pending", "Accepted", "Completed", "Rejected"];
  const filteredBookings = filter === "All" ? bookings : bookings.filter((b) => b.status === filter);

  const statusColor = (status: string) => {
    switch (status) {
      case "Completed": return "bg-emerald-500/10 text-emerald-400";
      case "Accepted": return "bg-sky-500/10 text-sky-400";
      case "Rejected": return "bg-red-500/10 text-red-400";
      default: return "bg-amber-500/10 text-amber-400";
    }
  };

  return (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
        <Reveal>
          <div className="flex items-center gap-3 mb-6">
            <Link to="/trainer/dashboard">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
                <ArrowLeft size={14} /> Dashboard
              </Button>
            </Link>
          </div>

          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 shadow-neon">
                <CalendarCheck2 size={22} className="text-primary" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground uppercase">
                  My Bookings
                </h1>
                <p className="text-sm text-muted-foreground">{bookings.length} total bookings</p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* Filters */}
        <Reveal>
          <div className="flex items-center gap-2 mb-6 flex-wrap">
            <Filter size={14} className="text-muted-foreground" />
            {filters.map((f) => (
              <Button
                key={f}
                variant={filter === f ? "default" : "secondary"}
                size="sm"
                className={`text-xs ${filter === f ? "shadow-neon" : ""}`}
                onClick={() => setFilter(f)}
              >
                {f}
              </Button>
            ))}
          </div>
        </Reveal>

        {/* Table */}
        <Reveal>
          <div className="rounded-3xl border border-white/10 bg-card/40 backdrop-blur-md p-4 md:p-6 shadow-xl">
            {loading ? (
              <div className="text-center py-16 text-muted-foreground text-sm">Loading bookings…</div>
            ) : filteredBookings.length === 0 ? (
              <div className="text-center py-16 text-muted-foreground text-sm">
                {filter === "All" ? "No bookings yet." : `No ${filter.toLowerCase()} bookings.`}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-white/5 text-muted-foreground text-[10px] uppercase tracking-wider">
                      <th className="py-2 text-left pl-2">Client</th>
                      <th className="py-2 text-left">Plan</th>
                      <th className="py-2 text-left">Price</th>
                      <th className="py-2 text-left">Slot</th>
                      <th className="py-2 text-left">Date</th>
                      <th className="py-2 text-left">Status</th>
                      <th className="py-2 text-left pr-2">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredBookings.map((b) => (
                      <tr key={b.id} className="border-b border-white/5 hover:bg-white/[2%] transition-colors">
                        <td className="py-3 pl-2">
                          <p className="font-semibold text-foreground">{b.clientName || "Athlete"}</p>
                          <p className="text-[10px] text-muted-foreground">{b.clientEmail || ""}</p>
                        </td>
                        <td className="py-3 text-muted-foreground">{b.tier}</td>
                        <td className="py-3 text-foreground font-semibold">{b.price}</td>
                        <td className="py-3 text-muted-foreground text-xs">{b.slot || "—"}</td>
                        <td className="py-3 text-muted-foreground text-xs">
                          {new Date(b.bookedAt).toLocaleDateString("en-IN", {
                            day: "numeric", month: "short"
                          })}
                        </td>
                        <td className="py-3">
                          <span className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-tighter ${statusColor(b.status)}`}>
                            {b.status}
                          </span>
                        </td>
                        <td className="py-3 pr-2">
                          <div className="flex gap-1.5">
                            {b.status === "Pending" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="default"
                                  className="h-7 text-[10px] px-2 gap-1"
                                  disabled={updatingId === b.id}
                                  onClick={() => updateBookingStatus(b.id, "Accepted")}
                                >
                                  <CheckCircle2 size={11} /> Accept
                                </Button>
                                <Button
                                  size="sm"
                                  variant="destructive"
                                  className="h-7 text-[10px] px-2 gap-1"
                                  disabled={updatingId === b.id}
                                  onClick={() => updateBookingStatus(b.id, "Rejected")}
                                >
                                  <XCircle size={11} /> Reject
                                </Button>
                              </>
                            )}
                            {b.status === "Accepted" && (
                              <Button
                                size="sm"
                                variant="secondary"
                                className="h-7 text-[10px] px-2 gap-1"
                                disabled={updatingId === b.id}
                                onClick={() => updateBookingStatus(b.id, "Completed")}
                              >
                                <CheckCircle2 size={11} /> Complete
                              </Button>
                            )}
                            {(b.status === "Completed" || b.status === "Rejected") && (
                              <span className="text-[10px] text-muted-foreground italic">No action</span>
                            )}
                          </div>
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
