import { NextResponse } from "next/server";
import { findAlternatives } from "@/lib/exercise-alternatives";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const exerciseId = parseInt(searchParams.get("exercise_id") || "0");
  const locationId = parseInt(searchParams.get("location_id") || "0");
  const usedAlternatives = searchParams.get("used_alternatives")
    ? searchParams.get("used_alternatives")!.split(",").map(Number)
    : [];

  if (!exerciseId || !locationId) {
    return NextResponse.json(
      { status: "error", message: "Fehlende Parameter" },
      { status: 400 }
    );
  }

  try {
    const result = await findAlternatives(exerciseId, locationId, usedAlternatives);
    return NextResponse.json(result);
  } catch (error) {
    console.error("Error finding alternatives:", error);
    return NextResponse.json(
      { status: "error", message: "Fehler bei der Alternativensuche." },
      { status: 500 }
    );
  }
}
