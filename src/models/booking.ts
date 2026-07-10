// src/models/booking.ts
export interface Booking {
  id: string; // Firestore document ID
  userId: string; // UID of the athlete
  trainerId: string; // UID of the trainer (or slug)
  trainerName: string; // Display name of trainer
  trainerEmail: string;
  trainerSpecialization: string;
  trainerImageUrl?: string;
  planSlug: string; // Plan identifier
  planName: string; // Human readable plan name
  price: string; // formatted price string
  status: "pending" | "approved" | "rejected"; // booking status
  createdAt: string; // ISO timestamp
  updatedAt?: string; // ISO timestamp for status changes
}
