export const doughDefaults = { count: 6, hydration: 61, yeast: 0.5 };
export const doughLimits = { count: 999, minHydration: 50, maxHydration: 80, yeast: 100 };

export type DoughSettings = typeof doughDefaults;

export function calculateDough({ count, hydration, yeast }: DoughSettings) {
  const flour = count / 6 * 1000;
  const water = flour * hydration / 100;
  const salt = flour * 30 / 1000;
  const yeastGrams = flour * yeast / 1000;
  const total = flour + water + salt + yeastGrams;
  return { flour, water, salt, yeast: yeastGrams, total, ballWeight: total / count };
}
