import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BarChart3,
  Check,
  Flame,
  Medal,
  ShieldCheck,
  Star,
  Trophy,
  Users,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";

import { TrainerCard } from "@/components/trainer-card";
import { trainers } from "@/data/trainers";
import heroImage from "@/assets/gymbuddy-hero-red.jpg";
import partnersImage from "@/assets/workout-partners.jpg";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GymBuddy India — Elite Fitness Partner Platform" },
      {
        name: "description",
        content:
          "India's premium fitness network. Find verified trainers, workout partners, and structured programs across Delhi, Mumbai, Bengaluru, Pune and more.",
      },
      { property: "og:title", content: "GymBuddy — Train Beyond Your Limits" },
      {
        property: "og:description",
        content: "India's elite network for partners, coaches, and performance plans.",
      },
    ],
  }),
  component: Index,
});

const featuredTrainers = trainers.slice(0, 3);
const plans = [
  {
    level: "Beginner",
    name: "Foundation",
    duration: "4 weeks",
    schedule: "3 days / week",
    calories: "350–500 kcal",
    price: "₹999",
    benefits: ["Movement fundamentals", "Full-body strength", "Habit coaching"],
  },
  {
    level: "Intermediate",
    name: "Performance",
    duration: "8 weeks",
    schedule: "5 days / week",
    calories: "550–750 kcal",
    price: "₹1,499",
    benefits: ["Progressive overload", "Conditioning blocks", "Weekly benchmarks"],
    featured: true,
  },
  {
    level: "Advanced",
    name: "Apex",
    duration: "12 weeks",
    schedule: "6 days / week",
    calories: "700–950 kcal",
    price: "₹2,499",
    benefits: ["Elite periodization", "Recovery protocols", "Coach check-ins"],
  },
];
const features = [
  {
    icon: Users,
    title: "Precision matching",
    stat: "92% Match Rate",
    text: "Match by goal, gym, schedule, training style, and city. Connect with partners who match your intensity.",
    link: "/find-buddy",
  },
  {
    icon: BarChart3,
    title: "Performance data",
    stat: "1.8L+ Logs",
    text: "Track consistency, volume, streaks, and personal records. Keep a visual history of every lift.",
    link: "/workout-plans",
  },
  {
    icon: Medal,
    title: "Live challenges",
    stat: "8 Indian Cities",
    text: "Compete with crews across 8 Indian cities. Work together to rank up on the national leaderboard.",
    link: "/community",
  },
  {
    icon: ShieldCheck,
    title: "Verified network",
    stat: "100% Screened",
    text: "Train with verified members and credentialed Indian coaches. Keep accountability high.",
    link: "/trainers",
  },
];
const communityStats = [
  { value: "22.4K", label: "Active members" },
  { value: "1.8L", label: "Workouts logged" },
  { value: "5,120", label: "Matches this month" },
  { value: "92%", label: "Goal completion" },
];

