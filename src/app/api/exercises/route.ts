import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const locationId = searchParams.get("location_id");

  try {
    let exercises;

    if (locationId) {
      const locId = parseInt(locationId);
      // Get exercises at this location (machines/cardio) + all free/body/cable exercises
      exercises = await prisma.exercise.findMany({
        where: {
          OR: [
            {
              exerciseCategory: { in: ["Maschine", "Cardio"] },
              locations: { some: { locationId: locId } },
            },
            {
              exerciseCategory: { in: ["Freigewicht", "Seilzug", "Körpergewicht"] },
            },
          ],
        },
        include: {
          brand: true,
          cardioType: true,
          muscles: { include: { muscle: true } },
          locations: true,
        },
        orderBy: { name: "asc" },
      });
    } else {
      exercises = await prisma.exercise.findMany({
        include: {
          brand: true,
          cardioType: true,
          muscles: { include: { muscle: true } },
          locations: true,
        },
        orderBy: { name: "asc" },
      });
    }

    const formatted = exercises.map((e) => ({
      exercise_id: e.id,
      name: e.name,
      exercise_category: e.exerciseCategory,
      image_path: e.imagePath,
      brand_name: e.brand?.brandName ?? null,
      model_number: e.modelNumber,
      cardio_type_id: e.cardioTypeId,
      cardio_type_name: e.cardioType?.cardioTypeName ?? null,
      template_id: e.templateId,
      primary_muscles: e.muscles
        .filter((m) => m.isPrimary)
        .map((m) => ({ muscle_id: m.muscleId, muscle_name: m.muscle.muscleName })),
      secondary_muscles: e.muscles
        .filter((m) => !m.isPrimary)
        .map((m) => ({ muscle_id: m.muscleId, muscle_name: m.muscle.muscleName })),
      location_ids: e.locations.map((l) => l.locationId),
    }));

    return NextResponse.json({ status: "success", exercises: formatted });
  } catch (error) {
    console.error("Error fetching exercises:", error);
    return NextResponse.json({ status: "error", message: "Fehler beim Laden der Übungen." }, { status: 500 });
  }
}
