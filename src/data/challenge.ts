export type ChallengeDay = {
  day: number;
  title: string;
  focus: string;
  exercises: { name: string; sets: string; reps: string }[];
  duration: string;
  calories: number;
};

export type Challenge = {
  slug: string;
  name: string;
  tagline: string;
  difficulty: "Beginner" | "Intermediate" | "Advanced";
  duration: string;
  totalDays: number;
  athletes: string;
  color: string; // accent label
  days: ChallengeDay[];
  milestones: { day: number; badge: string; reward: string }[];
};

// ============================================================
// Helpers
// ============================================================
function makeDays(
  defs: Array<
    Partial<ChallengeDay> & {
      focus: string;
      exercises: ChallengeDay["exercises"];
      calories?: number;
      duration?: string;
    }
  >,
): ChallengeDay[] {
  return defs.map((d, i) => ({
    day: i + 1,
    title: `Day ${i + 1} · ${d.focus}`,
    focus: d.focus,
    duration: d.duration ?? "45 min",
    calories: d.calories ?? 380,
    exercises: d.exercises,
  }));
}

// ============================================================
// 30-Day Iron Streak (Advanced strength)
// ============================================================
export const ironStreak: Challenge = {
  slug: "iron-streak",
  name: "30-Day Iron Streak",
  tagline: "Build raw strength across 30 programmed days.",
  difficulty: "Advanced",
  duration: "30 days",
  totalDays: 30,
  athletes: "3,180 competing",
  color: "#ff3b3b",
  milestones: [
    { day: 7, badge: "First Week Forged", reward: "Iron Streak digital badge" },
    { day: 14, badge: "Halfway Hero", reward: "GymBuddy shaker bottle (free shipping)" },
    { day: 21, badge: "Three Weeks Steel", reward: "1 free 1:1 form review with a coach" },
    {
      day: 30,
      badge: "Iron Streak Finisher",
      reward: "Limited edition Iron Streak tee + leaderboard placement",
    },
  ],
  days: makeDays([
    {
      focus: "Lower body strength",
      calories: 420,
      exercises: [
        { name: "Goblet squat", sets: "4", reps: "10" },
        { name: "Romanian deadlift", sets: "3", reps: "10" },
        { name: "Walking lunge", sets: "3", reps: "12 / leg" },
        { name: "Plank", sets: "3", reps: "45 sec" },
      ],
    },
    {
      focus: "Upper push",
      calories: 360,
      exercises: [
        { name: "Push-up", sets: "4", reps: "10" },
        { name: "Dumbbell shoulder press", sets: "4", reps: "10" },
        { name: "Incline DB press", sets: "3", reps: "12" },
        { name: "Triceps dips", sets: "3", reps: "10" },
      ],
    },
    {
      focus: "Active recovery",
      duration: "30 min",
      calories: 220,
      exercises: [
        { name: "Easy zone 2 walk", sets: "1", reps: "30 min" },
        { name: "Full body mobility flow", sets: "1", reps: "15 min" },
      ],
    },
    {
      focus: "Upper pull",
      calories: 380,
      exercises: [
        { name: "Pull-up / Lat pulldown", sets: "4", reps: "8" },
        { name: "Bent over barbell row", sets: "4", reps: "10" },
        { name: "Face pulls", sets: "3", reps: "15" },
        { name: "Hammer curls", sets: "3", reps: "10" },
      ],
    },
    {
      focus: "Core + conditioning",
      calories: 410,
      exercises: [
        { name: "Assault bike intervals", sets: "8", reps: "30s on / 60s off" },
        { name: "Hanging knee raises", sets: "4", reps: "12" },
        { name: "Russian twists", sets: "3", reps: "20" },
      ],
    },
    {
      focus: "Posterior chain",
      calories: 470,
      exercises: [
        { name: "Deadlift", sets: "5", reps: "5" },
        { name: "Hip thrust", sets: "4", reps: "10" },
        { name: "Good mornings", sets: "3", reps: "12" },
        { name: "Farmer carry", sets: "3", reps: "40 m" },
      ],
    },
    {
      focus: "Rest day",
      duration: "—",
      calories: 120,
      exercises: [{ name: "Walk + stretch", sets: "1", reps: "20 min" }],
    },
    {
      focus: "Lower body volume",
      calories: 450,
      exercises: [
        { name: "Back squat", sets: "5", reps: "5" },
        { name: "Bulgarian split squat", sets: "3", reps: "10 / leg" },
        { name: "Leg curl", sets: "3", reps: "12" },
        { name: "Calf raises", sets: "4", reps: "15" },
      ],
    },
    {
      focus: "Upper push (volume)",
      calories: 390,
      exercises: [
        { name: "Barbell bench press", sets: "5", reps: "8" },
        { name: "Overhead press", sets: "4", reps: "8" },
        { name: "Lateral raise", sets: "3", reps: "15" },
        { name: "Triceps pushdown", sets: "3", reps: "12" },
      ],
    },
    {
      focus: "Conditioning + mobility",
      calories: 340,
      exercises: [
        { name: "Rower 500m intervals", sets: "6", reps: "1 round" },
        { name: "Hip mobility flow", sets: "1", reps: "10 min" },
      ],
    },
    {
      focus: "Upper pull (volume)",
      calories: 400,
      exercises: [
        { name: "Pendlay row", sets: "5", reps: "5" },
        { name: "Weighted chin-up", sets: "4", reps: "6" },
        { name: "Cable row", sets: "3", reps: "12" },
        { name: "Reverse fly", sets: "3", reps: "15" },
      ],
    },
    {
      focus: "Full body strength",
      calories: 460,
      exercises: [
        { name: "Front squat", sets: "5", reps: "5" },
        { name: "Bench press", sets: "4", reps: "8" },
        { name: "Pendlay row", sets: "4", reps: "8" },
        { name: "Plank", sets: "3", reps: "60 sec" },
      ],
    },
    {
      focus: "Posterior chain + carries",
      calories: 480,
      exercises: [
        { name: "Sumo deadlift", sets: "5", reps: "5" },
        { name: "Single-leg RDL", sets: "3", reps: "10" },
        { name: "Sled push", sets: "5", reps: "20 m" },
      ],
    },
    {
      focus: "Rest + mobility",
      calories: 150,
      exercises: [{ name: "Yoga / mobility", sets: "1", reps: "30 min" }],
    },
    {
      focus: "Lower body power",
      calories: 460,
      exercises: [
        { name: "Box jumps", sets: "5", reps: "5" },
        { name: "Trap bar deadlift", sets: "5", reps: "5" },
        { name: "Reverse lunge", sets: "3", reps: "10 / leg" },
        { name: "Standing calf raise", sets: "4", reps: "15" },
      ],
    },
    {
      focus: "Upper push (heavy)",
      calories: 420,
      exercises: [
        { name: "Bench press", sets: "6", reps: "3" },
        { name: "Incline DB bench", sets: "4", reps: "10" },
        { name: "Weighted dips", sets: "3", reps: "8" },
        { name: "Skullcrushers", sets: "3", reps: "12" },
      ],
    },
    {
      focus: "Conditioning HIIT",
      calories: 450,
      exercises: [
        { name: "Burpees", sets: "5", reps: "10" },
        { name: "Kettlebell swings", sets: "5", reps: "20" },
        { name: "Mountain climbers", sets: "5", reps: "30" },
      ],
    },
    {
      focus: "Upper pull (heavy)",
      calories: 440,
      exercises: [
        { name: "Deadlift", sets: "5", reps: "3" },
        { name: "Weighted pull-up", sets: "4", reps: "6" },
        { name: "Seal row", sets: "3", reps: "10" },
        { name: "Barbell curl", sets: "3", reps: "10" },
      ],
    },
    {
      focus: "Core focus",
      calories: 320,
      exercises: [
        { name: "Ab wheel rollout", sets: "4", reps: "10" },
        { name: "Hanging leg raise", sets: "4", reps: "12" },
        { name: "Side plank", sets: "3", reps: "45s / side" },
        { name: "Pallof press", sets: "3", reps: "12" },
      ],
    },
    {
      focus: "Lower body (volume)",
      calories: 470,
      exercises: [
        { name: "Back squat", sets: "5", reps: "8" },
        { name: "Leg press", sets: "4", reps: "12" },
        { name: "RDL", sets: "4", reps: "10" },
        { name: "Hamstring curl", sets: "3", reps: "15" },
      ],
    },
    {
      focus: "Rest day",
      calories: 130,
      exercises: [{ name: "Walk + sauna / stretch", sets: "1", reps: "30 min" }],
    },
    {
      focus: "Full body benchmark",
      calories: 380,
      exercises: [
        { name: "Test 1RM bench", sets: "1", reps: "1" },
        { name: "Test 1RM squat", sets: "1", reps: "1" },
        { name: "Max push-ups in 2 min", sets: "1", reps: "AMRAP" },
      ],
    },
    {
      focus: "Upper push (volume)",
      calories: 410,
      exercises: [
        { name: "Overhead press", sets: "5", reps: "8" },
        { name: "Incline bench", sets: "4", reps: "10" },
        { name: "Lateral raise drop set", sets: "4", reps: "12-15" },
        { name: "Close-grip bench", sets: "3", reps: "10" },
      ],
    },
    {
      focus: "Conditioning + core",
      calories: 430,
      exercises: [
        { name: "Assault bike", sets: "10", reps: "20s on / 40s off" },
        { name: "Toes-to-bar", sets: "4", reps: "10" },
        { name: "Plank to push-up", sets: "3", reps: "10" },
      ],
    },
    {
      focus: "Upper pull (volume)",
      calories: 440,
      exercises: [
        { name: "Snatch-grip deadlift", sets: "5", reps: "5" },
        { name: "T-bar row", sets: "4", reps: "10" },
        { name: "Cable face pulls", sets: "3", reps: "15" },
        { name: "Hammer curl", sets: "3", reps: "12" },
      ],
    },
    {
      focus: "Lower body (heavy)",
      calories: 490,
      exercises: [
        { name: "Back squat", sets: "5", reps: "3" },
        { name: "Romanian deadlift", sets: "4", reps: "8" },
        { name: "Walking lunge", sets: "3", reps: "12 / leg" },
        { name: "Standing calf raise", sets: "4", reps: "12" },
      ],
    },
    {
      focus: "Rest / mobility",
      calories: 140,
      exercises: [{ name: "Mobility + foam roll", sets: "1", reps: "30 min" }],
    },
    {
      focus: "Full body power",
      calories: 500,
      exercises: [
        { name: "Power clean", sets: "5", reps: "3" },
        { name: "Push press", sets: "4", reps: "5" },
        { name: "Pull-up", sets: "4", reps: "8" },
        { name: "Box jump", sets: "4", reps: "5" },
      ],
    },
    {
      focus: "Conditioning grind",
      calories: 520,
      exercises: [
        { name: "Rower", sets: "1", reps: "2000 m for time" },
        { name: "Kettlebell swing", sets: "5", reps: "20" },
        { name: "Sled push", sets: "5", reps: "30 m" },
      ],
    },
    {
      focus: "FINAL: Test day",
      calories: 460,
      exercises: [
        { name: "Re-test 1RM bench", sets: "1", reps: "1" },
        { name: "Re-test 1RM squat", sets: "1", reps: "1" },
        { name: "Re-test 1RM deadlift", sets: "1", reps: "1" },
        { name: "Celebration walk", sets: "1", reps: "20 min" },
      ],
    },
  ]),
};

