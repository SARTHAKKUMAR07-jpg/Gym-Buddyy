import { useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { Instagram, Linkedin, MapPin, Star } from "lucide-react";
import { ChatButton } from "@/components/chat-button";
import type { Trainer } from "@/data/trainers";

export type { Trainer };

export function TrainerCard({ trainer }: { trainer: Trainer }) {
  const cardRef = useRef<HTMLElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const move = (event: MouseEvent<HTMLElement>) => {
    if (typeof window === "undefined") return;
    if (matchMedia("(hover: none)").matches || !cardRef.current) return;
    const bounds = cardRef.current.getBoundingClientRect();
    const px = (event.clientX - bounds.left) / bounds.width;
    const py = (event.clientY - bounds.top) / bounds.height;
    const rotateY = (px - 0.5) * 16;
    const rotateX = -(py - 0.5) * 14;
    gsap.to(cardRef.current, {
      rotateX,
      rotateY,
      y: -10,
      scale: 1.02,
      duration: 0.5,
      ease: "power3.out",
      transformPerspective: 1100,
      transformOrigin: "center",
    });
    if (imgRef.current)
      gsap.to(imgRef.current, {
        x: (px - 0.5) * -22,
        y: (py - 0.5) * -22,
        scale: 1.08,
        duration: 0.6,
        ease: "power3.out",
      });
    if (headRef.current)
      gsap.to(headRef.current, {
        x: (px - 0.5) * 14,
        y: (py - 0.5) * 8,
        z: 40,
        duration: 0.5,
        ease: "power3.out",
      });
    if (glareRef.current)
      gsap.to(glareRef.current, {
        opacity: 0.55,
        "--gx": `${px * 100}%`,
        "--gy": `${py * 100}%`,
        duration: 0.4,
        ease: "power2.out",
      });
  };

  const reset = () => {
    if (cardRef.current)
      gsap.to(cardRef.current, {
        rotateX: 0,
        rotateY: 0,
        y: 0,
        scale: 1,
        duration: 0.7,
        ease: "power3.out",
      });
    if (imgRef.current)
      gsap.to(imgRef.current, { x: 0, y: 0, scale: 1, duration: 0.7, ease: "power3.out" });
    if (headRef.current)
      gsap.to(headRef.current, { x: 0, y: 0, z: 0, duration: 0.7, ease: "power3.out" });
    if (glareRef.current)
      gsap.to(glareRef.current, { opacity: 0, duration: 0.5, ease: "power2.out" });
  };

  const availabilityColor =
    trainer.availability === "Available"
      ? "var(--primary)"
      : trainer.availability === "Limited"
        ? "#f5a524"
        : "var(--muted-foreground)";

  return (
    <article ref={cardRef} onMouseMove={move} onMouseLeave={reset} className="trainer-card group">
      <div className="trainer-visual">
        <img
          ref={imgRef}
          src={trainer.image}
          alt={`${trainer.name}, ${trainer.specialty} coach`}
          loading="lazy"
          width={800}
          height={960}
        />
        <div className="trainer-shade" />
        <div ref={glareRef} className="trainer-glare" aria-hidden="true" />
        <span className="trainer-rating">
          <Star size={13} className="fill-primary" /> {trainer.rating}
        </span>
        <span
          className="trainer-availability"
          style={{ color: availabilityColor, borderColor: availabilityColor }}
        >
          <i style={{ background: availabilityColor }} /> {trainer.availability}
        </span>
        <div ref={headRef} className="trainer-heading">
          <p>{trainer.specialty}</p>
          <h3>{trainer.name}</h3>
          <span>
            <MapPin size={13} /> {trainer.place}
          </span>
        </div>
      </div>
      <div className="trainer-details">
        <div className="trainer-facts">
          <span>
            <b>{trainer.experience}</b> exp
          </span>
          <span>
            <b>{trainer.certification}</b> certified
          </span>
          <span>
            <b>{trainer.pricing.session}</b>/session
          </span>
        </div>
        <p>{trainer.bio}</p>
        <div className="trainer-actions">
          <div>
            <a href="https://instagram.com" aria-label={`${trainer.name} on Instagram`}>
              <Instagram />
            </a>
            <a href="https://linkedin.com" aria-label={`${trainer.name} on LinkedIn`}>
              <Linkedin />
            </a>
          </div>
          <ChatButton to="/trainers/$slug" params={{ slug: trainer.slug }} />
        </div>
      </div>
    </article>
  );
}
