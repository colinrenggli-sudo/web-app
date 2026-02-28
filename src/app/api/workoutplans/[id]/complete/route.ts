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

    // Calculate total volume
    let totalVolume = 0;
    for (const ex of exercises || []) {
      if (ex.sets && Array.isArray(ex.sets)) {
        for (const set of ex.sets) {
          if (set.weight && set.reps) {
            totalVolume += set.weight * set.reps;
          }
        }
      } else if (ex.weight_used && ex.reps_completed) {
        totalVolume += ex.weight_used * ex.reps_completed;
      }
    }

    // Create completed workout record
    const completed = await prisma.completedWorkout.create({
      data: {
        userId,
        workoutPlanId: parseInt(id),
        durationMin: durationMin || null,
        totalVolume: totalVolume || null,
        notes: notes || null,
      },
    });

    // Create completed exercises with per-set data
    const prs: { exerciseName: string; weight: number; reps: number; estimated1RM: number }[] = [];

    for (const ex of exercises || []) {
      const completedExercise = await prisma.completedExercise.create({
        data: {
          completedWorkoutId: completed.id,
          exerciseId: ex.exercise_id,
          setsCompleted: ex.sets_completed ?? (ex.sets?.length || null),
          repsCompleted: ex.reps_completed ?? null,
          weightUsed: ex.weight_used ?? null,
          durationMin: ex.duration_minutes ?? null,
          notes: ex.notes ?? null,
        },
      });

      // Create individual sets
      if (ex.sets && Array.isArray(ex.sets)) {
        await prisma.completedSet.createMany({
          data: ex.sets.map((set: any, idx: number) => ({
            completedExerciseId: completedExercise.id,
            setNumber: idx + 1,
            reps: set.reps ?? null,
            weight: set.weight ?? null,
            duration: set.duration ?? null,
            setType: set.setType ?? "normal",
            rpe: set.rpe ?? null,
            restSeconds: set.restSeconds ?? null,
          })),
        });

        // Check for PRs (best estimated 1RM per exercise)
        for (const set of ex.sets) {
          if (set.weight && set.reps && set.reps > 0 && set.setType !== "warmup") {
            const estimated1RM = set.weight * (1 + set.reps / 30);
            // Get previous best 1RM for this exercise
            const previousBest = await prisma.completedSet.findFirst({
              where: {
                completedExercise: {
                  exerciseId: ex.exercise_id,
                  completedWorkout: {
                    userId,
                    id: { not: completed.id },
                  },
                },
                setType: { not: "warmup" },
                weight: { not: null },
                reps: { not: null },
              },
              orderBy: { weight: "desc" },
            });

            const prevBest1RM = previousBest?.weight && previousBest?.reps
              ? previousBest.weight * (1 + previousBest.reps / 30)
              : 0;

            if (estimated1RM > prevBest1RM) {
              const exercise = await prisma.exercise.findUnique({ where: { id: ex.exercise_id } });
              prs.push({
                exerciseName: exercise?.name || "Übung",
                weight: set.weight,
                reps: set.reps,
                estimated1RM: Math.round(estimated1RM * 10) / 10,
              });
            }
          }
        }
      }
    }

    // Update workout plan's last_used
    await prisma.workoutPlan.update({
      where: { id: parseInt(id) },
      data: { lastUsed: new Date() },
    });

    // Update weights in workoutplan_exercise for next session pre-fill
    for (const ex of exercises || []) {
      const lastSet = ex.sets?.length > 0 ? ex.sets[ex.sets.length - 1] : null;
      const newWeight = lastSet?.weight || ex.weight_used;
      if (newWeight && ex.exercise_id) {
        await prisma.workoutPlanExercise.updateMany({
          where: {
            workoutPlanId: parseInt(id),
            exerciseId: ex.exercise_id,
          },
          data: { weight: newWeight },
        });
      }
    }

    return NextResponse.json({
      status: "success",
      completedWorkoutId: completed.id,
      summary: {
        durationMin: durationMin || null,
        totalVolume: Math.round(totalVolume),
        exerciseCount: (exercises || []).length,
        totalSets: (exercises || []).reduce((sum: number, ex: any) => sum + (ex.sets?.length || 0), 0),
        prs,
      },
    });
  } catch (error) {
    console.error("Error completing workout:", error);
    return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
  }
}
