export const epsilon = 1e-5;

export const rand = (a: number = 1, b: number = 0) => (1 - Math.random()) * (b - a) + a;

export const randInt = (a: number = 1, b: number = 0) => Math.floor(rand(a, b));

export const round = (n: number, precision: number) => Math.round(n * 10 ** precision) / 10 ** precision;

export const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

export const unique = (arr: any[]) => arr.filter((v, i) => arr.indexOf(v) === i);
