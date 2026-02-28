import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const user = await prisma.user.findUnique({
      where: { id: parseInt(id) },
      select: {
        id: true,
        firstname: true,
        surname: true,
        email: true,
        birthdate: true,
        goal: true,
        createdAt: true,
        weeklyTrainingGoal: true,
        fitnessLevel: true,
        height: true,
        activityLevel: true,
      },
    });

    if (!user) {
      return NextResponse.json({ status: "error", message: "Benutzer nicht gefunden." }, { status: 404 });
    }

    return NextResponse.json({
      status: "success",
      customer: {
        user_id: user.id,
        firstname: user.firstname,
        surname: user.surname,
        email: user.email,
        birthdate: user.birthdate,
        goal: user.goal || "none",
        created_at: user.createdAt.toISOString(),
        weeklyTrainingGoal: user.weeklyTrainingGoal,
        fitnessLevel: user.fitnessLevel,
        height: user.height,
        activityLevel: user.activityLevel,
      },
    });
  } catch (error) {
    console.error("Error fetching customer:", error);
    return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const { id } = await params;

  try {
    const body = await req.json();
    const { goal, firstname, surname } = body;

    const updateData: Record<string, unknown> = {};
    if (goal !== undefined) updateData.goal = goal;
    if (firstname !== undefined) updateData.firstname = firstname;
    if (surname !== undefined) updateData.surname = surname;

    const user = await prisma.user.update({
      where: { id: parseInt(id) },
      data: updateData,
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
      customer: {
        user_id: user.id,
        firstname: user.firstname,
        surname: user.surname,
        email: user.email,
        birthdate: user.birthdate,
        goal: user.goal || "none",
      },
    });
  } catch (error) {
    console.error("Error updating customer:", error);
    return NextResponse.json({ status: "error", message: "Fehler beim Aktualisieren." }, { status: 500 });
  }
}
