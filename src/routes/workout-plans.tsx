import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  Clock,
  Dumbbell,
  Flame,
  Gauge,
  HeartPulse,
  LineChart,
  Salad,
  Star,
  Users,
} from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { plans } from "@/data/plans";

const includes = [
  {
    icon: Dumbbell,
    title: "Block periodization",
    text: "Hypertrophy, strength, and peak blocks engineered to compound over the program.",
  },
  {
    icon: LineChart,
    title: "Performance dashboard",
    text: "Track volume, intensity, PRs, sleep, and readiness across every session.",
  },
  {
    icon: HeartPulse,
    title: "Recovery protocols",
    text: "Mobility flows, deload weeks, and HRV-aware adjustments built into the calendar.",
  },
  {
    icon: Salad,
    title: "Nutrition framework",
    text: "Daily macro and calorie targets matched to Indian meals and your training load.",
  },
];

const compare = [
  { feature: "Coach-designed sessions", a: true, b: true, c: true },
  { feature: "Video exercise library", a: true, b: true, c: true },
  { feature: "Weekly benchmarks", a: false, b: true, c: true },
  { feature: "Community crew access", a: false, b: true, c: true },
  { feature: "1:1 coach check-ins", a: false, b: false, c: true },
  { feature: "Custom recovery protocols", a: false, b: false, c: true },
];

const reviews = [
  {
    quote:
      "Foundation rebuilt my squat from scratch. First time training in Delhi felt sustainable instead of punishing.",
    name: "Aditya Malhotra",
    plan: "Foundation graduate",
  },
  {
    quote:
      "Hit a 180 kg deadlift in the Performance block. The benchmarks made every week in Mumbai feel like progress.",
    name: "Ritika Sen",
    plan: "Performance graduate",
  },
  {
    quote:
      "Apex is what a real program looks like. Coach check-ins kept me honest through a 12-week peak in Bengaluru.",
    name: "Karthik Iyer",
    plan: "Apex graduate",
  },
];

export const Route = createFileRoute("/workout-plans")({
  head: () => ({
    meta: [
      { title: "Performance Workout Plans — GymBuddy" },
      {
        name: "description",
        content:
          "Choose beginner, intermediate, or advanced performance programs with complete schedules and coaching.",
      },
      { property: "og:title", content: "Performance Workout Plans — GymBuddy" },
      {
        property: "og:description",
        content: "Structured training systems built for measurable progress.",
      },
    ],
  }),
  component: Plans,
});

function Plans() {
  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Train with intent</p>
          <h1 className="subpage-title">
            One system.
            <br />
            <span>Your next level.</span>
          </h1>
          <p className="subpage-copy">
            Coach-designed programs with clear schedules, performance targets, recovery protocols,
            and a community that keeps you accountable.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="plans-grid">
          {plans.map((plan) => (
            <article
              className={`plan-card ${plan.featured ? "plan-featured" : ""}`}
              key={plan.name}
            >
              <div>
                <span>{plan.level}</span>
                {plan.featured && <b>Most popular</b>}
              </div>
              <h2>{plan.name}</h2>
              <p className="plan-price">
                {plan.price}
                <small> / month</small>
              </p>
              <dl>
                <div>
                  <dt>
                    <Clock />
                    Duration
                  </dt>
                  <dd>{plan.duration}</dd>
                </div>
                <div>
                  <dt>
                    <Gauge />
                    Schedule
                  </dt>
                  <dd>{plan.schedule}</dd>
                </div>
                <div>
                  <dt>
                    <Flame />
                    Burn
                  </dt>
                  <dd>{plan.burn}</dd>
                </div>
              </dl>
              <ul>
                {plan.benefits.map((x) => (
                  <li key={x}>
                    <Check />
                    {x}
                  </li>
                ))}
              </ul>
              <Button variant={plan.featured ? "neon" : "glass"} size="lg" asChild>
                {plan.slug === "performance" ? (
                  <Link to="/payment" search={{ plan: plan.slug }}>
                    Choose {plan.name}
                  </Link>
                ) : (
                  <Link to="/workout-plans/$slug" params={{ slug: plan.slug }}>
                    Choose {plan.name}
                  </Link>
                )}
              </Button>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">What's in every plan</p>
            <h2 className="section-title">
              Built like a <span>real program.</span>
            </h2>
          </div>
          <p className="section-copy">
            Every tier ships with the architecture professional coaches use—periodization, recovery,
            and measurement included.
          </p>
        </div>
        <div className="feature-grid">
          {includes.map((item, i) => (
            <article className="feature-panel" key={item.title}>
              <item.icon />
              <span>0{i + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Side by side</p>
            <h2 className="section-title">
              Compare <span>the tiers.</span>
            </h2>
          </div>
        </div>
        <div className="compare-table">
          <div className="compare-row compare-head">
            <span>Feature</span>
            <span>Foundation</span>
            <span>Performance</span>
            <span>Apex</span>
          </div>
          {compare.map((row) => (
            <div className="compare-row" key={row.feature}>
              <span>{row.feature}</span>
              <span>{row.a ? <Check /> : "—"}</span>
              <span>{row.b ? <Check /> : "—"}</span>
              <span>{row.c ? <Check /> : "—"}</span>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Member outcomes</p>
            <h2 className="section-title">
              Real <span>graduates.</span>
            </h2>
          </div>
        </div>
        <div className="reviews-grid">
          {reviews.map((r) => (
            <article key={r.name} className="review-card">
              <div className="review-stars" aria-label="5 star rating">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} size={14} className="fill-primary" />
                ))}
              </div>
              <blockquote>"{r.quote}"</blockquote>
              <footer>
                <strong>{r.name}</strong>
                <span>{r.plan}</span>
              </footer>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="cta-band">
          <div>
            <p className="eyebrow">
              <Users size={14} />
              Join our community
            </p>
            <h2>Pick a program. Start this week.</h2>
            <p>
              Every plan includes a 14-day satisfaction guarantee. If your first block doesn't move
              you, we refund it.
            </p>
          </div>
          <Button variant="neon" size="lg" asChild>
            <Link to="/workout-plans/$slug" params={{ slug: "performance" }}>
              Start Performance
            </Link>
          </Button>
        </div>
      </Reveal>
    </PageShell>
  );
}
