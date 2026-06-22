import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Clock, Heart, ArrowRight } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const articles = [
  {
    title: "Understanding Progressive Overload: The Key to Constant Growth",
    category: "Training Systems",
    readTime: "5 Min Read",
    excerpt: "Why lifting the same weights week after week is stalling your progress—and three actionable ways to force your muscles to adapt.",
    date: "18 Jun 2026",
    likes: 142,
  },
  {
    title: "The Ultimate Guide to Vegetarian Protein in India",
    category: "Nutrition Splits",
    readTime: "8 Min Read",
    excerpt: "How to hit 150g of protein daily on a clean vegetarian diet using paneer, sattu, tofu, and legumes without going over your daily fat budget.",
    date: "14 Jun 2026",
    likes: 289,
  },
  {
    title: "Active Recovery: Why Sleeping More and Doing Less Builds More Muscle",
    category: "Recovery Protocols",
    readTime: "6 Min Read",
    excerpt: "How zones of active recovery (like light walks and mobility work) speed up clearance of waste products and keep your central nervous system fresh.",
    date: "09 Jun 2026",
    likes: 195,
  },
  {
    title: "Building Consistent Habits: Lessons from the Iron Streak",
    category: "Mindset & Accountability",
    readTime: "4 Min Read",
    excerpt: "A deep dive into why public streak tracking and local crews keep consistency high—and how to overcome the day 15 motivation dip.",
    date: "03 Jun 2026",
    likes: 211,
  },
];

export const Route = createFileRoute("/fitness-blog")({
  head: () => ({
    meta: [
      { title: "GymBuddy Fitness Blog — Articles & Guides" },
      { name: "description", content: "Expert articles on strength training, hypertrophy, recovery, and Indian diet splits." },
    ],
  }),
  component: FitnessBlog,
});

function FitnessBlog() {
  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Expert perspectives</p>
          <h1 className="subpage-title">
            Fitness <span>Blog.</span>
          </h1>
          <p className="subpage-copy">
            Detailed breakdowns of muscle-building science, nutrition strategies, and cognitive frameworks to optimize your athletic outputs.
          </p>
        </Reveal>
      </section>

      {/* Grid of Blog Posts */}
      <Reveal className="section-shell pt-0">
        <div className="grid gap-8 md:grid-cols-2">
          {articles.map((art, idx) => (
            <article
              key={idx}
              className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] flex flex-col justify-between"
            >
              <div>
                <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-4">
                  <span className="text-[10px] uppercase font-bold text-primary tracking-widest bg-primary/10 px-2 py-0.5 rounded-full">
                    {art.category}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <Clock size={12} />
                    <span>{art.readTime}</span>
                  </div>
                </div>

                <h3 className="font-display font-extrabold text-lg text-foreground uppercase tracking-tight leading-snug mt-2">
                  {art.title}
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed mt-3">
                  {art.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-white/5 pt-4 mt-6">
                <span className="text-xs text-muted-foreground">{art.date}</span>
                <button
                  type="button"
                  className="inline-flex items-center gap-1 text-xs text-primary font-bold hover:underline"
                >
                  Read Article <ArrowRight size={12} />
                </button>
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </PageShell>
  );
}
