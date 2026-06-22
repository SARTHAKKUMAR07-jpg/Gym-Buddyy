import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MapPin, Search, Sparkles, Users } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { ChatButton } from "@/components/chat-button";
import { BuddyMap } from "@/components/buddy-map";
import { buddies, cities, genders, goals, levels } from "@/data/trainers";

export const Route = createFileRoute("/find-buddy")({
  head: () => ({
    meta: [
      { title: "Find Nearby Gym Buddies & Trainers — GymBuddy India" },
      {
        name: "description",
        content:
          "Live map of verified trainers and workout partners across India. Filter by city, gym, age, goal and experience.",
      },
      { property: "og:title", content: "Find a Gym Buddy — GymBuddy" },
      {
        property: "og:description",
        content: "Live map. Verified people. Match by goal, gym, and city.",
      },
    ],
  }),
  component: FindBuddy,
});

function FindBuddy() {
  const [city, setCity] = useState("All cities");
  const [gym, setGym] = useState("");
  const [age, setAge] = useState(40);
  const [gender, setGender] = useState("Any");
  const [goal, setGoal] = useState("All goals");
  const [level, setLevel] = useState("All levels");

  const results = useMemo(
    () =>
      buddies.filter((b) => {
        if (city !== "All cities" && b.city !== city) return false;
        if (gym && !b.gym.toLowerCase().includes(gym.toLowerCase())) return false;
        if (b.age > age) return false;
        if (gender !== "Any" && b.gender !== gender) return false;
        if (goal !== "All goals" && b.goal !== goal) return false;
        if (level !== "All levels" && b.level !== level) return false;
        return true;
      }),
    [city, gym, age, gender, goal, level],
  );

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">
            <Sparkles size={14} /> Live map · India
          </p>
          <h1 className="subpage-title">
            Find nearby <span>gym buddies.</span>
          </h1>
          <p className="subpage-copy">
            Live map of verified trainers and workout partners across 8 Indian cities. Use your
            location, drop a pin, and connect in one tap.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <BuddyMap />
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="buddy-layout">
          <aside className="buddy-filters">
            <h2>Filters</h2>
            <label>
              City
              <select value={city} onChange={(e) => setCity(e.target.value)}>
                {cities.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
            <label>
              Gym
              <div className="search-input">
                <Search size={14} />
                <input
                  placeholder="Iron Vault, Olympia…"
                  value={gym}
                  onChange={(e) => setGym(e.target.value)}
                />
              </div>
            </label>
            <label>
              Max age · <b>{age}</b>
              <input
                type="range"
                min={18}
                max={60}
                value={age}
                onChange={(e) => setAge(+e.target.value)}
              />
            </label>
            <label>
              Gender
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                {genders.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Fitness goal
              <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                {goals.map((g) => (
                  <option key={g}>{g}</option>
                ))}
              </select>
            </label>
            <label>
              Experience level
              <select value={level} onChange={(e) => setLevel(e.target.value)}>
                {levels.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
          </aside>

          <div className="buddy-results">
            <div className="buddy-results-head">
              <h2>
                <Users size={18} /> {results.length} buddies found
              </h2>
              <span>Updated live · verified profiles only</span>
            </div>

            {results.length === 0 ? (
              <div className="buddy-empty">
                <p>No buddies match those filters yet. Try widening your search.</p>
              </div>
            ) : (
              <div className="buddy-grid">
                {results.map((b) => (
                  <article key={b.slug} className="buddy-card animate-fade-in">
                    <div className="buddy-avatar">
                      {b.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2)}
                    </div>
                    <h3>{b.name}</h3>
                    <p className="buddy-meta">
                      {b.age} · {b.gender} · {b.level}
                    </p>
                    <p className="buddy-loc">
                      <MapPin size={12} /> {b.gym}, {b.city}
                    </p>
                    <span className="buddy-goal">Goal · {b.goal}</span>
                    <div className="mt-4 flex items-center justify-center">
                      <ChatButton to="/chat/$slug" params={{ slug: b.slug }} />
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </Reveal>
    </PageShell>
  );
}
