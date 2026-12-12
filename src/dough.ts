export type DoughSettings = {
  count: number;
  hydration: number;
  yeast: number;
  targetBallWeight: number | null;
};

export const doughDefaults: DoughSettings = { count: 6, hydration: 61, yeast: 0.5, targetBallWeight: null };
export const doughLimits = { count: 999, minHydration: 50, maxHydration: 80, yeast: 100, minBallWeight: 0.1 };
export const saltPerKilo = 30;

export function calculateDough({ count, hydration, yeast, targetBallWeight }: DoughSettings) {
  const waterRatio = hydration / 100;
  const saltRatio = saltPerKilo / 1000;
  const yeastRatio = yeast / 1000;
  const targetTotal = targetBallWeight === null ? null : count * targetBallWeight;
  const flour = targetTotal === null ? count / 6 * 1000 : targetTotal / (1 + waterRatio + saltRatio + yeastRatio);
  const water = flour * waterRatio;
  const salt = flour * saltRatio;
  const yeastGrams = flour * yeastRatio;
  const total = targetTotal ?? flour + water + salt + yeastGrams;
  return { flour, water, salt, yeast: yeastGrams, total, ballWeight: targetBallWeight ?? total / count };
}
