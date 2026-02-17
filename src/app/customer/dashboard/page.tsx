"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Play,
  Dumbbell,
  ChevronRight,
  Flame,
  Clock,
  Check,
} from "lucide-react";
import { signOut } from "next-auth/react";

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

export default function CustomerDashboard() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const { data, isLoading } = useQuery({
    queryKey: ["workoutplans", userId],
    queryFn: async () => {
      const res = await fetch(`/api/workoutplans?user_id=${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  const { data: progressData } = useQuery({
    queryKey: ["progress", userId],
    queryFn: async () => {
      const res = await fetch(`/api/progress?user_id=${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  const plans = data?.plans || [];
  const stats = progressData?.stats;
  const streak = stats?.totalWorkouts || 0;

  // Simulated weekly status (would come from API in production)
  const today = new Date().getDay();
  const weekStatus = WEEKDAYS.map((_, i) => {
    if (i < (today === 0 ? 6 : today - 1)) {
      return i % 3 === 0 ? "done" : "missed";
    }
    if (i === (today === 0 ? 6 : today - 1)) return "today";
    return "upcoming";
  });

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-gray-900 tracking-tight">
            DeinLogo
          </h2>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: "/login" })}
          className="h-9 w-9 rounded-full bg-gradient-to-br from-violet-500 to-violet-600 flex items-center justify-center text-white text-sm font-semibold shadow-sm"
        >
          {session?.user?.name?.charAt(0)?.toUpperCase() || "U"}
        </button>
      </div>

      {/* Streak Counter */}
      <div className="px-5 mb-6 animate-fade-in-up">
        <div className="text-center py-6">
          <div className="inline-flex items-center justify-center mb-2">
            <span className="text-7xl font-black text-gray-900 tracking-tighter">
              {streak}
            </span>
          </div>
          <p className="text-base font-medium text-gray-600">
            Tage Fitness Training in Folge!
          </p>
        </div>
      </div>

      {/* Weekly Calendar */}
      <div className="px-5 mb-6 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
        <div className="flex justify-between items-center gap-1.5">
          {WEEKDAYS.map((day, i) => {
            const status = weekStatus[i];
            return (
              <div key={day} className="flex flex-col items-center gap-1.5">
                <span className="text-xs font-medium text-gray-400">{day}</span>
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${status === "done"
                      ? "bg-violet-600 text-white shadow-sm"
                      : status === "today"
                        ? "bg-violet-100 text-violet-600 ring-2 ring-violet-600 ring-offset-1"
                        : status === "missed"
                          ? "bg-gray-100 text-gray-300"
                          : "bg-gray-50 text-gray-300"
                    }`}
                >
                  {status === "done" ? (
                    <Check className="h-4 w-4 stroke-[3]" />
                  ) : (
                    <span className="text-sm font-semibold">{i + 1}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-center text-sm text-gray-500 mt-3">
          {stats?.totalWorkouts || 0}/3 der Trainings für diese Woche abgeschlossen!
        </p>
      </div>

      {/* Today's Training */}
      <div className="px-5 mb-6 animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
        <h3 className="text-lg font-bold text-gray-900 mb-3">
          Heutiges Training
        </h3>
        {isLoading ? (
          <Skeleton className="h-32 w-full rounded-2xl" />
        ) : plans.length > 0 ? (
          <Link href={`/customer/plans/${plans[0].workoutplan_id}/session`}>
            <Card className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-all duration-300 rounded-2xl">
              <CardContent className="p-0">
                <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 p-5 flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center shrink-0">
                    <Dumbbell className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-white text-base truncate">
                      {plans[0].name}
                    </h4>
                    <p className="text-sm text-gray-300 mt-0.5">
                      {plans[0].exercise_count} Übungen
                      {plans[0].location_name && ` · ${plans[0].location_name}`}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-white/60 shrink-0" />
                </div>
                <div className="bg-violet-600 hover:bg-violet-700 transition-colors py-3 text-center">
                  <span className="text-white font-semibold text-sm flex items-center justify-center gap-2">
                    <Play className="h-4 w-4" />
                    Zum Training
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ) : (
          <Card className="border-2 border-dashed border-gray-200 rounded-2xl">
            <CardContent className="py-8 text-center">
              <Dumbbell className="mx-auto mb-2 h-8 w-8 text-gray-300" />
              <p className="text-gray-500">Noch kein Training geplant</p>
              <Link
                href="/customer/plans/new"
                className="text-violet-600 font-semibold text-sm mt-1 inline-block"
              >
                Erstelle deinen ersten Plan →
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* My Plans */}
      <div className="px-5 animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-gray-900">Deine Trainings</h3>
          <Link
            href="/customer/plans/new"
            className="text-sm font-semibold text-violet-600 hover:text-violet-700"
          >
            + Neu
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-2xl" />
            ))}
          </div>
        ) : plans.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-4">
            Keine Trainingspläne vorhanden.
          </p>
        ) : (
          <div className="space-y-2.5 stagger-children">
            {plans.map((plan: any) => (
              <Card
                key={plan.workoutplan_id}
                className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-200 rounded-2xl"
              >
                <CardContent className="p-0">
                  <div className="flex items-center">
                    <Link
                      href={`/customer/plans/${plan.workoutplan_id}`}
                      className="flex-1 p-4 hover:bg-gray-50/80 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-violet-50 flex items-center justify-center shrink-0">
                          <Dumbbell className="h-5 w-5 text-violet-600" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-gray-900 text-sm">
                            {plan.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-gray-400 flex items-center gap-1">
                              <Dumbbell className="h-3 w-3" />
                              {plan.exercise_count} Übungen
                            </span>
                            {plan.location_name && (
                              <span className="text-xs text-gray-400">
                                · {plan.location_name}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-gray-300 shrink-0" />
                      </div>
                    </Link>
                    <Link
                      href={`/customer/plans/${plan.workoutplan_id}/session`}
                      className="border-l border-gray-100 p-4 hover:bg-violet-50 transition-colors"
                    >
                      <Play className="h-5 w-5 text-violet-600" />
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
