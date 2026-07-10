import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  Award,
  Calendar,
  ChevronLeft,
  Clock,
  MapPin,
  ShieldCheck,
  Star,
  Trophy,
} from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { collection, doc, getDoc, getDocs, limit, query, where } from "firebase/firestore";

export const Route = createFileRoute("/trainers/$slug")({
  loader: async ({ params }) => {
    try {
      const docRef = doc(db, "trainers", params.slug);
      const snap = await getDoc(docRef);
      if (!snap.exists() || !snap.data().published) {
        throw notFound();
      }
      const data = snap.data();
      const trainer = {
        slug: params.slug,
        name: data.name || "Unnamed Trainer",
        place: data.city || "",
        gym: data.gym || "",
        specialty: data.specialization || "",
        discipline: data.discipline || "",
        experience: data.experience || "",
        certification: data.certification || "",
        style: data.style || "",
        bio: data.about || "",
        rating: (data.rating && data.rating.toString()) || "0",
        image: data.imageUrl || data.profilePhotoUrl || "",
        availability: data.availability || "Busy",
        timings: data.timings || { morning: "", evening: "" },
        pricing: data.pricing || { session: "₹999", monthly: "₹4,999", premium: "₹9,999" },
        certifications: data.certifications || [],
        achievements: data.achievements || [],
        reviews: data.reviews || [],
      };

      // Fetch other trainers for recommendation
      const otherQuery = query(
        collection(db, "trainers"),
        where("published", "==", true),
        limit(4)
      );
      const otherSnap = await getDocs(otherQuery);
      const otherTrainers = otherSnap.docs
        .filter((d) => d.id !== params.slug)
        .slice(0, 3)
        .map((d) => {
          const oData = d.data();
          return {
            slug: d.id,
            name: oData.name,
            specialty: oData.specialization,
            place: oData.city,
            image: oData.imageUrl || oData.profilePhotoUrl || "",
          };
        });

      return { trainer, otherTrainers };
    } catch (e) {
      console.error("Error loading trainer details:", e);
      throw notFound();
    }
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `${loaderData?.trainer.name} — Personal Trainer · GymBuddy` },
      {
        name: "description",
        content: `Book sessions with ${loaderData?.trainer.name}, ${loaderData?.trainer.specialty} coach in ${loaderData?.trainer.place}.`,
      },
      { property: "og:title", content: `${loaderData?.trainer.name} · GymBuddy` },
      { property: "og:description", content: loaderData?.trainer.bio },
      { property: "og:image", content: loaderData?.trainer.image },
    ],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Trainer <span>not found.</span>
        </h1>
        <p className="subpage-copy" style={{ marginInline: "auto" }}>
          The coach you're looking for isn't on the roster yet.
        </p>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/trainers">Browse trainers</Link>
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
  component: TrainerDetail,
});

