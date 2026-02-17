"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Play, Trash2, MapPin, Check, Dumbbell } from "lucide-react";
import { getCategoryColor } from "@/lib/constants";

export default function PlanDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["workoutplan", id],
    queryFn: async () => {
      const res = await fetch(`/api/workoutplans/${id}`);
      return res.json();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/workoutplans/${id}`, { method: "DELETE" });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workoutplans"] });
      router.push("/customer/dashboard");
    },
  });

  const plan = data?.plan;

  if (isLoading) {
    return (
      <div className="px-5 py-6 space-y-4">
        <Skeleton className="h-8 w-48 rounded-xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <Skeleton className="h-28 w-full rounded-2xl" />
      </div>
    );
  }

  if (!plan) {
    return (
      <div className="px-5 py-6">
        <p className="text-center text-gray-400">Plan nicht gefunden.</p>
        <Link
          href="/customer/dashboard"
          className="mt-4 block text-center text-sm text-violet-600 font-semibold"
        >
          Zurück zum Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-4">
        <div className="flex items-center gap-3 mb-1">
          <Link
            href="/customer/dashboard"
            className="h-9 w-9 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="h-4 w-4 text-gray-600" />
          </Link>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-gray-900">{plan.name}</h1>
            <div className="flex items-center gap-2 mt-0.5">
              {plan.location_name && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {plan.location_name}
                </span>
              )}
              <span className="text-xs text-gray-400">
                {plan.exercises.length} Übungen
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Start Button */}
      <div className="px-5 mb-5 animate-fade-in-up">
        <Link href={`/customer/plans/${id}/session`}>
          <Button
            className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl h-14 text-base font-semibold shadow-lg shadow-violet-200"
            size="lg"
          >
            <Play className="h-5 w-5 mr-2" />
            Training starten
          </Button>
        </Link>
      </div>

      {/* Exercise List */}
      <div className="px-5 stagger-children">
        {plan.exercises.map((ex: any, idx: number) => (
          <Card
            key={ex.id}
            className="mb-3 overflow-hidden border-0 shadow-sm rounded-2xl"
          >
            <CardContent className="p-0">
              <div className="flex items-center gap-3 p-4">
                {/* Exercise image placeholder */}
                <div className="h-14 w-14 rounded-xl bg-gray-100 flex items-center justify-center shrink-0 overflow-hidden">
                  <Dumbbell className="h-6 w-6 text-gray-400" />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="min-w-0">
                      <h3 className="font-semibold text-gray-900 text-sm truncate">
                        {ex.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-1">
                        {ex.exercise_category === "Cardio" ? (
                          <span className="text-xs text-gray-500">
                            ⏱ {ex.duration} Min
                          </span>
                        ) : (
                          <>
                            <span className="text-xs text-gray-500">
                              {ex.weight > 0 ? `${ex.weight} kg` : ""}
                            </span>
                            <span className="text-xs text-gray-400">
                              {ex.reps} Wdh.
                            </span>
                            <span className="text-xs text-gray-400">
                              {ex.sets} Sätze
                            </span>
                          </>
                        )}
                      </div>
                    </div>
                    {/* Checkmark circle */}
                    <div className="h-8 w-8 rounded-full border-2 border-gray-200 flex items-center justify-center shrink-0 ml-2">
                      <Check className="h-4 w-4 text-gray-300" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Footer Actions */}
      <div className="px-5 mt-4">
        <Link href={`/customer/plans/${id}/session`}>
          <Button
            className="w-full bg-violet-600 hover:bg-violet-700 text-white rounded-2xl h-12 font-semibold mb-3"
          >
            Training abschliessen
          </Button>
        </Link>
        <Button
          variant="ghost"
          className="w-full text-red-500 hover:text-red-600 hover:bg-red-50 rounded-2xl"
          disabled={deleteMutation.isPending}
          onClick={() => {
            if (confirm("Willst du diesen Plan wirklich löschen?")) {
              deleteMutation.mutate();
            }
          }}
        >
          <Trash2 className="h-4 w-4 mr-2" />
          {deleteMutation.isPending ? "Lösche..." : "Plan löschen"}
        </Button>
      </div>
    </div>
  );
}
