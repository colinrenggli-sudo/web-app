import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const locations = await prisma.location.findMany({
    orderBy: { locationName: "asc" },
  });

  return NextResponse.json({
    status: "success",
    locations: locations.map((l) => ({
      location_id: l.id,
      location_name: l.locationName,
      address: l.address,
    })),
  });
}