function Index() {
  // Counter component for animated numbers
  const Counter = ({ target, label }: { target: number; label: string }) => {
    const [count, setCount] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
      const node = ref.current;
      if (!node) return;
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              let startTime: number | null = null;
              const duration = 2000;
              const step = (timestamp: number) => {
                if (!startTime) startTime = timestamp;
                const progress = Math.min((timestamp - startTime) / duration, 1);
                const value = Math.floor(progress * target);
                setCount(value);
                if (progress < 1) {
                  requestAnimationFrame(step);
                }
              };
              requestAnimationFrame(step);
              observer.unobserve(node);
            }
          });
        },
        { threshold: 0.5 }
      );
      observer.observe(node);
      return () => observer.disconnect();
    }, [target]);
    return (
      <div className="counter" ref={ref}>
        <strong>{count >= target ? `${target}+` : `${count}+`}</strong>
        <span>{label}</span>
      </div>
    );
  };

  return (
    <PageShell>
      <section className="hero-premium hero-fade">
        <div className="hero-glow" />
        <img
          src={heroImage}
          alt="Two athletes training with battle ropes in a luxury gym"
          className="hero-media"
          width={1920}
          height={1088}
          fetchPriority="high"
        />
        <div className="hero-overlay absolute inset-0" />
        <div className="hero-grid">
          <div className="hero-copy animate-rise">
            <p className="eyebrow">India's elite partner network</p>
            <h1>
              Find your <span className="outline-text">perfect</span> <em>gym partner</em>
            </h1>
            <p className="hero-lead">
              Connect with driven athletes from Delhi to Bengaluru who match your intensity—and
              transform every workout into a breakthrough.
            </p>
            <div className="flex flex-wrap items-center gap-6 hero-cta">
              <Button variant="neon" size="lg" asChild>
                <Link to="/find-buddy">
                  Find a buddy <ArrowRight />
                </Link>
              </Button>
              <Button variant="neon" size="lg" asChild>
                <Link to="/community-challenges">
                  Join Challenge <ArrowRight />
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
      <div className="ticker-band" aria-hidden="true">
        <div className="marquee-track">
          <span>
            Delhi <em>·</em> Mumbai <em>·</em> Bengaluru <em>·</em> Pune <em>·</em> Hyderabad{" "}
            <em>·</em> Gurugram <em>·</em> Chandigarh <em>·</em> Noida <em>·</em> Delhi <em>·</em>{" "}
            Mumbai <em>·</em> Bengaluru <em>·</em> Pune <em>·</em> Hyderabad <em>·</em> Gurugram{" "}
            <em>·</em>
          </span>
          <span>
            Delhi <em>·</em> Mumbai <em>·</em> Bengaluru <em>·</em> Pune <em>·</em> Hyderabad{" "}
            <em>·</em> Gurugram <em>·</em> Chandigarh <em>·</em> Noida <em>·</em> Delhi <em>·</em>{" "}
            Mumbai <em>·</em> Bengaluru <em>·</em> Pune <em>·</em> Hyderabad <em>·</em> Gurugram{" "}
            <em>·</em>
          </span>
        </div>
      </div>
      <Reveal className="section-shell">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Engineered for momentum</p>
            <h2 className="section-title">
              Everything required to <span>move forward.</span>
            </h2>
          </div>
        </div>
        <div className="feature-grid">
          {features.map((item, index) => (
            <article className="feature-panel flex flex-col" key={item.title}>
              <div className="flex items-center gap-2">
                <item.icon />
                <span className="text-xs font-bold text-primary">0{index + 1}</span>
                <span className="stat-badge text-xs font-bold text-primary tracking-widest bg-primary/10 px-2 py-0.5 rounded-full">{item.stat}</span>
              </div>
              <h3>{item.title}</h3>
              <p className="flex-1">{item.text}</p>
              <Button variant="glass" size="sm" className="mt-6 w-fit" asChild>
                <Link to={item.link}>Learn More</Link>
              </Button>
            </article>
          ))}
        </div>
      </Reveal>
      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Top 1% performance network</p>
            <h2 className="section-title">
              Elite <span>specialists.</span>
            </h2>
          </div>
          <Button variant="glass" size="lg" asChild>
            <Link to="/trainers">
                Full roster <ArrowRight />
              </Link>
          </Button>
        </div>
        <div className="mt-14 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {featuredTrainers.map((trainer) => (
            <TrainerCard key={trainer.slug} trainer={trainer} />
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Programs with purpose</p>
            <h2 className="section-title">
              Choose your <span>training system.</span>
            </h2>
          </div>
        </div>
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
              <h3>{plan.name}</h3>
              <p className="plan-price">
                {plan.price}
                <small> / month</small>
              </p>
              <dl>
                <div>
                  <dt>Duration</dt>
                  <dd>{plan.duration}</dd>
                </div>
                <div>
                  <dt>Schedule</dt>
                  <dd>{plan.schedule}</dd>
                </div>
                <div>
                  <dt>Burn</dt>
                  <dd>{plan.calories}</dd>
                </div>
              </dl>
              <ul>
                {plan.benefits.map((benefit) => (
                  <li key={benefit}>
                    <Check />
                    {benefit}
                  </li>
                ))}
              </ul>
              <Button variant={plan.featured ? "neon" : "glass"} size="lg" asChild>
                <Link
                  to="/workout-plans/$slug"
                  params={{ slug: plan.name.toLowerCase() as "foundation" }}
                >
                  Start {plan.name}
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </Reveal>
      <Reveal className="section-shell">
        <div className="community-showcase">
          <img
            src={partnersImage}
            alt="Training partners supporting a barbell lift"
            loading="lazy"
            width={1536}
            height={1024}
          />
          <div className="community-content">
            <p className="eyebrow">The work is better together</p>
            <h2>
              <span>One standard.</span>
            </h2>
            <p>
              Daily challenges, transformation stories, verified milestones, and crews from 8 Indian
              cities that make accountability impossible to ignore.
            </p>
            <div className="challenge-row">
              <Flame />
              <div>
                <b>30-Day Iron Streak</b>
                <span>3,180 athletes competing now</span>
              </div>
              <Trophy />
            </div>
            <Button variant="neon" size="lg" asChild>
              <Link to="/community">
                Enter the community <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <div className="community-stats">
          {communityStats.map((stat) => (
            <div key={stat.label}>
              <strong>{stat.value}</strong>
              <span>{stat.label}</span>
            </div>
          ))}
        </div>
      </Reveal>
      <Reveal className="section-shell pt-0">
        <div className="quote-band">
          <Star className="fill-primary" />
          <blockquote>
            "GymBuddy replaced excuses with a crew that expects me to show up. I'm stronger,
            sharper, and finally consistent."
          </blockquote>
          <p>Ananya Kapoor · Member since 2025 · Delhi</p>
        </div>
      </Reveal>
    </PageShell>
  );
}
