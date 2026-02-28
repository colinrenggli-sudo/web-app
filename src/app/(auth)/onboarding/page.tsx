"use client";

import { useState, useCallback } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ChevronRight, ChevronDown, ChevronUp, Check, Dumbbell, Activity } from "lucide-react";
import { GOAL_EDUCATION, FITNESS_LEVELS, ACTIVITY_LEVELS, calculateTDEE, GOALS } from "@/lib/constants";
import { useQuery } from "@tanstack/react-query";

const TOTAL_STEPS = 7;

export default function OnboardingPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const firstname = (session?.user as any)?.name?.split(" ")[0] || "dort";

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);

  // Step 2: Fitness level
  const [fitnessLevel, setFitnessLevel] = useState("");

  // Step 3: Goal
  const [goal, setGoal] = useState("");
  const [expandedGoal, setExpandedGoal] = useState<string | null>(null);

  // Step 4: Training frequency
  const [weeklyTrainingGoal, setWeeklyTrainingGoal] = useState(3);

  // Step 5: Body measurements
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [bodyFat, setBodyFat] = useState("");
  const [waist, setWaist] = useState("");
  const [arm, setArm] = useState("");

  // Step 6: Activity level
  const [activityLevel, setActivityLevel] = useState("moderate");

  // Birthdate from session for TDEE calculation (fetched separately)
  const userId = (session?.user as any)?.id;
  const { data: userData } = useQuery({
    queryKey: ["user-me"],
    queryFn: async () => {
      const res = await fetch("/api/users/me");
      return res.json();
    },
    enabled: !!userId,
  });

  const birthdate = userData?.user?.birthdate;
  const ageYears = birthdate
    ? Math.floor((Date.now() - new Date(birthdate).getTime()) / (1000 * 60 * 60 * 24 * 365.25))
    : 25;

  const tdee = height && weight && goal === "weight_loss"
    ? calculateTDEE(parseFloat(weight), parseFloat(height), ageYears, false, activityLevel)
    : null;

  const goBack = () => setStep((s) => Math.max(1, s - 1));
  const goNext = () => {
    // Skip activity level if goal is not weight_loss
    if (step === 5 && goal !== "weight_loss") {
      setStep(7);
    } else {
      setStep((s) => Math.min(TOTAL_STEPS, s + 1));
    }
  };

  const handleComplete = useCallback(async () => {
    setSaving(true);
    try {
      // Save user profile
      await fetch("/api/users/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          goal,
          fitnessLevel,
          weeklyTrainingGoal,
          height: height ? parseFloat(height) : null,
          activityLevel,
          onboardingCompleted: true,
        }),
      });

      // Save measurements
      const measurements: Array<{ type: string; value: number }> = [];
      if (weight) measurements.push({ type: "weight", value: parseFloat(weight) });
      if (bodyFat) measurements.push({ type: "bodyFat", value: parseFloat(bodyFat) });
      if (waist) measurements.push({ type: "waist", value: parseFloat(waist) });
      if (arm) measurements.push({ type: "arm", value: parseFloat(arm) });

      for (const m of measurements) {
        await fetch("/api/measurements", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(m),
        });
      }

      router.push("/customer/dashboard");
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  }, [goal, fitnessLevel, weeklyTrainingGoal, height, weight, bodyFat, waist, arm, activityLevel, router]);

  // Progress bar
  const progress = ((step - 1) / (TOTAL_STEPS - 1)) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Progress bar */}
      {step > 1 && step < TOTAL_STEPS && (
        <div className="fixed top-0 left-0 right-0 z-50 h-1 bg-muted">
          <div
            className="h-full bg-brand-600 transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <div className="flex-1 flex flex-col px-5 pt-12 pb-8 max-w-md mx-auto w-full">

        {/* STEP 1: Welcome */}
        {step === 1 && (
          <div className="flex flex-col items-center justify-center flex-1 text-center animate-fade-in-up">
            <div className="h-20 w-20 rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mb-6 shadow-lg">
              <Dumbbell className="h-10 w-10 text-white" />
            </div>
            <h1 className="text-3xl font-black text-foreground tracking-tight mb-2">
              Hallo, {firstname}! 👋
            </h1>
            <p className="text-muted-foreground text-base mb-8 max-w-xs">
              Lass uns in 2 Minuten deinen persönlichen Trainingsplan einrichten.
            </p>
            <div className="w-full space-y-3 mb-8">
              {[
                { emoji: "🎯", text: "Trainingsziel festlegen" },
                { emoji: "📊", text: "Ausgangswerte erfassen" },
                { emoji: "💪", text: "Direkt loslegen" },
              ].map((item) => (
                <div key={item.text} className="flex items-center gap-3 bg-brand-50 dark:bg-brand-900/20 rounded-2xl p-3">
                  <span className="text-xl">{item.emoji}</span>
                  <span className="text-sm font-medium text-foreground">{item.text}</span>
                </div>
              ))}
            </div>
            <Button
              onClick={goNext}
              className="w-full h-14 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold text-base"
            >
              Los geht&apos;s <ChevronRight className="h-5 w-5 ml-1" />
            </Button>
          </div>
        )}

        {/* STEP 2: Fitness Level */}
        {step === 2 && (
          <div className="flex flex-col flex-1 animate-fade-in-up">
            <div className="mb-8">
              <p className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">Schritt 1 von 5</p>
              <h2 className="text-2xl font-black text-foreground">Dein Fitnesslevel</h2>
              <p className="text-muted-foreground text-sm mt-1">Wie lange trainierst du schon?</p>
            </div>
            <div className="space-y-3 flex-1">
              {FITNESS_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setFitnessLevel(level.value)}
                  className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 text-left transition-all duration-200 ${
                    fitnessLevel === level.value
                      ? "border-brand-600 bg-brand-50 dark:bg-brand-900/20"
                      : "border-border hover:border-brand-300 bg-white dark:bg-card"
                  }`}
                >
                  <span className="text-3xl">{level.emoji}</span>
                  <div className="flex-1">
                    <p className={`font-bold text-base ${fitnessLevel === level.value ? "text-brand-600 dark:text-brand-400" : "text-foreground"}`}>
                      {level.label}
                    </p>
                    <p className="text-sm text-muted-foreground">{level.description}</p>
                  </div>
                  {fitnessLevel === level.value && (
                    <div className="h-6 w-6 rounded-full bg-brand-600 flex items-center justify-center shrink-0">
                      <Check className="h-3.5 w-3.5 text-white stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" onClick={goBack} className="flex-1 h-12 rounded-2xl">
                Zurück
              </Button>
              <Button
                onClick={goNext}
                disabled={!fitnessLevel}
                className="flex-1 h-12 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold"
              >
                Weiter
              </Button>
            </div>
          </div>
        )}

        {/* STEP 3: Goal */}
        {step === 3 && (
          <div className="flex flex-col flex-1 animate-fade-in-up">
            <div className="mb-6">
              <p className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">Schritt 2 von 5</p>
              <h2 className="text-2xl font-black text-foreground">Dein Trainingsziel</h2>
              <p className="text-muted-foreground text-sm mt-1">Tippe auf ein Ziel für mehr Infos</p>
            </div>
            <div className="space-y-2 flex-1 overflow-y-auto">
              {GOALS.filter((g) => g.value !== "none").map((g) => {
                const edu = GOAL_EDUCATION[g.value];
                if (!edu) return null;
                const isSelected = goal === g.value;
                const isExpanded = expandedGoal === g.value;
                return (
                  <div
                    key={g.value}
                    className={`rounded-2xl border-2 overflow-hidden transition-all duration-200 ${
                      isSelected ? "border-brand-600" : "border-border"
                    }`}
                  >
                    <button
                      className={`w-full flex items-center gap-3 p-4 text-left ${
                        isSelected ? "bg-brand-50 dark:bg-brand-900/20" : "bg-white dark:bg-card hover:bg-muted/30"
                      }`}
                      onClick={() => {
                        setGoal(g.value);
                        setExpandedGoal(isExpanded ? null : g.value);
                      }}
                    >
                      <span className="text-2xl shrink-0">{edu.emoji}</span>
                      <div className="flex-1 min-w-0">
                        <p className={`font-bold text-sm ${isSelected ? "text-brand-600 dark:text-brand-400" : "text-foreground"}`}>
                          {edu.title}
                        </p>
                        <p className="text-xs text-muted-foreground truncate">{edu.subtitle}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {isSelected && (
                          <div className="h-5 w-5 rounded-full bg-brand-600 flex items-center justify-center">
                            <Check className="h-3 w-3 text-white stroke-[3]" />
                          </div>
                        )}
                        {isExpanded ? (
                          <ChevronUp className="h-4 w-4 text-muted-foreground" />
                        ) : (
                          <ChevronDown className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                    </button>
                    {isExpanded && (
                      <div className="px-4 pb-4 pt-1 bg-muted/20 dark:bg-muted/10 border-t border-border/50">
                        <ul className="space-y-1.5 mb-3">
                          {edu.keyPoints.map((point) => (
                            <li key={point} className="flex items-start gap-2 text-xs text-muted-foreground">
                              <span className="text-brand-600 dark:text-brand-400 font-bold mt-0.5">•</span>
                              {point}
                            </li>
                          ))}
                        </ul>
                        <div className="rounded-xl bg-brand-50 dark:bg-brand-900/20 px-3 py-2">
                          <p className="text-xs font-medium text-brand-700 dark:text-brand-300">
                            💡 {edu.tip}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-4 flex gap-3">
              <Button variant="outline" onClick={goBack} className="flex-1 h-12 rounded-2xl">
                Zurück
              </Button>
              <Button
                onClick={goNext}
                disabled={!goal}
                className="flex-1 h-12 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold"
              >
                Weiter
              </Button>
            </div>
          </div>
        )}

        {/* STEP 4: Training Frequency */}
        {step === 4 && (
          <div className="flex flex-col flex-1 animate-fade-in-up">
            <div className="mb-8">
              <p className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">Schritt 3 von 5</p>
              <h2 className="text-2xl font-black text-foreground">Trainingsfrequenz</h2>
              <p className="text-muted-foreground text-sm mt-1">Wie oft möchtest du pro Woche trainieren?</p>
            </div>
            <div className="grid grid-cols-2 gap-3 flex-1">
              {[2, 3, 4, 5].map((days) => (
                <button
                  key={days}
                  onClick={() => setWeeklyTrainingGoal(days)}
                  className={`flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-200 ${
                    weeklyTrainingGoal === days
                      ? "border-brand-600 bg-brand-50 dark:bg-brand-900/20"
                      : "border-border bg-white dark:bg-card hover:border-brand-300"
                  }`}
                >
                  <span className={`text-4xl font-black ${weeklyTrainingGoal === days ? "text-brand-600 dark:text-brand-400" : "text-foreground"}`}>
                    {days}×
                  </span>
                  <span className="text-sm text-muted-foreground mt-1">pro Woche</span>
                  {weeklyTrainingGoal === days && (
                    <div className="mt-2 h-5 w-5 rounded-full bg-brand-600 flex items-center justify-center">
                      <Check className="h-3 w-3 text-white stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            {goal && GOAL_EDUCATION[goal] && (
              <div className="mt-4 rounded-2xl bg-brand-50 dark:bg-brand-900/20 px-4 py-3">
                <p className="text-xs text-brand-700 dark:text-brand-300 font-medium">
                  {goal === "hypertrophy" && "💡 Für Hypertrophie empfehlen wir 3–4× pro Woche."}
                  {goal === "strength" && "💡 Für Maximalkraft reichen 3–4× pro Woche."}
                  {goal === "weight_loss" && "💡 Für Gewichtsreduktion empfehlen wir 4–5× pro Woche."}
                  {goal === "endurance" && "💡 Für Ausdauer empfehlen wir 3–5 Sessions pro Woche."}
                  {goal === "muscle_maintain" && "💡 Muskelerhalt ist schon mit 2–3× pro Woche möglich."}
                  {goal === "rehab" && "💡 Bei Reha 2–3× leichte Sessions pro Woche."}
                </p>
              </div>
            )}
            <div className="mt-6 flex gap-3">
              <Button variant="outline" onClick={goBack} className="flex-1 h-12 rounded-2xl">
                Zurück
              </Button>
              <Button
                onClick={goNext}
                className="flex-1 h-12 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold"
              >
                Weiter
              </Button>
            </div>
          </div>
        )}

        {/* STEP 5: Body Measurements */}
        {step === 5 && (
          <div className="flex flex-col flex-1 animate-fade-in-up">
            <div className="mb-6">
              <p className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">Schritt 4 von 5</p>
              <h2 className="text-2xl font-black text-foreground">Deine Ausgangswerte</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Diese Werte helfen uns, deinen Fortschritt zu verfolgen.
              </p>
            </div>
            <div className="space-y-4 flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold text-foreground">
                    Körpergrösse (cm) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    placeholder="z.B. 178"
                    value={height}
                    onChange={(e) => setHeight(e.target.value)}
                    className="h-12 rounded-xl text-center text-lg font-bold"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold text-foreground">
                    Körpergewicht (kg) <span className="text-destructive">*</span>
                  </Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    placeholder="z.B. 75"
                    value={weight}
                    onChange={(e) => setWeight(e.target.value)}
                    className="h-12 rounded-xl text-center text-lg font-bold"
                  />
                </div>
              </div>

              <div className="rounded-2xl bg-muted/50 dark:bg-muted/20 p-4">
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-3">
                  Optional — jetzt oder später eintragen
                </p>
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Körperfett %</Label>
                    <Input
                      type="number"
                      inputMode="decimal"
                      placeholder="20"
                      value={bodyFat}
                      onChange={(e) => setBodyFat(e.target.value)}
                      className="h-10 rounded-xl text-center text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Taille cm</Label>
                    <Input
                      type="number"
                      inputMode="decimal"
                      placeholder="80"
                      value={waist}
                      onChange={(e) => setWaist(e.target.value)}
                      className="h-10 rounded-xl text-center text-sm"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Arm cm</Label>
                    <Input
                      type="number"
                      inputMode="decimal"
                      placeholder="35"
                      value={arm}
                      onChange={(e) => setArm(e.target.value)}
                      className="h-10 rounded-xl text-center text-sm"
                    />
                  </div>
                </div>
              </div>

              {height && weight && (
                <div className="rounded-2xl bg-brand-50 dark:bg-brand-900/20 px-4 py-3">
                  <p className="text-xs text-brand-700 dark:text-brand-300 font-medium">
                    BMI: {(parseFloat(weight) / Math.pow(parseFloat(height) / 100, 2)).toFixed(1)}
                    {" "}
                    {(() => {
                      const bmi = parseFloat(weight) / Math.pow(parseFloat(height) / 100, 2);
                      if (bmi < 18.5) return "— Untergewicht";
                      if (bmi < 25) return "— Normalgewicht ✓";
                      if (bmi < 30) return "— Übergewicht";
                      return "— Stark übergewichtig";
                    })()}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-6 flex gap-3">
              <Button variant="outline" onClick={goBack} className="flex-1 h-12 rounded-2xl">
                Zurück
              </Button>
              <Button
                onClick={goNext}
                disabled={!height || !weight}
                className="flex-1 h-12 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold"
              >
                Weiter
              </Button>
            </div>
          </div>
        )}

        {/* STEP 6: Activity Level (only for weight_loss) */}
        {step === 6 && (
          <div className="flex flex-col flex-1 animate-fade-in-up">
            <div className="mb-6">
              <p className="text-xs font-bold text-brand-600 uppercase tracking-wider mb-1">Schritt 5 von 5</p>
              <h2 className="text-2xl font-black text-foreground">Aktivitätslevel</h2>
              <p className="text-muted-foreground text-sm mt-1">
                Für deine persönliche Kalorienberechnung
              </p>
            </div>
            <div className="space-y-2 flex-1">
              {ACTIVITY_LEVELS.map((level) => (
                <button
                  key={level.value}
                  onClick={() => setActivityLevel(level.value)}
                  className={`w-full flex items-center gap-3 p-4 rounded-2xl border-2 text-left transition-all duration-200 ${
                    activityLevel === level.value
                      ? "border-brand-600 bg-brand-50 dark:bg-brand-900/20"
                      : "border-border bg-white dark:bg-card hover:border-brand-300"
                  }`}
                >
                  <div className="flex-1">
                    <p className={`font-bold text-sm ${activityLevel === level.value ? "text-brand-600 dark:text-brand-400" : "text-foreground"}`}>
                      {level.label}
                    </p>
                    <p className="text-xs text-muted-foreground">{level.description}</p>
                  </div>
                  {activityLevel === level.value && (
                    <div className="h-5 w-5 rounded-full bg-brand-600 flex items-center justify-center shrink-0">
                      <Check className="h-3 w-3 text-white stroke-[3]" />
                    </div>
                  )}
                </button>
              ))}
            </div>
            {tdee && (
              <div className="mt-4 rounded-2xl bg-muted p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-xs text-muted-foreground font-medium">Erhaltungsbedarf</p>
                    <p className="text-2xl font-black text-foreground">{tdee.toLocaleString("de-CH")} kcal</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground font-medium">Ziel (−400 kcal)</p>
                    <p className="text-2xl font-black text-brand-600 dark:text-brand-400">{(tdee - 400).toLocaleString("de-CH")} kcal</p>
                  </div>
                </div>
              </div>
            )}
            <div className="mt-4 flex gap-3">
              <Button variant="outline" onClick={goBack} className="flex-1 h-12 rounded-2xl">
                Zurück
              </Button>
              <Button
                onClick={goNext}
                className="flex-1 h-12 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold"
              >
                Weiter
              </Button>
            </div>
          </div>
        )}

        {/* STEP 7: Ready */}
        {step === 7 && (
          <div className="flex flex-col items-center justify-center flex-1 text-center animate-fade-in-up">
            <div className="h-24 w-24 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center mb-6 shadow-lg">
              <Activity className="h-12 w-12 text-white" />
            </div>
            <h2 className="text-3xl font-black text-foreground mb-2">
              Du bist bereit, {firstname}! 🚀
            </h2>
            <p className="text-muted-foreground text-sm mb-8 max-w-xs">
              Dein Profil ist eingerichtet. Erstelle jetzt deinen ersten Trainingsplan!
            </p>

            {/* Summary */}
            <div className="w-full rounded-2xl bg-muted/50 dark:bg-muted/20 p-4 mb-8 space-y-3 text-left">
              {[
                { label: "Ziel", value: GOALS.find((g) => g.value === goal)?.label },
                { label: "Level", value: FITNESS_LEVELS.find((l) => l.value === fitnessLevel)?.label },
                { label: "Frequenz", value: `${weeklyTrainingGoal}× pro Woche` },
                height ? { label: "Grösse", value: `${height} cm` } : null,
                weight ? { label: "Startgewicht", value: `${weight} kg` } : null,
              ]
                .filter(Boolean)
                .map((item) => (
                  <div key={item!.label} className="flex justify-between">
                    <span className="text-sm text-muted-foreground">{item!.label}</span>
                    <span className="text-sm font-semibold text-foreground">{item!.value}</span>
                  </div>
                ))}
            </div>

            <Button
              onClick={handleComplete}
              disabled={saving}
              className="w-full h-14 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl font-bold text-base"
            >
              {saving ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.4 0 0 5.4 0 12h4z" />
                  </svg>
                  Wird gespeichert...
                </span>
              ) : (
                <>Zum Dashboard <ChevronRight className="h-5 w-5 ml-1" /></>
              )}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