// ============================================================
// 21-Day Fat Loss
// ============================================================
const fatLossDefs = [
  {
    focus: "Full body HIIT",
    calories: 420,
    exercises: [
      { name: "Jump squats", sets: "4", reps: "15" },
      { name: "Push-ups", sets: "4", reps: "12" },
      { name: "Burpees", sets: "3", reps: "10" },
      { name: "Mountain climbers", sets: "3", reps: "40" },
    ],
  },
  {
    focus: "Lower body burner",
    calories: 380,
    exercises: [
      { name: "Goblet squat", sets: "4", reps: "15" },
      { name: "Walking lunge", sets: "3", reps: "20" },
      { name: "Glute bridge", sets: "3", reps: "20" },
      { name: "Wall sit", sets: "3", reps: "45s" },
    ],
  },
  {
    focus: "Active recovery",
    duration: "30 min",
    calories: 200,
    exercises: [
      { name: "Brisk walk", sets: "1", reps: "30 min" },
      { name: "Full mobility flow", sets: "1", reps: "15 min" },
    ],
  },
  {
    focus: "Upper body circuit",
    calories: 360,
    exercises: [
      { name: "DB press", sets: "4", reps: "12" },
      { name: "Bent-over row", sets: "4", reps: "12" },
      { name: "Push-up", sets: "3", reps: "15" },
      { name: "Plank", sets: "3", reps: "60s" },
    ],
  },
  {
    focus: "Cardio + core",
    calories: 410,
    exercises: [
      { name: "Run / cycle", sets: "1", reps: "25 min" },
      { name: "Russian twist", sets: "4", reps: "20" },
      { name: "Bicycle crunch", sets: "3", reps: "30" },
    ],
  },
  {
    focus: "Tabata burn",
    calories: 440,
    exercises: [
      { name: "Squat jumps", sets: "8", reps: "20s on / 10s off" },
      { name: "Push-ups", sets: "8", reps: "20s on / 10s off" },
      { name: "High knees", sets: "8", reps: "20s on / 10s off" },
    ],
  },
  {
    focus: "Rest + walk",
    duration: "20 min",
    calories: 150,
    exercises: [{ name: "Easy walk + stretch", sets: "1", reps: "20 min" }],
  },
];
export const fatLoss: Challenge = {
  slug: "fat-loss",
  name: "21-Day Fat Loss Challenge",
  tagline: "Burn fat, build habits, see results in 3 weeks.",
  difficulty: "Intermediate",
  duration: "21 days",
  totalDays: 21,
  athletes: "2,140 competing",
  color: "#ff3b3b",
  milestones: [
    { day: 7, badge: "First Week Lit", reward: "Fat Loss starter badge" },
    { day: 14, badge: "Two Weeks Lean", reward: "Free Indian meal plan PDF" },
    {
      day: 21,
      badge: "Fat Loss Finisher",
      reward: "GymBuddy resistance band set + leaderboard placement",
    },
  ],
  days: makeDays(Array.from({ length: 21 }, (_, i) => fatLossDefs[i % 7])),
};

