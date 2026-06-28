export const MOODS = [
  { value: "VERY_HAPPY", label: "Very Happy", emoji: "😄" },
  { value: "HAPPY",      label: "Happy",      emoji: "🙂" },
  { value: "NEUTRAL",    label: "Neutral",     emoji: "😐" },
  { value: "SAD",        label: "Sad",         emoji: "🙁" },
  { value: "VERY_SAD",   label: "Very Sad",    emoji: "😢" },
] as const;

export type MoodValue = (typeof MOODS)[number]["value"];

export function moodEmoji(value: string | null | undefined): string {
  return MOODS.find((m) => m.value === value)?.emoji ?? "—";
}
