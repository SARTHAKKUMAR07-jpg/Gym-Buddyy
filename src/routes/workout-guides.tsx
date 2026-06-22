import { createFileRoute, Link } from "@tanstack/react-router";
import { Dumbbell, Clock, Flame, BarChart } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const guides = [
  {
    title: "Push-Pull-Legs (PPL) Split",
    difficulty: "Intermediate to Advanced",
    duration: "6 Days/Week",
    time: "60-75 Mins",
    text: "The gold standard for hypertrophy. Separate your upper body pushing muscles, pulling muscles, and lower body for maximum recovery and growth.",
    split: [
      { day: "Push", target: "Chest, Shoulders & Triceps (Bench Press, Overhead Press, Dips)" },
      { day: "Pull", target: "Back, Rear Delts & Biceps (Deadlifts, Pull-ups, Rows, Curls)" },
      { day: "Legs", target: "Quads, Hamstrings & Calves (Squats, RDLs, Leg Presses)" },
    ],
  },
  {
    title: "Upper-Lower Split",
    difficulty: "Beginner to Intermediate",
    duration: "4 Days/Week",
    time: "45-60 Mins",
    text: "Highly efficient split focusing on frequency over daily volume. Perfect for combining muscle gains with sports or running.",
    split: [
      { day: "Upper A", target: "Horizontal Push/Pull focus (Bench Press, Cable Rows, DB Incline)" },
      { day: "Lower A", target: "Quad dominant focus (Back Squats, Bulgarian Split Squats)" },
      { day: "Upper B", target: "Vertical Push/Pull focus (Overhead Press, Pullups, Lat Raises)" },
      { day: "Lower B", target: "Posterior chain focus (Deadlifts, Hamstring Curls, Calf Raises)" },
    ],
  },
  {
    title: "Full Body Strength",
    difficulty: "Beginner",
    duration: "3 Days/Week",
    time: "45 Mins",
    text: "Ideal for beginners building movement foundations. Hit every major muscle group each session to maximize motor learning and consistency.",
    split: [
      { day: "Workout A", target: "Squats, Bench Press, Lat Pulldowns, Plank" },
      { day: "Workout B", target: "Deadlifts, Overhead Press, Dumbbell Rows, Hanging Knee Raises" },
      { day: "Workout C", target: "Goblet Squats, Incline Press, Facepulls, Cable Curls" },
    ],
  },
];

export const Route = createFileRoute("/workout-guides")({
  head: () => ({
    meta: [
      { title: "Structured Workout Guides — GymBuddy" },
      { name: "description", content: "Beginner, intermediate and advanced strength programs curated by elite Indian coaches." },
    ],
  }),
  component: WorkoutGuides,
});

function WorkoutGuides() {
  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Programs with purpose</p>
          <h1 className="subpage-title">
            Workout <span>Guides.</span>
          </h1>
          <p className="subpage-copy">
            Structured workout splits designed by elite coaches. Choose a split that fits your schedule, experience, and recovery capacity.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="grid gap-8 lg:grid-cols-3">
          {guides.map((g, idx) => (
            <article
              key={idx}
              className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-center gap-2 border-b border-white/10 pb-4 mb-4">
                  <h3 className="font-display font-extrabold text-lg text-foreground uppercase tracking-tight leading-tight">
                    {g.title}
                  </h3>
                  <Dumbbell className="text-primary shrink-0" size={18} />
                </div>

                <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <Clock size={12} className="text-primary" /> {g.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <Flame size={12} className="text-primary" /> {g.duration}
                  </span>
                  <span className="flex items-center gap-1">
                    <BarChart size={12} className="text-primary" /> {g.difficulty}
                  </span>
                </div>

                <p className="text-sm text-muted-foreground leading-relaxed mb-6">
                  {g.text}
                </p>

                <div className="space-y-3">
                  <h4 className="text-xs font-bold text-primary uppercase tracking-widest">Typical Split</h4>
                  {g.split.map((s, sidx) => (
                    <div
                      key={sidx}
                      className="rounded-xl border border-white/5 bg-background/20 p-3 text-xs flex gap-2"
                    >
                      <b className="text-foreground shrink-0 w-16">{s.day}</b>
                      <span className="text-muted-foreground">{s.target}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-8 pt-4 border-t border-white/10">
                <Button variant="neon" size="sm" className="w-full" asChild>
                  <Link to="/workout-plans">Start This Program</Link>
                </Button>
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </PageShell>
  );
}
