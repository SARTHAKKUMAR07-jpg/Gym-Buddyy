import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  ChevronLeft,
  Check,
  Clock,
  Flame,
  Gauge,
  Salad,
  Target,
  Users,
  Calendar,
  ShieldCheck,
} from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { planBySlug, plans, type Plan } from "@/data/plans";

export const Route = createFileRoute("/workout-plans/$slug")({
  loader: ({ params }) => {
    const plan = planBySlug(params.slug);
    if (!plan) throw notFound();
    return { plan };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.plan.name} Plan — GymBuddy India` },
      {
        name: "description",
        content: `${loaderData?.plan.name} program · ${loaderData?.plan.duration} · ${loaderData?.plan.schedule}. ${loaderData?.plan.tagline}`,
      },
      { property: "og:title", content: `${loaderData?.plan.name} Plan — GymBuddy` },
      { property: "og:description", content: loaderData?.plan.tagline },
    ],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Plan <span>not found.</span>
        </h1>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/workout-plans">All plans</Link>
        </Button>
      </section>
    </PageShell>
  ),
  errorComponent: ({ reset }) => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Something <span>went wrong.</span>
        </h1>
        <Button variant="neon" size="lg" onClick={reset} className="mt-8">
          Try again
        </Button>
      </section>
    </PageShell>
  ),
  component: PlanDetail,
});

function PlanDetail() {
  const { plan } = Route.useLoaderData();
  const others = plans.filter((p) => p.slug !== plan.slug);
  const [enrolled, setEnrolled] = useState(false);
  const [loading, setLoading] = useState(false);

  const enroll = () => {
    if (enrolled) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setEnrolled(true);
      toast.success(`Enrolled in ${plan.name}`, {
        description: `Your first session unlocks tomorrow. Coach ${plan.trainer.split(" · ")[0]} will be in touch.`,
      });
    }, 800);
  };

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <Link to="/workout-plans" className="back-link">
            <ChevronLeft size={16} /> All plans
          </Link>
          <p className="eyebrow">
            {plan.level} · {plan.duration}
          </p>
          <h1 className="subpage-title">
            {plan.name}
            <br />
            <span>{plan.tagline}</span>
          </h1>
          <p className="subpage-copy">
            Coach-led by {plan.trainer}. {plan.schedule}. Built for measurable progress with weekly
            benchmarks and recovery built in.
          </p>

          <div className="trainer-pricing" style={{ marginTop: "2rem" }}>
            <article>
              <span className="tag">
                <Clock size={12} /> Duration
              </span>
              <strong>{plan.duration}</strong>
              <small>{plan.schedule}</small>
            </article>
            <article className="featured">
              <span className="tag">
                <Flame size={12} /> Investment
              </span>
              <strong>{plan.price}</strong>
              <small>per month · cancel anytime</small>
            </article>
            <article>
              <span className="tag">
                <Gauge size={12} /> Energy burn
              </span>
              <strong>{plan.burn}</strong>
              <small>per session</small>
            </article>
          </div>

          <div className="trainer-cta" style={{ marginTop: "2rem" }}>
            <Button variant="neon" size="lg" onClick={enroll} disabled={loading || enrolled}>
              {enrolled ? "Enrolled ✓" : loading ? "Enrolling…" : "Enroll Now"}
            </Button>
            <Button variant="glass" size="lg" asChild>
              <Link to="/contact">Talk to a coach</Link>
            </Button>
          </div>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <Calendar size={14} /> Weekly schedule
            </p>
            <h2 className="section-title">
              Your <span>training week.</span>
            </h2>
          </div>
          <p className="section-copy">
            Every session is structured, programmed, and tracked. Show up — we'll handle the rest.
          </p>
        </div>
        <div className="process-grid">
          {plan.weeklySchedule.map((d: Plan["weeklySchedule"][number]) => (
            <article key={d.day}>
              <span className="step">{d.day}</span>
              <h3>{d.focus}</h3>
              <p>{d.detail}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="trainer-detail-cols">
          <div>
            <h2 className="section-subhead">
              <Target size={18} style={{ display: "inline", marginRight: 8 }} />
              Weekly targets
            </h2>
            <ul className="cert-list">
              {plan.weeklyTargets.map((t: string) => (
                <li key={t}>
                  <Check size={14} /> {t}
                </li>
              ))}
            </ul>
            <h2 className="section-subhead mt-12">
              <ShieldCheck size={18} style={{ display: "inline", marginRight: 8 }} />
              Trainer support
            </h2>
            <p className="muted-note">
              {plan.trainer} leads programming, weekly reviews, and form feedback. Direct chat
              in-app for the duration of your block.
            </p>
            <ul className="cert-list" style={{ marginTop: "1rem" }}>
              {plan.benefits.map((b: string) => (
                <li key={b}>
                  <Check size={14} /> {b}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="section-subhead">
              <Salad size={18} style={{ display: "inline", marginRight: 8 }} />
              Diet guidance
            </h2>
            <p className="muted-note">
              Indian-meal-friendly macro framework. Hit your protein, control your training-day
              carbs.
            </p>
            <div className="reviews-stack">
              {plan.diet.map((m: Plan["diet"][number]) => (
                <article key={m.meal}>
                  <strong
                    style={{
                      color: "var(--primary)",
                      letterSpacing: ".12em",
                      fontSize: ".7rem",
                      textTransform: "uppercase",
                    }}
                  >
                    {m.meal}
                  </strong>
                  <p style={{ marginTop: ".4rem" }}>{m.idea}</p>
                </article>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Compare</p>
            <h2 className="section-title">
              Other <span>plans.</span>
            </h2>
          </div>
        </div>
        <div className="plans-grid">
          {others.map((p) => (
            <article className="plan-card" key={p.slug}>
              <div>
                <span>{p.level}</span>
              </div>
              <h3>{p.name}</h3>
              <p className="plan-price">
                {p.price}
                <small> / month</small>
              </p>
              <dl>
                <div>
                  <dt>Duration</dt>
                  <dd>{p.duration}</dd>
                </div>
                <div>
                  <dt>Schedule</dt>
                  <dd>{p.schedule}</dd>
                </div>
              </dl>
              <ul>
                {p.benefits.slice(0, 3).map((b) => (
                  <li key={b}>
                    <Check />
                    {b}
                  </li>
                ))}
              </ul>
              <Button variant="glass" size="lg" asChild>
                <Link to="/workout-plans/$slug" params={{ slug: p.slug }}>
                  View {p.name}
                </Link>
              </Button>
            </article>
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "center", marginTop: "2.5rem" }}>
          <Button variant="neon" size="lg" asChild>
            <Link to="/find-buddy">
              <Users size={16} /> Find a training buddy
            </Link>
          </Button>
        </div>
      </Reveal>
    </PageShell>
  );
}
