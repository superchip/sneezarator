export interface Achievement {
  id: string;
  emoji: string;
  label: string;
  description: string;
}

export interface RawPersonStats {
  totalSneezes: number;
  bestDay: number;
  activeDays: number;
  sickDays: number;
  currentStreak: number;
  longestStreak: number;
  thresholdBreaks: number;
  happyRecords: number;
}

export interface PersonStats extends RawPersonStats {
  personId: string;
  name: string;
  dailyAverage: number;
  achievements: string[];
}

export interface LeaderboardResponse {
  people: PersonStats[];
  threshold: number;
}

export type MetricKey = "totalSneezes" | "bestDay" | "longestStreak" | "sickDays";

export const ACHIEVEMENTS: Achievement[] = [
  { id: "first_sneeze",      emoji: "🤧", label: "First Sneeze",      description: "Logged at least 1 sneeze ever" },
  { id: "century_club",      emoji: "💯", label: "Century Club",      description: "100+ total sneezes" },
  { id: "on_a_roll",         emoji: "🔥", label: "On a Roll",         description: "3+ day current streak" },
  { id: "sneeze_wave",       emoji: "🌊", label: "Sneeze Wave",       description: "7+ day streak any time" },
  { id: "sneeze_champion",   emoji: "👑", label: "Sneeze Champion",   description: "#1 all-time total sneezes" },
  { id: "threshold_crusher", emoji: "😤", label: "Threshold Crusher", description: "Exceeded daily threshold 5+ times" },
  { id: "under_the_weather", emoji: "😷", label: "Under the Weather", description: "3+ sick days" },
  { id: "happy_sneezer",     emoji: "😊", label: "Happy Sneezer",     description: "5+ records with happy or very happy mood" },
  { id: "big_day",           emoji: "🎯", label: "Big Day",           description: "Single day with 15+ sneezes" },
  { id: "dedicated",         emoji: "🏅", label: "Dedicated",         description: "10+ active days" },
];

export function computeAchievements(stats: RawPersonStats, isChampion: boolean): string[] {
  const earned: string[] = [];
  if (stats.totalSneezes >= 1)    earned.push("first_sneeze");
  if (stats.totalSneezes >= 100)  earned.push("century_club");
  if (stats.currentStreak >= 3)   earned.push("on_a_roll");
  if (stats.longestStreak >= 7)   earned.push("sneeze_wave");
  if (isChampion)                 earned.push("sneeze_champion");
  if (stats.thresholdBreaks >= 5) earned.push("threshold_crusher");
  if (stats.sickDays >= 3)        earned.push("under_the_weather");
  if (stats.happyRecords >= 5)    earned.push("happy_sneezer");
  if (stats.bestDay >= 15)        earned.push("big_day");
  if (stats.activeDays >= 10)     earned.push("dedicated");
  return earned;
}
