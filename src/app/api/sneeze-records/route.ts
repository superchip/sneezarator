import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { today } from "@/lib/date";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const personId  = searchParams.get("personId") ?? undefined;
  const date      = searchParams.get("date") ?? undefined;
  const startDate = searchParams.get("startDate") ?? undefined;
  const endDate   = searchParams.get("endDate") ?? undefined;

  const where: Record<string, unknown> = {};
  if (personId) where.personId = personId;
  if (date) {
    where.date = date;
  } else if (startDate || endDate) {
    where.date = {
      ...(startDate ? { gte: startDate } : {}),
      ...(endDate   ? { lte: endDate }   : {}),
    };
  }

  const records = await prisma.sneezeRecord.findMany({
    where,
    include: { person: true },
    orderBy: [{ date: "desc" }, { person: { name: "asc" } }],
  });
  return NextResponse.json(records);
}

export async function POST(req: Request) {
  const { personId } = await req.json();
  if (!personId) {
    return NextResponse.json({ error: "personId is required" }, { status: 400 });
  }
  const record = await prisma.sneezeRecord.upsert({
    where: { personId_date: { personId, date: today() } },
    create: { personId, date: today(), sneezeCount: 1 },
    update: { sneezeCount: { increment: 1 } },
    include: { person: true },
  });
  return NextResponse.json(record);
}
