import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const userId = parseInt(searchParams.get("user_id") || (session.user as any).id);

  try {
    const completedWorkouts = await prisma.completedWorkout.findMany({
      where: { userId },
      include: {
        workoutPlan: true,
        exercises: {
          include: { exercise: true },
        },
      },
      orderBy: { completedAt: "desc" },
      take: 50,
    });

    const totalWorkouts = await prisma.completedWorkout.count({ where: { userId } });
    const totalDuration = await prisma.completedWorkout.aggregate({
      where: { userId },
      _sum: { durationMin: true },
    });

    // Get weight progress per exercise
    const weightProgress: Record<string, { name: string; entries: { date: string; weight: number }[] }> = {};

    for (const workout of completedWorkouts) {
      for (const ex of workout.exercises) {
        if (ex.weightUsed && ex.weightUsed > 0) {
          const key = String(ex.exerciseId);
          if (!weightProgress[key]) {
            weightProgress[key] = { name: ex.exercise.name, entries: [] };
          }
          weightProgress[key].entries.push({
            date: workout.completedAt.toISOString(),
            weight: ex.weightUsed,
          });
        }
      }
    }

    return NextResponse.json({
      status: "success",
      stats: {
        totalWorkouts,
        totalDurationMin: totalDuration._sum.durationMin || 0,
        lastWorkout: completedWorkouts[0]?.completedAt?.toISOString() ?? null,
      },
      recentWorkouts: completedWorkouts.map((w) => ({
        id: w.id,
        plan_name: w.workoutPlan.name,
        completed_at: w.completedAt.toISOString(),
        duration_min: w.durationMin,
        exercise_count: w.exercises.length,
      })),
      weightProgress,
    });
  } catch (error) {
    console.error("Error fetching progress:", error);
    return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
  }
}
