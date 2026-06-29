import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { type Person, type SneezeRecord } from "@/generated/prisma/client";
import { computeAchievements, type PersonStats } from "@/lib/achievements";

function dateDiffDays(a: string, b: string): number {
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / 86_400_000);
}

function computeStreaks(activeDates: string[]): { current: number; longest: number } {
  if (activeDates.length === 0) return { current: 0, longest: 0 };
  const sorted = [...activeDates].sort();

  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    if (dateDiffDays(sorted[i - 1], sorted[i]) === 1) {
      run++;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const now = new Date();
  const todayStr = now.toLocaleDateString("en-CA");
  const yd = new Date(now);
  yd.setDate(yd.getDate() - 1);
  const yesterdayStr = yd.toLocaleDateString("en-CA");

  const last = sorted[sorted.length - 1];
  let current = 0;
  if (last === todayStr || last === yesterdayStr) {
    current = 1;
    for (let i = sorted.length - 2; i >= 0; i--) {
      if (dateDiffDays(sorted[i], sorted[i + 1]) === 1) {
        current++;
      } else {
        break;
      }
    }
  }

  return { current, longest: Math.max(longest, current) };
}

export async function GET() {
  const [people, records, settings] = await Promise.all([
    prisma.person.findMany({ orderBy: { name: "asc" } }),
    prisma.sneezeRecord.findMany({ orderBy: { date: "asc" } }),
    prisma.settings.upsert({
      where: { id: "singleton" },
      update: {},
      create: { id: "singleton", dailyThreshold: 10 },
    }),
  ]);
  const threshold = settings.dailyThreshold;

  const rawStats = people.map((person: Person) => {
    const recs = records.filter((r: SneezeRecord) => r.personId === person.id);
    const activeDates = recs.filter((r: SneezeRecord) => r.sneezeCount > 0).map((r: SneezeRecord) => r.date);
    const totalSneezes = recs.reduce((s: number, r: SneezeRecord) => s + r.sneezeCount, 0);
    const bestDay = recs.reduce((m: number, r: SneezeRecord) => Math.max(m, r.sneezeCount), 0);
    const activeDays = activeDates.length;
    const sickDays = recs.filter((r: SneezeRecord) => r.wasSick).length;
    const thresholdBreaks = recs.filter((r: SneezeRecord) => r.sneezeCount >= threshold).length;
    const happyRecords = recs.filter((r: SneezeRecord) => r.mood === "VERY_HAPPY" || r.mood === "HAPPY").length;
    const dailyAverage = activeDays > 0 ? Math.round((totalSneezes / activeDays) * 10) / 10 : 0;
    const { current: currentStreak, longest: longestStreak } = computeStreaks(activeDates);
    return {
      personId: person.id,
      name: person.name,
      totalSneezes,
      bestDay,
      activeDays,
      sickDays,
      currentStreak,
      longestStreak,
      thresholdBreaks,
      happyRecords,
      dailyAverage,
    };
  });

  const maxTotal = rawStats.reduce((m: number, s: { totalSneezes: number }) => Math.max(m, s.totalSneezes), 0);

  const fullStats: PersonStats[] = rawStats.map((s: Omit<PersonStats, "achievements">) => ({
    ...s,
    achievements: computeAchievements(s, s.totalSneezes === maxTotal && maxTotal > 0),
  }));

  return NextResponse.json({ people: fullStats, threshold });
}
