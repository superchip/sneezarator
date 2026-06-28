import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const record = await prisma.sneezeRecord.update({
    where: { id },
    data: {
      ...(body.date        !== undefined ? { date: body.date }               : {}),
      ...(body.sneezeCount !== undefined ? { sneezeCount: body.sneezeCount } : {}),
      ...(body.wasSick     !== undefined ? { wasSick: body.wasSick }         : {}),
      ...(body.mood        !== undefined ? { mood: body.mood }               : {}),
    },
    include: { person: true },
  });
  return NextResponse.json(record);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await prisma.sneezeRecord.delete({ where: { id } });
  return new NextResponse(null, { status: 204 });
}
