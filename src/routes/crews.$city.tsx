import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { MapPin, Users, Award, Calendar, ChevronLeft, Check, Compass, ShieldAlert } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { SAMPLE_EVENTS, logUserActivity, auth, getProfile, db } from "@/lib/firebase";
import { collection, getDocs, query, where } from "firebase/firestore";
import { toast } from "sonner";

// Static city crew metadata mapping
const cityCrewData: Record<
  string,
  {
    name: string;
    members: string;
    focus: string;
    description: string;
    gyms: string[];
    events: { title: string; date: string; location: string; time: string }[];
  }
> = {
  delhi: {
    name: "Delhi Iron Crew",
    members: "1,840",
    focus: "Powerlifting & Strength",
    description: "The capital's heaviest hitting strength network. Coached by elite lifters, hosting weekly barbell benchmarks.",
    gyms: ["Barbell Republic, Hauz Khas", "Anytime Fitness, Connaught Place", "Iron Temple, Greater Kailash"],
    events: [
      {
        title: "Apex bench-press benchmark",
        date: "03 Aug 2026",
        location: "Barbell Republic, Hauz Khas",
        time: "10:00 AM",
      },
      {
        title: "Delhi Marathon 2026",
        date: "24 Nov 2026",
        location: "India Gate, Delhi",
        time: "06:00 AM",
      },
    ],
  },
  mumbai: {
    name: "Mumbai Olympia Crew",
    members: "1,510",
    focus: "Bodybuilding & Hypertrophy",
    description: "Coastal India's bodybuilding hub. Focused on high-intensity volume, aesthetic splits, and premium coaching.",
    gyms: ["Olympia Gym, Bandra West", "Gold's Gym, Bandra East", "Nitros Fitness, Juhu"],
    events: [
      {
        title: "GymBuddy Open bodybuilding",
        date: "17 Aug 2026",
        location: "Olympia Gym, Bandra West",
        time: "05:00 PM",
      },
    ],
  },
  bengaluru: {
    name: "Bengaluru Pulse Crew",
    members: "1,280",
    focus: "Hybrid Athlete & Conditioning",
    description: "Silicon Valley's conditioning network. Blending zone 2 runs, heavy kettlebell swings, and mobility routines.",
    gyms: ["Pulse Athletic Club, Indiranagar", "Cult.fit, HSR Layout", "Chisel, Koramangala"],
    events: [
      {
        title: "Sunrise mobility flow",
        date: "20 Jul 2026",
        location: "Cubbon Park, Bengaluru",
        time: "06:30 AM",
      },
    ],
  },
  pune: {
    name: "Pune Endure Crew",
    members: "960",
    focus: "Endurance & Recovery",
    description: "Pune's premier endurance network. Building threshold capacity, weekly group runs, and post-workout recover sessions.",
    gyms: ["Endure Athletics, Koregaon Park", "MultiFit, Kalyani Nagar", "Gold's Gym, Kalyani Nagar"],
    events: [
      {
        title: "Koregaon Park 10K Run",
        date: "10 Sep 2026",
        location: "Endure Athletics Track",
        time: "05:30 AM",
      },
    ],
  },
  hyderabad: {
    name: "Hyderabad Pump Crew",
    members: "820",
    focus: "Functional Fitness & Cross",
    description: "High intensity functional crew in Jubilee Hills. Building mobility, clean lifting, and metabolic conditioning.",
    gyms: ["Pump House, Jubilee Hills", "Cult.fit, Gachibowli", "Iron Society, Banjara Hills"],
    events: [
      {
        title: "Jubilee Hills Kettlebell Meet",
        date: "05 Oct 2026",
        location: "Pump House, Jubilee Hills",
        time: "07:00 AM",
      },
    ],
  },
  gurugram: {
    name: "Gurugram Iron Crew",
    members: "1,120",
    focus: "Olympic Weightlifting & Strength",
    description: "Millennium City's heavy lifters. Structured weightlifting periods, snatch technique drills, and heavy overhead holds.",
    gyms: ["Iron Vault, DLF Phase 3", "Fit Connect, Cyber City", "Gold's Gym, Sector 56"],
    events: [
      {
        title: "Iron Streak Finals",
        date: "12 Jul 2026",
        location: "Iron Vault, DLF Phase 3",
        time: "11:00 AM",
      },
    ],
  },
};

