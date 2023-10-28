export let minIndex = (arr: number[]): number => arr.reduce((minI, v, i, a) => v < a[minI] ? i : minI, 0);
