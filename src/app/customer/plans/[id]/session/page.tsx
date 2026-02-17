"use client";

import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ArrowLeft, ArrowRight, Check, Timer, MapPin, Shuffle, ChevronLeft, ChevronRight, Dumbbell, Info } from "lucide-react";
import { getCategoryColor } from "@/lib/constants";
import Link from "next/link";

interface ExerciseResult {
  exercise_id: number;
  sets_completed: number;
  reps_completed: number;
  weight_used: number;
  duration_minutes: number;
}

export default function WorkoutSessionPage() {
  const { id } = useParams();
  const router = useRouter();

  const [started, setStarted] = useState(false);
  const [locationId, setLocationId] = useState<string>("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<Record<number, ExerciseResult>>({});
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const { data: planData, isLoading } = useQuery({
    queryKey: ["workoutplan", id],
    queryFn: async () => {
      const res = await fetch(`/api/workoutplans/${id}`);
      return res.json();
    },
  });

  const { data: locData } = useQuery({
    queryKey: ["locations"],
    queryFn: async () => {
      const res = await fetch("/api/locations");
      return res.json();
    },
  });

  const currentExercise = planData?.plan?.exercises?.[currentIndex];

  const { data: altData } = useQuery({
    queryKey: ["alternatives", currentExercise?.exercise_id, locationId],
    queryFn: async () => {
      const res = await fetch(`/api/exercises/alternatives?exercise_id=${currentExercise.exercise_id}&location_id=${locationId}`);
      return res.json();
    },
    enabled: !!currentExercise && !!locationId && showAlternatives,
  });

  const completeMutation = useMutation({
    mutationFn: async () => {
      const durationMin = workoutStartTime ? Math.round((Date.now() - workoutStartTime.getTime()) / 60000) : null;
      const res = await fetch(`/api/workoutplans/${id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exercises: Object.values(results),
          durationMin,
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      router.push("/customer/dashboard");
    },
  });

  // Timer logic
  useEffect(() => {
    if (timerRunning) {
      timerRef.current = setInterval(() => setTimerSeconds((s) => s + 1), 1000);
    } else if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [timerRunning]);

  const formatTime = (s: number) => {
    const min = Math.floor(s / 60);
    const sec = s % 60;
    return `${min.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
  };

  const plan = planData?.plan;
  const exercises = plan?.exercises || [];
  const locations = locData?.locations || [];
  const alternatives = altData?.topAlternatives || [];

  const getResult = (exerciseId: number) => {
    return results[exerciseId] || null;
  };

  const updateResult = (exerciseId: number, field: string, value: number) => {
    setResults((prev) => ({
      ...prev,
      [exerciseId]: {
        ...prev[exerciseId],
        exercise_id: exerciseId,
        [field]: value,
      },
    }));
  };

  const initExerciseResult = (ex: any) => {
    if (!results[ex.exercise_id]) {
      setResults((prev) => ({
        ...prev,
        [ex.exercise_id]: {
          exercise_id: ex.exercise_id,
          sets_completed: ex.sets || 3,
          reps_completed: ex.reps || 12,
          weight_used: ex.weight || 0,
          duration_minutes: ex.duration || 0,
        },
      }));
    }
  };

  // Init result when exercise changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (currentExercise) initExerciseResult(currentExercise);
  }, [currentIndex, currentExercise]);

  // Location selection screen
  if (!started) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <Link
              href={`/customer/plans/${id}`}
              className="h-9 w-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-gray-600" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Workout starten</h1>
          </div>

          <Card className="mb-5 border-0 shadow-sm rounded-2xl overflow-hidden">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-violet-50 flex items-center justify-center">
                  <Dumbbell className="h-6 w-6 text-violet-600" />
                </div>
                <div>
                  <h2 className="font-bold text-gray-900">{plan?.name || "..."}</h2>
                  <p className="text-sm text-gray-400">{exercises.length} Übungen</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mb-6">
            <Label className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-700">
              <MapPin className="h-4 w-4 text-violet-600" />
              Wo trainierst du heute?
            </Label>
            <Select value={locationId} onValueChange={setLocationId}>
              <SelectTrigger className="rounded-xl border-gray-200 h-12">
                <SelectValue placeholder="Standort wählen" />
              </SelectTrigger>
              <SelectContent>
                {locations.map((loc: any) => (
                  <SelectItem key={loc.location_id} value={String(loc.location_id)}>
                    {loc.location_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mt-auto px-5 pb-8">
          <Button
            className="w-full bg-violet-600 hover:bg-violet-700 rounded-2xl h-14 text-base font-semibold shadow-lg shadow-violet-200"
            size="lg"
            disabled={!locationId || isLoading}
            onClick={() => {
              setStarted(true);
              setWorkoutStartTime(new Date());
            }}
          >
            Los gehts!
          </Button>
        </div>
      </div>
    );
  }

  if (!currentExercise) return null;

  const result = getResult(currentExercise.exercise_id);
  const isLast = currentIndex === exercises.length - 1;

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Timer + Progress Header */}
      <div className="px-5 pt-5 pb-3">
        <div className="flex items-center justify-between mb-4">
          <button
            onClick={() => {
              if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
              else router.push(`/customer/plans/${id}`);
            }}
            className="h-9 w-9 rounded-full bg-gray-100 flex items-center justify-center"
          >
            <ArrowLeft className="h-4 w-4 text-gray-600" />
          </button>
          <button
            onClick={() => {
              setTimerRunning(!timerRunning);
              if (!timerRunning) setTimerSeconds(0);
            }}
            className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 px-4 py-2 rounded-full transition-colors"
          >
            <Timer className="h-4 w-4 text-gray-600" />
            <span className="text-sm font-mono font-semibold text-gray-700">{formatTime(timerSeconds)}</span>
          </button>
          <span className="text-sm font-medium text-gray-400">
            Satz 1
          </span>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5 justify-center">
          {exercises.map((_: any, i: number) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-300 ${i === currentIndex
                  ? "w-6 bg-violet-600"
                  : i < currentIndex
                    ? "w-3 bg-violet-300"
                    : "w-3 bg-gray-200"
                }`}
            />
          ))}
        </div>
      </div>

      {/* Exercise Image Area */}
      <div className="px-5 py-4 animate-fade-in-up">
        <div className="relative w-full aspect-[4/3] bg-gray-50 rounded-2xl overflow-hidden flex items-center justify-center mb-2">
          <Dumbbell className="h-16 w-16 text-gray-300" />
          {/* Badge showing exercise count */}
          <div className="absolute top-3 right-3 bg-violet-600 text-white text-xs font-bold px-2.5 py-1 rounded-full">
            {currentIndex + 1}/{exercises.length}
          </div>
        </div>

        {/* Exercise Name */}
        <div className="flex items-center justify-between mt-3">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              {currentExercise.name}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={`text-xs rounded-lg ${getCategoryColor(currentExercise.exercise_category)}`}>
                {currentExercise.exercise_category}
              </Badge>
              {currentExercise.brand_name && (
                <span className="text-xs text-gray-400">{currentExercise.brand_name}</span>
              )}
            </div>
          </div>
          {(currentExercise.exercise_category === "Maschine" || currentExercise.exercise_category === "Cardio") && locationId && (
            <button
              onClick={() => setShowAlternatives(true)}
              className="h-10 w-10 rounded-full bg-violet-50 hover:bg-violet-100 flex items-center justify-center transition-colors"
            >
              <Shuffle className="h-4 w-4 text-violet-600" />
            </button>
          )}
        </div>
      </div>

      {/* Circular Input Area */}
      <div className="px-5 py-4 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
        {currentExercise.exercise_category === "Cardio" ? (
          <div className="flex justify-center">
            <div className="circular-input" style={{ width: 96, height: 96 }}>
              <input
                type="number"
                value={result?.duration_minutes ?? currentExercise.duration ?? 15}
                onChange={(e) => updateResult(currentExercise.exercise_id, "duration_minutes", parseInt(e.target.value) || 0)}
                style={{ width: 50, fontSize: "1.5rem" }}
              />
              <span className="text-[10px] font-medium text-violet-500 -mt-1">Minuten</span>
            </div>
          </div>
        ) : (
          <div className="flex justify-center gap-5">
            <div className="circular-input">
              <input
                type="number"
                value={result?.weight_used ?? currentExercise.weight ?? 0}
                onChange={(e) => updateResult(currentExercise.exercise_id, "weight_used", parseFloat(e.target.value) || 0)}
              />
              <span className="text-[10px] font-medium text-violet-500 -mt-1">Kilogramm</span>
            </div>
            <div className="circular-input">
              <input
                type="number"
                value={result?.reps_completed ?? currentExercise.reps ?? 12}
                onChange={(e) => updateResult(currentExercise.exercise_id, "reps_completed", parseInt(e.target.value) || 0)}
              />
              <span className="text-[10px] font-medium text-violet-500 -mt-1">Wiederh.</span>
            </div>
            <div className="circular-input">
              <input
                type="number"
                value={result?.sets_completed ?? currentExercise.sets ?? 3}
                onChange={(e) => updateResult(currentExercise.exercise_id, "sets_completed", parseInt(e.target.value) || 0)}
              />
              <span className="text-[10px] font-medium text-violet-500 -mt-1">Sätze</span>
            </div>
          </div>
        )}
      </div>

      {/* Trainer Info Card */}
      <div className="px-5 py-2 animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
        <Card className="border-0 bg-violet-50/60 rounded-2xl">
          <CardContent className="p-4">
            <div className="flex items-start gap-2">
              <Info className="h-4 w-4 text-violet-600 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-semibold text-violet-900 mb-1">
                  Infos vom Trainer
                </h4>
                <ul className="text-xs text-violet-700 space-y-0.5">
                  <li>• Langsam ausführen</li>
                  <li>• Griffte gleichmässig nach vorne führen</li>
                  <li>• Beim Zurückkehren Schulterblätter zusammenführen</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Pause Timers */}
      <div className="px-5 py-3">
        <div className="flex items-center justify-center gap-2">
          {[60, 90, 120].map((sec) => (
            <button
              key={sec}
              onClick={() => {
                setTimerSeconds(sec);
                setTimerRunning(true);
              }}
              className="px-4 py-2 rounded-full border border-gray-200 text-xs font-medium text-gray-500 hover:bg-violet-50 hover:text-violet-600 hover:border-violet-200 transition-all"
            >
              {sec}s Pause
            </button>
          ))}
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="mt-auto border-t border-gray-100 bg-white px-5 py-4 flex items-center justify-between">
        <button
          onClick={() => {
            if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
          }}
          disabled={currentIndex === 0}
          className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center disabled:opacity-30 hover:bg-gray-200 transition-colors"
        >
          <ChevronLeft className="h-5 w-5 text-gray-600" />
        </button>

        {isLast ? (
          <Button
            className="flex-1 mx-4 bg-violet-600 hover:bg-violet-700 rounded-2xl h-12 font-semibold shadow-lg shadow-violet-200"
            disabled={completeMutation.isPending}
            onClick={() => completeMutation.mutate()}
          >
            <Check className="h-5 w-5 mr-2" />
            {completeMutation.isPending ? "Speichere..." : "Training abschliessen"}
          </Button>
        ) : (
          <button
            onClick={() => setCurrentIndex(currentIndex + 1)}
            className="h-12 w-12 rounded-full bg-violet-600 hover:bg-violet-700 flex items-center justify-center shadow-lg shadow-violet-200 transition-colors"
          >
            <Check className="h-5 w-5 text-white" />
          </button>
        )}

        <button
          onClick={() => {
            if (!isLast) setCurrentIndex(currentIndex + 1);
          }}
          disabled={isLast}
          className="h-12 w-12 rounded-full bg-gray-100 flex items-center justify-center disabled:opacity-30 hover:bg-gray-200 transition-colors"
        >
          <ChevronRight className="h-5 w-5 text-gray-600" />
        </button>
      </div>

      {/* Alternatives dialog */}
      <Dialog open={showAlternatives} onOpenChange={setShowAlternatives}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg">Alternative Übungen</DialogTitle>
          </DialogHeader>
          {alternatives.length === 0 ? (
            <p className="text-sm text-gray-400 py-4 text-center">Keine Alternativen gefunden.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {alternatives.map((alt: any) => (
                <button
                  key={alt.exerciseId}
                  className="w-full text-left p-3 rounded-xl border border-gray-100 hover:bg-violet-50 hover:border-violet-200 transition-all"
                  onClick={() => {
                    const newExercises = [...exercises];
                    newExercises[currentIndex] = {
                      ...newExercises[currentIndex],
                      exercise_id: alt.exerciseId,
                      name: alt.name,
                      exercise_category: alt.exerciseCategory,
                      brand_name: alt.brandName,
                      primary_muscles: [],
                      secondary_muscles: [],
                    };
                    initExerciseResult({
                      exercise_id: alt.exerciseId,
                      sets: currentExercise.sets,
                      reps: currentExercise.reps,
                      weight: 0,
                      duration: currentExercise.duration,
                    });
                    setShowAlternatives(false);
                  }}
                >
                  <p className="font-semibold text-sm text-gray-900">{alt.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`text-xs rounded-lg ${getCategoryColor(alt.exerciseCategory)}`}>
                      {alt.exerciseCategory}
                    </Badge>
                    <span className="text-xs font-medium text-violet-600">{alt.matchPercentage}% Match</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
