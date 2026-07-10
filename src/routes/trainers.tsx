import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { TrainerCard } from "@/components/trainer-card";
import { db, ensureSampleTrainers } from "@/lib/firebase";
import type { Trainer } from "@/data/trainers";

export const Route = (createFileRoute as any)("/trainers")({
  head: () => ({
    meta: [
      { title: "Elite Personal Trainers in India — GymBuddy" },
      {
        name: "description",
        content:
          "Meet verified Indian personal trainers across Delhi, Mumbai, Bengaluru, Pune, Hyderabad and more.",
      },
      { property: "og:title", content: "Elite Personal Trainers — GymBuddy" },
      { property: "og:description", content: "Expert guidance. Real accountability." },
    ],
  }),
  component: Trainers,
});

function Trainers() {
  // All trainers from Firestore (both seeded default and admin-added).
  const [approvedTrainers, setApprovedTrainers] = useState<Trainer[]>([]);

  useEffect(() => {
    // Seed default trainers on mount if they aren't seeded yet
    ensureSampleTrainers().catch((e) => console.error("Error seeding default trainers:", e));

    const trainersQuery = query(
      collection(db, "trainers"),
      where("published", "==", true),
    );

    const unsubscribe = onSnapshot(
      trainersQuery,
      (snapshot) => {
        const trainerList = snapshot.docs.map((doc) => {
          const data = doc.data();
          // Map Firestore fields to the Trainer type expected by TrainerCard
          const mapped: Trainer = {
            slug: doc.id,
            name: data.name || "Unnamed Trainer",
            place: data.city || "Unknown",
            gym: data.gym || "",
            specialty: data.specialization || "General Fitness",
            discipline: data.discipline || "",
            experience: data.experience || "0",
            certification: data.certification || "",
            style: data.style || "",
            bio: data.about || "",
            rating: (data.rating && data.rating.toString()) || "0",
            image: data.imageUrl || data.profilePhotoUrl || "",
            availability: data.availability || "Busy",
            timings: data.timings || { morning: "", evening: "" },
            pricing: data.pricing || { session: "", monthly: "", premium: "" },
            certifications: data.certifications || [],
            reviews: data.reviews || [],
          };
          return mapped;
        });
        setApprovedTrainers(trainerList);
      },
      (error) => {
        console.error("Realtime trainer list failed:", error);
      },
    );

    return () => unsubscribe();
  }, []);

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Elite coaching network</p>
          <h1 className="subpage-title">
            Meet our <span>certified</span>
            <br /> personal trainers.
          </h1>
          <p className="subpage-copy">
            India's top specialists across strength, hypertrophy, conditioning, mobility
            and endurance — ready to build a program around your goals.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
          {approvedTrainers.map((trainer) => (
            <TrainerCard key={trainer.slug} trainer={trainer} />
          ))}
        </div>
      </Reveal>
    </PageShell>
  );
}
