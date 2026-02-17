import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const muscles = await prisma.muscle.findMany({
    orderBy: { muscleName: "asc" },
  });

  return NextResponse.json({
    status: "success",
    muscles: muscles.map((m) => ({
      muscle_id: m.id,
      muscle_name: m.muscleName,
    })),
  });
}