// ============================================================
// 14-Day Strength Builder
// ============================================================
const strengthDefs = [
  {
    focus: "Squat focus",
    calories: 460,
    exercises: [
      { name: "Back squat", sets: "5", reps: "5" },
      { name: "Bulgarian split squat", sets: "3", reps: "10 / leg" },
      { name: "Hamstring curl", sets: "3", reps: "12" },
    ],
  },
  {
    focus: "Bench focus",
    calories: 420,
    exercises: [
      { name: "Bench press", sets: "5", reps: "5" },
      { name: "Incline DB press", sets: "4", reps: "8" },
      { name: "Triceps dips", sets: "3", reps: "10" },
    ],
  },
  {
    focus: "Active mobility",
    duration: "30 min",
    calories: 200,
    exercises: [
      { name: "Hip mobility", sets: "1", reps: "15 min" },
      { name: "Shoulder mobility", sets: "1", reps: "15 min" },
    ],
  },
  {
    focus: "Deadlift focus",
    calories: 500,
    exercises: [
      { name: "Conventional deadlift", sets: "5", reps: "3" },
      { name: "Romanian deadlift", sets: "4", reps: "8" },
      { name: "Farmer carry", sets: "4", reps: "40m" },
    ],
  },
  {
    focus: "Press + pull",
    calories: 410,
    exercises: [
      { name: "Overhead press", sets: "5", reps: "5" },
      { name: "Pull-up", sets: "4", reps: "AMRAP" },
      { name: "Barbell row", sets: "4", reps: "8" },
    ],
  },
  {
    focus: "Accessory + core",
    calories: 360,
    exercises: [
      { name: "DB lateral raise", sets: "4", reps: "12" },
      { name: "Face pulls", sets: "3", reps: "15" },
      { name: "Ab wheel", sets: "4", reps: "10" },
      { name: "Plank", sets: "3", reps: "60s" },
    ],
  },
  {
    focus: "Rest day",
    duration: "—",
    calories: 120,
    exercises: [{ name: "Walk + stretch", sets: "1", reps: "20 min" }],
  },
];
export const strengthBuilder: Challenge = {
  slug: "strength-builder",
  name: "14-Day Strength Builder",
  tagline: "Add pounds to your big three in two weeks.",
  difficulty: "Intermediate",
  duration: "14 days",
  totalDays: 14,
  athletes: "1,620 competing",
  color: "#ff3b3b",
  milestones: [
    { day: 7, badge: "Halfway Hammer", reward: "Strength Builder badge" },
    { day: 14, badge: "Strength Finisher", reward: "Free 1:1 form review with a coach" },
  ],
  days: makeDays(Array.from({ length: 14 }, (_, i) => strengthDefs[i % 7])),
};

