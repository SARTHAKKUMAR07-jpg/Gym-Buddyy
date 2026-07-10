import { Link, createFileRoute, useSearch } from "@tanstack/react-router";

export function PaymentSuccess() {
  const {
    bookingId,
    plan,
    trainer,
    amount,
    date,
    time,
  } = useSearch({ from: "/payment-success" }) as {
    bookingId?: string;
    plan?: string;
    trainer?: string;
    amount?: string;
    date?: string;
    time?: string;
  };

  const displayBookingId = bookingId || "N/A";
  const displayPlan = plan || "Performance";
  const displayTrainer = trainer || "GymBuddy Coach";
  const displayAmount = amount || "₹0";
  const displayDate = date || "-";
  const displayTime = time || "-";

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-3xl rounded-3xl border border-white/10 bg-background/95 shadow-[0_30px_100px_-30px_rgba(0,0,0,0.65)] backdrop-blur-2xl p-6 md:p-8">
        <div className="space-y-8 text-center">
          <div className="inline-flex rounded-full bg-primary/10 px-4 py-2 text-sm font-semibold text-primary">
            ✅ Payment Successful
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-foreground">Booking Confirmed</h1>
          <p className="max-w-2xl mx-auto text-sm text-muted-foreground">
            Your booking has been confirmed. Use the button below to go to your dashboard and view your plan details.
          </p>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-3xl border border-white/10 bg-card p-6 text-left">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Booking ID</p>
              <p className="mt-2 text-lg font-semibold text-foreground">{displayBookingId}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6 text-left">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Amount Paid</p>
              <p className="mt-2 text-lg font-semibold text-foreground">{displayAmount}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6 text-left">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Plan</p>
              <p className="mt-2 text-lg font-semibold text-foreground">{displayPlan}</p>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-3xl border border-white/10 bg-card p-6 text-left">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Trainer</p>
              <p className="mt-2 text-lg font-semibold text-foreground">{displayTrainer}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6 text-left">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Date & Time</p>
              <p className="mt-2 text-lg font-semibold text-foreground">{displayDate} · {displayTime}</p>
            </div>
          </div>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              to="/dashboard"
              className="inline-flex items-center justify-center rounded-2xl bg-gradient-to-r from-primary to-primary/80 px-8 py-3 text-sm font-semibold text-white shadow-lg shadow-primary/20 transition hover:-translate-y-0.5"
            >
              Go to Dashboard
            </Link>
            <Link
              to="/workout-plans"
              className="inline-flex items-center justify-center rounded-2xl border border-white/10 bg-card px-8 py-3 text-sm font-semibold text-foreground transition hover:bg-white/5"
            >
              Back to Plans
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/payment-success")({
  component: PaymentSuccess,
});
