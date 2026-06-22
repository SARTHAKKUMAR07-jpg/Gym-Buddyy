import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Award, Brain, Compass, Target } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { TrainerCard } from "@/components/trainer-card";
import { trainers, disciplines } from "@/data/trainers";

const process = [
  {
    step: "01",
    title: "Define the target",
    text: "We map your goals, schedule, and current baseline into a clear training profile.",
  },
  {
    step: "02",
    title: "Match the coach",
    text: "Get paired with the top three coaches whose specialty and style fit your profile.",
  },
  {
    step: "03",
    title: "Build the system",
    text: "Your coach designs your block plan, weekly check-ins, and performance benchmarks.",
  },
  {
    step: "04",
    title: "Ship the work",
    text: "Train, log, refine. Recovery, mobility, and progress reviews are built into the rhythm.",
  },
];
const values = [
  {
    icon: Award,
    title: "Verified credentials",
    text: "Every coach passes credential, identity, and outcome verification before joining.",
  },
  {
    icon: Target,
    title: "Goal-first programming",
    text: "No template plans. Every block is engineered around your specific milestones.",
  },
  {
    icon: Brain,
    title: "Coaching, not cheerleading",
    text: "Expect honest feedback, sharper standards, and progress you can measure.",
  },
  {
    icon: Compass,
    title: "Local + remote",
    text: "Train in-person across 8 Indian cities or fully remote with weekly video check-ins.",
  },
];

export const Route = createFileRoute("/trainers")({
  head: () => ({
    meta: [
      { title: "Elite Personal Trainers in India — GymBuddy" },
      {
        name: "description",
        content:
          "Meet verified Indian personal trainers across Delhi, Mumbai, Bengaluru, Pune, Hyderabad and more.",
      },
      { property: "og:title", content: "Elite Personal Trainers — GymBuddy" },
      { property: "og:description", content: "Expert guidance. Real accountability." },
    ],
  }),
  component: Trainers,
});

function Trainers() {
  const [active, setActive] = useState<(typeof disciplines)[number]>("All disciplines");
  const filtered = useMemo(
    () =>
      active === "All disciplines" ? trainers : trainers.filter((t) => t.discipline === active),
    [active],
  );

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Top 1% performance network</p>
          <h1 className="subpage-title">
            Elite <span>specialists.</span>
            <br />
            Serious results.
          </h1>
          <p className="subpage-copy">
            Every GymBuddy coach is vetted for expertise, real-world results, and the ability to
            turn ambition into disciplined progress.
          </p>
          <div className="filter-row" role="tablist" aria-label="Filter trainers by discipline">
            {disciplines.map((f) => (
              <button
                key={f}
                type="button"
                role="tab"
                aria-selected={active === f}
                data-active={active === f}
                onClick={() => setActive(f)}
              >
                {f}
              </button>
            ))}
          </div>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        {filtered.length === 0 ? (
          <div className="buddy-empty animate-fade-in">
            <p>No coaches in this discipline yet. Try another filter.</p>
          </div>
        ) : (
          <div key={active} className="grid gap-7 md:grid-cols-2 xl:grid-cols-3 animate-fade-in">
            {filtered.map((trainer) => (
              <TrainerCard key={trainer.slug} trainer={trainer} />
            ))}
          </div>
        )}
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">How matching works</p>
            <h2 className="section-title">
              From signup to <span>session one.</span>
            </h2>
          </div>
          <p className="section-copy">
            A structured intake gets you matched with the right coach in under 72 hours—no
            guesswork, no generic plans.
          </p>
        </div>
        <div className="process-grid">
          {process.map((p) => (
            <article key={p.step}>
              <span className="step">{p.step}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Coaching standards</p>
            <h2 className="section-title">
              What every <span>coach owes you.</span>
            </h2>
          </div>
        </div>
        <div className="feature-grid">
          {values.map((item, index) => (
            <article className="feature-panel" key={item.title}>
              <item.icon />
              <span>0{index + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </Reveal>
    </PageShell>
  );
}
