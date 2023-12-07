export const epsilon = 1e-5;

export const rand = (a: number = 1, b: number = 0) => (1 - Math.random()) * (b - a) + a;

export const randInt = (a: number = 1, b: number = 0) => Math.floor(rand(a, b));

export const randPick = <T>(a: T[]): T => a[randInt(a.length)];

export const randWeightedPick = <T>(a: T[], weights: number[]): T => {
  let total = weights.reduce((sum, weight) => sum + weight);
  let r = rand(total);
  let index = weights.findIndex(weight => (r -= weight) < 0);
  return a[index];
};

export const randFade = (a: number = 1, b: number = 0) => Math.min(rand(a, b), rand(a, b));

export const round = (n: number, precision: number = 0) => Math.round(n * 10 ** precision) / 10 ** precision;

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const unique = (arr: any[]) => arr.filter((v, i) => arr.indexOf(v) === i);

export const enumEntries = <T>(t: Record<string, string | T>): [string, T][] => Object.entries(t)
  .filter(([key, value]) => typeof value === 'number') as [string, T][];

