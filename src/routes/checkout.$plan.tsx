import { createFileRoute, Link, notFound, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Building2,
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
import { planBySlug } from "@/data/plans";
import { userStore } from "@/lib/user-store";

export const Route = createFileRoute("/checkout/$plan")({
  loader: ({ params }) => {
    const plan = planBySlug(params.plan);
    if (!plan) throw notFound();
    return { plan };
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Checkout · ${loaderData?.plan.name} — GymBuddy India` },
      {
        name: "description",
        content: `Secure checkout for the ${loaderData?.plan.name} program. UPI, cards, net banking and wallets supported.`,
      },
    ],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Plan <span>not found.</span>
        </h1>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/workout-plans">All plans</Link>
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
  component: Checkout,
});

const methods = [
  { id: "upi", label: "UPI", icon: Smartphone },
  { id: "card", label: "Card", icon: CreditCard },
  { id: "netbanking", label: "Net Banking", icon: Landmark },
  { id: "wallet", label: "Wallet", icon: Wallet },
  { id: "emi", label: "EMI", icon: Building2 },
] as const;

const banks = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
];
const wallets = ["Paytm", "PhonePe", "Amazon Pay", "Mobikwik"];

function parsePrice(price: string): number {
  // "₹1,499" → 1499
  return Number(price.replace(/[^\d]/g, "")) || 0;
}

function Checkout() {
  const { plan } = Route.useLoaderData();
  const navigate = useNavigate();
  const [method, setMethod] = useState<(typeof methods)[number]["id"]>("upi");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState(false);

  const base = parsePrice(plan.price);
  const gst = Math.round(base * 0.18);
  const total = base + gst;

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setProcessing(true);
    setTimeout(() => {
      setProcessing(false);
      setDone(true);
      userStore.addPlan({
        slug: plan.slug,
        name: plan.name,
        price: plan.price,
        trainer: plan.trainer,
        enrolledAt: new Date().toISOString(),
      });
      toast.success("Payment successful", {
        description: `${plan.name} is now active in your dashboard.`,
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
                Payment confirmed
              </p>
              <h1 className="subpage-title">
                Welcome to <span>{plan.name}.</span>
              </h1>
              <p className="subpage-copy" style={{ marginInline: "auto" }}>
                Order #GB{Date.now().toString().slice(-8)} · ₹{total.toLocaleString("en-IN")} paid
                via {methods.find((m) => m.id === method)?.label}. A receipt has been sent to your
                email. Coach {plan.trainer.split(" · ")[0]} will be in touch within 12 hours.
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
                  <Link to="/workout-plans/$slug" params={{ slug: plan.slug }}>
                    View plan details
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
        <Link to="/workout-plans/$slug" params={{ slug: plan.slug }} className="back-link">
          <ChevronLeft size={16} /> Back to plan
        </Link>
        <p className="eyebrow" style={{ marginTop: "1.5rem" }}>
          <ShieldCheck size={14} /> Secure checkout · 256-bit encryption
        </p>
        <h1 className="subpage-title">
          Complete your <span>enrollment.</span>
        </h1>

        <div className="checkout-grid">
          <div className="checkout-card">
            <h2 className="section-subhead" style={{ marginBottom: "1.5rem" }}>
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
              {method === "upi" && (
                <>
                  <label>
                    UPI ID
                    <input required placeholder="yourname@oksbi" defaultValue="aditya@okhdfcbank" />
                  </label>
                  <p style={{ fontSize: ".75rem", color: "var(--muted-foreground)" }}>
                    You'll receive a collect request on your UPI app. Approve within 2 minutes.
                  </p>
                </>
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
                  <label>
                    Name on card
                    <input required placeholder="As on the card" defaultValue="Aditya Malhotra" />
                  </label>
                </>
              )}
              {method === "netbanking" && (
                <label>
                  Select bank
                  <select required defaultValue={banks[0]}>
                    {banks.map((b) => (
                      <option key={b}>{b}</option>
                    ))}
                  </select>
                </label>
              )}
              {method === "wallet" && (
                <label>
                  Select wallet
                  <select required defaultValue={wallets[0]}>
                    {wallets.map((w) => (
                      <option key={w}>{w}</option>
                    ))}
                  </select>
                </label>
              )}
              {method === "emi" && (
                <label>
                  EMI plan
                  <select required>
                    <option>
                      3 months · ₹{Math.round(total / 3).toLocaleString("en-IN")} / mo
                    </option>
                    <option>
                      6 months · ₹{Math.round(total / 6).toLocaleString("en-IN")} / mo
                    </option>
                    <option>
                      12 months · ₹{Math.round(total / 12).toLocaleString("en-IN")} / mo
                    </option>
                  </select>
                </label>
              )}

              <label>
                Email for receipt
                <input
                  required
                  type="email"
                  placeholder="you@example.in"
                  defaultValue="aditya@example.in"
                />
              </label>

              <Button variant="neon" size="lg" type="submit" disabled={processing}>
                {processing
                  ? "Processing payment…"
                  : `Pay ₹${total.toLocaleString("en-IN")} securely`}
              </Button>
              <p
                style={{ fontSize: ".7rem", color: "var(--muted-foreground)", textAlign: "center" }}
              >
                <ShieldCheck size={12} style={{ display: "inline", marginRight: 4 }} />
                PCI-DSS compliant. Demo checkout — no real charges are made.
              </p>
            </form>
          </div>

          <aside
            className="checkout-card"
            style={{ alignSelf: "start", position: "sticky", top: "6rem" }}
          >
            <h2 className="section-subhead">Order summary</h2>
            <div
              style={{
                marginTop: "1.25rem",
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
                {plan.level}
              </p>
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.3rem",
                  marginTop: ".3rem",
                  textTransform: "uppercase",
                }}
              >
                {plan.name}
              </h3>
              <p
                style={{ marginTop: ".4rem", fontSize: ".8rem", color: "var(--muted-foreground)" }}
              >
                {plan.duration} · {plan.schedule}
              </p>
            </div>

            <div className="summary-rows">
              <div>
                <span>Plan price</span>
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
                <Check size={14} color="var(--primary)" /> 14-day money back guarantee
              </li>
              <li style={{ display: "flex", gap: ".5rem" }}>
                <Check size={14} color="var(--primary)" /> Cancel anytime, no fees
              </li>
              <li style={{ display: "flex", gap: ".5rem" }}>
                <Check size={14} color="var(--primary)" /> Coach onboarding within 24 hours
              </li>
            </ul>

            <Button
              variant="ghost"
              size="sm"
              className="mt-4"
              type="button"
              onClick={() => navigate({ to: "/workout-plans" })}
            >
              Change plan
            </Button>
          </aside>
        </div>
      </section>
    </PageShell>
  );
}
