import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import partnersImage from "@/assets/workout-partners.jpg";

export function ContentPage({
  eyebrow,
  title,
  accent,
  description,
  items,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  description: string;
  items: string[];
}) {
  return (
    <PageShell>
      <section className="relative min-h-[78vh] overflow-hidden pt-40">
        <img
          src={partnersImage}
          alt="Fitness partners training together"
          width={1536}
          height={1024}
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="hero-overlay absolute inset-0" />
        <Reveal className="section-shell relative py-16">
          <p className="eyebrow">{eyebrow}</p>
          <h1 className="mt-7 max-w-5xl font-display text-6xl font-black uppercase leading-[.9] tracking-tight sm:text-8xl">
            {title} <span className="text-primary">{accent}</span>
          </h1>
          <p className="mt-8 max-w-2xl text-lg leading-8 text-muted-foreground">{description}</p>
          <div className="mt-14 grid gap-4 md:grid-cols-3">
            {items.map((item) => (
              <div key={item} className="glass-card flex min-h-44 flex-col justify-between p-7">
                <CheckCircle2 className="text-primary" />
                <h2 className="font-display text-2xl font-bold uppercase">{item}</h2>
              </div>
            ))}
          </div>
          <Button variant="neon" size="lg" className="mt-10">
            Get started <ArrowRight />
          </Button>
        </Reveal>
      </section>
    </PageShell>
  );
}
