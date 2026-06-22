import { Dumbbell } from "lucide-react";
import { useEffect, useState } from "react";

const SESSION_KEY = "gymbuddy-splash-shown";

export function SplashScreen() {
  // Render on first paint (SSR + initial hydration) so the homepage never
  // flashes before the splash. We hide synchronously on mount if this
  // session has already seen it.
  const [show, setShow] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    let alreadyShown = false;
    try {
      alreadyShown = sessionStorage.getItem(SESSION_KEY) === "1";
    } catch {
      /* ignore */
    }

    if (alreadyShown) {
      setShow(false);
      return;
    }

    try {
      sessionStorage.setItem(SESSION_KEY, "1");
    } catch {
      /* ignore */
    }

    const fadeTimer = setTimeout(() => setFadeOut(true), 2200);
    const removeTimer = setTimeout(() => setShow(false), 2900);
    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
  }, []);

  if (!show) return null;

  return (
    <div className={`splash-root ${fadeOut ? "splash-fade-out" : ""}`} aria-hidden="true">
      <div className="splash-glow" />
      <div className="splash-stack">
        <div className="splash-logo">
          <div className="splash-logo-inner">
            <Dumbbell size={64} strokeWidth={2.4} />
          </div>
        </div>
        <h1 className="splash-title">
          GYM<span>BUDDY</span>
        </h1>
        <p className="splash-tagline">Train. Connect. Transform.</p>
        <div className="splash-dots" aria-label="Loading">
          <span />
          <span />
          <span />
        </div>
      </div>
    </div>
  );
}
