import { prisma } from "./prisma";

interface AlternativeResult {
  exerciseId: number;
  name: string;
  exerciseCategory: string;
  imagePath: string;
  brandName?: string | null;
  score: number;
  matchPercentage: number;
  primaryMuscleIds: number[];
  secondaryMuscleIds: number[];
}

interface AlternativeResponse {
  status: string;
  useOriginal: boolean;
  alternative?: AlternativeResult;
  topAlternatives?: AlternativeResult[];
  noAlternative?: boolean;
}

async function getExerciseMuscles(exerciseId: number, templateId?: number | null) {
  const muscles = await prisma.exerciseMuscle.findMany({
    where: { exerciseId },
    include: { muscle: true },
  });

  let primaryIds = muscles.filter((m) => m.isPrimary).map((m) => m.muscleId);
  let secondaryIds = muscles.filter((m) => !m.isPrimary).map((m) => m.muscleId);

  // Fallback to template muscles if no direct muscles found
  if (primaryIds.length === 0 && templateId) {
    const templateMuscles = await prisma.templateMuscle.findMany({
      where: { templateId },
    });
    primaryIds = templateMuscles.filter((m) => m.isPrimary).map((m) => m.muscleId);
    secondaryIds = templateMuscles.filter((m) => !m.isPrimary).map((m) => m.muscleId);
  }

  return { primaryIds, secondaryIds };
}

export async function findAlternatives(
  exerciseId: number,
  locationId: number,
  usedAlternativeIds: number[] = []
): Promise<AlternativeResponse> {
  // Fetch original exercise
  const original = await prisma.exercise.findUnique({
    where: { id: exerciseId },
    include: { brand: true },
  });

  if (!original) {
    return { status: "error", useOriginal: true };
  }

  // Non-machine / non-cardio exercises are always available
  if (original.exerciseCategory !== "Maschine" && original.exerciseCategory !== "Cardio") {
    return { status: "success", useOriginal: true };
  }

  // Check if exercise is at the location
  const atLocation = await prisma.exerciseLocation.findUnique({
    where: {
      exerciseId_locationId: { exerciseId, locationId },
    },
  });

  if (atLocation) {
    return { status: "success", useOriginal: true };
  }

  const excludeIds = [exerciseId, ...usedAlternativeIds];

  // MACHINE exercises
  if (original.exerciseCategory === "Maschine") {
    // Step 1: Try exact name match at target location
    const exactMatch = await prisma.exercise.findFirst({
      where: {
        name: original.name,
        exerciseCategory: "Maschine",
        id: { notIn: excludeIds },
        locations: { some: { locationId } },
      },
      include: { brand: true },
    });

    if (exactMatch) {
      const muscles = await getExerciseMuscles(exactMatch.id, exactMatch.templateId);
      return {
        status: "success",
        useOriginal: false,
        alternative: {
          exerciseId: exactMatch.id,
          name: exactMatch.name,
          exerciseCategory: exactMatch.exerciseCategory,
          imagePath: exactMatch.imagePath,
          brandName: exactMatch.brand?.brandName,
          score: 100,
          matchPercentage: 100,
          primaryMuscleIds: muscles.primaryIds,
          secondaryMuscleIds: muscles.secondaryIds,
        },
      };
    }

    // Step 2: Score-based matching
    const originalMuscles = await getExerciseMuscles(exerciseId, original.templateId);
    const primaryMuscles = originalMuscles.primaryIds;
    const secondaryMuscles = originalMuscles.secondaryIds;

    const primaryCount = primaryMuscles.length;
    const secondaryCount = secondaryMuscles.length;
    const pointsPerPrimary = primaryCount > 0 ? 60 / primaryCount : 0;
    const pointsPerSecondary = secondaryCount > 0 ? 20 / secondaryCount : 0;

    // Get all candidate exercises
    const candidates = await prisma.exercise.findMany({
      where: {
        id: { notIn: excludeIds },
        exerciseCategory: { in: ["Maschine", "Freigewicht", "Seilzug", "Körpergewicht"] },
        OR: [
          {
            exerciseCategory: "Maschine",
            locations: { some: { locationId } },
          },
          {
            exerciseCategory: { in: ["Freigewicht", "Seilzug", "Körpergewicht"] },
          },
        ],
      },
      include: { brand: true, muscles: true },
    });

    const scored: AlternativeResult[] = [];

    for (const candidate of candidates) {
      let score = 0;
      const candidateMuscles = await getExerciseMuscles(candidate.id, candidate.templateId);
      const candidatePrimary = candidateMuscles.primaryIds;
      const candidateSecondary = candidateMuscles.secondaryIds;

      // Primary muscle matching
      for (const muscle of primaryMuscles) {
        if (candidatePrimary.includes(muscle)) {
          score += pointsPerPrimary + 20; // base + bonus
        }
      }

      // Secondary muscle matching
      for (const muscle of secondaryMuscles) {
        if (candidateSecondary.includes(muscle)) {
          score += pointsPerSecondary;
        }
      }

      // Category bonus
      switch (candidate.exerciseCategory) {
        case "Maschine": score += 20; break;
        case "Freigewicht": score += 15; break;
        case "Seilzug": score += 15; break;
        case "Körpergewicht": score += 10; break;
      }

      if (score >= 5) {
        scored.push({
          exerciseId: candidate.id,
          name: candidate.name,
          exerciseCategory: candidate.exerciseCategory,
          imagePath: candidate.imagePath,
          brandName: candidate.brand?.brandName,
          score: Math.round(score * 100) / 100,
          matchPercentage: Math.round(score),
          primaryMuscleIds: candidatePrimary,
          secondaryMuscleIds: candidateSecondary,
        });
      }
    }

    scored.sort((a, b) => b.score - a.score);
    const topAlternatives = scored.slice(0, 3);

    if (topAlternatives.length > 0) {
      return {
        status: "success",
        useOriginal: false,
        alternative: topAlternatives[0],
        topAlternatives,
      };
    }

    return { status: "success", useOriginal: true, noAlternative: true };
  }

  // CARDIO exercises
  if (original.exerciseCategory === "Cardio" && original.cardioTypeId) {
    const cardioAlt = await prisma.exercise.findFirst({
      where: {
        cardioTypeId: original.cardioTypeId,
        exerciseCategory: "Cardio",
        id: { notIn: excludeIds },
        locations: { some: { locationId } },
      },
      include: { brand: true },
    });

    if (cardioAlt) {
      return {
        status: "success",
        useOriginal: false,
        alternative: {
          exerciseId: cardioAlt.id,
          name: cardioAlt.name,
          exerciseCategory: cardioAlt.exerciseCategory,
          imagePath: cardioAlt.imagePath,
          brandName: cardioAlt.brand?.brandName,
          score: 100,
          matchPercentage: 100,
          primaryMuscleIds: [],
          secondaryMuscleIds: [],
        },
      };
    }

    return { status: "success", useOriginal: true, noAlternative: true };
  }

  return { status: "success", useOriginal: true };
}
