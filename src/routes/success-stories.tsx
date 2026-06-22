import { createFileRoute } from "@tanstack/react-router";
import { Trophy, Star, TrendingUp, Users } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const transformations = [
  {
    name: "Karan Bhatia",
    city: "Delhi",
    duration: "24 Weeks",
    change: "−18 kg",
    metrics: "Bodyfat: 26% → 14%",
    quote: "Coach Rohit rebuilt my squat and my discipline. I finally trust my body again. The structured training plans and constant support made it possible.",
    badge: "Weight Loss Hero",
  },
  {
    name: "Meera Joshi",
    city: "Mumbai",
    duration: "16 Weeks",
    change: "+8 kg lean",
    metrics: "Squat: 60kg → 105kg",
    quote: "Came in skinny-fat, left with a physique I'd post. Arjun's plan is gold. Having a dedicated partner who expects me at the gym was the missing piece.",
    badge: "Strength Builder",
  },
  {
    name: "Sanya Reddy",
    city: "Pune",
    duration: "20 Weeks",
    change: "Sub-2 Half-marathon",
    metrics: "Pace: 6:15/km → 5:20/km",
    quote: "Neha taught me running is a system. Recovery built the speed, not the grind. The endurance programs here are outstanding.",
    badge: "Aerobic Engine",
  },
  {
    name: "Aditya Nair",
    city: "Bengaluru",
    duration: "12 Weeks",
    change: "+5 kg Muscle",
    metrics: "Bench: 80kg → 115kg",
    quote: "The community challenges pushed me past my plateaus. Seeing the leaderboard standings daily kept the fire lit.",
    badge: "Streak Master",
  },
];

export const Route = createFileRoute("/success-stories")({
  head: () => ({
    meta: [
      { title: "Success Stories & Transformation — GymBuddy" },
      { name: "description", content: "Real breakthroughs, lifting benchmarks, and transformations from the GymBuddy community." },
    ],
  }),
  component: SuccessStories,
});

function SuccessStories() {
  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Real work, real outcomes</p>
          <h1 className="subpage-title">
            Success <span>Stories.</span>
          </h1>
          <p className="subpage-copy">
            No filters, no shortcuts. These are verified transformation benchmarks and strength progressions logged by active members across India.
          </p>
        </Reveal>
      </section>

      {/* Grid of Stories */}
      <Reveal className="section-shell pt-0">
        <div className="grid gap-8 md:grid-cols-2">
          {transformations.map((t, idx) => (
            <article
              key={idx}
              className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-start border-b border-white/10 pb-4 mb-4">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-foreground uppercase tracking-tight">
                      {t.name}
                    </h3>
                    <span className="text-xs text-muted-foreground mt-0.5 block">{t.city} crew</span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-yellow-500/20 px-3 py-1 text-xs font-bold text-yellow-400">
                    <Trophy size={12} /> {t.badge}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 bg-background/20 rounded-2xl border border-white/5 p-4 mb-4">
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Duration</span>
                    <strong className="text-sm font-bold text-foreground mt-0.5 block">{t.duration}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Result achieved</span>
                    <strong className="text-sm font-bold text-primary mt-0.5 block">{t.change}</strong>
                  </div>
                  <div className="col-span-2 border-t border-white/5 pt-2 mt-1">
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider block">Key progression metric</span>
                    <strong className="text-xs text-muted-foreground mt-0.5 block">{t.metrics}</strong>
                  </div>
                </div>

                <blockquote className="text-sm italic text-muted-foreground leading-relaxed mt-4">
                  "{t.quote}"
                </blockquote>
              </div>
            </article>
          ))}
        </div>
      </Reveal>

      {/* Proof banner */}
      <Reveal className="section-shell pt-0">
        <div className="cta-band rounded-3xl border border-white/10 p-6 md:p-10">
          <div>
            <p className="eyebrow">
              <Star size={14} className="fill-current text-primary" /> Collective standard
            </p>
            <h2 className="font-display text-2xl font-bold uppercase tracking-tight mt-2 text-foreground">
              Your breakthrough is next.
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-lg leading-relaxed">
              Join thousands of athletes who are breaking plateaus, building consistency, and achieving tangible results with GymBuddy.
            </p>
          </div>
          <Button variant="neon" size="lg" className="shrink-0">
            <Link to="/auth">Start Your Journey</Link>
          </Button>
        </div>
      </Reveal>
    </PageShell>
  );
}
