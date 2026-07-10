import { createFileRoute } from "@tanstack/react-router";
import {
  Briefcase,
  HeartHandshake,
  Instagram,
  Linkedin,
  LifeBuoy,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Twitter,
} from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

const channels = [
  {
    icon: LifeBuoy,
    title: "Member support",
    text: "Account, billing, plan changes, and technical help — replies within 4 business hours.",
  },
  {
    icon: Briefcase,
    title: "Trainer applications",
    text: "Apply to join the verified coach roster. Credentials and outcome track record required.",
  },
  {
    icon: HeartHandshake,
    title: "Partnerships",
    text: "Brand collaborations, gym network integrations, and corporate wellness programs across India.",
  },
  {
    icon: MessageSquare,
    title: "Press & media",
    text: "Interview requests, founder access, member stories, and product imagery.",
  },
];

const offices = [
  {
    city: "Gurugram",
    address: "DLF Cyber City, Tower B, Phase III, Gurugram, HR 122002",
    role: "Headquarters · Product & engineering",
  },
  {
    city: "Mumbai",
    address: "Bandra Kurla Complex, G Block, Mumbai, MH 400051",
    role: "Coaching ops · West India network",
  },
  {
    city: "Bengaluru",
    address: "Indiranagar 100 Ft Road, Bengaluru, KA 560038",
    role: "Community · Live events",
  },
];

const faqs = [
  {
    q: "How does partner matching work?",
    a: "We compare goals, city, gym, schedule, experience, and training style to surface your strongest matches within 72 hours.",
  },
  {
    q: "How are trainers verified?",
    a: "Coaches submit credentials, identity documentation, references, and a track record of client outcomes before activation.",
  },
  {
    q: "Can I change my workout plan?",
    a: "Yes. You can move between programs as your ability, schedule, or performance goals evolve—no penalty.",
  },
  {
    q: "Do you offer refunds?",
    a: "Every plan ships with a 14-day satisfaction guarantee. Cancel inside the window for a full refund, no questions asked.",
  },
  {
    q: "Which cities are GymBuddy live in?",
    a: "Delhi, Gurugram, Noida, Mumbai, Bengaluru, Pune, Hyderabad, and Chandigarh — with more cities being added each quarter.",
  },
  {
    q: "Can I bring my existing coach onto GymBuddy?",
    a: "Absolutely. Coaches can apply directly and, once verified, continue training their roster inside the platform.",
  },
];

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact GymBuddy India — Support & Partnerships" },
      {
        name: "description",
        content:
          "Contact GymBuddy India for member support, trainer applications, partnerships, and general questions.",
      },
      { property: "og:title", content: "Contact GymBuddy" },
      { property: "og:description", content: "Talk to the team behind India's fitness network." },
    ],
  }),
  component: Contact,
});

function Contact() {
  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Direct line to the team</p>
          <h1 className="subpage-title">
            Let's build your
            <br />
            <span>next breakthrough.</span>
          </h1>
          <p className="subpage-copy">
            Reach the team directly. We typically respond within four business hours and route every
            message to the right specialist.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="contact-grid">
          <div className="contact-info">
            <h2>Reach out</h2>
            <p>
              Member support, trainer applications, brand partnerships, or press—we'll route you to
              the right person.
            </p>
            <address>
              <a href="mailto:hello@gymbuddy.in">
                <Mail />
                hello@gymbuddy.in
              </a>
              <a href="tel:+919810045678">
                <Phone />
                +91 98100 45678
              </a>
              <span>
                <MapPin />
                DLF Cyber City, Gurugram, HR 122002
              </span>
            </address>
            <div className="hours">
              <b>Business hours</b>
              <span>Monday–Friday · 8:00 AM–7:00 PM IST</span>
              <span>Saturday · 9:00 AM–2:00 PM IST</span>
            </div>
            <div className="flex gap-3">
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

          <form 
            className="contact-form" 
            onSubmit={async (e) => {
              e.preventDefault();
              const formData = new FormData(e.currentTarget);
              const data = {
                name: formData.get("name") as string,
                email: formData.get("email") as string,
                phone: formData.get("phone") as string,
                subject: formData.get("subject") as string,
                message: formData.get("message") as string,
              };
              
              try {
                const { submitContact } = await import("@/services/phpApi");
                await submitContact(data);
                alert("Message sent successfully!");
                (e.target as HTMLFormElement).reset();
              } catch (err: any) {
                alert(err.message || "Failed to send message.");
              }
            }}
          >
            <label>
              Full name
              <input name="name" required placeholder="Aditya Malhotra" />
            </label>
            <label>
              Email address
              <input name="email" required type="email" placeholder="aditya@example.in" />
            </label>
            <label>
              Phone
              <input name="phone" required placeholder="+91 98XXXXXXXX" />
            </label>
            <label>
              Topic
              <select name="subject">
                <option value="Member support">Member support</option>
                <option value="Trainer application">Trainer application</option>
                <option value="Partnership">Partnership</option>
                <option value="Press">Press</option>
              </select>
            </label>
            <label>
              Message
              <textarea name="message" required rows={5} placeholder="Tell us how we can help." />
            </label>
            <Button variant="neon" size="lg" type="submit">
              Send message
            </Button>
          </form>
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Pick the right channel</p>
            <h2 className="section-title">
              Talk to the <span>right team.</span>
            </h2>
          </div>
        </div>
        <div className="feature-grid">
          {channels.map((item, i) => (
            <article className="feature-panel" key={item.title}>
              <item.icon />
              <span>0{i + 1}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Where we work</p>
            <h2 className="section-title">
              Our <span>offices.</span>
            </h2>
          </div>
        </div>
        <div className="office-grid">
          {offices.map((o) => (
            <article key={o.city}>
              <h3>{o.city}</h3>
              <p>{o.address}</p>
              <p
                style={{
                  marginTop: ".4rem",
                  fontSize: ".75rem",
                  letterSpacing: ".1em",
                  textTransform: "uppercase",
                }}
              >
                {o.role}
              </p>
            </article>
          ))}
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="faq-grid">
          <h2>Frequently asked questions</h2>
          <div>
            {faqs.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </Reveal>

      <Reveal className="section-shell pt-0">
        <div className="map-frame">
          <iframe
            title="GymBuddy Gurugram office map"
            loading="lazy"
            src="https://www.google.com/maps?q=DLF+Cyber+City+Gurugram&output=embed"
          />
        </div>
      </Reveal>
    </PageShell>
  );
}
