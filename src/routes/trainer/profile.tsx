import { createFileRoute } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { Link } from "@tanstack/react-router";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import {
  UserCircle, ArrowLeft, Save, Camera, MapPin, Award, Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

export const Route = createFileRoute("/trainer/profile")({
  component: TrainerProfile,
});

function TrainerProfile() {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    city: "",
    specialization: "",
    experience: "",
    about: "",
    imageUrl: "",
    availability: "Available",
    pricingSession: "",
    pricingMonthly: "",
    pricingPremium: "",
    timingsMorning: "",
    timingsEvening: "",
    instagram: "",
    linkedin: "",
  });
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [trainerId, setTrainerId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) return;
      setTrainerId(user.uid);
      try {
        const snap = await getDoc(doc(db, "trainers", user.uid));
        if (snap.exists()) {
          const d = snap.data();
          setForm({
            name: d.name || "",
            email: d.email || "",
            phone: d.phone || "",
            city: d.city || "",
            specialization: d.specialization || "",
            experience: d.experience || "",
            about: d.about || "",
            imageUrl: d.imageUrl || "",
            availability: d.availability || "Available",
            pricingSession: d.pricing?.session || "₹999",
            pricingMonthly: d.pricing?.monthly || "₹4,999",
            pricingPremium: d.pricing?.premium || "₹9,999",
            timingsMorning: d.timings?.morning || "",
            timingsEvening: d.timings?.evening || "",
            instagram: d.instagram || "",
            linkedin: d.linkedin || "",
          });
        }
      } catch (e) {
        console.error("Failed to load profile:", e);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const handleChange = (field: string, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    if (!trainerId) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, "trainers", trainerId), {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        city: form.city.trim(),
        specialization: form.specialization.trim(),
        experience: form.experience.trim(),
        about: form.about.trim(),
        imageUrl: form.imageUrl.trim(),
        availability: form.availability,
        pricing: {
          session: form.pricingSession.trim(),
          monthly: form.pricingMonthly.trim(),
          premium: form.pricingPremium.trim(),
        },
        timings: {
          morning: form.timingsMorning.trim(),
          evening: form.timingsEvening.trim(),
        },
        instagram: form.instagram.trim(),
        linkedin: form.linkedin.trim(),
      });
      toast.success("Profile updated successfully.");
    } catch (err) {
      console.error("Failed to save profile:", err);
      toast.error("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <PageShell>
        <div className="flex min-h-[60vh] items-center justify-center">
          <p className="text-muted-foreground">Loading profile…</p>
        </div>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "6rem", paddingBottom: "4rem" }}>
        <Reveal>
          <div className="flex items-center gap-3 mb-6">
            <Link to="/trainer/dashboard">
              <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground">
                <ArrowLeft size={14} /> Dashboard
              </Button>
            </Link>
          </div>

          <div className="flex items-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 border border-primary/20 shadow-neon">
              <UserCircle size={22} className="text-primary" />
            </div>
            <div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground uppercase">
                My Profile
              </h1>
              <p className="text-sm text-muted-foreground">Edit your public-facing coaching profile.</p>
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="rounded-3xl border border-white/10 bg-card/40 backdrop-blur-md p-6 md:p-8 shadow-xl max-w-3xl">
            {/* Photo Preview */}
            <div className="flex items-center gap-4 mb-8">
              {form.imageUrl ? (
                <img
                  src={form.imageUrl}
                  alt={form.name}
                  className="h-20 w-20 rounded-2xl object-cover border-2 border-primary/30"
                />
              ) : (
                <div className="h-20 w-20 rounded-2xl bg-primary/10 flex items-center justify-center border-2 border-primary/20">
                  <Camera size={28} className="text-primary/50" />
                </div>
              )}
              <div className="flex-1">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Profile Photo URL</Label>
                <Input
                  value={form.imageUrl}
                  onChange={(e) => handleChange("imageUrl", e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Full Name</Label>
                <Input value={form.name} onChange={(e) => handleChange("name", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Email</Label>
                <Input value={form.email} disabled className="opacity-60 cursor-not-allowed" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Phone</Label>
                <Input value={form.phone} onChange={(e) => handleChange("phone", e.target.value)} placeholder="+91 98100 12345" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1"><MapPin size={12} /> City</Label>
                <Input value={form.city} onChange={(e) => handleChange("city", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold flex items-center gap-1"><Award size={12} /> Specialization</Label>
                <Input value={form.specialization} onChange={(e) => handleChange("specialization", e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Experience</Label>
                <Input value={form.experience} onChange={(e) => handleChange("experience", e.target.value)} placeholder="e.g. 5+ Years" />
              </div>
            </div>

            <div className="space-y-1.5 mb-6">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">About / Bio</Label>
              <Textarea value={form.about} onChange={(e) => handleChange("about", e.target.value)} rows={4} placeholder="Share your coaching philosophy…" />
            </div>

            {/* Availability */}
            <div className="mb-6">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2 block">Availability</Label>
              <div className="flex gap-2">
                {["Available", "Busy", "Waitlist"].map((a) => (
                  <Button
                    key={a}
                    size="sm"
                    variant={form.availability === a ? "default" : "secondary"}
                    className={form.availability === a ? "shadow-neon" : ""}
                    onClick={() => handleChange("availability", a)}
                  >
                    {a}
                  </Button>
                ))}
              </div>
            </div>

            {/* Pricing */}
            <div className="mb-6">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2 block">Pricing</Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase">Per Session</p>
                  <Input value={form.pricingSession} onChange={(e) => handleChange("pricingSession", e.target.value)} placeholder="₹999" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase">Monthly Plan</p>
                  <Input value={form.pricingMonthly} onChange={(e) => handleChange("pricingMonthly", e.target.value)} placeholder="₹4,999" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase">Premium Coaching</p>
                  <Input value={form.pricingPremium} onChange={(e) => handleChange("pricingPremium", e.target.value)} placeholder="₹9,999" />
                </div>
              </div>
            </div>

            {/* Timings */}
            <div className="mb-6">
              <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2 flex items-center gap-1"><Clock size={12} /> Timings</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase">Morning</p>
                  <Input value={form.timingsMorning} onChange={(e) => handleChange("timingsMorning", e.target.value)} placeholder="6:00 AM – 10:00 AM" />
                </div>
                <div className="space-y-1">
                  <p className="text-[10px] text-muted-foreground uppercase">Evening</p>
                  <Input value={form.timingsEvening} onChange={(e) => handleChange("timingsEvening", e.target.value)} placeholder="5:00 PM – 9:00 PM" />
                </div>
              </div>
            </div>

            {/* Social */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">Instagram</Label>
                <Input value={form.instagram} onChange={(e) => handleChange("instagram", e.target.value)} placeholder="@handle" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">LinkedIn</Label>
                <Input value={form.linkedin} onChange={(e) => handleChange("linkedin", e.target.value)} placeholder="linkedin.com/in/..." />
              </div>
            </div>

            <Button
              variant="neon"
              className="w-full h-11 text-sm font-bold uppercase tracking-wider shadow-neon gap-2"
              disabled={saving}
              onClick={handleSave}
            >
              <Save size={16} /> {saving ? "Saving…" : "Save Profile"}
            </Button>
          </div>
        </Reveal>
      </section>
    </PageShell>
  );
}
