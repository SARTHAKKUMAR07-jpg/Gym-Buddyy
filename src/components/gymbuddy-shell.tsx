import { Link } from "@tanstack/react-router";
import {
  BookOpen,
  ChevronDown,
  Compass,
  Dumbbell,
  Flame,
  Instagram,
  LayoutDashboard,
  Shield,
  Linkedin,
  LogIn,
  LogOut,
  Menu,
  Salad,
  Sparkles,
  Trophy,
  Twitter,
  User,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { auth, getUserRoles, logUserActivity } from "@/lib/firebase";
import { userStore } from "@/lib/user-store";
import { onAuthStateChanged, signOut, type User as FirebaseUser } from "firebase/auth";

const links = [
  { label: "Home", to: "/" },
  { label: "Trainers", to: "/trainers" },
  { label: "Find Buddy", to: "/find-buddy" },
  { label: "Community", to: "/community" },
  { label: "Events", to: "/events" },
  { label: "Contact", to: "/contact" },
] as const;

export const resourcesMenu = [
  {
    icon: Dumbbell,
    label: "Workout Guides",
    to: "/workout-guides",
    text: "Beginner, intermediate and advanced training guides.",
  },
  {
    icon: Salad,
    label: "Diet & Nutrition",
    to: "/diet-nutrition",
    text: "Indian meal plans, macros, and a calorie calculator.",
  },
  {
    icon: Users,
    label: "Trainer Directory",
    to: "/trainers",
    text: "Browse vetted coaches by city, discipline and rating.",
  },
  {
    icon: Trophy,
    label: "Success Stories",
    to: "/success-stories",
    text: "Verified transformations and member breakthroughs.",
  },
  {
    icon: Flame,
    label: "Community Challenges",
    to: "/community-challenges",
    text: "Active 30-day challenges with live leaderboards.",
  },
  {
    icon: BookOpen,
    label: "Fitness Blog",
    to: "/fitness-blog",
    text: "Muscle, fat loss, programming and motivation reads.",
  },
] as const;

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="GymBuddy home">
      <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-neon">
        <Dumbbell size={20} strokeWidth={2.7} />
      </span>
      <span className="font-display text-lg font-extrabold tracking-tight text-foreground">
        GYM<span className="text-primary">BUDDY</span>
      </span>
    </Link>
  );
}

function ResourcesTrigger({ onItemClick }: { onItemClick?: () => void }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!(e.target as HTMLElement).closest?.("[data-resources-menu]")) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("click", close);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("click", close);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <div
      data-resources-menu
      className="relative"
    >
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="nav-link inline-flex items-center gap-1"
        aria-expanded={open}
        aria-haspopup="true"
      >
        Resources{" "}
        <ChevronDown
          size={14}
          strokeWidth={2.5}
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>
      {open && (
        <div className="mega-menu animate-fade-in">
          <div className="mega-grid">
            {resourcesMenu.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="mega-card"
                onClick={() => {
                  setOpen(false);
                  onItemClick?.();
                }}
              >
                <span className="mega-icon">
                  <item.icon size={18} />
                </span>
                <div>
                  <strong>{item.label}</strong>
                  <p>{item.text}</p>
                </div>
              </Link>
            ))}
          </div>
          <div className="mega-foot">
            <span>
              <Sparkles size={12} /> Curated for Indian athletes
            </span>
            <Link
              to="/community"
              onClick={() => {
                setOpen(false);
                onItemClick?.();
              }}
            >
              Browse community →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function useAuthState() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
    });
    return () => unsubscribe();
  }, []);
  return user;
}

