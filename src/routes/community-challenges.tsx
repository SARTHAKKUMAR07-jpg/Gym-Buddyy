import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame, Trophy, Users, Award, ChevronLeft } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { challenges } from "@/data/challenge";

export const Route = createFileRoute("/community-challenges")({
  head: () => ({
    meta: [
      { title: "Community Challenges — GymBuddy" },
      { name: "description", content: "Join active 30-day strength, fat loss, or beginner kickstart challenges with GymBuddy." },
    ],
  }),
  component: CommunityChallengesPage,
});

function CommunityChallengesPage() {
  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <Link to="/community" className="back-link">
            <ChevronLeft size={16} /> Back to community
          </Link>
          <p className="eyebrow mt-4">Compete and grow together</p>
          <h1 className="subpage-title">
            Community <span>Challenges.</span>
          </h1>
          <p className="subpage-copy">
            Programmed workout paths to test your limits. Earn verified badges, level up your streak, and push your crew up the ranks.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="challenge-grid">
          {challenges.map((c) => (
            <article
              key={c.slug}
              className="challenge-tile"
              style={{ ["--accent" as never]: c.color }}
            >
              <div className="ct-head">
                <span className="ct-difficulty" data-level={c.difficulty}>
                  {c.difficulty}
                </span>
                <span className="ct-duration">
                  <Flame size={12} /> {c.duration}
                </span>
              </div>
              <h3>{c.name}</h3>
              <p>{c.tagline}</p>
              <div className="ct-meta">
                <span>
                  <Users size={12} /> {c.athletes}
                </span>
                <span>
                  <Trophy size={12} /> {c.milestones.length} badges
                </span>
              </div>
              <Button variant="neon" size="sm" asChild>
                <Link to="/challenge/$slug" params={{ slug: c.slug }}>
                  Join challenge
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </Reveal>
    </PageShell>
  );
}
