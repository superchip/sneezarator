import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { moodEmoji } from "@/lib/moods";

export async function GET() {
  const records = await prisma.sneezeRecord.findMany({
    include: { person: true },
    orderBy: [{ date: "asc" }, { person: { name: "asc" } }],
  });

  const rows = [
    ["Date", "Person", "Sneezes", "Was Sick", "Mood"],
    ...records.map((r) => [
      r.date,
      r.person.name,
      String(r.sneezeCount),
      r.wasSick ? "Yes" : "No",
      r.mood ? `${moodEmoji(r.mood)} ${r.mood}` : "",
    ]),
  ];

  const csv = rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n");

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv",
      "Content-Disposition": `attachment; filename="sneezarator-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
