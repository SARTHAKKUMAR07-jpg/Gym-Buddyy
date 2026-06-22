import { createFileRoute, Link } from "@tanstack/react-router";
import { Award, Calendar, Flame, MapPin, Star, Trophy, Users, Zap } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { challenges } from "@/data/challenge";

const stats = [
  { value: "22.4K", label: "Active members" },
  { value: "1.8L", label: "Workouts logged" },
  { value: "5,120", label: "Monthly matches" },
  { value: "92%", label: "Goals completed" },
];

const leaderboard = [
  { rank: 1, name: "Aditya Malhotra", crew: "Gurugram Iron", score: "12,480 pts" },
  { rank: 2, name: "Simran Kaur", crew: "Chandigarh Steel", score: "11,920 pts" },
  { rank: 3, name: "Karthik Iyer", crew: "Bengaluru Pulse", score: "11,460 pts" },
  { rank: 4, name: "Ritika Sen", crew: "Mumbai Olympia", score: "10,980 pts" },
  { rank: 5, name: "Yuvraj Patel", crew: "Pune Endure", score: "10,540 pts" },
];

const events = [
  {
    day: "12",
    month: "Jul",
    title: "Iron Streak finals · Gurugram",
    text: "Citywide lifting showcase at Iron Vault + post-event recovery sessions.",
  },
  {
    day: "20",
    month: "Jul",
    title: "Sunrise mobility · Bengaluru",
    text: "60-minute flow + breathwork at Cubbon Park, hosted by Priya Verma.",
  },
  {
    day: "03",
    month: "Aug",
    title: "Apex bench-press benchmark · Delhi",
    text: "Test day with verified loaders and crew leaderboards at Barbell Republic.",
  },
  {
    day: "17",
    month: "Aug",
    title: "GymBuddy Open · Mumbai",
    text: "Functional fitness competition across three divisions at Olympia Gym.",
  },
];

const crews = [
  { city: "Delhi", members: "1,840", focus: "Powerlifting" },
  { city: "Mumbai", members: "1,510", focus: "Bodybuilding" },
  { city: "Bengaluru", members: "1,280", focus: "Hybrid athlete" },
  { city: "Pune", members: "960", focus: "Endurance" },
  { city: "Hyderabad", members: "820", focus: "Functional" },
  { city: "Gurugram", members: "1,120", focus: "Olympic lifting" },
];

const transformations = [
  {
    name: "Karan Bhatia",
    city: "Delhi",
    weeks: 24,
    change: "−18 kg",
    quote: "Coach Rohit rebuilt my squat and my discipline. I finally trust my body again.",
  },
  {
    name: "Meera Joshi",
    city: "Mumbai",
    weeks: 16,
    change: "+8 kg lean",
    quote: "Came in skinny-fat, left with a physique I'd post. Arjun's plan is gold.",
  },
  {
    name: "Sanya Reddy",
    city: "Pune",
    weeks: 20,
    change: "Sub-2 half-marathon",
    quote: "Neha taught me running is a system. Recovery built the speed, not the grind.",
  },
];

export const Route = createFileRoute("/community")({
  head: () => ({
    meta: [
      { title: "Fitness Community India — GymBuddy" },
      {
        name: "description",
        content:
          "Join active Indian fitness crews, challenges, transformation stories, and verified community achievements.",
      },
      { property: "og:title", content: "Fitness Community — GymBuddy" },
      { property: "og:description", content: "Your people make you stronger." },
    ],
  }),
  component: Community,
});

