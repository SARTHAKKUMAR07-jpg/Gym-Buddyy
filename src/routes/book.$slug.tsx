import { createFileRoute, Link, notFound, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { z } from "zod";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  CreditCard,
  Landmark,
  ShieldCheck,
  Smartphone,
  Wallet,
} from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { trainerBySlug } from "@/data/trainers";
import { auth, db, incrementUserWorkoutLogged } from "@/lib/firebase";
import { userStore } from "@/lib/user-store";
import { doc, getDoc, collection, addDoc, getDocs, query, where, limit } from "firebase/firestore";
const tierSchema = z.enum(["session", "monthly", "premium"]).catch("session");
const searchSchema = z.object({ tier: tierSchema.default("session") });

export const Route = createFileRoute("/book/$slug")({
  validateSearch: searchSchema,
  // Load trainer from Firebase
  loader: async ({ params }) => {
    let trainer = null;
    try {
      const trainersRef = collection(db, "trainers");
      let docRef = doc(db, "trainers", params.slug);
      let snap = await getDoc(docRef);
      let data = snap.exists() ? snap.data() : null;
      let trainerId = snap.exists() ? snap.id : null;
      
      if (!data) {
        const q = query(trainersRef, where("slug", "==", params.slug), limit(1));
        const qSnap = await getDocs(q);
        if (!qSnap.empty) {
          data = qSnap.docs[0].data();
          trainerId = qSnap.docs[0].id;
        }
      }
      
      if (data) {
        // Map Firestore fields to Trainer type expected by UI
        trainer = {
          slug: data.slug || params.slug,
          id: trainerId,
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
          pricing: {
            session: data.pricing?.session || "₹999",
            monthly: data.pricing?.monthly || "₹4,999",
            premium: data.pricing?.premium || "₹9,999",
          },
          certifications: data.certifications || [],
          reviews: data.reviews || [],
        };
      }
    } catch (e) {
      console.error("Error loading trainer from Firestore", e);
    }
    if (!trainer) throw notFound();
    return { trainer };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Book ${loaderData?.trainer.name} — GymBuddy` },
      {
        name: "description",
        content: `Book a session with ${loaderData?.trainer.name}. Secure mock checkout, UPI / cards / wallets.`,
      },
    ],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Trainer <span>not found.</span>
        </h1>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/trainers">All trainers</Link>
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
  component: BookTrainer,
});

const methods = [
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "netbanking", label: "Net Banking", icon: Landmark },
  { id: "wallet", label: "Wallet", icon: Wallet },
] as const;

const tierLabels = {
  session: { label: "Personal Training", note: "single session", priceKey: "session" as const },
  monthly: { label: "Monthly Plan", note: "12 sessions / month", priceKey: "monthly" as const },
  premium: {
    label: "Premium Coaching",
    note: "24 sessions + nutrition",
    priceKey: "premium" as const,
  },
};

function parsePrice(price: string): number {
  return Number(price.replace(/[^\d]/g, "")) || 0;
}

function BookTrainer() {
  const { trainer } = Route.useLoaderData();
  const { tier } = useSearch({ from: "/book/$slug" });
  const [selectedTier, setSelectedTier] = useState<keyof typeof tierLabels>(tier);
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("upi");
  const [slot, setSlot] = useState("Morning · 6:00 AM – 10:00 AM");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);

  const tierInfo = tierLabels[selectedTier];
  const priceStr = trainer.pricing[tierInfo.priceKey];
  const base = parsePrice(priceStr);
  const gst = Math.round(base * 0.18);
  const total = base + gst;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    // Validate phone number before proceeding
    if (!/^\d{10}$/.test(phone)) {
      setError("Please enter a valid 10-digit mobile number.");
      setProcessing(false);
      return;
    }
    setError(null);
    setProcessing(true);
    setTimeout(async () => {
      const bookingData = {
        trainerSlug: trainer.slug,
        trainerId: trainer.id || trainer.slug,
        trainerName: trainer.name,
        trainerImage: trainer.image,
        tier: tierInfo.label,
        price: priceStr,
        slot,
        bookedAt: new Date().toISOString(),
        status: "Pending",
        clientName: auth.currentUser?.displayName || "Athlete",
        clientEmail: auth.currentUser?.email || (auth.currentUser ? `${auth.currentUser.uid}@gymbuddy.user` : "guest@gymbuddy.in"),
        clientId: auth.currentUser?.uid || "guest",
        clientPhone: `+91${phone}`,
      };

      try {
        await addDoc(collection(db, "bookings"), bookingData);
      } catch (err) {
        console.error("Failed to save booking to Firestore:", err);
      }

      setProcessing(false);
      setDone(true);
      userStore.addBooking({
        trainerSlug: trainer.slug,
        trainerName: trainer.name,
        trainerImage: trainer.image,
        tier: tierInfo.label,
        price: priceStr,
        slot,
        bookedAt: new Date().toISOString(),
      });
      if (auth.currentUser) {
        try {
          await incrementUserWorkoutLogged(auth.currentUser.uid);
        } catch (err) {
          console.error("Failed to update dashboard for booking:", err);
        }
      }
      toast.success("Booking confirmed", {
        description: `${tierInfo.label} with ${trainer.name} · ${slot}.`,
      });
    }, 1100);
  };

  if (done) {
    return (
      <PageShell>
        <section className="section-shell" style={{ paddingTop: "8rem" }}>
          <Reveal>
            <div style={{ maxWidth: "40rem", marginInline: "auto", textAlign: "center" }}>
              <div
                style={{
                  width: "5rem",
                  height: "5rem",
                  borderRadius: "50%",
                  background: "oklch(0.64 0.26 27 / 14%)",
                  border: "2px solid var(--primary)",
                  display: "grid",
                  placeItems: "center",
                  marginInline: "auto",
                  boxShadow: "0 0 50px var(--primary-glow-strong)",
                }}
              >
                <Check size={36} color="var(--primary)" strokeWidth={3} />
              </div>
              <p className="eyebrow" style={{ justifyContent: "center", marginTop: "2rem" }}>
                Booking confirmed
              </p>
              <h1 className="subpage-title">
                You're in with <span>{trainer.name}.</span>
              </h1>
              <p className="subpage-copy" style={{ marginInline: "auto" }}>
                Order #GB{Date.now().toString().slice(-8)} · ₹{total.toLocaleString("en-IN")} paid
                via {methods.find((m) => m.id === method)?.label}. {trainer.name} will reach out on
                WhatsApp within 6 hours to confirm your first slot at {trainer.gym}.
              </p>
              <div
                className="trainer-cta"
                style={{ justifyContent: "center", marginTop: "2.5rem" }}
              >
                <Button variant="neon" size="lg" asChild>
                  <Link to="/dashboard">
                    Open dashboard <ArrowRight size={16} />
                  </Link>
                </Button>
                <Button variant="glass" size="lg" asChild>
                  <Link to="/trainers/$slug" params={{ slug: trainer.slug }}>
                    Trainer profile
                  </Link>
                </Button>
              </div>
            </div>
          </Reveal>
        </section>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "8rem" }}>
        <Link to="/trainers/$slug" params={{ slug: trainer.slug }} className="back-link">
          <ChevronLeft size={16} /> Back to trainer
        </Link>
        <p className="eyebrow" style={{ marginTop: "1.5rem" }}>
          <ShieldCheck size={14} /> Secure mock checkout · No real charges
        </p>
        <h1 className="subpage-title">
          Book <span>{trainer.name.split(" ")[0]}.</span>
        </h1>

        <div className="checkout-grid">
          <div className="checkout-card">
            <h2 className="section-subhead" style={{ marginBottom: "1.5rem" }}>
              Choose tier
            </h2>
            <div className="pay-tabs">
              {(Object.keys(tierLabels) as Array<keyof typeof tierLabels>).map((t) => (
                <button
                  key={t}
                  type="button"
                  data-active={selectedTier === t}
                  onClick={() => setSelectedTier(t)}
                >
                  {tierLabels[t].label}
                </button>
              ))}
            </div>

            <h2 className="section-subhead" style={{ margin: "2rem 0 1.5rem" }}>
              Payment method
            </h2>
            <div className="pay-tabs">
              {methods.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  data-active={method === m.id}
                  onClick={() => setMethod(m.id)}
                >
                  <m.icon /> {m.label}
                </button>
              ))}
            </div>

            <form className="pay-form" onSubmit={onSubmit}>
              {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-900 mb-4">
                  {error}
                </div>
              )}
              <label>
                Preferred slot
                <select value={slot} onChange={(e) => setSlot(e.target.value)} required>
                  <option>Morning · 6:00 AM – 10:00 AM</option>
                  <option>Evening · 5:00 PM – 9:00 PM</option>
                  <option>Weekend · 8:00 AM – 12:00 PM</option>
                </select>
              </label>
              {method === "upi" && (
                <label>
                  UPI ID
                  <input required placeholder="yourname@oksbi" defaultValue="aditya@okhdfcbank" />
                </label>
              )}
              {method === "card" && (
                <>
                  <label>
                    Card number
                    <input
                      required
                      placeholder="1234 5678 9012 3456"
                      maxLength={19}
                      defaultValue="4242 4242 4242 4242"
                    />
                  </label>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1rem" }}>
                    <label>
                      Expiry
                      <input required placeholder="MM/YY" maxLength={5} defaultValue="12/28" />
                    </label>
                    <label>
                      CVV
                      <input
                        required
                        placeholder="•••"
                        maxLength={3}
                        type="password"
                        defaultValue="123"
                      />
                    </label>
                  </div>
                </>
              )}
              {method === "netbanking" && (
                <label>
                  Select bank
                  <select required>
                    <option>HDFC Bank</option>
                    <option>ICICI Bank</option>
                    <option>State Bank of India</option>
                    <option>Axis Bank</option>
                  </select>
                </label>
              )}
              {method === "wallet" && (
                <label>
                  Select wallet
                  <select required>
                    <option>Paytm</option>
                    <option>PhonePe</option>
                    <option>Amazon Pay</option>
                    <option>Mobikwik</option>
                  </select>
                </label>
              )}
              <label>
                Phone for confirmation
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={phone}
                  required
                  maxLength={10}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                    setPhone(digits);
                  }}
                  onPaste={(e) => {
                    const paste = e.clipboardData.getData("text");
                    const digits = paste.replace(/\D/g, "").slice(0, 10);
                    e.preventDefault();
                    setPhone(digits);
                  }}
                  onKeyPress={(e) => {
                    if (!/[0-9]/.test(e.key)) e.preventDefault();
                    if (phone.length >= 10) e.preventDefault();
                  }}
                  className="w-full rounded-xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <Button variant="neon" size="lg" type="submit" disabled={processing || phone.length !== 10}>
                {processing
                  ? "Processing payment…"
                  : `Pay ₹${total.toLocaleString("en-IN")} & book`}
              </Button>
              <p
                style={{ fontSize: ".7rem", color: "var(--muted-foreground)", textAlign: "center" }}
              >
                <ShieldCheck size={12} style={{ display: "inline", marginRight: 4 }} />
                Demo checkout — no real charges are made. Razorpay can be wired by adding API keys.
              </p>
            </form>
          </div>

          <aside
            className="checkout-card"
            style={{ alignSelf: "start", position: "sticky", top: "6rem" }}
          >
            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <img
                src={trainer.image}
                alt={trainer.name}
                style={{
                  width: "5rem",
                  height: "5rem",
                  objectFit: "cover",
                  borderRadius: ".4rem",
                  border: "1px solid var(--border)",
                }}
              />
              <div>
                <p
                  style={{
                    color: "var(--primary)",
                    fontSize: ".7rem",
                    fontWeight: 700,
                    letterSpacing: ".12em",
                    textTransform: "uppercase",
                  }}
                >
                  {trainer.specialty}
                </p>
                <h2 className="section-subhead" style={{ marginTop: ".2rem" }}>
                  {trainer.name}
                </h2>
                <p
                  style={{
                    color: "var(--muted-foreground)",
                    fontSize: ".75rem",
                    marginTop: ".2rem",
                  }}
                >
                  {trainer.gym}
                </p>
              </div>
            </div>

            <div
              style={{
                marginTop: "1.5rem",
                padding: "1rem",
                background: "oklch(0.64 0.26 27 / 6%)",
                border: "1px solid oklch(0.64 0.26 27 / 22%)",
                borderRadius: ".4rem",
              }}
            >
              <p
                style={{
                  fontSize: ".7rem",
                  letterSpacing: ".12em",
                  textTransform: "uppercase",
                  color: "var(--primary)",
                  fontWeight: 700,
                }}
              >
                {tierInfo.label}
              </p>
              <p
                style={{ marginTop: ".4rem", fontSize: ".8rem", color: "var(--muted-foreground)" }}
              >
                {tierInfo.note}
              </p>
            </div>

            <div className="summary-rows">
              <div>
                <span>Price</span>
                <b>₹{base.toLocaleString("en-IN")}</b>
              </div>
              <div>
                <span>GST (18%)</span>
                <b>₹{gst.toLocaleString("en-IN")}</b>
              </div>
              <div>
                <span>Platform fee</span>
                <b style={{ color: "var(--primary)" }}>₹0</b>
              </div>
            </div>

            <div className="summary-total">
              <span
                style={{
                  color: "var(--muted-foreground)",
                  fontSize: ".75rem",
                  letterSpacing: ".1em",
                  textTransform: "uppercase",
                }}
              >
                Total payable
              </span>
              <b>₹{total.toLocaleString("en-IN")}</b>
            </div>

            <ul
              style={{
                marginTop: "1.5rem",
                display: "grid",
                gap: ".6rem",
                fontSize: ".8rem",
                color: "var(--muted-foreground)",
              }}
            >
              <li style={{ display: "flex", gap: ".5rem" }}>
                <Check size={14} color="var(--primary)" /> Reschedule up to 12 hours before
              </li>
              <li style={{ display: "flex", gap: ".5rem" }}>
                <Check size={14} color="var(--primary)" /> Verified coach + insured sessions
              </li>
              <li style={{ display: "flex", gap: ".5rem" }}>
                <Check size={14} color="var(--primary)" /> Free intro call within 6 hours
              </li>
            </ul>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
