import { useState } from "react";
import { Link, useNavigate, useSearch, createFileRoute } from "@tanstack/react-router";
import { plans, type PlanSlug } from "@/data/plans";
import { toast } from "sonner";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
export function Payment() {
  const { plan } = useSearch({ from: "/payment" });
  const { trainer } = Route.useLoaderData();
  const navigate = useNavigate();
  const selectedPlanSlug = (plan as PlanSlug | undefined) || "performance";
  const selectedPlan = plans.find((p) => p.slug === selectedPlanSlug) ?? plans.find((p) => p.slug === "performance")!;

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    date: "",
    time: "",
    promo: "",
    method: "",
  });
  const [error, setError] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === "phone") {
      // Allow only digits and limit to 10 characters
      const digits = value.replace(/\D/g, "").slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: digits }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

const handlePhonePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
  const paste = e.clipboardData.getData('text');
  const digits = paste.replace(/\D/g, '');
  if (digits.length > 10) {
    e.preventDefault();
    setFormData((prev) => ({ ...prev, phone: digits.slice(0, 10) }));
  }
};

  const handlePay = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (!formData.name.trim() || !formData.email.trim() || !formData.phone.trim() || !formData.date || !formData.time || !formData.method) {
      setError("Please fill in all required fields before proceeding.");
      toast.error("Please complete all required fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      toast.error("Enter a valid email address.");
      return;
    }

    if (!/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))) {
      setError("Please enter a valid 10-digit mobile number.");
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }

    const phoneFull = `+91${formData.phone.replace(/\D/g, "")}`;
    const bookingId = Math.random().toString(36).substring(2, 10).toUpperCase();
    navigate({
      to: "/payment-success",
      search: {
        bookingId,
        plan: selectedPlan.name,
        trainer: trainer?.name ?? "",
        amount: selectedPlan.price,
        date: formData.date,
        time: formData.time,
        phone: phoneFull,
      },
    });
  };

  if (!selectedPlan) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-foreground">
        <p className="text-lg">Plan not found.</p>
        <Link to="/workout-plans" className="ml-4 underline">
          Browse plans
        </Link>
      </div>
    );
  }


  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-background/95 shadow-[0_30px_100px_-30px_rgba(0,0,0,0.65)] backdrop-blur-2xl p-6 md:p-8">
        <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/10 bg-card p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.7)]">
              <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Selected plan</p>
              <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-foreground">
                {selectedPlan.name}
              </h1>
              <p className="mt-2 text-lg text-primary font-semibold">{selectedPlan.price}/month</p>
              {trainer ? (
                <div className="mt-4 rounded-2xl bg-red-950/10 border border-red-500/20 p-4">
                  <p className="text-sm text-muted-foreground">Trainer</p>
                  <p className="mt-1 font-semibold text-foreground">{trainer.name}</p>
                  <p className="text-sm text-muted-foreground">{trainer.specialty}</p>
                </div>
              ) : null}
            </div>

            <div className="rounded-3xl border border-white/10 bg-card p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.7)]">
              <h2 className="text-lg font-semibold text-foreground">Order Summary</h2>
              <div className="mt-4 space-y-3 text-sm text-muted-foreground">
                <div className="flex justify-between">
                  <span>{selectedPlan.name}</span>
                  <span>{selectedPlan.price}/month</span>
                </div>
                {trainer ? (
                  <div className="flex justify-between">
                    <span>Trainer</span>
                    <span>{trainer.name}</span>
                  </div>
                ) : null}
                <div className="flex justify-between font-semibold text-foreground border-t border-white/10 pt-3">
                  <span>Total</span>
                  <span>{selectedPlan.price}/month</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-card p-6 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.7)]">
            <h2 className="text-lg font-semibold text-foreground">Billing details</h2>
            <form className="mt-6 space-y-4" onSubmit={handlePay}>
              {error ? (
                <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-900">
                  {error}
                </div>
              ) : null}
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="text"
                  name="name"
                  placeholder="Name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="rounded-xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <input
                  type="email"
                  name="email"
                  placeholder="Email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="rounded-xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="tel"
                  name="phone"
                  placeholder="Phone Number"
                  value={formData.phone}
                  onChange={handleChange}
                  onPaste={handlePhonePaste}
                  onKeyPress={(e) => {
                    if (!/[0-9]/.test(e.key)) e.preventDefault();
                    if (formData.phone.length >= 10) e.preventDefault();
                  }}
                  maxLength={10}
                  required
                  className="w-full rounded-xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div className="grid gap-4 md:grid-cols-2">
                <input
                  type="time"
                  name="time"
                  value={formData.time}
                  onChange={handleChange}
                  required
                  className="w-full rounded-xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
                <input
                  type="text"
                  name="promo"
                  placeholder="Promo Code (optional)"
                  value={formData.promo}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </div>
              <div className="space-y-3 rounded-2xl border border-white/10 bg-background p-4">
                <p className="text-sm font-semibold text-foreground">Payment method</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  {[
                    { value: "UPI", label: "UPI" },
                    { value: "Card", label: "Card" },
                    { value: "Net Banking", label: "Net Banking" },
                  ].map((option) => (
                    <label
                      key={option.value}
                      className={`flex cursor-pointer items-center justify-center rounded-2xl border px-3 py-3 text-sm font-medium transition ${
                        formData.method === option.value
                          ? "border-primary bg-primary/10 text-foreground"
                          : "border-white/10 text-muted-foreground hover:border-primary/40"
                      }`}
                    >
                      <input
                        type="radio"
                        name="method"
                        value={option.value}
                        checked={formData.method === option.value}
                        onChange={handleChange}
                        className="sr-only"
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={!/^\d{10}$/.test(formData.phone.replace(/\D/g, ""))}
                className="w-full rounded-2xl bg-gradient-to-r from-primary to-primary/80 px-6 py-3 text-sm font-semibold uppercase tracking-[0.06em] text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Proceed to Payment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
export const Route = createFileRoute("/payment")({
  component: Payment,
  validateSearch: (search: Record<string, unknown>): { slug?: string; plan?: string } => {
    return {
      slug: (search.slug as string) || undefined,
      plan: (search.plan as string) || undefined,
    };
  },
  loader: async ({ search }) => {
    let trainer = null;
    if (search.slug) {
      try {
        const docRef = doc(db, "trainers", search.slug);
        const snap = await getDoc(docRef);
        if (snap.exists() && snap.data().published) {
          const data = snap.data();
          trainer = {
            slug: search.slug,
            name: data.name || "Unnamed Trainer",
            specialty: data.specialization || "General Fitness",
            image: data.imageUrl || data.profilePhotoUrl || "",
          };
        }
      } catch (e) {
        console.error("Error loading trainer for payment:", e);
      }
    }
    return { trainer };
  },
});