function Community() {
  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Built on shared ambition</p>
          <h1 className="subpage-title">
            Your crew is your
            <br />
            <span>competitive edge.</span>
          </h1>
          <p className="subpage-copy">
            A living performance network across 8 Indian cities where every challenge, breakthrough,
            and milestone builds collective momentum.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="community-stats">
          {stats.map((s) => (
            <div key={s.label}>
              <strong>{s.value}</strong>
              <span>{s.label}</span>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">
              <Zap size={14} /> Live challenges
            </p>
            <h2 className="section-title">
              Pick your <span>next challenge.</span>
            </h2>
          </div>
          <p className="section-copy">
            Day-wise programmed workouts, progress tracking, milestone badges, and a final
            achievement on completion.
          </p>
        </div>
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

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Live leaderboard</p>
            <h2 className="section-title">
              Iron Streak <span>standings.</span>
            </h2>
          </div>
          <p className="section-copy">
            Updated in real time as crews complete sessions. Top 100 finishers earn a verified
            achievement.
          </p>
        </div>
        <div className="leaderboard">
          <div>
            <span>Rank</span>
            <span>Athlete</span>
            <span className="crew">Crew</span>
            <span>Score</span>
          </div>
          {leaderboard.map((row) => (
            <div key={row.rank}>
              <span className="rank">{row.rank}</span>
              <span className="name">{row.name}</span>
              <span className="crew">{row.crew}</span>
              <span className="score">{row.score}</span>
            </div>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Real transformations</p>
            <h2 className="section-title">
              Member <span>breakthroughs.</span>
            </h2>
          </div>
          <p className="section-copy">
            Documented progress from real Indian athletes, coached inside the GymBuddy network.
          </p>
        </div>
        <div className="reviews-grid">
          {transformations.map((t) => (
            <article key={t.name} className="review-card">
              <div className="transformation-stats">
                <span>{t.weeks} weeks</span>
                <strong>{t.change}</strong>
              </div>
              <blockquote>"{t.quote}"</blockquote>
              <footer>
                <strong>{t.name}</strong>
                <span>{t.city}</span>
              </footer>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">What's coming up</p>
            <h2 className="section-title">
              Upcoming <span>events.</span>
            </h2>
          </div>
        </div>
        <div className="event-list">
          {events.map((e) => (
            <article key={e.title}>
              <div className="date">
                <b>{e.day}</b>
                <span>{e.month}</span>
              </div>
              <div>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
              </div>
              <Button variant="glass" size="sm">
                RSVP
              </Button>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Find your crew</p>
            <h2 className="section-title">
              Local <span>training crews.</span>
            </h2>
          </div>
        </div>
        <div className="office-grid">
          {crews.map((c) => (
            <article key={c.city}>
              <h3>
                <MapPin
                  size={14}
                  style={{ display: "inline", marginRight: ".4rem", verticalAlign: "-2px" }}
                />
                {c.city}
              </h3>
              <p>
                <b style={{ color: "var(--foreground)" }}>{c.members}</b> active members · {c.focus}
              </p>
              <Button variant="glass" size="sm" className="mt-4" asChild>
                <Link to="/crews/$city" params={{ city: c.city.toLowerCase() }}>
                  Visit crew
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="community-grid">
          <article>
            <Award />
            <h2>Verified achievements</h2>
            <p>Earn profile badges for consistency, personal records, and challenge wins.</p>
          </article>
          <article>
            <Users />
            <h2>Transformation stories</h2>
            <p>Follow real member journeys, training logs, and lessons from the work.</p>
          </article>
          <article>
            <Star />
            <h2>Member proof</h2>
            <blockquote>
              "My crew helped me add 18 kg to my deadlift—and made training in Bengaluru fun again."
            </blockquote>
            <p>Karthik I. · Bengaluru crew</p>
          </article>
          <article>
            <Calendar />
            <h2>Weekly rituals</h2>
            <p>
              Monday goal-setting, Friday lift logs, Sunday recovery threads—built around how Indian
              athletes actually train.
            </p>
          </article>
          <article>
            <Trophy />
            <h2>Crew competitions</h2>
            <p>
              Quarterly inter-crew benchmarks across strength, conditioning, and endurance
              disciplines.
            </p>
          </article>
          <article>
            <Flame />
            <h2>Streak culture</h2>
            <p>
              Public streak tracking with crew-level accountability—because consistency compounds.
            </p>
          </article>
        </div>
      </Reveal>
    </PageShell>
  );
}
