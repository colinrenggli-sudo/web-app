import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const plan = await prisma.workoutPlan.findUnique({
      where: { id: parseInt(id) },
      include: {
        location: true,
        exercises: {
          include: {
            exercise: {
              include: {
                muscles: { include: { muscle: true } },
                brand: true,
                cardioType: true,
              },
            },
          },
          orderBy: { exerciseOrder: "asc" },
        },
      },
    });

    if (!plan) {
      return NextResponse.json({ status: "error", message: "Plan nicht gefunden." }, { status: 404 });
    }

    return NextResponse.json({
      status: "success",
      plan: {
        workoutplan_id: plan.id,
        name: plan.name,
        location_id: plan.locationId,
        location_name: plan.location?.locationName,
        created_at: plan.createdAt.toISOString(),
        last_used: plan.lastUsed?.toISOString(),
        user_id: plan.userId,
        trainer_id: plan.trainerId,
        exercises: plan.exercises.map((pe) => ({
          id: pe.id,
          exercise_id: pe.exerciseId,
          name: pe.exercise.name,
          exercise_category: pe.exercise.exerciseCategory,
          image_path: pe.exercise.imagePath,
          brand_name: pe.exercise.brand?.brandName ?? null,
          cardio_type_id: pe.exercise.cardioTypeId,
          cardio_type_name: pe.exercise.cardioType?.cardioTypeName ?? null,
          exercise_order: pe.exerciseOrder,
          sets: pe.sets,
          reps: pe.reps,
          weight: pe.weight,
          duration: pe.duration,
          comment: pe.comment,
          primary_muscles: pe.exercise.muscles
            .filter((m) => m.isPrimary)
            .map((m) => ({ muscle_id: m.muscleId, muscle_name: m.muscle.muscleName })),
          secondary_muscles: pe.exercise.muscles
            .filter((m) => !m.isPrimary)
            .map((m) => ({ muscle_id: m.muscleId, muscle_name: m.muscle.muscleName })),
        })),
      },
    });
  } catch (error) {
    console.error("Error fetching plan:", error);
    return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const { id } = await params;

  try {
    const body = await req.json();
    const { name, location_id, exercises } = body;

    // Delete existing exercises and re-create
    await prisma.workoutPlanExercise.deleteMany({
      where: { workoutPlanId: parseInt(id) },
    });

    await prisma.workoutPlan.update({
      where: { id: parseInt(id) },
      data: {
        name,
        locationId: location_id ? parseInt(location_id) : undefined,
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

    return NextResponse.json({ status: "success" });
  } catch (error) {
    console.error("Error updating plan:", error);
    return NextResponse.json({ status: "error", message: "Fehler beim Aktualisieren." }, { status: 500 });
  }
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const { id } = await params;

  try {
    const plan = await prisma.workoutPlan.findUnique({ where: { id: parseInt(id) } });

    if (!plan) {
      return NextResponse.json({ status: "error", message: "Plan nicht gefunden." }, { status: 404 });
    }

    // Verify ownership
    const userId = parseInt((session.user as any).id);
    const role = (session.user as any).role;
    if (role !== "trainer" && plan.userId !== userId) {
      return NextResponse.json({ status: "error", message: "Keine Berechtigung." }, { status: 403 });
    }

    await prisma.workoutPlan.delete({ where: { id: parseInt(id) } });

    return NextResponse.json({ status: "success" });
  } catch (error) {
    console.error("Error deleting plan:", error);
    return NextResponse.json({ status: "error", message: "Fehler beim Löschen." }, { status: 500 });
  }
}