function TrainerDetail() {
  const { trainer, otherTrainers } = Route.useLoaderData();
  const [submitting, setSubmitting] = useState(false);

  const sendMessage = () => {
    toast(`Message sent to ${trainer.name}`, { description: "Typical reply within 12 hours." });
  };

  const onBookFormSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      (e.target as HTMLFormElement).reset();
      toast.success(`Enquiry sent to ${trainer.name}`, {
        description: "They'll reach out on WhatsApp shortly.",
      });
    }, 800);
  };

  return (
    <PageShell>
      <section className="trainer-detail-hero">
        <div className="section-shell">
          <Link to="/trainers" className="back-link">
            <ChevronLeft size={16} /> Back to all trainers
          </Link>
          <div className="trainer-detail-grid">
            <div className="trainer-detail-media">
              <img src={trainer.image} alt={trainer.name} width={800} height={960} />
              <span
                className="trainer-availability detail"
                style={{
                  borderColor:
                    trainer.availability === "Available" ? "var(--primary)" : "var(--border)",
                }}
              >
                <i
                  style={{
                    background: trainer.availability === "Available" ? "var(--primary)" : "#f5a524",
                  }}
                />{" "}
                {trainer.availability} this week
              </span>
            </div>
            <div className="trainer-detail-info">
              <p className="eyebrow">{trainer.specialty}</p>
              <h1>{trainer.name}</h1>
              <p className="trainer-meta">
                <MapPin size={14} /> {trainer.gym} · {trainer.place}
              </p>
              <div className="trainer-rating-row">
                <span>
                  <Star size={14} className="fill-primary" /> {trainer.rating} rating
                </span>
                <span>
                  <Award size={14} /> {trainer.experience} experience
                </span>
                <span>
                  <ShieldCheck size={14} /> {trainer.certification}
                </span>
              </div>
              <p className="trainer-bio">{trainer.bio}</p>

              <div className="trainer-pricing">
                <article>
                  <span className="tag">Personal Training</span>
                  <strong>{trainer.pricing.session}</strong>
                  <small>per session</small>
                </article>
                <article className="featured">
                  <span className="tag">Monthly Plan</span>
                  <strong>{trainer.pricing.monthly}</strong>
                  <small>per month · 12 sessions</small>
                </article>
                <article>
                  <span className="tag">Premium Coaching</span>
                  <strong>{trainer.pricing.premium}</strong>
                  <small>per month · 24 sessions + nutrition</small>
                </article>
              </div>

              <div className="trainer-cta">
                <Button variant="neon" size="lg" asChild>
                  <Link
                    to="/book/$slug"
                    params={{ slug: trainer.slug }}
                    search={{ tier: "session" as const }}
                  >
                    Book session · {trainer.pricing.session}
                  </Link>
                </Button>
                <Button variant="glass" size="lg" asChild>
                  <Link
                    to="/book/$slug"
                    params={{ slug: trainer.slug }}
                    search={{ tier: "monthly" as const }}
                  >
                    Monthly plan · {trainer.pricing.monthly}
                  </Link>
                </Button>
                <Button variant="ghost" size="lg" onClick={sendMessage}>
                  Send a message
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="trainer-detail-cols">
          <div>
            <h2 className="section-subhead">Availability</h2>
            <div className="timings-grid">
              <article>
                <Clock />
                <div>
                  <b>Morning</b>
                  <span>{trainer.timings.morning}</span>
                </div>
              </article>
              <article>
                <Calendar />
                <div>
                  <b>Evening</b>
                  <span>{trainer.timings.evening}</span>
                </div>
              </article>
            </div>
            <p className="muted-note">
              Sessions held at {trainer.gym}. Remote video coaching available on Sundays.
            </p>

            <h2 className="section-subhead mt-12">Certifications</h2>
            <ul className="cert-list">
              {trainer.certifications.map((c: string) => (
                <li key={c}>
                  <ShieldCheck size={14} /> {c}
                </li>
              ))}
            </ul>

            {trainer.achievements && trainer.achievements.length > 0 && (
              <>
                <h2 className="section-subhead mt-12">Achievements</h2>
                <ul className="cert-list">
                  {trainer.achievements.map((a: string) => (
                    <li key={a}>
                      <Trophy size={14} /> {a}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>

          <div>
            <h2 className="section-subhead">Member reviews</h2>
            <div className="reviews-stack">
              {trainer.reviews.map((r: { name: string; text: string; rating: number }) => (
                <article key={r.name}>
                  <div className="review-stars">
                    {Array.from({ length: r.rating }).map((_, i) => (
                      <Star key={i} size={14} className="fill-primary" />
                    ))}
                  </div>
                  <blockquote>"{r.text}"</blockquote>
                  <footer>
                    <strong>{r.name}</strong>
                  </footer>
                </article>
              ))}
            </div>

            <h2 className="section-subhead mt-12">Book a session</h2>
            <form className="contact-form" onSubmit={onBookFormSubmit}>
              <label>
                Full name
                <input required placeholder="Your name" />
              </label>
              <label>
                Phone
                <input required placeholder="+91 98XXXXXXXX" />
              </label>
              <label>
                Preferred slot
                <select>
                  <option>Morning · 6:00 AM – 10:00 AM</option>
                  <option>Evening · 5:00 PM – 9:00 PM</option>
                </select>
              </label>
              <label>
                Goal
                <textarea required rows={3} placeholder="What do you want to achieve?" />
              </label>
              <Button variant="neon" size="lg" type="submit" disabled={submitting}>
                {submitting ? "Confirming…" : "Confirm booking"}
              </Button>
            </form>
          </div>
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Also on the roster</p>
            <h2 className="section-title">
              More <span>coaches.</span>
            </h2>
          </div>
        </div>
        <div className="grid gap-7 mt-10 md:grid-cols-3">
          {otherTrainers.map((t) => (
            <Link
              key={t.slug}
              to="/trainers/$slug"
              params={{ slug: t.slug }}
              className="trainer-mini"
            >
              <img src={t.image} alt={t.name} loading="lazy" />
              <div>
                <p>{t.specialty}</p>
                <h3>{t.name}</h3>
                <span>
                  <MapPin size={12} /> {t.place}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </Reveal>
    </PageShell>
  );
}
