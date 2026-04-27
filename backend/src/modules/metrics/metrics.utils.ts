export function percentage(value: number, total: number): number {
  if (!total) {
    return 0;
  }

  return Number(((value / total) * 100).toFixed(2));
}

export function average(values: Array<number | null | undefined>): number {
  const validValues = values.filter(
    (value): value is number => typeof value === 'number',
  );

  if (!validValues.length) {
    return 0;
  }

  const total = validValues.reduce((sum, value) => sum + value, 0);

  return Number((total / validValues.length).toFixed(2));
}