export const Route = createFileRoute("/crews/$city")({
  loader: async ({ params }) => {
    const cityKey = params.city.toLowerCase();
    const crew = cityCrewData[cityKey];

    // Fetch local coaches from Firestore dynamically
    let localCoaches: any[] = [];
    try {
      const trainersRef = collection(db, "trainers");
      const q = query(trainersRef, where("published", "==", true));
      const snap = await getDocs(q);
      localCoaches = snap.docs
        .map((docSnap) => {
          const data = docSnap.data();
          return {
            slug: docSnap.id,
            name: data.name || "Unnamed Trainer",
            place: data.city || "",
            gym: data.gym || "",
            specialty: data.specialization || "General Fitness",
            image: data.imageUrl || data.profilePhotoUrl || "",
            rating: data.rating || 0,
          };
        })
        .filter((c) => c.place?.toLowerCase().includes(params.city.toLowerCase()));
    } catch (e) {
      console.error("Failed to load local coaches from Firestore:", e);
    }

    return { crew, city: params.city, localCoaches };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.crew?.name || loaderData?.city} Crew — GymBuddy` },
      { name: "description", content: `Join the ${loaderData?.crew?.name || loaderData?.city} training crew, see local coaches, upcoming events, and partner gyms.` },
    ],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Crew <span>not found.</span>
        </h1>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/community">All crews</Link>
        </Button>
      </section>
    </PageShell>
  ),
  component: CrewPage,
});

function CrewPage() {
  const { crew, city, localCoaches } = Route.useLoaderData();
  const [joined, setJoined] = useState(() => {
    return localStorage.getItem(`joined_crew_${city.toLowerCase()}`) === "true";
  });

  const cityDisplayName = city.charAt(0).toUpperCase() + city.slice(1);

  const handleJoin = async () => {
    const user = auth.currentUser;
    const profile = user ? await getProfile(user.uid) : null;
    
    if (joined) {
      localStorage.removeItem(`joined_crew_${city.toLowerCase()}`);
      setJoined(false);
      
      if (user) {
        await logUserActivity(
          user.uid,
          user.email || "",
          profile?.display_name || "Athlete",
          "Cancelled Challenge",
          `Left the ${cityDisplayName} Crew`,
          "Cancelled",
          `${cityDisplayName} Crew`
        );
      }
      
      toast.success(`Left the ${cityDisplayName} Crew`);
    } else {
      localStorage.setItem(`joined_crew_${city.toLowerCase()}`, "true");
      setJoined(true);
      
      if (user) {
        await logUserActivity(
          user.uid,
          user.email || "",
          profile?.display_name || "Athlete",
          "Joined Community Challenge",
          `Joined the ${cityDisplayName} Crew`,
          "Active",
          `${cityDisplayName} Crew`
        );
      }
      
      toast.success(`Successfully joined the ${cityDisplayName} Crew! Welcome to the team 💪`);
    }
  };

  if (!crew) {
    return (
      <PageShell>
        <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
          <h1 className="subpage-title">
            Crew <span>not available.</span>
          </h1>
          <p className="mt-4 text-muted-foreground">We are not live in this city yet.</p>
          <Button variant="neon" size="lg" asChild className="mt-8">
            <Link to="/community">All crews</Link>
          </Button>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <Link to="/community" className="back-link">
            <ChevronLeft size={16} /> Back to community
          </Link>
          <p className="eyebrow mt-4">
            <Users size={14} /> Training Crew · {crew.members} Members
          </p>
          <h1 className="subpage-title">
            {crew.name}
            <br />
            <span>{crew.focus}</span>
          </h1>
          <p className="subpage-copy">{crew.description}</p>
          <div className="mt-8">
            <Button
              variant={joined ? "neon" : "neon"}
              size="lg"
              onClick={handleJoin}
              className={`transition-all duration-300 ${
                joined ? "bg-green-600 hover:bg-green-700 text-white border-green-600 shadow-[0_0_15px_rgba(22,163,74,0.4)]" : ""
              }`}
            >
              {joined ? (
                <>
                  <Check size={16} className="mr-2" /> Joined Crew
                </>
              ) : (
                "Join Crew"
              )}
            </Button>
          </div>
        </Reveal>
      </section>

      {/* Coaches Section */}
      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <Award size={14} /> Elite Guidance
            </p>
            <h2 className="section-title">
              Local <span>Coaches.</span>
            </h2>
          </div>
        </div>
        {localCoaches.length === 0 ? (
          <p className="text-muted-foreground mt-8">No local coaches currently active. Remote coaching available.</p>
        ) : (
          <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3 mt-8">
            {localCoaches.map((trainer) => (
              <article className="trainer-card" key={trainer.slug}>
                <div className="trainer-visual">
                  <img src={trainer.image} alt={trainer.name} />
                  <div className="trainer-shade" />
                  <div className="trainer-rating">⭐ {trainer.rating}</div>
                </div>
                <div className="trainer-heading">
                  <p>{trainer.specialty}</p>
                  <h3>{trainer.name}</h3>
                  <span>📍 {trainer.gym}</span>
                  <Button variant="neon" size="sm" asChild className="mt-4">
                    <Link to="/trainers/$slug" params={{ slug: trainer.slug }}>
                      View Profile
                    </Link>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Reveal>

      {/* Gym Locations & Events */}
      <Reveal className="section-shell pt-0">
        <div className="grid gap-12 md:grid-cols-2">
          {/* Gym Locations */}
          <div>
            <div className="section-heading mb-6">
              <div>
                <p className="eyebrow">
                  <Compass size={14} /> Partner Gyms
                </p>
                <h2 className="text-2xl font-bold font-display uppercase tracking-tight">
                  Where we <span>train.</span>
                </h2>
              </div>
            </div>
            <ul className="space-y-4">
              {crew.gyms.map((gym, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-3 rounded-2xl border border-white/10 bg-background/30 p-4"
                >
                  <MapPin className="text-primary mt-1 shrink-0" size={16} />
                  <div>
                    <h4 className="font-bold text-foreground text-sm">{gym.split(",")[0]}</h4>
                    <p className="text-xs text-muted-foreground mt-0.5">{gym.split(",").slice(1).join(",")}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* City Events */}
          <div>
            <div className="section-heading mb-6">
              <div>
                <p className="eyebrow">
                  <Calendar size={14} /> What's Upcoming
                </p>
                <h2 className="text-2xl font-bold font-display uppercase tracking-tight">
                  Upcoming <span>Crew Events.</span>
                </h2>
              </div>
            </div>
            {crew.events.length === 0 ? (
              <p className="text-muted-foreground">No upcoming crew events scheduled for this month.</p>
            ) : (
              <ul className="space-y-4">
                {crew.events.map((e, idx) => (
                  <li
                    key={idx}
                    className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-background/30 p-4 transition hover:border-primary/30"
                  >
                    <div className="flex justify-between items-start gap-2">
                      <h4 className="font-bold font-display uppercase text-sm text-foreground">{e.title}</h4>
                      <span className="text-[10px] uppercase bg-primary/20 px-2 py-0.5 rounded text-primary font-bold shrink-0">{e.time}</span>
                    </div>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5 mt-1">
                      <Calendar size={12} className="text-primary" /> {e.date}
                    </p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                      <MapPin size={12} className="text-primary" /> {e.location}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Reveal>
    </PageShell>
  );
}
