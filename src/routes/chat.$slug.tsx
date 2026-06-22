import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Send } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Button } from "@/components/ui/button";
import { buddyBySlug } from "@/data/trainers";
import { userStore } from "@/lib/user-store";

export const Route = createFileRoute("/chat/$slug")({
  loader: ({ params }) => {
    const buddy = buddyBySlug(params.slug);
    if (!buddy) throw notFound();
    return { buddy };
  },
  head: ({ loaderData }) => ({
    meta: [{ title: `Chat with ${loaderData?.buddy.name} — GymBuddy` }],
  }),
  notFoundComponent: () => (
    <PageShell>
      <section className="section-shell" style={{ paddingTop: "10rem", textAlign: "center" }}>
        <h1 className="subpage-title">
          Chat <span>not available.</span>
        </h1>
        <Button variant="neon" size="lg" asChild className="mt-8">
          <Link to="/find-buddy">Find buddies</Link>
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
  component: ChatPage,
});

type Msg = { id: number; from: "me" | "them"; text: string; at: string };

function getGymReply(text: string): string {
  const t = text.toLowerCase();
  if (t.includes("tomorrow") || t.includes("when") || t.includes("time") || t.includes("train")) {
    return "Sure! I'm free after 6 PM.";
  }
  if (t.includes("leg") || t.includes("squat")) {
    return "Absolutely! Let's start with squats.";
  }
  if (t.includes("partner") || t.includes("buddy") || t.includes("join") || t.includes("workout partner")) {
    return "I'd be happy to join. Which gym do you go to?";
  }
  if (t.includes("hello") || t.includes("hey") || t.includes("hi")) {
    return "Hey! Ready to hit a workout?";
  }
  if (t.includes("chest") || t.includes("bench") || t.includes("push")) {
    return "Nice! Hitting chest sounds solid, let's load up the bench.";
  }
  if (t.includes("deadlift") || t.includes("pull") || t.includes("back")) {
    return "Deadlifts are on the menu! Let's get some heavy pulls in.";
  }
  return "Let's do it 💪 I'm down for a solid session. Let me know when you head out!";
}

function ChatPage() {
  const { buddy } = Route.useLoaderData();
  const initials = buddy.name
    .split(" ")
    .map((n: string) => n[0])
    .join("")
    .slice(0, 2);
  const [msgs, setMsgs] = useState<Msg[]>([
    { id: 1, from: "them", text: `Hey! Stoked you connected. I'm at ${buddy.gym}.`, at: "9:14 AM" },
    {
      id: 2,
      from: "them",
      text: `Goal is ${buddy.goal.toLowerCase()} — when can we train together?`,
      at: "9:14 AM",
    },
  ]);
  const [draft, setDraft] = useState("");
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Ensure buddy is in store and accepted (so chat is "active")
    if (!userStore.getBuddies().some((b) => b.slug === buddy.slug)) {
      userStore.addBuddy({
        slug: buddy.slug,
        name: buddy.name,
        city: buddy.city,
        goal: buddy.goal,
        status: "accepted",
        requestedAt: new Date().toISOString(),
      });
    }
    userStore.acceptBuddy(buddy.slug);
  }, [buddy]);

  useEffect(() => {
    threadRef.current?.scrollTo({ top: threadRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs]);

  const send = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    const at = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setMsgs((m) => [...m, { id: Date.now(), from: "me", text, at }]);
    setDraft("");
    setTimeout(() => {
      setMsgs((m) => [
        ...m,
        {
          id: Date.now() + 1,
          from: "them",
          text: getGymReply(text),
          at,
        },
      ]);
    }, 900);
  };

  return (
    <PageShell>
      <div className="chat-shell">
        <header className="chat-head">
          <Link
            to="/find-buddy/$slug"
            params={{ slug: buddy.slug }}
            className="back-link"
            style={{ marginRight: ".5rem" }}
          >
            <ChevronLeft size={18} />
          </Link>
          <div className="av">{initials}</div>
          <div>
            <strong>{buddy.name}</strong>
            <span style={{ display: "inline-flex", alignItems: "center", gap: ".4rem" }}>
              <span className="dot" /> Active now · {buddy.city}
            </span>
          </div>
        </header>

        <div className="chat-thread" ref={threadRef}>
          {msgs.map((m) => (
            <div key={m.id} className={`chat-bubble ${m.from}`}>
              {m.text}
              <time>{m.at}</time>
            </div>
          ))}
        </div>

        <form className="chat-composer" onSubmit={send}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={`Message ${buddy.name.split(" ")[0]}…`}
            aria-label="Type a message"
          />
          <Button variant="neon" size="icon" type="submit" disabled={!draft.trim()}>
            <Send size={16} />
          </Button>
        </form>
      </div>
    </PageShell>
  );
}
