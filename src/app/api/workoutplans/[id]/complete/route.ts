import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const { id } = await params;
  const userId = parseInt((session.user as any).id);

  try {
    const body = await req.json();
    const { exercises, durationMin, notes } = body;

    // Create completed workout record
    const completed = await prisma.completedWorkout.create({
      data: {
        userId,
        workoutPlanId: parseInt(id),
        durationMin: durationMin || null,
        notes: notes || null,
        exercises: {
          createMany: {
            data: (exercises || []).map((ex: any) => ({
              exerciseId: ex.exercise_id,
              setsCompleted: ex.sets_completed ?? null,
              repsCompleted: ex.reps_completed ?? null,
              weightUsed: ex.weight_used ?? null,
              durationMin: ex.duration_minutes ?? null,
            })),
          },
        },
      },
    });

    // Update workout plan's last_used and exercise weights
    await prisma.workoutPlan.update({
      where: { id: parseInt(id) },
      data: { lastUsed: new Date() },
    });

    // Update weights in workoutplan_exercise
    for (const ex of exercises || []) {
      if (ex.weight_used && ex.exercise_id) {
        await prisma.workoutPlanExercise.updateMany({
          where: {
            workoutPlanId: parseInt(id),
            exerciseId: ex.exercise_id,
          },
          data: {
            weight: ex.weight_used,
          },
        });
      }
    }

    return NextResponse.json({ status: "success", completedWorkoutId: completed.id });
  } catch (error) {
    console.error("Error completing workout:", error);
    return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
  }
}
