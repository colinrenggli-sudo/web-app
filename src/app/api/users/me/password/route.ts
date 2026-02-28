import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  const session = await auth();
  if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });
  const userId = parseInt((session.user as any).id);
  const { currentPassword, newPassword } = await req.json();
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return NextResponse.json({ message: "User nicht gefunden" }, { status: 404 });
  const valid = await bcrypt.compare(currentPassword, user.password);
  if (!valid) return NextResponse.json({ message: "Aktuelles Passwort ist falsch." }, { status: 400 });
  const hashed = await bcrypt.hash(newPassword, 10);
  await prisma.user.update({ where: { id: userId }, data: { password: hashed } });
  return NextResponse.json({ status: "success" });
}
