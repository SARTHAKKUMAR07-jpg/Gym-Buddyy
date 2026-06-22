import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, ChevronLeft, Flame, Trophy, Zap } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { challengeBySlug, type Challenge, type ChallengeDay } from "@/data/challenge";
import { userStore, useStoreVersion } from "@/lib/user-store";

export const Route = createFileRoute("/challenge/$slug")({
  loader: ({ params }) => {
    const challenge = challengeBySlug(params.slug);
    if (!challenge) throw notFound();
    return { challenge };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.challenge.name} — GymBuddy Challenge` },
      {
        name: "description",
        content: `${loaderData?.challenge.tagline} Track progress, earn badges, finish strong.`,
      },
      { property: "og:title", content: loaderData?.challenge.name },
      { property: "og:description", content: loaderData?.challenge.tagline },
    ],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Challenge <span>not found.</span>
        </h1>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/community">All challenges</Link>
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
  component: ChallengePage,
});

function ChallengePage() {
  const { challenge } = Route.useLoaderData();
  useStoreVersion();
  const progress = userStore.getChallenge(challenge.slug);
  const checkins = useMemo(() => new Set(progress?.checkins ?? []), [progress]);
  const totalDays = challenge.totalDays;
  const [today, setToday] = useState(() => Math.max(1, (progress?.checkins.length ?? 0) + 1));
  const pct = Math.round((checkins.size / totalDays) * 100);

  const checkIn = (day: number) => {
    if (checkins.has(day)) {
      toast("Already checked in", { description: `Day ${day} is logged.` });
      return;
    }
    userStore.checkInChallenge(challenge.slug, day);
    setToday(day + 1);
    toast.success(`Day ${day} checked in 🔥`, { description: "Streak updated." });
    const milestone = challenge.milestones.find(
      (m: Challenge["milestones"][number]) => m.day === day,
    );
    if (milestone) {
      userStore.awardBadge(milestone.badge);
      toast(`🏆 ${milestone.badge}`, { description: milestone.reward });
    }
    if (checkins.size + 1 === totalDays) {
      toast.success("🎉 Challenge complete!", {
        description: "Achievement unlocked. Share your win in the community.",
      });
    }
  };

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <Link to="/community" className="back-link">
            <ChevronLeft size={16} /> Back to community
          </Link>
          <p className="eyebrow" style={{ color: challenge.color }}>
            <Flame size={14} /> Live · {challenge.athletes} · {challenge.difficulty}
          </p>
          <h1 className="subpage-title">
            {challenge.name}
            <br />
            <span>{challenge.duration} of work.</span>
          </h1>
          <p className="subpage-copy">
            {challenge.tagline} Check in every day to keep the streak alive.
          </p>

          <div className="progress-band mt-8">
            <div className="progress-cell">
              <strong>{checkins.size}</strong>
              <span>Days completed</span>
            </div>
            <div className="progress-cell">
              <strong>{checkins.size}</strong>
              <span>Current streak</span>
            </div>
            <div className="progress-cell">
              <strong>{pct}%</strong>
              <span>Challenge progress</span>
            </div>
            <div style={{ gridColumn: "1 / -1" }}>
              <div className="progress-bar">
                <div style={{ width: `${pct}%`, background: challenge.color }} />
              </div>
            </div>
          </div>

          <div className="trainer-cta mt-8">
            <Button
              variant="neon"
              size="lg"
              onClick={() => checkIn(today <= totalDays ? today : totalDays)}
              disabled={checkins.size >= totalDays}
            >
              <Check size={16} />{" "}
              {checkins.size >= totalDays
                ? "Challenge complete!"
                : `Check in Day ${today <= totalDays ? today : totalDays}`}
            </Button>
            <Button variant="glass" size="lg" asChild>
              <Link to="/dashboard">My dashboard</Link>
            </Button>
          </div>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <Trophy size={14} /> Milestones
            </p>
            <h2 className="section-title">
              Earn <span>badges + rewards.</span>
            </h2>
          </div>
        </div>
        <div className="milestone-grid">
          {challenge.milestones.map((m: Challenge["milestones"][number]) => {
            const earned = checkins.size >= m.day;
            return (
              <article key={m.day} data-earned={earned}>
                <span>Day {m.day}</span>
                <strong>{m.badge}</strong>
                <p>{m.reward}</p>
              </article>
            );
          })}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <Zap size={14} /> Full {challenge.duration} program
            </p>
            <h2 className="section-title">
              Day by <span>day.</span>
            </h2>
          </div>
          <p className="section-copy">
            Each day has a focus, exercises, sets and reps. Check in when complete.
          </p>
        </div>
        <div className="day-grid">
          {challenge.days.map((d: ChallengeDay) => {
            const done = checkins.has(d.day);
            return (
              <article key={d.day} className="day-card" data-done={done}>
                <header>
                  <h4>{d.title}</h4>
                  <span>
                    {d.duration} · {d.calories} kcal
                  </span>
                </header>
                <ul>
                  {d.exercises.map((ex) => (
                    <li key={ex.name}>
                      <b>{ex.name}</b>
                      <small>
                        {ex.sets} × {ex.reps}
                      </small>
                    </li>
                  ))}
                </ul>
                <Button
                  variant={done ? "glass" : "neon"}
                  size="sm"
                  onClick={() => checkIn(d.day)}
                  disabled={done}
                >
                  {done ? (
                    <>
                      <Check size={14} /> Completed
                    </>
                  ) : (
                    "Check in"
                  )}
                </Button>
              </article>
            );
          })}
        </div>
      </Reveal>
    </PageShell>
  );
}
