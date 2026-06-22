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
  // Calorie Calculator state
  const [weight, setWeight] = useState<number>(70);
  const [goal, setGoal] = useState<string>("maintain");
  const [calories, setCalories] = useState<number>(2200);
  const [protein, setProtein] = useState<number>(140);
  const [carbs, setCarbs] = useState<number>(250);
  const [fat, setFat] = useState<number>(60);

  const calculateMacros = (e: React.FormEvent) => {
    e.preventDefault();
    let baseCalories = weight * 33; // rough estimator
    if (goal === "lose") {
      baseCalories -= 500;
    } else if (goal === "gain") {
      baseCalories += 400;
    }

    const calculatedProtein = weight * 2.0; // 2g per kg
    const calculatedFat = weight * 0.9;
    const calculatedCarbs = (baseCalories - (calculatedProtein * 4 + calculatedFat * 9)) / 4;

    setCalories(Math.round(baseCalories));
    setProtein(Math.round(calculatedProtein));
    setFat(Math.round(calculatedFat));
    setCarbs(Math.round(calculatedCarbs));
  };

  const dietPlans = [
    {
      type: "Vegetarian Diet (High Protein)",
      target: "Muscle Gain / Maintenance",
      proteinCount: "135g Protein",
      meals: [
        { name: "Breakfast", items: "Moong dal chilla (3) with paneer stuffing (100g) + mint chutney." },
        { name: "Mid-Morning", items: "Sattu shake (40g sattu in water/buttermilk) + 15 almonds." },
        { name: "Lunch", items: "Tofu/Paneer bhurji (150g) + 2 multigrain rotis + dal (1 bowl) + green salad." },
        { name: "Pre-Workout", items: "Greek yogurt (200g) with 1 chopped banana and honey." },
        { name: "Dinner", items: "Soya chunks curry (75g dry soya) + brown rice (1.5 cups) + mixed veg raita." },
      ],
    },
    {
      type: "Non-Vegetarian Diet (Clean Bulk)",
      target: "Performance & Recovery",
      proteinCount: "160g Protein",
      meals: [
        { name: "Breakfast", items: "Whole egg omelette (3 eggs + 3 whites) + 2 slices whole wheat toast + spinach." },
        { name: "Mid-Morning", items: "Whey protein shake (1 scoop) with skimmed milk and oats (40g)." },
        { name: "Lunch", items: "Grilled chicken breast (200g) + Jeera rice (1.5 cups) + mixed stir-fry vegetables." },
        { name: "Pre-Workout", items: "Sweet potato (150g baked) + black coffee + 4 egg whites." },
        { name: "Dinner", items: "Baked Salmon or Basa fish (200g) + 2 chapatis + green beans & broccoli." },
      ],
    },
  ];

  return (
    <PageShell>
      <section className="subpage-hero">
        <Reveal className="section-shell">
          <p className="eyebrow">Fuel your performance</p>
          <h1 className="subpage-title">
            Diet & <span>Nutrition.</span>
          </h1>
          <p className="subpage-copy">
            Clean eating built around Indian ingredients. Calculate your target calories and find structured meal setups for both vegetarian and non-vegetarian lifestyles.
          </p>
        </Reveal>
      </section>

      {/* Calculator Section */}
      <Reveal className="section-shell pt-0">
        <div className="rounded-3xl border border-white/10 bg-background/40 p-6 backdrop-blur-2xl shadow-[0_20px_60px_-20px_rgba(0,0,0,0.7)] md:p-8">
          <h2 className="font-display text-xl font-extrabold uppercase tracking-tight mb-6 flex items-center gap-2">
            <Flame size={18} className="text-primary" /> Daily Macro Calculator
          </h2>
          <form onSubmit={calculateMacros} className="calc-widget">
            <label>
              Weight (kg)
              <input
                type="number"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                min={40}
                max={150}
                required
              />
            </label>
            <label>
              Primary Goal
              <select value={goal} onChange={(e) => setGoal(e.target.value)}>
                <option value="maintain">Maintain weight</option>
                <option value="lose">Fat loss (Caloric deficit)</option>
                <option value="gain">Lean bulk (Caloric surplus)</option>
              </select>
            </label>
            <div className="flex items-end md:col-span-2">
              <Button variant="neon" size="lg" type="submit" className="w-full">
                Calculate Macros
              </Button>
            </div>
          </form>

          {/* Calculator Results */}
          <div className="grid gap-4 mt-6 grid-cols-2 md:grid-cols-4">
            <div className="calc-result">
              <strong>{calories}</strong>
              <span>Target Calories</span>
            </div>
            <div className="calc-result">
              <strong>{protein}g</strong>
              <span>Protein (4 kcal/g)</span>
            </div>
            <div className="calc-result">
              <strong>{carbs}g</strong>
              <span>Carbs (4 kcal/g)</span>
            </div>
            <div className="calc-result">
              <strong>{fat}g</strong>
              <span>Fats (9 kcal/g)</span>
            </div>
          </div>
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
                  <div key={midx} className="flex gap-4">
                    <span className="w-24 font-bold text-xs uppercase tracking-wider text-primary mt-1 shrink-0">
                      {m.name}
                    </span>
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
