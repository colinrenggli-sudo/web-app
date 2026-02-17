import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session || (session.user as any)?.role !== "trainer") {
    return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });
  }

  try {
    const users = await prisma.user.findMany({
      orderBy: [{ surname: "asc" }, { firstname: "asc" }],
      select: {
        id: true,
        firstname: true,
        surname: true,
        email: true,
        birthdate: true,
        goal: true,
      },
    });

    return NextResponse.json({
      status: "success",
      customers: users.map((u) => ({
        user_id: u.id,
        firstname: u.firstname,
        surname: u.surname,
        email: u.email,
        birthdate: u.birthdate,
        goal: u.goal || "none",
      })),
    });
  } catch (error) {
    console.error("Error fetching customers:", error);
    return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
  }
}
