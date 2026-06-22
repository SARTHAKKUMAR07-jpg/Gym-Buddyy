export type PlanSlug = "foundation" | "performance" | "apex";

export type Plan = {
  slug: PlanSlug;
  level: string;
  name: string;
  tagline: string;
  duration: string;
  schedule: string;
  burn: string;
  price: string;
  trainer: string;
  benefits: string[];
  weeklySchedule: { day: string; focus: string; detail: string }[];
  weeklyTargets: string[];
  diet: { meal: string; idea: string }[];
  featured?: boolean;
};

export const plans: Plan[] = [
  {
    slug: "foundation",
    level: "Beginner",
    name: "Foundation",
    tagline: "Build the base. Move with confidence.",
    duration: "4 weeks",
    schedule: "3 days / week",
    burn: "350–500 kcal",
    price: "₹999",
    trainer: "Priya Verma · NASM-CPT",
    benefits: [
      "Movement fundamentals",
      "Full-body strength",
      "Video exercise library",
      "Habit coaching",
    ],
    weeklySchedule: [
      {
        day: "Monday",
        focus: "Full-body strength A",
        detail: "Goblet squat, push-up progression, bent-over row, plank — 3×8",
      },
      {
        day: "Wednesday",
        focus: "Conditioning + mobility",
        detail: "20 min zone 2 + hip / shoulder mobility flow",
      },
      {
        day: "Friday",
        focus: "Full-body strength B",
        detail: "Romanian deadlift, dumbbell press, lat pulldown, dead bug — 3×8",
      },
    ],
    weeklyTargets: [
      "3 completed sessions",
      "+1 rep on every lift week-over-week",
      "8,000 steps daily",
      "Hydration: 3L / day",
    ],
    diet: [
      { meal: "Breakfast", idea: "Vegetable poha + 3 boiled eggs · ~30g protein" },
      { meal: "Lunch", idea: "2 rotis, dal tadka, paneer bhurji, salad · ~38g protein" },
      { meal: "Snack", idea: "Sprouts chaat + whey shake · ~28g protein" },
      { meal: "Dinner", idea: "Grilled chicken / rajma + brown rice + sabzi · ~40g protein" },
    ],
  },
  {
    slug: "performance",
    level: "Intermediate",
    name: "Performance",
    tagline: "Progressive overload. Real benchmarks.",
    duration: "8 weeks",
    schedule: "5 days / week",
    burn: "550–750 kcal",
    price: "₹1,499",
    trainer: "Ritesh Chauhan · NSCA-CSCS",
    featured: true,
    benefits: [
      "Progressive overload",
      "Conditioning blocks",
      "Weekly benchmarks",
      "Community crew",
    ],
    weeklySchedule: [
      {
        day: "Monday",
        focus: "Lower body strength",
        detail: "Back squat 5×5, RDL 4×6, walking lunges, calf raises",
      },
      {
        day: "Tuesday",
        focus: "Upper push",
        detail: "Bench press 5×5, OHP 4×6, dips, lateral raises",
      },
      {
        day: "Wednesday",
        focus: "Conditioning",
        detail: "Assault bike intervals 8×30s + core circuit",
      },
      {
        day: "Thursday",
        focus: "Upper pull",
        detail: "Weighted pull-ups, barbell row, face pulls, curls",
      },
      {
        day: "Saturday",
        focus: "Posterior chain + carries",
        detail: "Deadlift 5×3, hip thrust, farmer carries, ab wheel",
      },
    ],
    weeklyTargets: [
      "5 completed sessions",
      "+2.5kg on main lifts every 2 weeks",
      "Weekly benchmark test on Saturday",
      "7+ hrs sleep avg",
    ],
    diet: [
      { meal: "Breakfast", idea: "Oats + banana + peanut butter + whey · ~45g protein" },
      { meal: "Pre-workout", idea: "Black coffee + 2 dates · clean energy" },
      { meal: "Post-workout", idea: "Whey + 1 roti + chicken curry · ~50g protein" },
      { meal: "Dinner", idea: "Grilled fish / soya chunks + jeera rice + sabzi · ~45g protein" },
    ],
  },
  {
    slug: "apex",
    level: "Advanced",
    name: "Apex",
    tagline: "Elite periodization. Coach by your side.",
    duration: "12 weeks",
    schedule: "6 days / week",
    burn: "700–950 kcal",
    price: "₹2,499",
    trainer: "Aditya Sharma · IFBB Pro",
    benefits: [
      "Elite periodization",
      "Recovery protocols",
      "1:1 coach check-ins",
      "Advanced analytics",
    ],
    weeklySchedule: [
      {
        day: "Monday",
        focus: "Push (heavy)",
        detail: "Bench 6×3, incline DB press, weighted dips, triceps",
      },
      {
        day: "Tuesday",
        focus: "Pull (heavy)",
        detail: "Deadlift 5×3, pendlay row, weighted chins, biceps",
      },
      {
        day: "Wednesday",
        focus: "Legs (volume)",
        detail: "Squat 5×5, leg press, RDL, hamstring curl, calves",
      },
      {
        day: "Thursday",
        focus: "Push (volume)",
        detail: "OHP 5×5, incline bench, lateral raises, skullcrushers",
      },
      {
        day: "Friday",
        focus: "Pull (volume)",
        detail: "Snatch-grip DL, T-bar row, face pulls, hammer curls",
      },
      {
        day: "Saturday",
        focus: "Legs (power) + conditioning",
        detail: "Front squat 5×3, box jumps, sled push, sprint intervals",
      },
    ],
    weeklyTargets: [
      "6 completed sessions",
      "Weekly 1:1 coach video review",
      "PR test every 4 weeks",
      "HRV-aware deload week 4 & 8",
    ],
    diet: [
      { meal: "Breakfast", idea: "5 egg whites + 2 whole eggs + oats + berries · ~55g protein" },
      { meal: "Mid-morning", idea: "Greek yogurt + almonds + whey · ~35g protein" },
      { meal: "Lunch", idea: "Grilled chicken 200g + quinoa + sabzi · ~55g protein" },
      { meal: "Pre-workout", idea: "Banana + black coffee + creatine 5g" },
      { meal: "Post-workout", idea: "Whey isolate + dextrose + 2 rotis · ~45g protein" },
      { meal: "Dinner", idea: "Salmon / paneer 200g + sweet potato + greens · ~50g protein" },
    ],
  },
];

export const planBySlug = (slug: string) => plans.find((p) => p.slug === slug);
