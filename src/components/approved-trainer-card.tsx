import { useRef, type MouseEvent } from "react";
import gsap from "gsap";
import { MapPin, Star } from "lucide-react";

export interface PublicTrainer {
  id: string;
  name: string;
  specialization: string;
  experience: string;
  city: string;
  rating: number;
  availability: string;
  about: string;
  imageUrl: string;
}

export function ApprovedTrainerCard({ trainer }: { trainer: PublicTrainer }) {
  const cardRef = useRef<HTMLDivElement>(null);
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
      duration: 0.3,
      ease: "power3.out",
      transformPerspective: 1100,
      transformOrigin: "center",
      boxShadow: "0 30px 90px oklch(0.64 0.26 27 / 35%), 0 0 30px oklch(0.64 0.26 27 / 25%)",
      borderColor: "oklch(0.64 0.26 27 / 85%)",
    });
    if (imgRef.current)
      gsap.to(imgRef.current, {
        x: (px - 0.5) * -22,
        y: (py - 0.5) * -22,
        scale: 1.08,
        duration: 0.3,
        ease: "power3.out",
      });
    if (headRef.current)
      gsap.to(headRef.current, {
        x: (px - 0.5) * 14,
        y: (py - 0.5) * 8,
        z: 40,
        duration: 0.3,
        ease: "power3.out",
      });
    if (glareRef.current)
      gsap.to(glareRef.current, {
        opacity: 0.55,
        "--gx": `${px * 100}%`,
        "--gy": `${py * 100}%`,
        duration: 0.3,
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
        duration: 0.3,
        ease: "power3.out",
        boxShadow: "0 30px 80px oklch(0 0 0 / 35%)",
        borderColor: "var(--border)",
      });
    if (imgRef.current)
      gsap.to(imgRef.current, { x: 0, y: 0, scale: 1, duration: 0.3, ease: "power3.out" });
    if (headRef.current)
      gsap.to(headRef.current, { x: 0, y: 0, z: 0, duration: 0.3, ease: "power3.out" });
    if (glareRef.current)
      gsap.to(glareRef.current, { opacity: 0, duration: 0.3, ease: "power2.out" });
  };

  const availabilityColor =
    trainer.availability === "Available"
      ? "var(--primary)"
      : trainer.availability === "Limited"
        ? "#f5a524"
        : "var(--muted-foreground)";

  return (
    <div
      className="trainer-card"
      onMouseMove={move}
      onMouseLeave={reset}
      ref={cardRef}
      style={{ cursor: "default" }}
    >
      <article className="trainer-card-content">
        <div className="trainer-visual">
          <img
            ref={imgRef}
            src={trainer.imageUrl}
            alt={`${trainer.name}, ${trainer.specialization} coach`}
            loading="lazy"
            width={800}
            height={960}
          />
          <div className="trainer-shade" />
          <div ref={glareRef} className="trainer-glare" aria-hidden="true" />
          <span className="trainer-rating">
            <Star size={13} className="fill-primary" /> {trainer.rating.toFixed(1)}
          </span>
          <span>
            <span
              className="trainer-availability"
              style={{ color: availabilityColor, borderColor: availabilityColor }}
            >
              <i style={{ background: availabilityColor }} /> {trainer.availability}
            </span>
          </span>
          <div ref={headRef} className="trainer-heading">
            <p>{trainer.specialization}</p>
            <h3>{trainer.name}</h3>
            <span>
              <MapPin size={13} /> {trainer.city}
            </span>
          </div>
        </div>
        <div className="trainer-details">
          <div className="trainer-facts" style={{ gridTemplateColumns: "1fr" }}>
            <span>
              <b>{trainer.experience}</b> exp
            </span>
          </div>
          {trainer.about && <p>{trainer.about}</p>}
        </div>
      </article>
    </div>
  );
}
