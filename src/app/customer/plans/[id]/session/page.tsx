"use client";

import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import {
  ArrowLeft, Check, Timer, MapPin, Shuffle, ChevronLeft, ChevronRight,
  Dumbbell, Plus, Minus, MessageSquare, X, StopCircle, SkipForward,
} from "lucide-react";
import { getCategoryColor } from "@/lib/constants";
import { useInterval } from "@/hooks/use-interval";
import Link from "next/link";

interface SetData {
  reps: number;
  weight: number;
  duration: number;
  setType: "normal" | "warmup" | "dropset" | "failure";
  rpe: number | null;
  completed: boolean;
  restSeconds: number | null;
}

interface ExerciseData {
  exercise_id: number;
  sets: SetData[];
  notes: string;
}

const SET_TYPE_LABELS: Record<string, { label: string; color: string; short: string }> = {
  normal: { label: "Normal", color: "bg-brand-100 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300", short: "N" },
  warmup: { label: "Aufwärmen", color: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400", short: "W" },
  dropset: { label: "Drop-Set", color: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400", short: "D" },
  failure: { label: "Failure", color: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400", short: "F" },
};

export default function WorkoutSessionPage() {
  const { id } = useParams();
  const router = useRouter();

  const [started, setStarted] = useState(false);
  const [locationId, setLocationId] = useState<string>("none");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [exerciseData, setExerciseData] = useState<Record<number, ExerciseData>>({});
  const [showAlternatives, setShowAlternatives] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [showAbortDialog, setShowAbortDialog] = useState(false);
  const [workoutStartTime, setWorkoutStartTime] = useState<Date | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);

  // Rest timer state
  const [restCountdown, setRestCountdown] = useState(0);
  const [restRunning, setRestRunning] = useState(false);
  const [selectedRestDuration, setSelectedRestDuration] = useState(90);

  // Tick workout timer every second
  useInterval(() => {
    if (workoutStartTime) {
      setElapsedSeconds(Math.floor((Date.now() - workoutStartTime.getTime()) / 1000));
    }
  }, started ? 1000 : null);

  // Tick rest countdown every second
  useInterval(() => {
    setRestCountdown((prev) => {
      if (prev <= 1) {
        setRestRunning(false);
        return 0;
      }
      return prev - 1;
    });
  }, restRunning ? 1000 : null);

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

  const { data: prevData } = useQuery({
    queryKey: ["progress-prefill", id],
    queryFn: async () => {
      const res = await fetch(`/api/progress`);
      return res.json();
    },
    enabled: started,
  });

  const currentExercise = planData?.plan?.exercises?.[currentIndex];
  const plan = planData?.plan;
  const exercises = plan?.exercises || [];
  const locations = locData?.locations || [];

  const { data: altData } = useQuery({
    queryKey: ["alternatives", currentExercise?.exercise_id, locationId],
    queryFn: async () => {
      const res = await fetch(`/api/exercises/alternatives?exercise_id=${currentExercise.exercise_id}&location_id=${locationId}`);
      return res.json();
    },
    enabled: !!currentExercise && !!locationId && locationId !== "none" && showAlternatives,
  });
  const alternatives = altData?.topAlternatives || [];

  const completeMutation = useMutation({
    mutationFn: async () => {
      const durationMin = workoutStartTime ? Math.round((Date.now() - workoutStartTime.getTime()) / 60000) : null;
      const exerciseList = exercises.map((ex: any) => {
        const data = exerciseData[ex.exercise_id];
        if (!data) return null;
        const completedSets = data.sets.filter((s) => s.completed);
        return {
          exercise_id: ex.exercise_id,
          sets_completed: completedSets.length,
          reps_completed: completedSets.reduce((sum, s) => sum + s.reps, 0),
          weight_used: completedSets.length > 0 ? Math.max(...completedSets.map((s) => s.weight)) : 0,
          duration_minutes: completedSets.reduce((sum, s) => sum + s.duration, 0),
          notes: data.notes || null,
          sets: completedSets.map((s) => ({
            reps: s.reps,
            weight: s.weight,
            duration: s.duration || null,
            setType: s.setType,
            rpe: s.rpe,
            restSeconds: s.restSeconds,
          })),
        };
      }).filter(Boolean);

      const res = await fetch(`/api/workoutplans/${id}/complete`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          exercises: exerciseList,
          durationMin,
        }),
      });
      return res.json();
    },
    onSuccess: (data) => {
      const summaryData = encodeURIComponent(JSON.stringify(data.summary || {}));
      router.push(`/customer/plans/${id}/summary?data=${summaryData}`);
    },
  });

  const formatTime = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${sec.toString().padStart(2, "0")}`;
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const startRestTimer = useCallback((seconds: number) => {
    setRestCountdown(seconds);
    setSelectedRestDuration(seconds);
    setRestRunning(true);
  }, []);

  const initExercise = useCallback((ex: any) => {
    if (exerciseData[ex.exercise_id]) return;
    const prevExercise = prevData?.exerciseProgress?.[String(ex.exercise_id)];
    const lastEntry = prevExercise?.entries?.slice(-1)[0];
    const numSets = ex.sets || 3;
    const defaultWeight = ex.weight || lastEntry?.bestWeight || 0;
    const defaultReps = ex.reps || 12;
    const isCardio = ex.exercise_category === "Cardio";
    const sets: SetData[] = Array.from({ length: numSets }, () => ({
      reps: isCardio ? 0 : defaultReps,
      weight: isCardio ? 0 : defaultWeight,
      duration: isCardio ? (ex.duration || 15) * 60 : 0,
      setType: "normal" as const,
      rpe: null,
      completed: false,
      restSeconds: null,
    }));
    setExerciseData((prev) => ({
      ...prev,
      [ex.exercise_id]: { exercise_id: ex.exercise_id, sets, notes: "" },
    }));
  }, [exerciseData, prevData]);

  // Initialize when exercise changes
  if (currentExercise && !exerciseData[currentExercise.exercise_id]) {
    initExercise(currentExercise);
  }

  const getData = (exerciseId: number) => exerciseData[exerciseId];

  const updateSet = (exerciseId: number, setIdx: number, field: keyof SetData, value: any) => {
    setExerciseData((prev) => {
      const data = { ...prev[exerciseId] };
      const sets = [...data.sets];
      sets[setIdx] = { ...sets[setIdx], [field]: value };
      return { ...prev, [exerciseId]: { ...data, sets } };
    });
  };

  const completeSet = (exerciseId: number, setIdx: number) => {
    updateSet(exerciseId, setIdx, "completed", true);
    startRestTimer(selectedRestDuration);
  };

  const addSet = (exerciseId: number) => {
    setExerciseData((prev) => {
      const data = { ...prev[exerciseId] };
      const lastSet = data.sets[data.sets.length - 1];
      data.sets = [...data.sets, { ...lastSet, completed: false }];
      return { ...prev, [exerciseId]: data };
    });
  };

  const updateNotes = (exerciseId: number, notes: string) => {
    setExerciseData((prev) => ({
      ...prev,
      [exerciseId]: { ...prev[exerciseId], notes },
    }));
  };

  const adjustValue = (exerciseId: number, setIdx: number, field: "weight" | "reps", delta: number) => {
    const data = getData(exerciseId);
    if (!data) return;
    const current = data.sets[setIdx][field] || 0;
    updateSet(exerciseId, setIdx, field, Math.max(0, current + delta));
  };

  const completedExerciseCount = exercises.filter((ex: any) => {
    const data = getData(ex.exercise_id);
    return data && data.sets.some((s) => s.completed);
  }).length;

  // Location selection screen
  if (!started) {
    return (
      <div className="min-h-screen flex flex-col bg-background">
        <div className="px-5 pt-6 pb-4">
          <div className="flex items-center gap-3 mb-6">
            <Link
              href={`/customer/plans/${id}`}
              className="h-9 w-9 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-foreground" />
            </Link>
            <h1 className="text-xl font-bold text-foreground">Workout starten</h1>
          </div>

          <Card className="mb-5 border-0 shadow-sm rounded-2xl bg-white dark:bg-card">
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center">
                  <Dumbbell className="h-6 w-6 text-brand-600 dark:text-brand-400" />
                </div>
                <div>
                  <h2 className="font-bold text-foreground">{plan?.name || "..."}</h2>
                  <p className="text-sm text-muted-foreground">{exercises.length} Übungen</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="mb-6">
            <label className="flex items-center gap-2 mb-3 text-sm font-semibold text-foreground">
              <MapPin className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              Wo trainierst du heute? <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <Select value={locationId} onValueChange={setLocationId}>
              <SelectTrigger className="rounded-xl h-12">
                <SelectValue placeholder="Standort wählen" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Ohne Standort</SelectItem>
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
            className="w-full bg-brand-600 hover:bg-brand-700 text-white rounded-2xl h-14 text-base font-semibold shadow-lg shadow-brand-600/20"
            size="lg"
            disabled={isLoading}
            onClick={() => {
              setStarted(true);
              const now = new Date();
              setWorkoutStartTime(now);
              setElapsedSeconds(0);
            }}
          >
            Los geht&apos;s!
          </Button>
        </div>
      </div>
    );
  }

  if (!currentExercise) return null;

  const data = getData(currentExercise.exercise_id);
  const isCardio = currentExercise.exercise_category === "Cardio";
  const isLast = currentIndex === exercises.length - 1;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      {/* Top Header */}
      <div className="px-5 pt-5 pb-2">
        <div className="flex items-center justify-between mb-3">
          <button
            onClick={() => {
              if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
              else setShowAbortDialog(true);
            }}
            className="h-9 w-9 rounded-full bg-muted flex items-center justify-center"
          >
            <ArrowLeft className="h-4 w-4 text-foreground" />
          </button>

          {/* Workout Timer */}
          <div className="text-center">
            <span className="text-xs text-muted-foreground block">Training</span>
            <span className="text-sm font-mono font-semibold text-foreground">
              {formatTime(elapsedSeconds)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-muted-foreground">
              {currentIndex + 1}/{exercises.length}
            </span>
            <button
              onClick={() => setShowAbortDialog(true)}
              className="h-9 w-9 rounded-full bg-destructive/10 flex items-center justify-center hover:bg-destructive/20 transition-colors"
              title="Training beenden"
            >
              <StopCircle className="h-4 w-4 text-destructive" />
            </button>
          </div>
        </div>

        {/* Progress dots */}
        <div className="flex gap-1.5 justify-center">
          {exercises.map((_: any, i: number) => {
            const exData = getData(_.exercise_id);
            const hasCompleted = exData?.sets?.some((s: SetData) => s.completed);
            return (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  i === currentIndex
                    ? "w-8 bg-brand-600"
                    : hasCompleted
                      ? "w-4 bg-brand-400"
                      : "w-3 bg-muted"
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Rest Timer Banner */}
      {restRunning && (
        <div className="mx-5 mt-3 rounded-2xl bg-gradient-to-r from-brand-600 to-brand-700 p-4 flex items-center justify-between">
          <div>
            <span className="text-brand-200 text-xs font-medium">Pause</span>
            <p className="text-white text-3xl font-black font-mono">{formatTime(restCountdown)}</p>
          </div>
          <button
            onClick={() => { setRestCountdown(0); setRestRunning(false); }}
            className="px-4 py-2 rounded-xl bg-white/20 text-white text-sm font-medium"
          >
            Überspringen
          </button>
        </div>
      )}

      {/* Exercise Header */}
      <div className="px-5 py-3">
        <div className="flex items-center justify-between gap-3">
          {currentExercise.image_path && (
            <div className="h-14 w-14 rounded-xl bg-muted overflow-hidden shrink-0">
              <img src={currentExercise.image_path} alt={currentExercise.name} className="h-full w-full object-cover" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h2 className="text-xl font-bold text-foreground truncate">
              {currentExercise.name}
            </h2>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={`text-xs rounded-lg border-0 ${getCategoryColor(currentExercise.exercise_category)}`}>
                {currentExercise.exercise_category}
              </Badge>
              {currentExercise.brand_name && (
                <span className="text-xs text-muted-foreground">{currentExercise.brand_name}</span>
              )}
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowNotes(true)}
              className="h-10 w-10 rounded-full bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors"
            >
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </button>
            {(currentExercise.exercise_category === "Maschine" || currentExercise.exercise_category === "Cardio") && locationId && locationId !== "none" && (
              <button
                onClick={() => setShowAlternatives(true)}
                className="h-10 w-10 rounded-full bg-brand-50 dark:bg-brand-900/20 hover:bg-brand-100 dark:hover:bg-brand-900/30 flex items-center justify-center transition-colors"
              >
                <Shuffle className="h-4 w-4 text-brand-600 dark:text-brand-400" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Per-Set Logging */}
      <div className="flex-1 px-5 py-2 overflow-y-auto">
        {!isCardio ? (
          <div className="space-y-3">
            {/* Column headers */}
            <div className="grid grid-cols-[40px_1fr_1fr_48px] gap-2 px-1">
              <span className="text-[10px] font-bold text-muted-foreground uppercase text-center">Set</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase text-center">kg</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase text-center">Wdh</span>
              <span className="text-[10px] font-bold text-muted-foreground uppercase text-center">✓</span>
            </div>

            {data?.sets.map((set, setIdx) => (
              <div
                key={setIdx}
                className={`grid grid-cols-[40px_1fr_1fr_48px] gap-2 items-center rounded-xl p-2 transition-all ${
                  set.completed ? "bg-brand-50/60 dark:bg-brand-900/20" : "bg-transparent"
                }`}
              >
                <button
                  onClick={() => {
                    const types: SetData["setType"][] = ["normal", "warmup", "dropset", "failure"];
                    const nextIdx = (types.indexOf(set.setType) + 1) % types.length;
                    updateSet(currentExercise.exercise_id, setIdx, "setType", types[nextIdx]);
                  }}
                  className={`h-9 w-9 rounded-lg flex items-center justify-center text-xs font-bold transition-colors ${SET_TYPE_LABELS[set.setType].color}`}
                >
                  {set.setType === "normal" ? setIdx + 1 : SET_TYPE_LABELS[set.setType].short}
                </button>

                {/* Weight input */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => adjustValue(currentExercise.exercise_id, setIdx, "weight", -2.5)}
                    className="h-10 w-10 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors shrink-0"
                    disabled={set.completed}
                  >
                    <Minus className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={set.weight || ""}
                    onChange={(e) => updateSet(currentExercise.exercise_id, setIdx, "weight", parseFloat(e.target.value) || 0)}
                    disabled={set.completed}
                    className="w-full h-10 text-center text-lg font-bold text-foreground bg-muted/50 rounded-xl border-0 focus:ring-2 focus:ring-brand-300 disabled:opacity-60"
                    placeholder="0"
                  />
                  <button
                    onClick={() => adjustValue(currentExercise.exercise_id, setIdx, "weight", 2.5)}
                    className="h-10 w-10 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors shrink-0"
                    disabled={set.completed}
                  >
                    <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </div>

                {/* Reps input */}
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => adjustValue(currentExercise.exercise_id, setIdx, "reps", -1)}
                    className="h-10 w-10 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors shrink-0"
                    disabled={set.completed}
                  >
                    <Minus className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                  <input
                    type="number"
                    inputMode="numeric"
                    value={set.reps || ""}
                    onChange={(e) => updateSet(currentExercise.exercise_id, setIdx, "reps", parseInt(e.target.value) || 0)}
                    disabled={set.completed}
                    className="w-full h-10 text-center text-lg font-bold text-foreground bg-muted/50 rounded-xl border-0 focus:ring-2 focus:ring-brand-300 disabled:opacity-60"
                    placeholder="0"
                  />
                  <button
                    onClick={() => adjustValue(currentExercise.exercise_id, setIdx, "reps", 1)}
                    className="h-10 w-10 rounded-xl bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors shrink-0"
                    disabled={set.completed}
                  >
                    <Plus className="h-3.5 w-3.5 text-muted-foreground" />
                  </button>
                </div>

                {/* Complete button */}
                <button
                  onClick={() => {
                    if (set.completed) {
                      updateSet(currentExercise.exercise_id, setIdx, "completed", false);
                    } else {
                      completeSet(currentExercise.exercise_id, setIdx);
                    }
                  }}
                  className={`h-12 w-12 rounded-xl flex items-center justify-center transition-all ${
                    set.completed
                      ? "bg-brand-600 shadow-md shadow-brand-600/20"
                      : "bg-muted hover:bg-brand-100 dark:hover:bg-brand-900/30"
                  }`}
                >
                  <Check className={`h-5 w-5 ${set.completed ? "text-white stroke-[3]" : "text-muted-foreground"}`} />
                </button>
              </div>
            ))}

            {/* Add set button */}
            <button
              onClick={() => addSet(currentExercise.exercise_id)}
              className="w-full py-2.5 rounded-xl border-2 border-dashed border-border text-sm font-medium text-muted-foreground hover:text-brand-600 hover:border-brand-300 transition-all flex items-center justify-center gap-1"
            >
              <Plus className="h-4 w-4" /> Set hinzufügen
            </button>
          </div>
        ) : (
          /* Cardio exercise */
          <div className="flex flex-col items-center py-8">
            <div className="text-center mb-6">
              <Timer className="h-8 w-8 text-brand-600 dark:text-brand-400 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Dauer (Minuten)</p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => {
                  const sets = data?.sets || [];
                  if (sets[0]) updateSet(currentExercise.exercise_id, 0, "duration", Math.max(0, (sets[0].duration || 0) - 60));
                }}
                className="h-14 w-14 rounded-2xl bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors"
              >
                <Minus className="h-5 w-5 text-foreground" />
              </button>
              <div className="text-center">
                <span className="text-5xl font-black text-foreground">
                  {Math.round((data?.sets[0]?.duration || 0) / 60)}
                </span>
                <p className="text-xs text-muted-foreground mt-1">Min</p>
              </div>
              <button
                onClick={() => {
                  const sets = data?.sets || [];
                  if (sets[0]) updateSet(currentExercise.exercise_id, 0, "duration", (sets[0].duration || 0) + 60);
                }}
                className="h-14 w-14 rounded-2xl bg-muted hover:bg-muted/80 flex items-center justify-center transition-colors"
              >
                <Plus className="h-5 w-5 text-foreground" />
              </button>
            </div>
            <button
              onClick={() => {
                if (data?.sets[0]) {
                  updateSet(currentExercise.exercise_id, 0, "completed", !data.sets[0].completed);
                }
              }}
              className={`mt-8 px-8 py-3 rounded-2xl font-semibold text-sm transition-all ${
                data?.sets[0]?.completed
                  ? "bg-brand-600 text-white shadow-lg shadow-brand-600/20"
                  : "bg-muted text-muted-foreground hover:bg-brand-50 dark:hover:bg-brand-900/20"
              }`}
            >
              {data?.sets[0]?.completed ? "✓ Abgeschlossen" : "Als fertig markieren"}
            </button>
          </div>
        )}
      </div>

      {/* Rest Timer Quick Buttons */}
      {!restRunning && !isCardio && (
        <div className="px-5 py-2">
          <div className="flex items-center justify-center gap-2">
            {[60, 90, 120, 180].map((sec) => (
              <button
                key={sec}
                onClick={() => startRestTimer(sec)}
                className={`px-3 py-2 rounded-full text-xs font-medium transition-all border ${
                  selectedRestDuration === sec
                    ? "bg-brand-100 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 border-brand-200 dark:border-brand-700"
                    : "border-border text-muted-foreground hover:bg-brand-50 dark:hover:bg-brand-900/20 hover:text-brand-600 hover:border-brand-200"
                }`}
              >
                {sec >= 60 ? `${sec / 60}min` : `${sec}s`}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <div className="border-t border-border bg-background px-5 py-4 flex items-center justify-between gap-2">
        <button
          onClick={() => { if (currentIndex > 0) setCurrentIndex(currentIndex - 1); }}
          disabled={currentIndex === 0}
          className="h-12 w-12 rounded-full bg-muted flex items-center justify-center disabled:opacity-30 hover:bg-muted/80 transition-colors shrink-0"
        >
          <ChevronLeft className="h-5 w-5 text-foreground" />
        </button>

        {/* Skip exercise button */}
        {!isLast && (
          <button
            onClick={() => setCurrentIndex(currentIndex + 1)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
          >
            <SkipForward className="h-4 w-4" />
            Überspringen
          </button>
        )}

        {isLast ? (
          <Button
            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl h-12 font-semibold shadow-lg shadow-brand-600/20"
            disabled={completeMutation.isPending}
            onClick={() => completeMutation.mutate()}
          >
            <Check className="h-5 w-5 mr-2" />
            {completeMutation.isPending ? "Speichere..." : "Training abschliessen"}
          </Button>
        ) : (
          <Button
            onClick={() => setCurrentIndex(currentIndex + 1)}
            className="flex-1 bg-brand-600 hover:bg-brand-700 text-white rounded-2xl h-12 font-semibold shadow-lg shadow-brand-600/20"
          >
            Nächste Übung
            <ChevronRight className="h-4 w-4 ml-1" />
          </Button>
        )}

        <button
          onClick={() => { if (!isLast) setCurrentIndex(currentIndex + 1); }}
          disabled={isLast}
          className="h-12 w-12 rounded-full bg-muted flex items-center justify-center disabled:opacity-30 hover:bg-muted/80 transition-colors shrink-0"
        >
          <ChevronRight className="h-5 w-5 text-foreground" />
        </button>
      </div>

      {/* Abort Confirmation Dialog */}
      <Dialog open={showAbortDialog} onOpenChange={setShowAbortDialog}>
        <DialogContent className="rounded-2xl max-w-sm mx-auto">
          <DialogHeader>
            <DialogTitle>Training beenden?</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">
            Dein Fortschritt geht verloren. Möchtest du das Training wirklich abbrechen?
          </p>
          <div className="flex gap-3 mt-2">
            <Button
              variant="outline"
              className="flex-1 rounded-xl"
              onClick={() => setShowAbortDialog(false)}
            >
              Weitermachen
            </Button>
            <Button
              className="flex-1 rounded-xl bg-destructive hover:bg-destructive/90 text-destructive-foreground"
              onClick={() => router.push(`/customer/plans/${id}`)}
            >
              Abbrechen
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Alternatives dialog */}
      <Dialog open={showAlternatives} onOpenChange={setShowAlternatives}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg">Alternative Übungen</DialogTitle>
          </DialogHeader>
          {alternatives.length === 0 ? (
            <p className="text-sm text-muted-foreground py-4 text-center">Keine Alternativen gefunden.</p>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {alternatives.map((alt: any) => (
                <button
                  key={alt.exerciseId}
                  className="w-full text-left p-3 rounded-xl border border-border hover:bg-brand-50 dark:hover:bg-brand-900/20 hover:border-brand-200 transition-all"
                  onClick={() => setShowAlternatives(false)}
                >
                  <p className="font-semibold text-sm text-foreground">{alt.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge className={`text-xs rounded-lg ${getCategoryColor(alt.exerciseCategory)}`}>{alt.exerciseCategory}</Badge>
                    <span className="text-xs font-medium text-brand-600 dark:text-brand-400">{alt.matchPercentage}% Match</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Notes dialog */}
      <Dialog open={showNotes} onOpenChange={setShowNotes}>
        <DialogContent className="rounded-2xl">
          <DialogHeader>
            <DialogTitle className="text-lg">Notizen – {currentExercise.name}</DialogTitle>
          </DialogHeader>
          <textarea
            value={data?.notes || ""}
            onChange={(e) => updateNotes(currentExercise.exercise_id, e.target.value)}
            placeholder="Übungsnotizen eingeben..."
            className="w-full h-32 p-3 rounded-xl border border-border bg-background text-sm resize-none focus:ring-2 focus:ring-brand-300 focus:border-transparent"
          />
          <Button
            onClick={() => setShowNotes(false)}
            className="w-full bg-brand-600 hover:bg-brand-700 text-white rounded-xl"
          >
            Fertig
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}
