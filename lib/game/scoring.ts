export type HiddenColor = "yellow" | "green" | "blue" | "purple";

const baseValues: Record<HiddenColor, number> = {
  yellow: 4,
  green: 7,
  blue: 10,
  purple: 13
};

export function getTimeBonus(secondsRemaining: number): number {
  if (secondsRemaining <= 0) return 0;
  if (secondsRemaining <= 5) return 6;
  if (secondsRemaining <= 10) return 5;
  if (secondsRemaining <= 15) return 4;
  if (secondsRemaining <= 20) return 3;
  if (secondsRemaining <= 30) return 2;
  if (secondsRemaining <= 45) return 1;
  return 0;
}

export function roundScore(color: HiddenColor, secondsRemaining: number): number {
  if (secondsRemaining <= 0) return 0;
  return baseValues[color] + getTimeBonus(secondsRemaining);
}

export function isCorrectGroup(selected: string[], groups: Array<{ words: string[] }>): number {
  if (selected.length !== 4) return -1;
  const normalized = [...selected].map((word) => word.toUpperCase()).sort().join("|");
  return groups.findIndex((group) => [...group.words].map((word) => word.toUpperCase()).sort().join("|") === normalized);
}
