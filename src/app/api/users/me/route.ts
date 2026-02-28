import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET() {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const userId = parseInt((session.user as any).id);

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        firstname: true,
        surname: true,
        email: true,
        birthdate: true,
        goal: true,
        height: true,
        activityLevel: true,
        weeklyTrainingGoal: true,
        fitnessLevel: true,
        onboardingCompleted: true,
      },
    });

    if (!user) return NextResponse.json({ message: "User nicht gefunden" }, { status: 404 });

    return NextResponse.json({ user });
  } catch (error) {
    console.error("GET /api/users/me error:", error);
    return NextResponse.json({ message: "Fehler" }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

  const userId = parseInt((session.user as any).id);

  try {
    const body = await req.json();
    const {
      firstname,
      surname,
      goal,
      height,
      activityLevel,
      weeklyTrainingGoal,
      fitnessLevel,
      onboardingCompleted,
      password,
      currentPassword,
    } = body;

    // Build update data
    const updateData: Record<string, any> = {};
    if (firstname !== undefined)           updateData.firstname = firstname;
    if (surname !== undefined)             updateData.surname = surname;
    if (goal !== undefined)                updateData.goal = goal;
    if (height !== undefined)              updateData.height = height ? parseFloat(height) : null;
    if (activityLevel !== undefined)       updateData.activityLevel = activityLevel;
    if (weeklyTrainingGoal !== undefined)  updateData.weeklyTrainingGoal = parseInt(weeklyTrainingGoal);
    if (fitnessLevel !== undefined)        updateData.fitnessLevel = fitnessLevel;
    if (onboardingCompleted !== undefined) updateData.onboardingCompleted = onboardingCompleted;

    // Password change
    if (password && currentPassword) {
      const bcrypt = await import("bcryptjs");
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) return NextResponse.json({ message: "User nicht gefunden" }, { status: 404 });
      const valid = await bcrypt.compare(currentPassword, user.password);
      if (!valid) return NextResponse.json({ message: "Aktuelles Passwort ist falsch." }, { status: 400 });
      updateData.password = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        firstname: true,
        surname: true,
        email: true,
        goal: true,
        height: true,
        activityLevel: true,
        weeklyTrainingGoal: true,
        fitnessLevel: true,
        onboardingCompleted: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    console.error("PATCH /api/users/me error:", error);
    return NextResponse.json({ message: "Fehler" }, { status: 500 });
  }
}
