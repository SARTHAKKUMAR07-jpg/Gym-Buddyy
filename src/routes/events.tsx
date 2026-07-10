import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  getDocs,
} from "firebase/firestore";
import { db, ensureSampleEvents, SAMPLE_EVENTS, EventItem, joinChallenge } from "@/lib/firebase";
import { Button } from "@/components/ui/button";
import { Zap, Calendar, MapPin, Gauge, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/events")({
  component: EventsPage,
});

function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>([]);
  const [eventLoading, setEventLoading] = useState(true);
  const [eventError, setEventError] = useState<string | null>(null);

  useEffect(() => {
    let canceled = false;
    let unsub: (() => void) | undefined;
    const loadEvents = async () => {
      try {
        setEventError(null);
        setEventLoading(true);
        await ensureSampleEvents();
        const eventsRef = collection(db, "events");
        const eventsQuery = query(eventsRef, orderBy("date", "asc"));
        unsub = onSnapshot(
          eventsQuery,
          (snapshot) => {
            if (canceled) return;
            const eventList = snapshot.docs.map((doc) => {
              const data = doc.data() as any;
              return {
                id: doc.id,
                title: data.title || "Untitled event",
                description: data.description || "No description available.",
                image: data.image || "https://images.unsplash.com/photo-1518609878373-06d740f60d8b?auto=format&fit=crop&w=1200&q=80",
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
            console.error("Failed to subscribe to events, using fallback:", error);
            if (!canceled) setEvents(SAMPLE_EVENTS);
          }
        );
      } catch (err) {
        console.error(err);
        setEventError("Failed to load events");
      } finally {
        if (!canceled) setEventLoading(false);
      }
    };
    loadEvents();
    return () => {
      canceled = true;
      if (unsub) unsub();
    };
  }, []);

  return (
    <section className="section-shell" style={{ paddingTop: "8rem" }}>
      <h2 className="font-display text-lg font-extrabold tracking-tight mb-4 flex items-center gap-2">
        <Zap size={16} className="inline text-primary" /> Upcoming Events
      </h2>
      {eventError ? (
        <p className="mt-4 text-sm text-destructive">{eventError}</p>
      ) : eventLoading ? (
        <p className="mt-4 text-sm text-muted-foreground flex items-center gap-2">
          <Loader2 className="animate-spin" size={14} /> Loading events...
        </p>
      ) : events.length === 0 ? (
        <p className="mt-4 text-sm text-muted-foreground">No events available.</p>
      ) : (
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {events.map((event) => (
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
                    <span className="font-semibold text-primary">{event.difficulty}</span>
                  </div>
                </div>
                <Button size="sm" variant="glass" className="w-full mt-2 pointer-events-none">
                  <Zap size={14} className="mr-2" /> View Details
                </Button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