// ============================================================
// 7-Day Beginner Kickstart
// ============================================================
export const beginnerKickstart: Challenge = {
  slug: "beginner-kickstart",
  name: "7-Day Beginner Kickstart",
  tagline: "Start small. Build momentum. Stay consistent.",
  difficulty: "Beginner",
  duration: "7 days",
  totalDays: 7,
  athletes: "4,560 starting",
  color: "#ff3b3b",
  milestones: [
    { day: 3, badge: "Three Day Spark", reward: "Beginner streak badge" },
    { day: 7, badge: "Kickstart Finisher", reward: "Foundation plan ₹500 OFF coupon" },
  ],
  days: makeDays([
    {
      focus: "Movement basics",
      duration: "30 min",
      calories: 220,
      exercises: [
        { name: "Bodyweight squat", sets: "3", reps: "10" },
        { name: "Knee push-up", sets: "3", reps: "8" },
        { name: "Glute bridge", sets: "3", reps: "12" },
        { name: "Dead bug", sets: "3", reps: "10" },
      ],
    },
    {
      focus: "Walk + mobility",
      duration: "30 min",
      calories: 180,
      exercises: [
        { name: "Brisk walk", sets: "1", reps: "25 min" },
        { name: "Hip & shoulder mobility", sets: "1", reps: "10 min" },
      ],
    },
    {
      focus: "Full body circuit",
      duration: "35 min",
      calories: 260,
      exercises: [
        { name: "Goblet squat", sets: "3", reps: "10" },
        { name: "Inverted row", sets: "3", reps: "8" },
        { name: "Plank", sets: "3", reps: "30s" },
      ],
    },
    {
      focus: "Active recovery",
      duration: "25 min",
      calories: 150,
      exercises: [
        { name: "Easy walk", sets: "1", reps: "20 min" },
        { name: "Stretch routine", sets: "1", reps: "10 min" },
      ],
    },
    {
      focus: "Upper push + pull",
      duration: "35 min",
      calories: 270,
      exercises: [
        { name: "Push-up (knee or full)", sets: "4", reps: "8" },
        { name: "Resistance band row", sets: "4", reps: "12" },
        { name: "Shoulder press (light DB)", sets: "3", reps: "10" },
      ],
    },
    {
      focus: "Lower body + core",
      duration: "35 min",
      calories: 280,
      exercises: [
        { name: "Reverse lunge", sets: "3", reps: "10 / leg" },
        { name: "Glute bridge", sets: "3", reps: "15" },
        { name: "Bird dog", sets: "3", reps: "10 / side" },
      ],
    },
    {
      focus: "Test day + rest",
      duration: "30 min",
      calories: 200,
      exercises: [
        { name: "Max push-ups in 1 min", sets: "1", reps: "AMRAP" },
        { name: "Max squats in 1 min", sets: "1", reps: "AMRAP" },
        { name: "Celebration walk", sets: "1", reps: "20 min" },
      ],
    },
  ]),
};

export const challenges: Challenge[] = [ironStreak, fatLoss, strengthBuilder, beginnerKickstart];

export const challengeBySlug = (slug: string): Challenge | null =>
  challenges.find((c) => c.slug === slug) ?? null;
