import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const { firstname, surname, email, password, birthdate } = await req.json();

    if (!firstname || !surname || !email || !password || !birthdate) {
      return NextResponse.json(
        { message: "Alle Felder sind erforderlich." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { message: "Diese E-Mail ist bereits registriert." },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        firstname,
        surname,
        email,
        password: hashedPassword,
        birthdate,
      },
    });

    return NextResponse.json({
      status: "success",
      userId: user.id,
    });
  } catch (error) {
    console.error("Registration error:", error);
    return NextResponse.json(
      { message: "Registrierung fehlgeschlagen." },
      { status: 500 }
    );
  }
}
