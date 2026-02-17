import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user_id") || (session.user as any).id;

  try {
    const plans = await prisma.workoutPlan.findMany({
      where: { userId: parseInt(userId) },
      include: {
        location: true,
        exercises: {
          include: {
            exercise: {
              include: {
                muscles: { include: { muscle: true } },
                brand: true,
              },
            },
          },
          orderBy: { exerciseOrder: "asc" },
        },
      },
      orderBy: { createdAt: "desc" },
    });

    const formatted = plans.map((plan) => {
      const allMuscles = new Set<string>();
      plan.exercises.forEach((pe) => {
        pe.exercise.muscles
          .filter((m) => m.isPrimary)
          .forEach((m) => allMuscles.add(m.muscle.muscleName));
      });

      return {
        workoutplan_id: plan.id,
        name: plan.name,
        location_name: plan.location?.locationName ?? null,
        location_id: plan.locationId,
        created_at: plan.createdAt.toISOString(),
        last_used: plan.lastUsed?.toISOString() ?? null,
        exercise_count: plan.exercises.length,
        muscle_groups: Array.from(allMuscles),
        trainer_id: plan.trainerId,
        exercises: plan.exercises.map((pe) => ({
          id: pe.id,
          exercise_id: pe.exerciseId,
          name: pe.exercise.name,
          exercise_category: pe.exercise.exerciseCategory,
          image_path: pe.exercise.imagePath,
          brand_name: pe.exercise.brand?.brandName ?? null,
          exercise_order: pe.exerciseOrder,
          sets: pe.sets,
          reps: pe.reps,
          weight: pe.weight,
          duration: pe.duration,
          comment: pe.comment,
          primary_muscles: pe.exercise.muscles
            .filter((m) => m.isPrimary)
            .map((m) => m.muscle.muscleName),
          secondary_muscles: pe.exercise.muscles
            .filter((m) => !m.isPrimary)
            .map((m) => m.muscle.muscleName),
        })),
      };
    });

    return NextResponse.json({ status: "success", plans: formatted });
  } catch (error) {
    console.error("Error fetching plans:", error);
    return NextResponse.json({ status: "error", message: "Fehler beim Laden." }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  try {
    const body = await req.json();
    const { name, location_id, exercises, user_id, trainer_id } = body;

    const targetUserId = user_id || parseInt((session.user as any).id);
    const targetTrainerId = trainer_id || ((session.user as any).role === "trainer" ? parseInt((session.user as any).id) : null);

    const plan = await prisma.workoutPlan.create({
      data: {
        name,
        locationId: location_id ? parseInt(location_id) : null,
        userId: targetUserId,
        trainerId: targetTrainerId,
        exercises: {
          createMany: {
            data: exercises.map((ex: any, index: number) => ({
              exerciseId: ex.exercise_id,
              exerciseOrder: index + 1,
              sets: ex.sets ?? 3,
              reps: ex.reps ?? 12,
              weight: ex.weight ?? 0,
              duration: ex.duration ?? 0,
              comment: ex.comment ?? "",
            })),
          },
        },
      },
    });

    return NextResponse.json({ status: "success", workoutplan_id: plan.id });
  } catch (error) {
    console.error("Error creating plan:", error);
    return NextResponse.json({ status: "error", message: "Fehler beim Erstellen." }, { status: 500 });
  }
}
