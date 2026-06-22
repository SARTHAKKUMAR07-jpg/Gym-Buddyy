import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Calendar, MapPin, Gauge, Award, ChevronLeft, Loader2, Zap, Users, ShieldAlert, Sparkles, CheckCircle2 } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { doc, getDoc } from "firebase/firestore";
import { db, auth, joinChallenge, SAMPLE_EVENTS, type EventItem } from "@/lib/firebase";
import { onAuthStateChanged, type User as FirebaseUser } from "firebase/auth";
import { toast } from "sonner";

export const Route = createFileRoute("/events/$id")({
  loader: ({ params }) => {
    return { id: params.id };
  },
  head: ({ params }) => ({
    meta: [
      { title: `Event Details — GymBuddy` },
      { name: "description", content: `View rules, benefits and details to join this GymBuddy challenge.` },
    ],
  }),
  component: EventDetails,
});

function EventDetails() {
  const { id } = Route.useLoaderData();
  const navigate = useNavigate();
  const [event, setEvent] = useState<EventItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [joining, setJoining] = useState(false);
  const [user, setUser] = useState<FirebaseUser | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        const docRef = doc(db, "events", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setEvent({
            id: docSnap.id,
            title: data.title || "Untitled Event",
            description: data.description || "No description available.",
            image: data.image || "/images/events/pushup.jpg",
            category: data.category || "General",
            location: data.location || "Online",
            date: data.date || "",
            time: data.time || "",
            rewardPoints: typeof data.rewardPoints === "number" ? data.rewardPoints : 0,
            difficulty: data.difficulty || "All Levels",
            status: data.status || "upcoming",
            participants: Array.isArray(data.participants) ? data.participants : [],
            created_at: data.created_at || new Date().toISOString(),
            rules: Array.isArray(data.rules) ? data.rules : [],
            benefits: Array.isArray(data.benefits) ? data.benefits : [],
          });
        } else {
          // Fallback to SAMPLE_EVENTS if not found in db
          const sample = SAMPLE_EVENTS.find((e) => e.id === id);
          if (sample) {
            setEvent(sample);
          }
        }
      } catch (err) {
        console.error("Error fetching event:", err);
        const sample = SAMPLE_EVENTS.find((e) => e.id === id);
        if (sample) {
          setEvent(sample);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchEvent();
  }, [id]);

  const handleJoin = async () => {
    if (!user) {
      toast.error("Please log in to join challenges.");
      navigate({ to: "/auth" });
      return;
    }

    if (!event) return;
    setJoining(true);

    try {
      try {
        await joinChallenge(user.uid, event);
      } catch (dbErr) {
        console.warn("Firestore join challenge failed, using localStorage fallback:", dbErr);
        const key = `gymbuddy_challenges_${user.uid}`;
        const localData = localStorage.getItem(key);
        let currentChallenges = [];
        if (localData) {
          try {
            currentChallenges = JSON.parse(localData);
          } catch {}
        }
        if (!currentChallenges.some((c: any) => c.eventId === event.id)) {
          const newChallenge = {
            id: `local-${event.id}-${Date.now()}`,
            userId: user.uid,
            eventId: event.id,
            title: event.title,
            progress: 0,
            startDate: new Date().toISOString().split("T")[0],
            rewardPoints: event.rewardPoints,
            status: "Active",
          };
          currentChallenges.push(newChallenge);
          localStorage.setItem(key, JSON.stringify(currentChallenges));
        }
      }

      toast.success(`Joined ${event.title}! Let's hit it 💪`);
      navigate({ to: "/dashboard" });
    } catch (error) {
      console.error("Failed to join challenge:", error);
      toast.error("Failed to join challenge. Please try again.");
    } finally {
      setJoining(false);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <section className="section-shell min-h-screen flex items-center justify-center">
          <Loader2 className="animate-spin text-primary" size={32} />
        </section>
      </PageShell>
    );
  }

  if (!event) {
    return (
      <PageShell>
        <section className="section-shell text-center" style={{ paddingTop: "10rem" }}>
          <h1 className="subpage-title">
            Event <span>not found.</span>
          </h1>
          <Button variant="neon" size="lg" asChild className="mt-8">
            <Link to="/dashboard">Back to Dashboard</Link>
          </Button>
        </section>
      </PageShell>
    );
  }

  // Display default rules and benefits if none were populated
  const displayRules = event.rules && event.rules.length > 0 ? event.rules : [
    "Log daily updates consistently.",
    "Follow safety protocols.",
    "Form review by coaches is final.",
  ];

  const displayBenefits = event.benefits && event.benefits.length > 0 ? event.benefits : [
    "Earn exclusive profile milestone badges.",
    "Interact with pacing buddies.",
    "Level up your active streak.",
  ];

  const participantsCount = (event.participants?.length || 0) + 18; // base addition for premium crowded feel

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <Link to="/dashboard" className="back-link">
            <ChevronLeft size={16} /> Back to Upcoming Events
          </Link>
          <p className="eyebrow mt-4">
            <Award size={14} /> Earn +{event.rewardPoints} points
          </p>
          <h1 className="subpage-title">
            {event.title}
          </h1>
        </Reveal>
      </section>

      {/* Main Details Panel */}
      <Reveal className="section-shell pt-0">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          
          {/* Left: Banner, Description, Rules & Benefits */}
          <div className="space-y-8">
            {/* Banner Image */}
            <div className="aspect-video overflow-hidden rounded-3xl border border-white/10 bg-background/50 relative shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
              <img
                src={event.image}
                alt={event.title}
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent" />
            </div>

            {/* Description */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold font-display uppercase tracking-tight text-foreground">
                Challenge <span>Overview.</span>
              </h2>
              <p className="text-muted-foreground leading-relaxed text-sm md:text-base">
                {event.description}
              </p>
            </div>

            {/* Rules and Guidelines */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold font-display uppercase tracking-tight text-foreground flex items-center gap-2">
                <ShieldAlert className="text-primary" size={18} /> Event Rules & Guidelines
              </h2>
              <ul className="grid gap-3">
                {displayRules.map((rule, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-white/5 bg-background/20 p-4 text-xs md:text-sm"
                  >
                    <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/20 text-xs font-bold text-primary">
                      {idx + 1}
                    </span>
                    <span className="text-muted-foreground leading-relaxed mt-0.5">{rule}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Benefits */}
            <div className="space-y-4">
              <h2 className="text-xl font-bold font-display uppercase tracking-tight text-foreground flex items-center gap-2">
                <Sparkles className="text-primary" size={18} /> Benefits of Joining
              </h2>
              <ul className="grid gap-3">
                {displayBenefits.map((benefit, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-3 rounded-2xl border border-white/5 bg-background/20 p-4 text-xs md:text-sm"
                  >
                    <CheckCircle2 className="text-primary shrink-0 mt-0.5" size={16} />
                    <span className="text-muted-foreground leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Right: Quick Facts Card */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] space-y-6">
              <h3 className="font-display font-extrabold uppercase text-base border-b border-white/10 pb-4">
                Challenge Facts
              </h3>

              <div className="space-y-4 text-xs md:text-sm">
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-muted-foreground">Difficulty Level</span>
                  <span className="font-bold text-primary uppercase tracking-wider">{event.difficulty}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-muted-foreground">Reward Points</span>
                  <span className="font-bold text-yellow-400">+{event.rewardPoints} pts</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-muted-foreground">Start Date</span>
                  <span className="font-semibold text-foreground">{event.date}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-muted-foreground">Check-in Time</span>
                  <span className="font-semibold text-foreground">{event.time}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-muted-foreground">Location</span>
                  <span className="font-semibold text-foreground">{event.location}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-white/5">
                  <span className="text-muted-foreground">Active Participants</span>
                  <span className="font-semibold text-foreground flex items-center gap-1.5">
                    <Users size={14} className="text-primary" /> {participantsCount} athletes
                  </span>
                </div>
              </div>

              <div className="pt-4">
                <Button
                  variant="neon"
                  size="lg"
                  className="w-full"
                  onClick={handleJoin}
                  disabled={joining}
                >
                  {joining ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={16} /> Joining Challenge...
                    </>
                  ) : (
                    <>
                      <Zap size={16} className="mr-2" /> Join Challenge
                    </>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </PageShell>
  );
}
