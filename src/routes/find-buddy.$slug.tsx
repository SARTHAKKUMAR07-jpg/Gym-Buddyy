import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ChevronLeft, MapPin, Target, Calendar, Gauge, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { buddyBySlug } from "@/data/trainers";
import { auth, logUserActivity } from "@/lib/firebase";

export const Route = createFileRoute("/find-buddy/$slug")({
  loader: ({ params }) => {
    const buddy = buddyBySlug(params.slug);
    if (!buddy) throw notFound();
    return { buddy };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.buddy.name} — Gym Buddy · GymBuddy India` },
      {
        name: "description",
        content: `Train with ${loaderData?.buddy.name} at ${loaderData?.buddy.gym}, ${loaderData?.buddy.city}.`,
      },
    ],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Buddy <span>not found.</span>
        </h1>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/find-buddy">Browse buddies</Link>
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
  component: BuddyDetail,
});

function BuddyDetail() {
  const { buddy } = Route.useLoaderData();
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const sendRequest = () => {
    if (sent) return;
    setLoading(true);
    setTimeout(async () => {
      setLoading(false);
      setSent(true);

      const user = auth.currentUser;
      if (user) {
        await logUserActivity(
          user.uid,
          user.email || "",
          user.displayName || "Athlete",
          "Sent Buddy Request",
          `Requested connection with ${buddy.name}`,
          "Pending"
        );
      }

      toast.success(`Request sent to ${buddy.name}`, {
        description: "You'll hear back within 24 hours.",
      });
    }, 700);
  };

  return (
    <PageShell>
      <section className="trainer-detail-hero">
        <div className="section-shell">
          <Link to="/find-buddy" className="back-link">
            <ChevronLeft size={16} /> Back to buddies
          </Link>
          <div className="trainer-detail-grid">
            <div
              className="trainer-detail-media"
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "linear-gradient(160deg, oklch(0.22 0.08 25), oklch(0.14 0.04 25))",
                aspectRatio: "5/6",
              }}
            >
              <span
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "5rem",
                  color: "var(--primary)",
                }}
              >
                {buddy.name
                  .split(" ")
                  .map((n: string) => n[0])
                  .join("")
                  .slice(0, 2)}
              </span>
            </div>
            <div className="trainer-detail-info">
              <p className="eyebrow">Verified buddy · {buddy.city}</p>
              <h1>{buddy.name}</h1>
              <p className="trainer-meta">
                <MapPin size={14} /> {buddy.gym}
              </p>
              <div className="trainer-rating-row">
                <span>
                  <User size={14} /> {buddy.age} · {buddy.gender}
                </span>
                <span>
                  <Gauge size={14} /> {buddy.level}
                </span>
                <span>
                  <Target size={14} /> {buddy.goal}
                </span>
              </div>
              <p className="trainer-bio">{buddy.bio}</p>

              <div className="trainer-pricing">
                <article>
                  <span className="tag">City</span>
                  <strong>{buddy.city}</strong>
                  <small>Home gym base</small>
                </article>
                <article className="featured">
                  <span className="tag">Workout schedule</span>
                  <strong style={{ fontSize: "1.05rem" }}>{buddy.schedule}</strong>
                  <small>Match this to confirm</small>
                </article>
                <article>
                  <span className="tag">Experience</span>
                  <strong>{buddy.level}</strong>
                  <small>{buddy.goal}</small>
                </article>
              </div>

              <div className="trainer-cta">
                <Button variant="neon" size="lg" onClick={sendRequest} disabled={loading || sent}>
                  {sent ? "Request sent ✓" : loading ? "Sending…" : "Send Request"}
                </Button>
                <Button
                  variant="glass"
                  size="lg"
                  onClick={() =>
                    toast("Message sent", { description: `${buddy.name} will be notified.` })
                  }
                >
                  Send message
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Buddy profile</p>
            <h2 className="section-title">
              Why this <span>match works.</span>
            </h2>
          </div>
        </div>
        <div className="feature-grid">
          <article className="feature-panel">
            <Target />
            <span>01</span>
            <h3>Fitness goal</h3>
            <p>{buddy.goal}. You'll both stay focused on the same outcome.</p>
          </article>
          <article className="feature-panel">
            <Calendar />
            <span>02</span>
            <h3>Workout schedule</h3>
            <p>{buddy.schedule}. Predictable cadence makes consistency easier.</p>
          </article>
          <article className="feature-panel">
            <Gauge />
            <span>03</span>
            <h3>Experience level</h3>
            <p>{buddy.level}. Compatible intensity, shared training language.</p>
          </article>
          <article className="feature-panel">
            <MapPin />
            <span>04</span>
            <h3>Home gym</h3>
            <p>
              {buddy.gym} in {buddy.city}. Convenient, no commute excuses.
            </p>
          </article>
        </div>
      </Reveal>
    </PageShell>
  );
}
