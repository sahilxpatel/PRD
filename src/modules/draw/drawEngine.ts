import { DRAW_NUMBER_COUNT, DRAW_NUMBER_RANGE } from "@/lib/constants";

export function generateRandomDraw(random: () => number = Math.random) {
  const numbers = new Set<number>();

  while (numbers.size < DRAW_NUMBER_COUNT) {
    const value = Math.floor(random() * DRAW_NUMBER_RANGE) + 1;
    numbers.add(value);
  }

  return Array.from(numbers).sort((a, b) => a - b);
}

export function generateAlgorithmicDraw(
  scores: number[],
  mode: "most" | "least",
  random: () => number = Math.random
) {
  const counts = new Map<number, number>();

  for (let i = 1; i <= DRAW_NUMBER_RANGE; i += 1) {
    counts.set(i, 0);
  }

  scores.forEach((score) => {
    if (score >= 1 && score <= DRAW_NUMBER_RANGE) {
      counts.set(score, (counts.get(score) ?? 0) + 1);
    }
  });

  const entries = Array.from(counts.entries());
  const maxCount = entries.reduce((max, [, count]) => Math.max(max, count), 0);

  const weighted = entries.map(([value, count]) => {
    const weight = mode === "most" ? count + 1 : maxCount - count + 1;
    return { value, weight };
  });

  const chosen: number[] = [];

  while (chosen.length < DRAW_NUMBER_COUNT) {
    const totalWeight = weighted.reduce((sum, item) => sum + item.weight, 0);
    let pick = random() * totalWeight;
    let index = 0;

    for (; index < weighted.length; index += 1) {
      pick -= weighted[index].weight;
      if (pick <= 0) {
        break;
      }
    }

    const [selected] = weighted.splice(index, 1);
    if (selected) {
      chosen.push(selected.value);
    }
  }

  return chosen.sort((a, b) => a - b);
}

export function calculateMatchCount(drawNumbers: number[], userScores: number[]) {
  const userSet = new Set(userScores);
  return drawNumbers.filter((value) => userSet.has(value)).length;
}
