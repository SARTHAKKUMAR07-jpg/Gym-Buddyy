// src/routes/booking/success.$bookingId.tsx
import { createFileRoute, notFound, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { toast } from "sonner";
import { Check, ArrowRight } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";
import { db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import type { Booking } from "@/models/booking";

export const Route = createFileRoute("/booking/success/$bookingId")({
  loader: async ({ params }) => {
    const { bookingId } = params;
    const bookingSnap = await getDoc(doc(db, "bookings", bookingId));
    if (!bookingSnap.exists()) throw notFound();
    const booking = bookingSnap.data() as Booking;
    return { booking, bookingId };
  },
  component: BookingSuccess,
});

function BookingSuccess() {
  const { booking, bookingId } = Route.useLoaderData();
  const navigate = useNavigate();

  useEffect(() => {
    toast.success("Booking created!");
  }, []);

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
            <h1 className="subpage-title" style={{ marginTop: "1.5rem" }}>
              Payment Successful ✅
            </h1>
            <p className="subpage-copy" style={{ marginTop: "1rem" }}>
              Your payment has been received successfully.
            </p>
            <p className="subpage-copy" style={{ marginTop: ".5rem" }}>
              <strong>Booking ID:</strong> {bookingId}
            </p>
            <p className="subpage-copy" style={{ marginTop: ".5rem" }}>
              <strong>Trainer:</strong> {booking.trainerName}
            </p>
            <p className="subpage-copy" style={{ marginTop: ".5rem" }}>
              <strong>Status:</strong> 🟡 Waiting for Trainer Approval
            </p>
            <div style={{ display: "flex", gap: "1rem", justifyContent: "center", marginTop: "2rem" }}>
              <Button variant="neon" size="lg" asChild>
                <Link to="/dashboard/bookings">View Booking</Link>
              </Button>
              <Button variant="glass" size="lg" asChild>
                <Link to="/dashboard">Go to Dashboard</Link>
              </Button>
            </div>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
