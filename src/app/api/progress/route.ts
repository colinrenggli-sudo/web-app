import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const userId = parseInt(searchParams.get("user_id") || (session.user as any).id);

  try {
    // Completed workouts with exercises and sets
    const completedWorkouts = await prisma.completedWorkout.findMany({
      where: { userId },
      include: {
        workoutPlan: true,
        exercises: {
          include: {
            exercise: { include: { muscles: { include: { muscle: true } } } },
            sets: { orderBy: { setNumber: "asc" } },
          },
        },
      },
      orderBy: { completedAt: "desc" },
      take: 100,
    }) as any[];

    const totalWorkouts = await prisma.completedWorkout.count({ where: { userId } });
    const totalDuration = await prisma.completedWorkout.aggregate({
      where: { userId },
      _sum: { durationMin: true },
    });

    // Calculate real streak (consecutive days with workouts)
    let streak = 0;
    if (completedWorkouts.length > 0) {
      const workoutDates = [...new Set(
        completedWorkouts.map((w) => {
          const d = new Date(w.completedAt);
          return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
        })
      )].sort().reverse();

      const today = new Date();
      const todayKey = `${today.getFullYear()}-${today.getMonth()}-${today.getDate()}`;
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth()}-${yesterday.getDate()}`;

      // Streak starts from today or yesterday
      if (workoutDates[0] === todayKey || workoutDates[0] === yesterdayKey) {
        streak = 1;
        for (let i = 1; i < workoutDates.length; i++) {
          // Check if previous date is consecutive
          const parts = workoutDates[i - 1].split("-").map(Number);
          const prevDate = new Date(parts[0], parts[1], parts[2]);
          prevDate.setDate(prevDate.getDate() - 1);
          const expectedKey = `${prevDate.getFullYear()}-${prevDate.getMonth()}-${prevDate.getDate()}`;
          if (workoutDates[i] === expectedKey) {
            streak++;
          } else {
            break;
          }
        }
      }
    }

    // Weekly workout data (current week, Mon-Sun)
    const now = new Date();
    const dayOfWeek = (now.getDay() + 6) % 7; // Mon=0, Sun=6
    const mondayThisWeek = new Date(now);
    mondayThisWeek.setDate(now.getDate() - dayOfWeek);
    mondayThisWeek.setHours(0, 0, 0, 0);

    const weekWorkouts = completedWorkouts.filter((w) => {
      return new Date(w.completedAt) >= mondayThisWeek;
    });
    const weekDays = weekWorkouts.map((w) => (new Date(w.completedAt).getDay() + 6) % 7);

    // 1RM progression per exercise (Epley formula: weight * (1 + reps/30))
    const exerciseProgress: Record<string, {
      exerciseId: number;
      name: string;
      entries: { date: string; estimated1RM: number; bestWeight: number; bestReps: number }[];
    }> = {};

    for (const workout of completedWorkouts) {
      for (const ex of workout.exercises) {
        const key = String(ex.exerciseId);
        if (!exerciseProgress[key]) {
          exerciseProgress[key] = {
            exerciseId: ex.exerciseId,
            name: ex.exercise.name,
            entries: [],
          };
        }

        // Find best set in this workout for this exercise
        let best1RM = 0;
        let bestWeight = 0;
        let bestReps = 0;

        if (ex.sets.length > 0) {
          for (const set of ex.sets) {
            if (set.weight && set.reps && set.setType !== "warmup") {
              const e1rm = set.weight * (1 + set.reps / 30);
              if (e1rm > best1RM) {
                best1RM = e1rm;
                bestWeight = set.weight;
                bestReps = set.reps;
              }
            }
          }
        } else if (ex.weightUsed && ex.weightUsed > 0) {
          // Fallback to legacy data
          const reps = ex.repsCompleted || 10;
          best1RM = ex.weightUsed * (1 + reps / 30);
          bestWeight = ex.weightUsed;
          bestReps = reps;
        }

        if (best1RM > 0) {
          exerciseProgress[key].entries.push({
            date: workout.completedAt.toISOString(),
            estimated1RM: Math.round(best1RM * 10) / 10,
            bestWeight,
            bestReps,
          });
        }
      }
    }

    // Sort entries by date ascending
    for (const key in exerciseProgress) {
      exerciseProgress[key].entries.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    }

    // Personal Records (best estimated 1RM per exercise)
    const personalRecords: { exerciseId: number; name: string; weight: number; reps: number; estimated1RM: number; date: string }[] = [];
    for (const key in exerciseProgress) {
      const entries = exerciseProgress[key].entries;
      if (entries.length > 0) {
        const best = entries.reduce((a, b) => a.estimated1RM > b.estimated1RM ? a : b);
        personalRecords.push({
          exerciseId: exerciseProgress[key].exerciseId,
          name: exerciseProgress[key].name,
          weight: best.bestWeight,
          reps: best.bestReps,
          estimated1RM: best.estimated1RM,
          date: best.date,
        });
      }
    }

    // Body measurements
    const bodyMeasurements = await prisma.bodyMeasurement.findMany({
      where: { userId },
      orderBy: { date: "desc" },
    });

    const measurementsByType: Record<string, { value: number; date: string; unit: string }[]> = {};
    for (const m of bodyMeasurements) {
      if (!measurementsByType[m.type]) measurementsByType[m.type] = [];
      measurementsByType[m.type].push({
        value: m.value,
        date: m.date.toISOString(),
        unit: m.unit,
      });
    }

    // Volume per week (last 8 weeks)
    const weeklyVolume: { week: string; volume: number }[] = [];
    for (let w = 7; w >= 0; w--) {
      const weekStart = new Date(now);
      weekStart.setDate(now.getDate() - now.getDay() + 1 - w * 7);
      weekStart.setHours(0, 0, 0, 0);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 7);

      const weekWorkoutsFiltered = completedWorkouts.filter((cw) => {
        const d = new Date(cw.completedAt);
        return d >= weekStart && d < weekEnd;
      });

      const vol = weekWorkoutsFiltered.reduce((sum, cw) => sum + (cw.totalVolume || 0), 0);
      const label = `${weekStart.getDate()}.${weekStart.getMonth() + 1}`;
      weeklyVolume.push({ week: label, volume: Math.round(vol) });
    }

    return NextResponse.json({
      status: "success",
      stats: {
        totalWorkouts,
        totalDurationMin: totalDuration._sum.durationMin || 0,
        lastWorkout: completedWorkouts[0]?.completedAt?.toISOString() ?? null,
        streak,
        weeklyWorkoutDays: weekDays,
        weekWorkoutCount: weekWorkouts.length,
      },
      recentWorkouts: completedWorkouts.slice(0, 20).map((w) => ({
        id: w.id,
        plan_name: w.workoutPlan.name,
        completed_at: w.completedAt.toISOString(),
        duration_min: w.durationMin,
        total_volume: w.totalVolume,
        exercise_count: w.exercises.length,
      })),
      exerciseProgress,
      personalRecords,
      bodyMeasurements: measurementsByType,
      weeklyVolume,
    });
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
  }
}
