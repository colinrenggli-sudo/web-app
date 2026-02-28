"use client";

import { useSession } from "next-auth/react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Play,
  Dumbbell,
  ChevronRight,
  Check,
} from "lucide-react";

const WEEKDAYS = ["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"];

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Guten Morgen";
  if (hour < 18) return "Guten Tag";
  return "Guten Abend";
}

function getWeekDates(): number[] {
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0=Sun, 1=Mon, ..., 6=Sat
  // Monday-based: Mo=0 ... So=6
  const mondayOffset = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;
  const monday = new Date(now);
  monday.setDate(now.getDate() + mondayOffset);
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    return d.getDate();
  });
}

export default function CustomerDashboard() {
  const { data: session } = useSession();
  const router = useRouter();
  const userId = (session?.user as any)?.id;
  const firstname = (session?.user?.name || "").split(" ")[0] || "";

  const { data: userData } = useQuery({
    queryKey: ["customer", userId],
    queryFn: async () => {
      const res = await fetch(`/api/customers/${userId}`);
      return res.json();
    },
    enabled: !!userId,
  });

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
  const weeklyTrainingGoal = userData?.customer?.weeklyTrainingGoal || 3;

  const streak = stats?.streak || 0;
  const weeklyWorkoutDays: number[] = stats?.weeklyWorkoutDays || [];
  const weekWorkoutCount = stats?.weekWorkoutCount || 0;

  // Sort plans by lastUsed ascending (oldest first = most likely next to train)
  const sortedPlans = [...plans].sort((a: any, b: any) => {
    if (!a.last_used && !b.last_used) return 0;
    if (!a.last_used) return -1;
    if (!b.last_used) return 1;
    return new Date(a.last_used).getTime() - new Date(b.last_used).getTime();
  });
  const todayPlan = sortedPlans[0];

  // Weekly calendar with real day-of-month numbers
  const weekDates = getWeekDates();
  const today = new Date().getDate();
  const todayDayIdx = (() => {
    const d = new Date().getDay();
    return d === 0 ? 6 : d - 1; // Mo=0 ... So=6
  })();

  const weekStatus = WEEKDAYS.map((_, i) => {
    if (weeklyWorkoutDays.includes(i)) return "done";
    if (i === todayDayIdx) return "today";
    if (i < todayDayIdx) return "missed";
    return "upcoming";
  });

  const greeting = getGreeting();

  return (
    <div className="pb-24 bg-background min-h-screen">
      {/* Header */}
      <div className="px-5 pt-6 pb-4 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground font-medium">GymLink</p>
          <h2 className="text-lg font-bold text-foreground tracking-tight leading-tight">
            {greeting}{firstname ? `, ${firstname}` : ""}!
          </h2>
        </div>
        <button
          onClick={() => router.push("/customer/profile")}
          className="h-10 w-10 rounded-full bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center text-white text-sm font-bold shadow-sm"
        >
          {(session?.user?.name || "U").charAt(0).toUpperCase()}
        </button>
      </div>

      {/* Streak Counter */}
      <div className="px-5 mb-5">
        <div className="text-center py-4">
          <div className="inline-flex items-center justify-center mb-1">
            <span className="text-7xl font-black text-foreground tracking-tighter">
              {streak}
            </span>
          </div>
          <p className="text-sm font-medium text-muted-foreground">
            Tage Fitness Training in Folge
          </p>
        </div>
      </div>

      {/* Weekly Calendar */}
      <div className="px-5 mb-6">
        <div className="flex justify-between items-center gap-1">
          {WEEKDAYS.map((day, i) => {
            const status = weekStatus[i];
            const dateNum = weekDates[i];
            return (
              <div key={day} className="flex flex-col items-center gap-1.5">
                <span className="text-xs font-medium text-muted-foreground">{day}</span>
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    status === "done"
                      ? "bg-brand-600 text-white shadow-sm"
                      : status === "today"
                        ? "bg-brand-50 dark:bg-brand-900/30 text-brand-600 dark:text-brand-400 ring-2 ring-brand-600 dark:ring-brand-400 ring-offset-1"
                        : status === "missed"
                          ? "bg-muted text-muted-foreground/40"
                          : "bg-muted/50 text-muted-foreground/30"
                  }`}
                >
                  {status === "done" ? (
                    <Check className="h-4 w-4 stroke-[3]" />
                  ) : (
                    <span className="text-xs font-semibold">{dateNum}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-center text-sm text-muted-foreground mt-3">
          {weekWorkoutCount}/{weeklyTrainingGoal} Trainings diese Woche abgeschlossen
        </p>
      </div>

      {/* Today's Training */}
      <div className="px-5 mb-6">
        <h3 className="text-lg font-bold text-foreground mb-3">Heutiges Training</h3>
        {isLoading ? (
          <Skeleton className="h-32 w-full rounded-2xl" />
        ) : todayPlan ? (
          <Link href={`/customer/plans/${todayPlan.workoutplan_id}/session`}>
            <Card className="overflow-hidden border-0 shadow-md hover:shadow-lg transition-all duration-300 rounded-2xl bg-white dark:bg-card">
              <CardContent className="p-0">
                <div className="relative bg-gradient-to-br from-gray-800 to-gray-900 dark:from-gray-900 dark:to-black p-5 flex items-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-white/10 backdrop-blur flex items-center justify-center shrink-0">
                    <Dumbbell className="h-8 w-8 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-white text-base truncate">
                      {todayPlan.name}
                    </h4>
                    <p className="text-sm text-gray-300 mt-0.5">
                      {todayPlan.exercise_count} Übungen
                      {todayPlan.location_name && ` · ${todayPlan.location_name}`}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-white/60 shrink-0" />
                </div>
                <div className="bg-brand-600 hover:bg-brand-700 transition-colors py-3 text-center">
                  <span className="text-white font-semibold text-sm flex items-center justify-center gap-2">
                    <Play className="h-4 w-4" />
                    Zum Training
                  </span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ) : (
          <Card className="border-2 border-dashed border-border rounded-2xl bg-transparent">
            <CardContent className="py-8 text-center">
              <Dumbbell className="mx-auto mb-2 h-8 w-8 text-muted-foreground/30" />
              <p className="text-muted-foreground">Noch kein Training geplant</p>
              <Link
                href="/customer/plans/new"
                className="text-brand-600 dark:text-brand-400 font-semibold text-sm mt-1 inline-block"
              >
                Erstelle deinen ersten Plan
              </Link>
            </CardContent>
          </Card>
        )}
      </div>

      {/* My Plans */}
      <div className="px-5">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-lg font-bold text-foreground">Deine Trainings</h3>
          <Link
            href="/customer/plans/new"
            className="text-sm font-semibold text-brand-600 dark:text-brand-400 hover:opacity-80"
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
          <p className="text-center text-sm text-muted-foreground py-4">
            Keine Trainingspläne vorhanden.
          </p>
        ) : (
          <div className="space-y-2.5">
            {plans.map((plan: any) => (
              <Card
                key={plan.workoutplan_id}
                className="overflow-hidden border-0 shadow-sm hover:shadow-md transition-all duration-200 rounded-2xl bg-white dark:bg-card"
              >
                <CardContent className="p-0">
                  <div className="flex items-center">
                    <Link
                      href={`/customer/plans/${plan.workoutplan_id}`}
                      className="flex-1 p-4 hover:bg-muted/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="h-11 w-11 rounded-xl bg-brand-50 dark:bg-brand-900/20 flex items-center justify-center shrink-0">
                          <Dumbbell className="h-5 w-5 text-brand-600 dark:text-brand-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-foreground text-sm truncate">
                            {plan.name}
                          </h4>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-muted-foreground">
                              {plan.exercise_count} Übungen
                            </span>
                            {plan.location_name && (
                              <span className="text-xs text-muted-foreground">
                                · {plan.location_name}
                              </span>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 text-muted-foreground/40 shrink-0" />
                      </div>
                    </Link>
                    <Link
                      href={`/customer/plans/${plan.workoutplan_id}/session`}
                      className="border-l border-border/50 p-4 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition-colors"
                    >
                      <Play className="h-5 w-5 text-brand-600 dark:text-brand-400" />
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
