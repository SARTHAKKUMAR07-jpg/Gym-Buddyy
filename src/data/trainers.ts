import rohit from "@/assets/trainer-rohit.jpg";
import priya from "@/assets/trainer-priya.jpg";
import arjun from "@/assets/trainer-arjun.jpg";
import ananya from "@/assets/trainer-ananya.jpg";
import vikram from "@/assets/trainer-vikram.jpg";
import neha from "@/assets/trainer-neha.jpg";

export type Trainer = {
  slug: string;
  name: string;
  place: string;
  gym: string;
  specialty: string;
  discipline: "Strength" | "Hypertrophy" | "Conditioning" | "Mobility" | "Endurance";
  experience: string;
  certification: string;
  style: string;
  bio: string;
  rating: string;
  image: string;
  availability: "Available" | "Limited" | "Waitlist";
  timings: { morning: string; evening: string };
  pricing: { session: string; monthly: string; premium: string };
  certifications: string[];
  achievements?: string[];
  reviews: { name: string; text: string; rating: number }[];
};

export const trainers: Trainer[] = [
  {
    slug: "ritesh-chauhan",
    name: "Ritesh Chauhan",
    place: "Gurugram, HR",
    gym: "Iron Vault, DLF Phase 3",
    specialty: "Strength & Conditioning",
    discipline: "Strength",
    experience: "12 years",
    certification: "NSCA-CSCS",
    style: "Power-driven",
    bio: "Former national-level powerlifter who builds resilient athletes through precise compound lifting and progressive overload.",
    rating: "4.9",
    image: rohit,
    availability: "Available",
    timings: { morning: "6:00 AM – 10:00 AM", evening: "5:00 PM – 9:00 PM" },
    pricing: { session: "₹999", monthly: "₹4,999", premium: "₹9,999" },
    certifications: ["NSCA-CSCS", "FMS Level 2", "Precision Nutrition L1", "First Aid + CPR"],
    achievements: [
      "National powerlifting medalist 2019",
      "Coached 12 state-level lifters",
      "240kg raw deadlift @ 93kg",
    ],
    reviews: [
      {
        name: "Karan Bhatia",
        text: "Added 35kg to my deadlift in four months. Ritesh's programming is the real deal.",
        rating: 5,
      },
      {
        name: "Meera Joshi",
        text: "Coached me through my first powerlifting meet. Calm, structured, no shortcuts.",
        rating: 5,
      },
    ],
  },
  {
    slug: "priya-verma",
    name: "Priya Verma",
    place: "Bengaluru, KA",
    gym: "Pulse Athletic Club, Indiranagar",
    specialty: "HIIT & Mobility",
    discipline: "Mobility",
    experience: "9 years",
    certification: "NASM-CPT",
    style: "High-energy",
    bio: "Blends athletic conditioning with mobility work that keeps performance sustainable for busy professionals.",
    rating: "5.0",
    image: priya,
    availability: "Limited",
    timings: { morning: "6:00 AM – 10:00 AM", evening: "5:00 PM – 9:00 PM" },
    pricing: { session: "₹999", monthly: "₹4,999", premium: "₹9,999" },
    certifications: ["NASM-CPT", "ACE Functional Training", "RYT-200 Yoga", "Animal Flow L1"],
    achievements: [
      "Trained 600+ working professionals",
      "Bengaluru Wellness Coach 2024 finalist",
      "Featured in Vogue India",
    ],
    reviews: [
      {
        name: "Ishita Rao",
        text: "Lost 11kg in 5 months without burning out. The mobility work changed everything.",
        rating: 5,
      },
      {
        name: "Aditya Nair",
        text: "Her circuits are brutal but the recovery protocol keeps me coming back.",
        rating: 5,
      },
    ],
  },
  {
    slug: "aditya-sharma",
    name: "Aditya Sharma",
    place: "Mumbai, MH",
    gym: "Olympia Gym, Bandra West",
    specialty: "Bodybuilding & Physique",
    discipline: "Hypertrophy",
    experience: "14 years",
    certification: "IFBB Pro",
    style: "Detail-focused",
    bio: "IFBB Pro coach who turns disciplined programming and expert form into measurable physique progress.",
    rating: "4.8",
    image: arjun,
    availability: "Waitlist",
    timings: { morning: "6:00 AM – 10:00 AM", evening: "5:00 PM – 9:00 PM" },
    pricing: { session: "₹999", monthly: "₹4,999", premium: "₹9,999" },
    certifications: [
      "IFBB Pro Card",
      "ISSA Bodybuilding Specialist",
      "Diploma in Sports Nutrition",
    ],
    achievements: [
      "IFBB Pro card holder",
      "Classic Physique India top 5",
      "Coached 8 national-level competitors",
    ],
    reviews: [
      {
        name: "Rahul Khanna",
        text: "Won my first classic physique show under Aditya. Every detail mattered.",
        rating: 5,
      },
      {
        name: "Siddharth Pillai",
        text: "His off-season blocks are an education. Best coach I have worked with.",
        rating: 4,
      },
    ],
  },
  {
    slug: "ananya-kapoor",
    name: "Ananya Kapoor",
    place: "Delhi, DL",
    gym: "Barbell Republic, Hauz Khas",
    specialty: "Olympic Lifting",
    discipline: "Strength",
    experience: "11 years",
    certification: "USAW L2",
    style: "Technical",
    bio: "Former national qualifier focused on snatch, clean & jerk, and explosive lower-body power for everyday athletes.",
    rating: "4.9",
    image: ananya,
    availability: "Available",
    timings: { morning: "6:00 AM – 10:00 AM", evening: "5:00 PM – 9:00 PM" },
    pricing: { session: "₹999", monthly: "₹4,999", premium: "₹9,999" },
    certifications: ["USAW Level 2", "IWF Coaching Course", "FMS Level 1"],
    achievements: [
      "National Olympic Weightlifting qualifier",
      "85kg snatch PR",
      "Coach of Year — Delhi Strength League",
    ],
    reviews: [
      {
        name: "Tanvi Shetty",
        text: "Cleaned up my snatch in three sessions. Coaching is laser-precise.",
        rating: 5,
      },
      {
        name: "Harsh Vardhan",
        text: "She makes Olympic lifting feel approachable instead of scary.",
        rating: 5,
      },
    ],
  },
  {
    slug: "vikram-singh",
    name: "Vikram Singh",
    place: "Chandigarh, CH",
    gym: "Steel Den Functional, Sector 17",
    specialty: "Functional Athletics",
    discipline: "Conditioning",
    experience: "8 years",
    certification: "CF-L3",
    style: "Versatile",
    bio: "Multi-modal sessions built around real-world strength, capacity, and durability for hybrid athletes.",
    rating: "4.8",
    image: vikram,
    availability: "Available",
    timings: { morning: "6:00 AM – 10:00 AM", evening: "5:00 PM – 9:00 PM" },
    pricing: { session: "₹999", monthly: "₹4,999", premium: "₹9,999" },
    certifications: ["CrossFit Level 3", "ACSM-CPT", "Kettlebell Sport L1"],
    achievements: [
      "CrossFit Regionals 2022 athlete",
      "Built North India hybrid programs",
      "Sub-4 minute Fran",
    ],
    reviews: [
      {
        name: "Manpreet Kaur",
        text: "Finally feel like an athlete again. Programming is balanced and smart.",
        rating: 5,
      },
      {
        name: "Rajat Anand",
        text: "Vikram knows when to push and when to pull back. Rare quality.",
        rating: 5,
      },
    ],
  },
  {
    slug: "neha-sharma",
    name: "Neha Sharma",
    place: "Pune, MH",
    gym: "Endure Athletics, Koregaon Park",
    specialty: "Endurance & Recovery",
    discipline: "Endurance",
    experience: "10 years",
    certification: "USATF-1",
    style: "Methodical",
    bio: "Builds aerobic base, threshold work, and recovery rituals that hold up for marathons and triathlons.",
    rating: "5.0",
    image: neha,
    availability: "Limited",
    timings: { morning: "6:00 AM – 10:00 AM", evening: "5:00 PM – 9:00 PM" },
    pricing: { session: "₹999", monthly: "₹4,999", premium: "₹9,999" },
    certifications: ["USATF Level 1", "TRX Sports Medicine", "Pose Method Run Coach"],
    achievements: [
      "Sub-3 marathoner",
      "Coached 40+ first-time half marathoners",
      "Featured Pune Running guest coach",
    ],
    reviews: [
      {
        name: "Sanya Reddy",
        text: "First sub-2 half-marathon at 34. Neha's plan respected my recovery.",
        rating: 5,
      },
      {
        name: "Aakash Iyer",
        text: "She turned my running from a grind into a system. PRs followed.",
        rating: 5,
      },
    ],
  },
];

