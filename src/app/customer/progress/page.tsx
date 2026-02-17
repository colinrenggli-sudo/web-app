"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Trophy, TrendingDown, Ruler, Scale, ChevronLeft, ChevronRight } from "lucide-react";

const MONTH_NAMES = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

export default function ProgressPage() {
  const { data: session } = useSession();
  const userId = (session?.user as any)?.id;

  const { data, isLoading } = useQuery({
    queryKey: ["progress", userId],
    queryFn: async () => {
      const res = await fetch(`/api/progress?user_id=${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

  const stats = data?.stats;
  const recentWorkouts = data?.recentWorkouts || [];

  const now = new Date();
  const monthName = MONTH_NAMES[now.getMonth()];
  const year = now.getFullYear();

  // Generate calendar grid for current month
  const daysInMonth = new Date(year, now.getMonth() + 1, 0).getDate();
  const firstDayOfWeek = (new Date(year, now.getMonth(), 1).getDay() + 6) % 7; // Mon=0
  const calendarDays: (number | null)[] = [];
  for (let i = 0; i < firstDayOfWeek; i++) calendarDays.push(null);
  for (let d = 1; d <= daysInMonth; d++) calendarDays.push(d);

  // Mock training days (in production from API)
  const trainingDays = new Set(
    recentWorkouts
      .map((w: any) => new Date(w.completed_at).getDate())
  );

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="px-5 pt-6 pb-2">
        <h2 className="text-lg font-bold text-gray-900 tracking-tight">DeinLogo</h2>
      </div>

      {isLoading ? (
        <div className="px-5 py-4 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4].map((i) => <Skeleton key={i} className="h-28 rounded-2xl" />)}
          </div>
          <Skeleton className="h-64 rounded-2xl" />
        </div>
      ) : !stats ? (
        <div className="px-5 py-8">
          <Card className="border-0 shadow-sm rounded-2xl">
            <CardContent className="py-10 text-center">
              <Trophy className="mx-auto mb-3 h-10 w-10 text-gray-300" />
              <p className="font-medium text-gray-500">Noch keine Workouts absolviert.</p>
              <p className="text-sm text-gray-400 mt-1">Starte dein erstes Training!</p>
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          {/* Stats Grid */}
          <div className="px-5 py-3 animate-fade-in-up">
            <div className="grid grid-cols-2 gap-3">
              {/* Body Weight */}
              <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-8 w-8 rounded-lg bg-violet-50 flex items-center justify-center">
                      <Scale className="h-4 w-4 text-violet-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-400">Körpergewicht</span>
                  </div>
                  <p className="text-xs text-gray-400">letzte 3 Monate</p>
                  {/* Graph placeholder */}
                  <div className="mt-2 h-12 bg-gradient-to-r from-violet-100 to-violet-50 rounded-lg flex items-end px-1 gap-0.5">
                    {[40, 55, 45, 60, 50, 65, 55, 70, 60, 50].map((h, i) => (
                      <div key={i} className="flex-1 bg-violet-400 rounded-t" style={{ height: `${h}%` }} />
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Current Weight */}
              <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs font-medium text-gray-400">Momentangewicht</span>
                  </div>
                  <p className="text-4xl font-black text-gray-900 mt-2">75</p>
                  <p className="text-xs text-gray-400 mt-1">kg</p>
                </CardContent>
              </Card>

              {/* Body Fat */}
              <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-8 w-8 rounded-lg bg-green-50 flex items-center justify-center">
                      <TrendingDown className="h-4 w-4 text-green-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-400">Körperfett</span>
                  </div>
                  <p className="text-xs text-gray-400">letzte 2 Monate</p>
                  <p className="text-3xl font-black text-green-600 mt-2">-3%</p>
                </CardContent>
              </Card>

              {/* Waist */}
              <Card className="border-0 shadow-sm rounded-2xl overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <div className="h-8 w-8 rounded-lg bg-blue-50 flex items-center justify-center">
                      <Ruler className="h-4 w-4 text-blue-600" />
                    </div>
                    <span className="text-xs font-medium text-gray-400">Bauchumfang</span>
                  </div>
                  <p className="text-xs text-gray-400">letzte 3 Monate</p>
                  <p className="text-3xl font-black text-blue-600 mt-2">-6cm</p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Calendar */}
          <div className="px-5 py-4 animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            <div className="flex items-center justify-between mb-3">
              <button className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                <ChevronLeft className="h-4 w-4 text-gray-500" />
              </button>
              <div className="text-center">
                <h3 className="font-bold text-gray-900">{monthName} {year}</h3>
                <p className="text-xs text-gray-400">Trainingstage</p>
              </div>
              <button className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center">
                <ChevronRight className="h-4 w-4 text-gray-500" />
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1">
              {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((d) => (
                <div key={d} className="text-center text-[10px] font-medium text-gray-400 py-1">
                  {d}
                </div>
              ))}
              {calendarDays.map((day, i) => (
                <div key={i} className="flex justify-center">
                  {day ? (
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium transition-all ${trainingDays.has(day)
                        ? "bg-violet-600 text-white shadow-sm"
                        : day === now.getDate()
                          ? "bg-violet-100 text-violet-600 ring-2 ring-violet-500 ring-offset-1"
                          : "text-gray-700 hover:bg-gray-50"
                        }`}
                    >
                      {day}
                    </div>
                  ) : (
                    <div className="w-8 h-8" />
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Workouts */}
          {recentWorkouts.length > 0 && (
            <div className="px-5 py-3 animate-fade-in-up" style={{ animationDelay: "0.15s" }}>
              <h3 className="font-bold text-gray-900 mb-3">Letzte Workouts</h3>
              <div className="space-y-2 stagger-children">
                {recentWorkouts.map((w: any) => (
                  <Card key={w.id} className="border-0 shadow-sm rounded-2xl">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 text-sm">{w.plan_name}</h4>
                          <p className="text-xs text-gray-400 mt-0.5">
                            {new Date(w.completed_at).toLocaleDateString("de-DE", {
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-semibold text-violet-600">{w.exercise_count} Übungen</p>
                          {w.duration_min && (
                            <p className="text-xs text-gray-400">{w.duration_min} Min</p>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
