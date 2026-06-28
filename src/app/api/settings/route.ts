import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  const settings = await prisma.settings.upsert({
    where: { id: "singleton" },
    update: {},
    create: { id: "singleton", dailyThreshold: 10 },
  });
  return NextResponse.json(settings);
}

export async function PUT(req: Request) {
  const { dailyThreshold } = await req.json();
  if (typeof dailyThreshold !== "number" || dailyThreshold < 1) {
    return NextResponse.json({ error: "Invalid threshold" }, { status: 400 });
  }
  const settings = await prisma.settings.update({
    where: { id: "singleton" },
    data: { dailyThreshold },
  });
  return NextResponse.json(settings);
}
