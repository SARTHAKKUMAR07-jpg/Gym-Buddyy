import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Salad, Flame, Zap, Dumbbell, Sparkles } from "lucide-react";
import { PageShell } from "@/components/gymbuddy-shell";
import { Reveal } from "@/components/reveal";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/diet-nutrition")({
  head: () => ({
    meta: [
      { title: "Diet & Nutrition Guides — GymBuddy" },
      { name: "description", content: "Indian macro meal plans, calorie calculators, and performance nutrition guides." },
    ],
  }),
  component: DietNutrition,
});

function DietNutrition() {
  const [height, setHeight] = useState<number>(170);
  const [currentWeight, setCurrentWeight] = useState<number>(70);
  const [targetWeight, setTargetWeight] = useState<number>(65);
  const [targetDate, setTargetDate] = useState<string>(new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10));
  const [age, setAge] = useState<number>(28);
  const [gender, setGender] = useState<string>("male");
  const [activityLevel, setActivityLevel] = useState<string>("moderately-active");

  const activityMultipliers: Record<string, number> = {
    "sedentary": 1.2,
    "lightly-active": 1.375,
    "moderately-active": 1.55,
    "very-active": 1.725,
    "athlete": 1.9,
  };

  const parseDateOrDefault = (value: string) => {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? new Date(Date.now() + 1000 * 60 * 60 * 24 * 30) : parsed;
  };

  const safeHeight = height > 0 ? height : 170;
  const safeCurrentWeight = currentWeight > 0 ? currentWeight : 70;
  const safeTargetWeight = targetWeight > 0 ? targetWeight : safeCurrentWeight;
  const safeAge = age > 0 ? age : 28;
  const safeActivityLevel = activityMultipliers[activityLevel] ? activityLevel : "moderately-active";

  const bmi = Number((safeCurrentWeight / ((safeHeight / 100) ** 2)).toFixed(1));
  const bmr = Number(
    (
      10 * safeCurrentWeight +
      6.25 * safeHeight -
      5 * safeAge +
      (gender === "female" ? -161 : 5)
    ).toFixed(0)
  );

  const tdee = Number((bmr * activityMultipliers[safeActivityLevel]).toFixed(0));

  const today = new Date();
  const target = parseDateOrDefault(targetDate);
  const daysRemaining = Number.isFinite(target.getTime())
    ? Math.max(0, Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)))
    : 0;
  const weeksRemaining = Number.isFinite(daysRemaining)
    ? Math.max(1, Number((daysRemaining / 7).toFixed(1)))
    : 1;

  const weightDiff = Number((safeTargetWeight - safeCurrentWeight).toFixed(1));
  const weeklyGoal = Number((weightDiff / weeksRemaining).toFixed(2));
  const weeklyDirection = weightDiff > 0 ? "gain" : weightDiff < 0 ? "lose" : "maintain";
  const dailyCalorieDelta = Number((weeklyGoal * 1100).toFixed(0));
  const dailyCalories = Number((tdee + dailyCalorieDelta).toFixed(0));

  const protein = Number((safeCurrentWeight * 2).toFixed(0));
  const fat = Number((dailyCalories * 0.25 / 9).toFixed(0));
  const carbs = Number(((dailyCalories - protein * 4 - fat * 9) / 4).toFixed(0));

  const realistic = Number.isFinite(weeklyGoal) ? Math.abs(weeklyGoal) <= 1 : false;
  const progressFill = safeCurrentWeight === safeTargetWeight
    ? 100
    : Math.round(Math.min(100, Math.max(0, ((safeCurrentWeight - Math.min(safeCurrentWeight, safeTargetWeight)) / (Math.abs(safeTargetWeight - safeCurrentWeight) || 1)) * 100)));

  const formattedWeeklyGoal = weeklyGoal === 0 ? "Maintain weight" : `${Math.abs(weeklyGoal)} kg / week ${weeklyDirection}`;
  const calorieDirection = dailyCalorieDelta === 0 ? "Maintain" : dailyCalorieDelta > 0 ? "Surplus" : "Deficit";
  const formattedCalorieDelta = Number.isFinite(dailyCalorieDelta) ? Math.abs(dailyCalorieDelta) : 0;

  const activityLabels: Record<string, string> = {
    "sedentary": "Sedentary",
    "lightly-active": "Lightly Active",
    "moderately-active": "Moderately Active",
    "very-active": "Very Active",
    "athlete": "Athlete",
  };

  // Dynamic protein based on goal and weight
  const proteinMultiplier = weeklyDirection === "gain" ? 2.0 : weeklyDirection === "lose" ? 1.8 : 1.9;
  const dynamicProtein = Number((safeCurrentWeight * proteinMultiplier).toFixed(0));

  // Meal distribution percentages
  const mealDistribution = [
    { name: "Breakfast", calPercent: 0.25, proteinPercent: 0.20 },
    { name: "Mid-Morning", calPercent: 0.15, proteinPercent: 0.15 },
    { name: "Lunch", calPercent: 0.35, proteinPercent: 0.30 },
    { name: "Pre-Workout", calPercent: 0.10, proteinPercent: 0.10 },
    { name: "Dinner", calPercent: 0.15, proteinPercent: 0.25 },
  ];

  // Dynamic vegetarian meals with calculated macros
  const vegetarianMeals = [
    { 
      name: "Breakfast", 
      items: "Moong dal chilla (3) with paneer stuffing (100g) + mint chutney.",
      calories: Number((dailyCalories * 0.25).toFixed(0)),
      protein: Number((dynamicProtein * 0.20).toFixed(0)),
    },
    { 
      name: "Mid-Morning", 
      items: "Sattu shake (40g sattu in water/buttermilk) + 15 almonds.",
      calories: Number((dailyCalories * 0.15).toFixed(0)),
      protein: Number((dynamicProtein * 0.15).toFixed(0)),
    },
    { 
      name: "Lunch", 
      items: "Tofu/Paneer bhurji (150g) + 2 multigrain rotis + dal (1 bowl) + green salad.",
      calories: Number((dailyCalories * 0.35).toFixed(0)),
      protein: Number((dynamicProtein * 0.30).toFixed(0)),
    },
    { 
      name: "Pre-Workout", 
      items: "Greek yogurt (200g) with 1 chopped banana and honey.",
      calories: Number((dailyCalories * 0.10).toFixed(0)),
      protein: Number((dynamicProtein * 0.10).toFixed(0)),
    },
    { 
      name: "Dinner", 
      items: "Soya chunks curry (75g dry soya) + brown rice (1.5 cups) + mixed veg raita.",
      calories: Number((dailyCalories * 0.15).toFixed(0)),
      protein: Number((dynamicProtein * 0.25).toFixed(0)),
    },
  ];

  // Dynamic non-vegetarian meals with calculated macros
  const nonVegetarianMeals = [
    { 
      name: "Breakfast", 
      items: "Whole egg omelette (3 eggs + 3 whites) + 2 slices whole wheat toast + spinach.",
      calories: Number((dailyCalories * 0.25).toFixed(0)),
      protein: Number((dynamicProtein * 0.22).toFixed(0)),
    },
    { 
      name: "Mid-Morning", 
      items: "Whey protein shake (1 scoop) with skimmed milk and oats (40g).",
      calories: Number((dailyCalories * 0.15).toFixed(0)),
      protein: Number((dynamicProtein * 0.15).toFixed(0)),
    },
    { 
      name: "Lunch", 
      items: "Grilled chicken breast (200g) + Jeera rice (1.5 cups) + mixed stir-fry vegetables.",
      calories: Number((dailyCalories * 0.35).toFixed(0)),
      protein: Number((dynamicProtein * 0.32).toFixed(0)),
    },
    { 
      name: "Pre-Workout", 
      items: "Sweet potato (150g baked) + black coffee + 4 egg whites.",
      calories: Number((dailyCalories * 0.10).toFixed(0)),
      protein: Number((dynamicProtein * 0.08).toFixed(0)),
    },
    { 
      name: "Dinner", 
      items: "Baked Salmon or Basa fish (200g) + 2 chapatis + green beans & broccoli.",
      calories: Number((dailyCalories * 0.15).toFixed(0)),
      protein: Number((dynamicProtein * 0.23).toFixed(0)),
    },
  ];

  const dietPlans = [
    {
      type: "Vegetarian Diet (High Protein)",
      target: weeklyDirection === "gain" ? "Muscle Gain" : weeklyDirection === "lose" ? "Fat Loss" : "Maintenance",
      proteinCount: `${dynamicProtein}g Protein`,
      calories: dailyCalories,
      meals: vegetarianMeals,
    },
    {
      type: "Non-Vegetarian Diet (Clean Bulk)",
      target: weeklyDirection === "gain" ? "Performance & Recovery" : weeklyDirection === "lose" ? "Performance with Fat Loss" : "Performance",
      proteinCount: `${dynamicProtein}g Protein`,
      calories: dailyCalories,
      meals: nonVegetarianMeals,
    },
  ];

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Fuel your performance</p>
          <h1 className="subpage-title">
            Smart Fitness <span>Planner.</span>
          </h1>
          <p className="subpage-copy">
            Plan your goal with science-backed calories, macros and realistic weekly targets. Keep the GymBuddy red theme while tracking your body transformation.
          </p>
        </Reveal>
      </section>

      <Reveal className="section-shell pt-0">
        <div className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] md:p-8">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-tight mb-6 flex items-center gap-2">
            <Flame size={18} className="text-primary" /> Daily Smart Planner
          </h2>
          <form className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                Height (cm)
                <input
                  type="number"
                  min={100}
                  max={230}
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  required
                  className="rounded-2xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <label>
                Current Weight (kg)
                <input
                  type="number"
                  min={30}
                  max={200}
                  value={currentWeight}
                  onChange={(e) => setCurrentWeight(Number(e.target.value))}
                  required
                  className="rounded-2xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <label>
                Target Weight (kg)
                <input
                  type="number"
                  min={30}
                  max={200}
                  value={targetWeight}
                  onChange={(e) => setTargetWeight(Number(e.target.value))}
                  required
                  className="rounded-2xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <label>
                Target Date
                <input
                  type="date"
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  required
                  className="rounded-2xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <label>
                Age
                <input
                  type="number"
                  min={14}
                  max={90}
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  required
                  className="rounded-2xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                />
              </label>
              <label>
                Gender
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="rounded-2xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="sm:col-span-2">
                Activity Level
                <select
                  value={activityLevel}
                  onChange={(e) => setActivityLevel(e.target.value)}
                  className="rounded-2xl border border-white/10 bg-background px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/40"
                >
                  <option value="sedentary">Sedentary</option>
                  <option value="lightly-active">Lightly Active</option>
                  <option value="moderately-active">Moderately Active</option>
                  <option value="very-active">Very Active</option>
                  <option value="athlete">Athlete</option>
                </select>
              </label>
            </div>

            <div className="rounded-3xl border border-white/10 bg-card p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]">
              <div className="flex flex-col gap-4">
                <div className="rounded-3xl bg-background/70 p-4 border border-white/10">
                  <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Progress</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{currentWeight} kg → {targetWeight} kg</p>
                  <div className="mt-3 h-3 overflow-hidden rounded-full bg-white/10">
                    <div className="h-full rounded-full bg-gradient-to-r from-primary to-red-600" style={{ width: `${progressFill}%` }} />
                  </div>
                </div>
                <div className="rounded-3xl bg-background/70 p-4 border border-white/10">
                  <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Activity</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{activityLabels[activityLevel]}</p>
                </div>
                <div className="rounded-3xl bg-background/70 p-4 border border-white/10">
                  <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Estimated TDEE</p>
                  <p className="mt-2 text-lg font-semibold text-foreground">{tdee} kcal/day</p>
                </div>
              </div>
            </div>
          </form>

          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3 mt-6">
            <div className="rounded-3xl border border-white/10 bg-card p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Current BMI</p>
              <p className="mt-3 text-3xl font-extrabold text-foreground">{bmi}</p>
              <p className="mt-2 text-sm text-muted-foreground">Based on your height and current weight.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Target Weight</p>
              <p className="mt-3 text-3xl font-extrabold text-foreground">{targetWeight} kg</p>
              <p className="mt-2 text-sm text-muted-foreground">Goal set for {targetDate}.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Days Remaining</p>
              <p className="mt-3 text-3xl font-extrabold text-foreground">{daysRemaining}</p>
              <p className="mt-2 text-sm text-muted-foreground">Days until your target date.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Weekly Goal</p>
              <p className="mt-3 text-3xl font-extrabold text-foreground">{formattedWeeklyGoal}</p>
              <p className="mt-2 text-sm text-muted-foreground">{realistic ? "Realistic goal" : "Goal is aggressive"}</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Daily Calories</p>
              <p className="mt-3 text-3xl font-extrabold text-foreground">{dailyCalories} kcal</p>
              <p className="mt-2 text-sm text-muted-foreground">{calorieDirection} of {formattedCalorieDelta} kcal/day.</p>
            </div>
            <div className="rounded-3xl border border-white/10 bg-card p-6">
              <p className="text-sm uppercase tracking-[0.2em] text-muted-foreground">Macros</p>
              <div className="mt-3 space-y-2 text-foreground">
                <p>{protein}g Protein</p>
                <p>{carbs}g Carbs</p>
                <p>{fat}g Fats</p>
              </div>
            </div>
          </div>

          {!realistic ? (
            <div className="mt-6 rounded-3xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-900">
              Warning: Your target requires more than 1 kg/week of {weeklyDirection}. Please adjust your goal or date for a safer plan.
            </div>
          ) : null}
        </div>
      </Reveal>

      {/* Meal Plans Section */}
      <Reveal className="section-shell pt-0">
        <div className="section-heading mb-8">
          <div>
            <p className="eyebrow">
              <Salad size={14} /> Structured splits
            </p>
            <h2 className="section-title">
              Indian <span>Meal Plans.</span>
            </h2>
          </div>
        </div>

        <div className="grid gap-8 md:grid-cols-2">
          {dietPlans.map((plan, idx) => (
            <article
              key={idx}
              className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)]"
            >
              <div className="flex justify-between items-center border-b border-white/10 pb-4 mb-4">
                <div>
                  <h3 className="font-display font-extrabold text-lg text-foreground uppercase tracking-tight">
                    {plan.type}
                  </h3>
                  <span className="text-xs text-muted-foreground mt-0.5 block">{plan.target}</span>
                </div>
                <span className="inline-flex items-center rounded-full bg-primary/20 px-3 py-1 text-xs font-bold text-primary">
                  {plan.proteinCount}
                </span>
              </div>

              <div className="space-y-4">
                {plan.meals.map((m, midx) => (
                  <div key={midx} className="flex gap-4 flex-col">
                    <div className="flex justify-between items-start">
                      <span className="w-24 font-bold text-xs uppercase tracking-wider text-primary mt-1 shrink-0">
                        {m.name}
                      </span>
                      <div className="text-xs text-muted-foreground">
                        <p>{m.calories} kcal</p>
                        <p>{m.protein}g protein</p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {m.items}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      </Reveal>
    </PageShell>
  );
}
