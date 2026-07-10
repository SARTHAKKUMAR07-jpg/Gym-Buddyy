import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db, getUserRoles, ensureSampleTrainers } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Reveal } from "@/components/reveal";
import { Dumbbell, ShieldAlert, Lock, Mail, ArrowRight } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { z } from "zod";

const searchSchema = z.object({
  error: z.string().optional(),
});

export const Route = createFileRoute("/trainer/login")({
  validateSearch: searchSchema,
  component: TrainerLogin,
});

function TrainerLogin() {
  const navigate = useNavigate();
  const search = useSearch({ from: "/trainer/login" });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Run self-healing seeding on mount to ensure default accounts exist
    ensureSampleTrainers().catch((err) => {
      console.warn("Seeding default trainers failed on mount:", err);
    });
  }, []);

  useEffect(() => {
    if (search.error) {
      if (search.error === "unapproved") {
        toast.error("Access Denied", {
          description: "Your trainer profile is pending approval or has been suspended.",
        });
      } else if (search.error === "not_a_trainer") {
        toast.error("Access Denied", {
          description: "This email is not registered as a GymBuddy personal trainer.",
        });
      } else if (search.error === "no_profile") {
        toast.error("Profile Not Found", {
          description: "No trainer profile exists under this account.",
        });
      }
    }
  }, [search.error]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password.");
      return;
    }

    setLoading(true);
    try {
      // 1. Sign in via Firebase Auth
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
      const user = userCredential.user;

      // 2. Fetch User Roles
      const roles = await getUserRoles(user.uid);
      const isTrainer = (roles ?? []).some((r) => r.role === "trainer");

      if (!isTrainer) {
        await signOut(auth);
        toast.error("Unauthorized", {
          description: "This account does not have trainer administrative rights.",
        });
        setLoading(false);
        return;
      }

      // 3. Verify Trainer Profile status in Firestore
      //    Try by UID first, then fallback to email query (handles slug-keyed docs)
      let trainerData: any = null;
      const trainerSnap = await getDoc(doc(db, "trainers", user.uid));
      if (trainerSnap.exists()) {
        trainerData = trainerSnap.data();
      } else {
        // Fallback: query by email field
        const { collection: col, query: q, where: w, getDocs: gd, limit: lim } = await import("firebase/firestore");
        const trainersQ = q(col(db, "trainers"), w("email", "==", email.trim()), lim(1));
        const qSnap = await gd(trainersQ);
        if (!qSnap.empty) {
          trainerData = qSnap.docs[0].data();
        }
      }

      if (!trainerData) {
        await signOut(auth);
        toast.error("Profile Not Found", {
          description: "No trainer profile is associated with this email. Please contact the admin.",
        });
        setLoading(false);
        return;
      }

      if (trainerData.status?.toUpperCase() !== "VERIFIED") {
        await signOut(auth);
        toast.error("Access Suspended", {
          description: "Your profile status is currently: " + (trainerData.status || "Pending"),
        });
        setLoading(false);
        return;
      }

      toast.success(`Welcome back, coach ${trainerData.name}!`);
      navigate({ to: "/trainer/dashboard" });
    } catch (err: any) {
      console.error("Trainer login failed:", err);
      
      let title = "Login Failed";
      let message = "Incorrect email or password. Please check your credentials and try again.";

      const isInvalidCred = 
        err.code === "auth/invalid-credential" || 
        err.code === "auth/wrong-password" || 
        err.code === "auth/user-not-found" ||
        (err.message && (err.message.includes("invalid-credential") || err.message.includes("wrong-password") || err.message.includes("user-not-found")));

      if (isInvalidCred) {
        title = "Incorrect Credentials";
        message = "The email or password you entered is incorrect. Please check your details and try again.";
      } else if (err.code === "auth/too-many-requests") {
        title = "Access Restricted";
        message = "Multiple failed attempts. Your account is temporarily locked for security. Please try again later.";
      } else if (err.code === "auth/network-request-failed") {
        title = "Network Error";
        message = "Could not connect to authentication services. Please check your internet connection.";
      }

      toast.error(title, {
        description: message,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell>
      <div className="flex min-h-[85vh] items-center justify-center bg-background px-4 py-16">
        <div className="w-full max-w-[420px]">
          <Reveal>
            <div className="text-center mb-8">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary border border-primary/20 shadow-neon">
                <Dumbbell size={24} />
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-foreground uppercase">
                Coach <span>Access</span>
              </h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Manage your clients, schedules, and premium coaching.
              </p>
            </div>

            <div className="rounded-3xl border border-white/10 bg-card/40 p-6 md:p-8 backdrop-blur-md shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 h-[100px] w-[100px] bg-primary/5 rounded-full blur-2xl" />

              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Coach Email
                  </Label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      required
                      placeholder="coach@gymbuddy.in"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-10 h-11 bg-background/50 border-white/10 text-foreground focus-visible:ring-primary/40 focus-visible:border-primary"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password" className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-10 h-11 bg-background/50 border-white/10 text-foreground focus-visible:ring-primary/40 focus-visible:border-primary"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  variant="neon"
                  className="w-full h-11 text-sm font-bold uppercase tracking-wider mt-6 shadow-neon"
                >
                  {loading ? "Authenticating..." : "Sign In to Roster"} <ArrowRight size={16} className="ml-2" />
                </Button>
              </form>

              <div className="mt-6 border-t border-white/5 pt-4 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest flex items-center justify-center gap-1.5">
                  <ShieldAlert size={12} className="text-primary" /> Verified Coaches Network
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </PageShell>
  );
}