export const trainerBySlug = (slug: string) => trainers.find((t) => t.slug === slug);

export type Buddy = {
  slug: string;
  name: string;
  age: number;
  gender: string;
  city: string;
  gym: string;
  goal: string;
  level: string;
  schedule: string;
  bio: string;
};

export const buddies: Buddy[] = [
  {
    slug: "aditya-malhotra",
    name: "Aditya Malhotra",
    age: 27,
    gender: "Male",
    city: "Gurugram",
    gym: "Iron Vault, DLF Phase 3",
    goal: "Muscle gain",
    level: "Intermediate",
    schedule: "Mon–Fri · 6:30 AM",
    bio: "Software engineer chasing a lean 80kg. Loves push-pull-legs splits and protein-packed dosas.",
  },
  {
    slug: "simran-kaur",
    name: "Simran Kaur",
    age: 24,
    gender: "Female",
    city: "Chandigarh",
    gym: "Steel Den Functional, Sector 17",
    goal: "Fat loss",
    level: "Beginner",
    schedule: "Mon, Wed, Fri · 7:00 AM",
    bio: "Marketing exec restarting fitness after college. Needs a steady buddy for consistency, not intensity.",
  },
  {
    slug: "karthik-iyer",
    name: "Karthik Iyer",
    age: 31,
    gender: "Male",
    city: "Bengaluru",
    gym: "Pulse Athletic Club, Indiranagar",
    goal: "Endurance",
    level: "Advanced",
    schedule: "Tue, Thu, Sat · 5:45 AM",
    bio: "Marathoner training for TCS World 10K. Tempo runs, threshold work, mobility focused.",
  },
  {
    slug: "ritika-sen",
    name: "Ritika Sen",
    age: 29,
    gender: "Female",
    city: "Mumbai",
    gym: "Olympia Gym, Bandra West",
    goal: "Strength",
    level: "Intermediate",
    schedule: "Mon–Sat · 6:00 PM",
    bio: "Architect chasing a 100kg deadlift. Loves heavy compounds and barbell technique drills.",
  },
  {
    slug: "devansh-roy",
    name: "Devansh Roy",
    age: 22,
    gender: "Male",
    city: "Delhi",
    gym: "Barbell Republic, Hauz Khas",
    goal: "Athletic performance",
    level: "Beginner",
    schedule: "Daily · 7:00 PM",
    bio: "Final year student building an athletic base. Open to football conditioning + lifting.",
  },
  {
    slug: "ayesha-khan",
    name: "Ayesha Khan",
    age: 33,
    gender: "Female",
    city: "Hyderabad",
    gym: "Pump House, Jubilee Hills",
    goal: "Fat loss",
    level: "Intermediate",
    schedule: "Mon–Fri · 5:30 AM",
    bio: "Mom of two looking for early morning HIIT + strength accountability partner.",
  },
  {
    slug: "yuvraj-patel",
    name: "Yuvraj Patel",
    age: 26,
    gender: "Male",
    city: "Pune",
    gym: "Endure Athletics, Koregaon Park",
    goal: "Marathon prep",
    level: "Advanced",
    schedule: "Tue, Thu, Sun · 5:00 AM",
    bio: "Training for Pune Marathon 2026. Long runs and hill repeats. Looking for a pace partner.",
  },
  {
    slug: "tanya-gupta",
    name: "Tanya Gupta",
    age: 28,
    gender: "Female",
    city: "Noida",
    gym: "Forge Fitness, Sector 18",
    goal: "Muscle gain",
    level: "Intermediate",
    schedule: "Mon, Wed, Fri, Sat · 7:30 PM",
    bio: "Graphic designer on a lean bulk. Glute and back focused training, IIFYM nutrition.",
  },
  {
    slug: "aman-verma",
    name: "Aman Verma",
    age: 30,
    gender: "Male",
    city: "Mumbai",
    gym: "Olympia Gym, Bandra West",
    goal: "Powerlifting",
    level: "Advanced",
    schedule: "Mon, Wed, Fri · 6:30 AM",
    bio: "Powerlifting meet prep. SBD focus, conjugate template. Needs spotters who know commands.",
  },
];

export const buddyBySlug = (slug: string) => buddies.find((b) => b.slug === slug);

export const cities = [
  "All cities",
  "Delhi",
  "Gurugram",
  "Noida",
  "Mumbai",
  "Bengaluru",
  "Pune",
  "Hyderabad",
  "Chandigarh",
];
export const goals = [
  "All goals",
  "Fat loss",
  "Muscle gain",
  "Strength",
  "Endurance",
  "Powerlifting",
  "Marathon prep",
  "Athletic performance",
];
export const levels = ["All levels", "Beginner", "Intermediate", "Advanced"];
export const genders = ["Any", "Male", "Female"];

export const disciplines = [
  "All disciplines",
  "Strength",
  "Hypertrophy",
  "Conditioning",
  "Mobility",
  "Endurance",
] as const;