function AuthControls({ onClick }: { onClick?: () => void }) {
  const user = useAuthState();
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      if (!user) return setIsAdmin(false);
      try {
        const roles = await getUserRoles(user.uid);
        if (!mounted) return;
        const list = (roles ?? []).map((r: any) => r.role);
        setIsAdmin(list.includes("admin"));
      } catch (err) {
        console.error("Failed to fetch roles:", err);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [user]);
  if (user) {
    return (
      <>
        <Link
          to="/dashboard"
          onClick={onClick}
          className="nav-link inline-flex items-center gap-1.5"
          activeProps={{ className: "nav-link nav-link-active inline-flex items-center gap-1.5" }}
        >
          <LayoutDashboard size={14} /> Dashboard
        </Link>
        {isAdmin && (
          <Link to="/admin" onClick={onClick} className="nav-link inline-flex items-center gap-1.5">
            <Shield size={14} /> Admin
          </Link>
        )}
        <Button
          variant="glass"
          size="sm"
          onClick={async () => {
            const currentUser = auth.currentUser;
            if (currentUser) {
              await logUserActivity(
                currentUser.uid,
                currentUser.email || "",
                currentUser.displayName || "Athlete",
                "User Logged Out",
                "Session ended",
                "Success"
              );
            }
            userStore.clearAll();
            await signOut(auth);
            onClick?.();
            window.location.href = "/";
          }}
        >
          <LogOut size={14} /> Sign out
        </Button>
      </>
    );
  }
  return (
    <>
      <Link to="/auth" onClick={onClick} className="nav-link inline-flex items-center gap-1.5">
        <LogIn size={14} /> Log in
      </Link>
      <Button variant="neon" size="sm" asChild>
        <Link to="/auth" onClick={onClick}>
          Sign up
        </Link>
      </Button>
    </>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [showResources, setShowResources] = useState(false);
  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-background/40 supports-[backdrop-filter]:bg-background/30 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_8px_32px_-12px_rgba(0,0,0,0.6)]">
      <div className="mx-auto grid h-20 max-w-[90rem] grid-cols-[minmax(0,1fr)_auto] items-center px-5 lg:px-10">
        <Logo />
        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary navigation">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="nav-link"
              activeProps={{ className: "nav-link nav-link-active" }}
            >
              {link.label}
            </Link>
          ))}
          <ResourcesTrigger />
          <AuthControls />
        </nav>
        <Button
          variant="glass"
          size="icon"
          className="lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
        >
          {open ? <X /> : <Menu />}
        </Button>
      </div>
      {open && (
        <nav
          className="border-t border-border bg-background/95 px-5 py-5 backdrop-blur-xl lg:hidden"
          aria-label="Mobile navigation"
        >
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
            <button
              type="button"
              onClick={() => setShowResources((v) => !v)}
              className="flex items-center justify-between rounded-xl px-4 py-3 text-sm font-semibold text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <span className="inline-flex items-center gap-2">
                <Compass size={14} /> Resources
              </span>
              <ChevronDown
                size={14}
                className={`transition-transform ${showResources ? "rotate-180" : ""}`}
              />
            </button>
            {showResources && (
              <div className="mb-2 grid gap-1 rounded-xl border border-border bg-surface p-2">
                {resourcesMenu.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-muted hover:text-foreground"
                  >
                    <item.icon size={16} className="mt-0.5 text-primary" />
                    <div>
                      <strong className="block font-semibold text-foreground">{item.label}</strong>
                      <span className="text-xs">{item.text}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
            <div className="mt-2 flex flex-col gap-2">
              <AuthControls onClick={() => setOpen(false)} />
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface py-16">
      <div className="mx-auto grid max-w-[90rem] gap-10 px-5 md:grid-cols-[1.4fr_1fr_1fr] lg:px-10">
        <div>
          <Logo />
          <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
            Better workouts start with the right people. Find your crew, stay accountable, and
            become stronger together.
          </p>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-widest">Contact</h2>
          <address className="mt-5 space-y-2 text-sm not-italic text-muted-foreground">
            <p>hello@gymbuddy.in</p>
            <p>+91 98100 45678</p>
            <p>DLF Cyber City, Gurugram, HR 122002</p>
          </address>
        </div>
        <div>
          <h2 className="font-display text-sm font-bold uppercase tracking-widest">
            Follow the movement
          </h2>
          <div className="mt-5 flex gap-3">
            <a className="social-link" href="https://instagram.com" aria-label="Instagram">
              <Instagram />
            </a>
            <a className="social-link" href="https://twitter.com" aria-label="Twitter">
              <Twitter />
            </a>
            <a className="social-link" href="https://linkedin.com" aria-label="LinkedIn">
              <Linkedin />
            </a>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-12 max-w-[90rem] border-t border-border px-5 pt-7 text-xs text-muted-foreground lg:px-10">
        © 2026 GymBuddy. Stronger together.
      </div>
    </footer>
  );
}

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
