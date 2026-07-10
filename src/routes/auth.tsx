import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, useMemo } from "react";
import { Dumbbell, Mail, Lock, User as UserIcon, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  auth,
  updateProfile,
  upsertUserRole,
  getCurrentUser,
  logUserActivity,
  ensureUserProfile,
  initializeUserAccount,
  syncUserDocument,
} from "@/lib/firebase";
import { userStore } from "@/lib/user-store";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  updateProfile as firebaseUpdateProfile,
} from "firebase/auth";
import { toast } from "sonner";

export const Route = (createFileRoute as any)("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in or create your account — GymBuddy" },
      {
        name: "description",
        content:
          "Log in or sign up to access your GymBuddy dashboard, trainers, and workout buddies.",
      },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [loading, setLoading] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Redirect away if already signed in
  useEffect(() => {
    getCurrentUser().then(async (user) => {
      if (user) {
        const role = user.email === "admin@gymbuddy.com" ? "admin" : "user";
        try {
          await upsertUserRole(user.uid, role);
        } catch (roleError) {
          console.error("Failed to assign role during session check:", roleError);
        }
        navigate({ to: "/dashboard" });
      }
    });
  }, [navigate]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === "signup") {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        userStore.clearAll();

        await firebaseUpdateProfile(user, {
          displayName: name || email.split("@")[0],
        });

        try {
          await updateProfile(user.uid, {
            display_name: name || email.split("@")[0],
            email: user.email || "",
            avatar_url: null,
            city: null,
            bio: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          });
          await initializeUserAccount(user.uid);
          await syncUserDocument(user, "Email", name || email.split("@")[0]);
          
          // Log Registration
          await logUserActivity(
            user.uid,
            user.email || "",
            name || email.split("@")[0],
            "User Registered",
            "Account creation via email",
            "Success"
          );
        } catch (profError) {
          console.error("Failed to create user profile in DB:", profError);
        }

        const role = user.email === "admin@gymbuddy.com" ? "admin" : "user";
        try {
          await upsertUserRole(user.uid, role);
        } catch (roleError) {
          console.error("Failed to assign role during signup:", roleError);
        }

        toast.success("Account created. You're in.");
        navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
      } else {
        const userCredential = await signInWithEmailAndPassword(auth, email, password);
        const user = userCredential.user;
        userStore.clearAll();

        // Ensure profile exists on login
        try {
          await ensureUserProfile(user);
          await initializeUserAccount(user.uid);
          await syncUserDocument(user, "Email");
          
          // Log Login
          await logUserActivity(
            user.uid,
            user.email || "",
            user.displayName || user.email?.split("@")[0] || "Athlete",
            "User Logged In",
            "Authentication via email",
            "Success"
          );
        } catch (profError) {
          console.error("Failed to ensure user profile on login:", profError);
        }

        const role = user.email === "admin@gymbuddy.com" ? "admin" : "user";
        try {
          await upsertUserRole(user.uid, role);
        } catch (roleError) {
          console.error("Failed to assign role during login:", roleError);
        }

        toast.success("Welcome back.");
        navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const onGoogle = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const userCredential = await signInWithPopup(auth, provider);
      const user = userCredential.user;
      userStore.clearAll();

      try {
        // Ensure profile exists and update with latest Google auth data
        await ensureUserProfile(user);
        await initializeUserAccount(user.uid);
        await syncUserDocument(user, "Google");
        // Then update with any new data from this login
        await updateProfile(user.uid, {
          avatar_url: user.photoURL || null,
          updated_at: new Date().toISOString(),
        });
        
        // Log Login
        await logUserActivity(
          user.uid,
          user.email || "",
          user.displayName || "Athlete",
          "User Logged In",
          "Authentication via Google",
          "Success"
        );
      } catch (profError) {
        console.error("Failed to update user profile in DB:", profError);
      }

      const role = user.email === "admin@gymbuddy.com" ? "admin" : "user";
      try {
        await upsertUserRole(user.uid, role);
      } catch (roleError) {
        console.error("Failed to assign role during Google login:", roleError);
      }

      navigate({ to: role === "admin" ? "/admin" : "/dashboard" });
    } catch (err) {
      toast.error("Google sign-in failed");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Generate random particles statically or in a useMemo so they don't change on input change render
  const particles = useMemo(() => {
    return Array.from({ length: 20 }).map((_, i) => {
      const size = Math.random() * 4 + 3; // size between 3px and 7px
      const left = Math.random() * 100; // left position %
      const delay = Math.random() * 8; // animation delay
      const duration = Math.random() * 12 + 10; // animation duration
      return { id: i, size, left, delay, duration };
    });
  }, []);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#030303] text-foreground">
      <style>{`
        .premium-auth-bg {
          position: absolute;
          inset: 0;
          z-index: 1;
          background-color: #020202;
          overflow: hidden;
        }
        .gym-bg-image {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          filter: blur(6px) brightness(0.24) saturate(80%);
          transform: scale(1.06);
          z-index: 1;
        }
        .glow-light-1 {
          position: absolute;
          top: 15%;
          left: 10%;
          width: 450px;
          height: 450px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(239, 68, 68, 0.07) 0%, rgba(239, 68, 68, 0) 70%);
          filter: blur(40px);
          animation: glowPulse 8s ease-in-out infinite alternate;
          z-index: 2;
        }
        .glow-light-2 {
          position: absolute;
          bottom: 15%;
          right: 10%;
          width: 550px;
          height: 550px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(239, 68, 68, 0.05) 0%, rgba(239, 68, 68, 0) 70%);
          filter: blur(45px);
          animation: glowPulse 10s ease-in-out infinite alternate-reverse;
          z-index: 2;
        }
        .premium-overlay {
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at center, rgba(30, 5, 5, 0.2) 0%, rgba(3, 1, 1, 0.85) 60%, #030303 100%);
          z-index: 3;
        }
        @keyframes glowPulse {
          0% { transform: scale(0.95); opacity: 0.6; }
          100% { transform: scale(1.15); opacity: 1; }
        }
        .particle-container {
          position: absolute;
          inset: 0;
          z-index: 5;
          pointer-events: none;
        }
        .particle {
          position: absolute;
          bottom: -20px;
          background-color: rgba(239, 68, 68, 0.3);
          box-shadow: 0 0 8px 1px rgba(239, 68, 68, 0.4);
          border-radius: 50%;
          animation: rise 14s linear infinite;
        }
        @keyframes rise {
          0% { transform: translateY(0) scale(0.6); opacity: 0; }
          10% { opacity: 0.7; }
          90% { opacity: 0.7; }
          100% { transform: translateY(-110vh) scale(1.1); opacity: 0; }
        }
        .smoke-container {
          position: absolute;
          bottom: 0;
          left: 0;
          width: 100%;
          height: 220px;
          z-index: 4;
          pointer-events: none;
          overflow: hidden;
          opacity: 0.4;
          filter: blur(10px);
        }
        .smoke-layer {
          position: absolute;
          bottom: -60px;
          left: 0;
          width: 200%;
          height: 100%;
          background: radial-gradient(ellipse at bottom, rgba(40, 10, 10, 0.45) 0%, rgba(3, 3, 3, 0) 65%);
          animation: drift 30s linear infinite;
        }
        .smoke-layer-2 {
          position: absolute;
          bottom: -40px;
          left: -50%;
          width: 200%;
          height: 100%;
          background: radial-gradient(ellipse at bottom, rgba(60, 15, 15, 0.3) 0%, rgba(3, 3, 3, 0) 65%);
          animation: drift-reverse 40s linear infinite;
        }
        @keyframes drift {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        @keyframes drift-reverse {
          0% { transform: translateX(0); }
          100% { transform: translateX(50%); }
        }
        .glow-light-center {
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 500px;
          height: 500px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(239, 68, 68, 0.15) 0%, rgba(239, 68, 68, 0) 70%);
          filter: blur(40px);
          animation: glowPulse 8s ease-in-out infinite alternate;
          z-index: 2;
          pointer-events: none;
        }
        .glass-login-card {
          backdrop-filter: blur(25px) saturate(180%);
          background-color: rgba(10, 6, 6, 0.76);
          border: 1px solid rgba(239, 68, 68, 0.22);
          box-shadow: 
            0 25px 60px -10px rgba(0, 0, 0, 0.95),
            0 0 40px rgba(239, 68, 68, 0.16),
            0 0 2px 1px rgba(239, 68, 68, 0.16) inset;
          animation: cardFloat 7s ease-in-out infinite, fadeInPage 0.9s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        @keyframes cardFloat {
          0% { transform: translateY(0px); }
          50% { transform: translateY(-7px); }
          100% { transform: translateY(0px); }
        }
        @keyframes fadeInPage {
          0% { opacity: 0; transform: scale(0.96) translateY(12px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        .glass-login-card input {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          background-color: rgba(22, 14, 14, 0.6) !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          color: #ffffff !important;
        }
        .glass-login-card input:focus {
          border-color: rgba(239, 68, 68, 0.5) !important;
          box-shadow: 0 0 15px rgba(239, 68, 68, 0.22) !important;
          background-color: rgba(30, 16, 16, 0.8) !important;
        }
        .glass-login-card button[type="submit"] {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 50%, #991b1b 100%) !important;
          box-shadow: 0 0 12px rgba(239, 68, 68, 0.2) !important;
          border: none !important;
          color: #ffffff !important;
          font-weight: 700 !important;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }
        .glass-login-card button[type="submit"]:hover:not(:disabled) {
          box-shadow: 0 0 24px rgba(239, 68, 68, 0.55), 0 0 6px rgba(239, 68, 68, 0.3) inset !important;
          transform: translateY(-2px);
        }
        .glass-login-card button[type="submit"]:active:not(:disabled) {
          transform: translateY(1px);
        }
        .glass-login-card .flex.rounded-full.border {
          background-color: rgba(18, 12, 12, 0.5) !important;
          border-color: rgba(255, 255, 255, 0.08) !important;
          padding: 3px;
        }
        .glass-login-card .flex.rounded-full.border button {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1) !important;
        }
        .glass-login-card .flex.rounded-full.border button.bg-primary {
          background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%) !important;
          box-shadow: 0 0 12px rgba(239, 68, 68, 0.35) !important;
          color: #ffffff !important;
        }
        .glass-login-card button.premium-btn-secondary {
          transition: all 0.3s ease !important;
          border: 1px solid rgba(255, 255, 255, 0.08) !important;
          background-color: rgba(255, 255, 255, 0.03) !important;
        }
        .glass-login-card button.premium-btn-secondary:hover:not(:disabled) {
          background-color: rgba(239, 68, 68, 0.08) !important;
          border-color: rgba(239, 68, 68, 0.4) !important;
          box-shadow: 0 0 15px rgba(239, 68, 68, 0.12) !important;
        }
      `}</style>

      {/* Redesigned Background Layer */}
      <div className="premium-auth-bg">
        <img src="/images/auth/gym_bg.jpg" alt="Gym Background" className="gym-bg-image" />
        <div className="glow-light-1" />
        <div className="glow-light-2" />
        <div className="glow-light-center" />
        <div className="premium-overlay" />
        <div className="smoke-container">
          <div className="smoke-layer" />
          <div className="smoke-layer-2" />
        </div>
      </div>

      {/* Floating particles (client-side only to prevent hydration mismatch) */}
      {isMounted && (
        <div className="particle-container">
          {particles.map((p) => (
            <div
              key={p.id}
              className="particle"
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                left: `${p.left}%`,
                animationDelay: `${p.delay}s`,
                animationDuration: `${p.duration}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Centered Login Card */}
      <div className="mx-auto flex min-h-screen w-full max-w-md flex-col items-stretch justify-center px-5 py-16 z-10">
        <Link to="/" className="mx-auto mb-6 flex items-center gap-2.5" aria-label="GymBuddy home">
          <span className="grid size-11 place-items-center rounded-full bg-primary text-primary-foreground shadow-neon">
            <Dumbbell size={22} strokeWidth={2.7} />
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            GYM<span className="text-primary">BUDDY</span>
          </span>
        </Link>

        <div className="glass-login-card rounded-3xl p-7">
          <div className="mb-6 flex rounded-full border border-white/10 bg-background/40 p-1">
            <button
              type="button"
              onClick={() => setMode("login")}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "login" ? "bg-primary text-primary-foreground shadow-neon" : "text-muted-foreground"}`}
            >
              Log in
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`flex-1 rounded-full px-4 py-2 text-sm font-semibold transition ${mode === "signup" ? "bg-primary text-primary-foreground shadow-neon" : "text-muted-foreground"}`}
            >
              Sign up
            </button>
          </div>

          <h1 className="font-display text-2xl font-extrabold tracking-tight">
            {mode === "login" ? "Welcome back." : "Join the crew."}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {mode === "login"
              ? "Sign in to your dashboard."
              : "Create your GymBuddy account in seconds."}
          </p>

          <form onSubmit={onSubmit} className="mt-6 space-y-3">
            {mode === "signup" && (
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Name
                </span>
                <div className="relative">
                  <UserIcon
                    size={15}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  />
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 pl-9"
                    placeholder="Arjun Mehta"
                  />
                </div>
              </label>
            )}
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Email
              </span>
              <div className="relative">
                <Mail
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 pl-9"
                  placeholder="you@gymbuddy.in"
                />
              </div>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Password
              </span>
              <div className="relative">
                <Lock
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 pl-9"
                  placeholder="••••••••"
                />
              </div>
            </label>

            <Button type="submit" variant="neon" size="lg" className="w-full" disabled={loading}>
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : mode === "login" ? (
                "Log in"
              ) : (
                "Create account"
              )}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3 text-[11px] uppercase tracking-widest text-muted-foreground">
            <span className="h-px flex-1 bg-white/10" /> or{" "}
            <span className="h-px flex-1 bg-white/10" />
          </div>

          <Button
            type="button"
            variant="glass"
            size="lg"
            className="w-full gap-2 premium-btn-secondary"
            onClick={onGoogle}
            disabled={loading}
          >
            <svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true">
              <path
                fill="#FFC107"
                d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35.5 24 35.5 17.4 35.5 12 30.1 12 23.5S17.4 11.5 24 11.5c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 5.1 29.3 3 24 3 12.7 3 3.5 12.2 3.5 23.5S12.7 44 24 44s20.5-9.2 20.5-20.5c0-1.4-.1-2.7-.4-4z"
              />
              <path
                fill="#FF3D00"
                d="M6.3 14.7l6.6 4.8C14.6 16.1 19 13 24 13c3 0 5.8 1.1 7.9 3l5.7-5.7C34.1 6.6 29.3 4.5 24 4.5c-7.5 0-13.9 4.3-17.7 10.2z"
              />
              <path
                fill="#4CAF50"
                d="M24 43.5c5.2 0 9.9-2 13.5-5.2l-6.2-5.2c-2 1.4-4.5 2.2-7.3 2.2-5.3 0-9.7-3.4-11.3-8.1l-6.5 5C9.9 39.1 16.3 43.5 24 43.5z"
              />
              <path
                fill="#1976D2"
                d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.2 5.5l6.2 5.2c-.4.4 6.7-4.9 6.7-15.2 0-1.4-.1-2.7-.4-3z"
              />
            </svg>
            Continue with Google
          </Button>
        </div>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing you agree to our terms. Need help?{" "}
          <Link to="/contact" className="text-foreground underline font-semibold">
            Contact us
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
