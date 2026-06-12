export interface ChartDataPoint {
  index: number;
  value: number;
}

/**
 * Reduce an array of values to approximately `targetLength` points
 * by evenly sampling from the original data.
 * Preserves first and last values.
 */
export function downsample(data: readonly number[], targetLength: number): number[] {
  if (data.length === 0) return [];
  if (data.length <= targetLength) return [...data];

  const result: number[] = [];
  const step = (data.length - 1) / (targetLength - 1);

  for (let i = 0; i < targetLength; i++) {
    const srcIdx = Math.round(i * step);
    const val = data[srcIdx];
    if (val !== undefined) {
      result.push(val);
    }
  }

  return result;
}

/**
 * Pad an array with zeros so it reaches `targetLength`,
 * centering the original data in the middle.
 * If the array is already >= targetLength, returns a copy.
 */
export function padCenter(data: readonly number[], targetLength: number): number[] {
  if (data.length >= targetLength) return [...data];

  const padding = targetLength - data.length;
  const padLeft = Math.floor(padding / 2);
  const padRight = padding - padLeft;

  const result: number[] = [];
  for (let i = 0; i < padLeft; i++) result.push(0);
  for (const val of data) result.push(val);
  for (let i = 0; i < padRight; i++) result.push(0);

  return result;
}

/**
 * Convert a plain number array into ChartDataPoint array.
 */
export function toDataPoints(values: readonly number[]): ChartDataPoint[] {
  return values.map((value, index) => ({ index, value }));
}
