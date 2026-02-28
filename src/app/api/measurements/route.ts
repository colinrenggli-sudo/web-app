import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function GET(req: Request) {
    const session = await auth();
    if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

    const { searchParams } = new URL(req.url);
    const userId = parseInt(searchParams.get("user_id") || (session.user as any).id);
    const type = searchParams.get("type"); // optional filter

    try {
        const where: any = { userId };
        if (type) where.type = type;

        const measurements = await prisma.bodyMeasurement.findMany({
            where,
            orderBy: { date: "desc" },
            take: 100,
        });

        // Get latest value per type for overview
        const types = ["weight", "bodyFat", "waist", "chest", "arm", "thigh", "hip"];
        const latest: Record<string, { value: number; unit: string; date: string; trend: number | null }> = {};

        for (const t of types) {
            const entries = measurements.filter((m) => m.type === t);
            if (entries.length > 0) {
                const prev = entries.length > 1 ? entries[1].value : null;
                latest[t] = {
                    value: entries[0].value,
                    unit: entries[0].unit,
                    date: entries[0].date.toISOString(),
                    trend: prev !== null ? entries[0].value - prev : null,
                };
            }
        }

        return NextResponse.json({
            status: "success",
            measurements: measurements.map((m) => ({
                id: m.id,
                type: m.type,
                value: m.value,
                unit: m.unit,
                date: m.date.toISOString(),
            })),
            latest,
        });
    } catch (error) {
        console.error("Error fetching measurements:", error);
        return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
    }
}

export async function POST(req: Request) {
    const session = await auth();
    if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

    try {
        const body = await req.json();
        const { type, value, unit, date } = body;
        const userId = parseInt((session.user as any).id);

        if (!type || value === undefined) {
            return NextResponse.json({ message: "Typ und Wert sind erforderlich." }, { status: 400 });
        }

        const unitMap: Record<string, string> = {
            weight: "kg",
            bodyFat: "%",
            waist: "cm",
            chest: "cm",
            arm: "cm",
            thigh: "cm",
            hip: "cm",
        };

        const measurement = await prisma.bodyMeasurement.create({
            data: {
                userId,
                type,
                value: parseFloat(value),
                unit: unit || unitMap[type] || "kg",
                date: date ? new Date(date) : new Date(),
            },
        });

        return NextResponse.json({ status: "success", measurement });
    } catch (error) {
        console.error("Error creating measurement:", error);
        return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
    }
}

export async function DELETE(req: Request) {
    const session = await auth();
    if (!session) return NextResponse.json({ message: "Nicht autorisiert" }, { status: 401 });

    try {
        const { searchParams } = new URL(req.url);
        const id = parseInt(searchParams.get("id") || "0");
        const userId = parseInt((session.user as any).id);

        const measurement = await prisma.bodyMeasurement.findFirst({
            where: { id, userId },
        });

        if (!measurement) {
            return NextResponse.json({ message: "Nicht gefunden." }, { status: 404 });
        }

        await prisma.bodyMeasurement.delete({ where: { id } });
        return NextResponse.json({ status: "success" });
    } catch (error) {
        console.error("Error deleting measurement:", error);
        return NextResponse.json({ status: "error", message: "Fehler." }, { status: 500 });
    }
}
