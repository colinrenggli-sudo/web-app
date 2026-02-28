"use client";

import { useState, useMemo } from "react";
import { useSession } from "next-auth/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Search, Plus, X, ChevronDown, ChevronUp, Dumbbell, MapPin } from "lucide-react";
import { getCategoryColor, EXERCISE_CATEGORIES } from "@/lib/constants";
import Link from "next/link";

export default function NewPlanPage() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;
  const router = useRouter();
  const queryClient = useQueryClient();

  const [step, setStep] = useState(1);
  const [planName, setPlanName] = useState("");
  const [locationId, setLocationId] = useState<string>("");
  const [selectedExercises, setSelectedExercises] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [muscleFilter, setMuscleFilter] = useState<string>("all");
  const [expandedExercise, setExpandedExercise] = useState<number | null>(null);

  const { data: locData } = useQuery({
    queryKey: ["locations"],
    queryFn: async () => {
      const res = await fetch("/api/locations");
      return res.json();
    },
  });

  const { data: muscleData } = useQuery({
    queryKey: ["muscles"],
    queryFn: async () => {
      const res = await fetch("/api/muscles");
      return res.json();
    },
  });

  const { data: exData, isLoading: exLoading } = useQuery({
    queryKey: ["exercises", locationId],
    queryFn: async () => {
      const url = locationId ? `/api/exercises?location_id=${locationId}` : "/api/exercises";
      const res = await fetch(url);
      return res.json();
    },
    enabled: step === 2,
  });

  const exercises = exData?.exercises || [];
  const locations = locData?.locations || [];
  const muscles = muscleData?.muscles || [];

  const filteredExercises = useMemo(() => {
    return exercises.filter((ex: any) => {
      const matchesSearch = !searchTerm || ex.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategory = categoryFilter === "all" || ex.exercise_category === categoryFilter;
      const matchesMuscle = muscleFilter === "all" || ex.primary_muscles.some((m: any) => String(m.muscle_id) === muscleFilter);
      const notSelected = !selectedExercises.some((s) => s.exercise_id === ex.exercise_id);
      return matchesSearch && matchesCategory && matchesMuscle && notSelected;
    });
  }, [exercises, searchTerm, categoryFilter, muscleFilter, selectedExercises]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/workoutplans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: planName,
          location_id: locationId || null,
          user_id: parseInt(userId),
          exercises: selectedExercises.map((ex) => ({
            exercise_id: ex.exercise_id,
            sets: ex.sets,
            reps: ex.reps,
            weight: ex.weight,
            duration: ex.duration,
          })),
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workoutplans"] });
      router.push("/customer/dashboard");
    },
  });

  const addExercise = (exercise: any) => {
    setSelectedExercises((prev) => [
      ...prev,
      {
        ...exercise,
        sets: exercise.exercise_category === "Cardio" ? 1 : 3,
        reps: exercise.exercise_category === "Cardio" ? 0 : 12,
        weight: 0,
        duration: exercise.exercise_category === "Cardio" ? 15 : 0,
      },
    ]);
  };

  const removeExercise = (exerciseId: number) => {
    setSelectedExercises((prev) => prev.filter((ex) => ex.exercise_id !== exerciseId));
  };

  const updateExercise = (exerciseId: number, field: string, value: number) => {
    setSelectedExercises((prev) =>
      prev.map((ex) => (ex.exercise_id === exerciseId ? { ...ex, [field]: value } : ex))
    );
  };

  const moveExercise = (index: number, direction: "up" | "down") => {
    const newArr = [...selectedExercises];
    const targetIdx = direction === "up" ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= newArr.length) return;
    [newArr[index], newArr[targetIdx]] = [newArr[targetIdx], newArr[index]];
    setSelectedExercises(newArr);
  };

  if (step === 1) {
    return (
      <div className="min-h-screen flex flex-col">
        <div className="px-5 pt-6">
          <div className="mb-6 flex items-center gap-3">
            <Link
              href="/customer/dashboard"
              className="h-9 w-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="h-4 w-4 text-gray-600" />
            </Link>
            <h1 className="text-xl font-bold text-gray-900">Neuer Trainingsplan</h1>
          </div>

          <div className="space-y-5">
            <div>
              <Label htmlFor="name" className="text-sm font-semibold text-gray-700">Planname</Label>
              <Input
                id="name"
                placeholder="z.B. Oberkörper, Beine, Ganzkörper..."
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                className="mt-2 rounded-xl border-gray-200 h-12"
              />
            </div>

            <div>
              <Label className="flex items-center gap-2 text-sm font-semibold text-gray-700">
                <MapPin className="h-4 w-4 text-violet-600" />
                Standort (optional)
              </Label>
              <Select value={locationId} onValueChange={setLocationId}>
                <SelectTrigger className="mt-2 rounded-xl border-gray-200 h-12">
                  <SelectValue placeholder="Kein Standort gewählt" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Kein Standort</SelectItem>
                  {locations.map((loc: any) => (
                    <SelectItem key={loc.location_id} value={String(loc.location_id)}>
                      {loc.location_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        <div className="mt-auto px-5 pb-8">
          <Button
            className="w-full bg-violet-600 hover:bg-violet-700 rounded-2xl h-14 text-base font-semibold shadow-lg shadow-violet-200"
            disabled={!planName.trim()}
            onClick={() => {
              if (locationId === "none") setLocationId("");
              setStep(2);
            }}
          >
            Weiter zu Übungen
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-40">
      <div className="px-5 pt-6 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <button
            onClick={() => setStep(1)}
            className="h-9 w-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="h-4 w-4 text-gray-600" />
          </button>
          <h1 className="text-xl font-bold text-gray-900">{planName}</h1>
        </div>
      </div>

      {/* Selected exercises */}
      {selectedExercises.length > 0 && (
        <div className="px-5 mb-6 animate-fade-in-up">
          <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">
            Ausgewählt ({selectedExercises.length})
          </h2>
          <div className="space-y-2">
            {selectedExercises.map((ex, idx) => (
              <Card key={ex.exercise_id} className="overflow-hidden border-0 shadow-sm rounded-2xl">
                <CardContent className="p-3">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col gap-0.5">
                      <button onClick={() => moveExercise(idx, "up")} disabled={idx === 0} className="text-gray-400 hover:text-violet-600 disabled:opacity-20 transition-colors">
                        <ChevronUp className="h-4 w-4" />
                      </button>
                      <button onClick={() => moveExercise(idx, "down")} disabled={idx === selectedExercises.length - 1} className="text-gray-400 hover:text-violet-600 disabled:opacity-20 transition-colors">
                        <ChevronDown className="h-4 w-4" />
                      </button>
                    </div>
                    <div
                      className="flex-1 min-w-0 cursor-pointer"
                      onClick={() => setExpandedExercise(expandedExercise === ex.exercise_id ? null : ex.exercise_id)}
                    >
                      <p className="font-semibold text-sm text-gray-900 truncate">{ex.name}</p>
                      <Badge className={`text-[10px] mt-0.5 rounded-lg border-0 ${getCategoryColor(ex.exercise_category)}`}>{ex.exercise_category}</Badge>
                    </div>
                    <button onClick={() => removeExercise(ex.exercise_id)} className="text-gray-300 hover:text-red-500 p-1 transition-colors">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {expandedExercise === ex.exercise_id && (
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {ex.exercise_category !== "Cardio" ? (
                        <>
                          <div>
                            <Label className="text-[10px] text-gray-400 uppercase">Sätze</Label>
                            <Input type="number" value={ex.sets} onChange={(e) => updateExercise(ex.exercise_id, "sets", parseInt(e.target.value) || 0)} className="h-9 text-sm rounded-xl mt-1" />
                          </div>
                          <div>
                            <Label className="text-[10px] text-gray-400 uppercase">Wdh.</Label>
                            <Input type="number" value={ex.reps} onChange={(e) => updateExercise(ex.exercise_id, "reps", parseInt(e.target.value) || 0)} className="h-9 text-sm rounded-xl mt-1" />
                          </div>
                          <div>
                            <Label className="text-[10px] text-gray-400 uppercase">Gewicht</Label>
                            <Input type="number" value={ex.weight} onChange={(e) => updateExercise(ex.exercise_id, "weight", parseFloat(e.target.value) || 0)} className="h-9 text-sm rounded-xl mt-1" />
                          </div>
                        </>
                      ) : (
                        <div className="col-span-3">
                          <Label className="text-[10px] text-gray-400 uppercase">Dauer (Min)</Label>
                          <Input type="number" value={ex.duration} onChange={(e) => updateExercise(ex.exercise_id, "duration", parseInt(e.target.value) || 0)} className="h-9 text-sm rounded-xl mt-1" />
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Exercise picker */}
      <div className="px-5">
        <h2 className="mb-3 text-xs font-bold text-gray-400 uppercase tracking-wider">Übungen hinzufügen</h2>

        <div className="mb-3 space-y-2">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Übung suchen..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 rounded-xl border-gray-200 h-11 bg-gray-50/80 focus:bg-white"
            />
          </div>
          <div className="flex gap-2">
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="flex-1 h-9 text-xs rounded-xl border-gray-200">
                <SelectValue placeholder="Kategorie" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Kategorien</SelectItem>
                {EXERCISE_CATEGORIES.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>{cat.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={muscleFilter} onValueChange={setMuscleFilter}>
              <SelectTrigger className="flex-1 h-9 text-xs rounded-xl border-gray-200">
                <SelectValue placeholder="Muskelgruppe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Alle Muskeln</SelectItem>
                {muscles.map((m: any) => (
                  <SelectItem key={m.muscle_id} value={String(m.muscle_id)}>{m.muscle_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {exLoading ? (
          <p className="text-center text-sm text-gray-400 py-4">Laden...</p>
        ) : (
          <div className="space-y-1.5 stagger-children">
            {filteredExercises.map((ex: any) => (
              <button
                key={ex.exercise_id}
                onClick={() => addExercise(ex)}
                className="flex w-full items-center gap-3 rounded-2xl border border-gray-100 p-3 text-left hover:bg-violet-50 hover:border-violet-200 transition-all"
              >
                <div className="h-10 w-10 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                  {ex.image_path ? (
                    <img src={ex.image_path} alt={ex.name} className="h-10 w-10 object-cover" onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
                  ) : (
                    <Dumbbell className="h-4 w-4 text-gray-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-gray-900 truncate">{ex.name}</p>
                  <div className="flex items-center gap-1.5 mt-0.5">
                    <Badge className={`text-[10px] rounded-lg border-0 ${getCategoryColor(ex.exercise_category)}`}>{ex.exercise_category}</Badge>
                    {ex.primary_muscles.slice(0, 2).map((m: any) => (
                      <span key={m.muscle_id} className="text-[10px] text-gray-400">{m.muscle_name}</span>
                    ))}
                  </div>
                </div>
                <Plus className="h-4 w-4 text-violet-500 shrink-0" />
              </button>
            ))}
            {filteredExercises.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-6">Keine Übungen gefunden.</p>
            )}
          </div>
        )}
      </div>

      {/* Save button */}
      {selectedExercises.length > 0 && (
        <div className="fixed bottom-20 left-0 right-0 px-5 pb-4">
          <Button
            className="w-full bg-violet-600 hover:bg-violet-700 rounded-2xl h-14 text-base font-semibold shadow-lg shadow-violet-200"
            size="lg"
            disabled={saveMutation.isPending}
            onClick={() => saveMutation.mutate()}
          >
            {saveMutation.isPending ? "Speichere..." : `Plan speichern (${selectedExercises.length} Übungen)`}
          </Button>
        </div>
      )}
    </div>
  );
}
