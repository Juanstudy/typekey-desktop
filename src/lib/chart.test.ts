import { describe, it, expect } from "vitest";
import { downsample, padCenter, type ChartDataPoint } from "./chart";

describe("downsample", () => {
  it("reduces 120 points to approximately 60", () => {
    const data: number[] = Array.from({ length: 120 }, (_, i) => 30 + Math.sin(i / 10) * 15);
    const result = downsample(data, 60);
    expect(result.length).toBeGreaterThanOrEqual(55);
    expect(result.length).toBeLessThanOrEqual(65);
  });

  it("preserves overall shape — first and last values match", () => {
    const data: number[] = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    const result = downsample(data, 5);
    expect(result[0]).toBe(10);
    expect(result[result.length - 1]).toBe(100);
  });

  it("returns original array when target is larger than data", () => {
    const data: number[] = [10, 20, 30];
    const result = downsample(data, 100);
    expect(result).toEqual([10, 20, 30]);
  });

  it("handles empty array", () => {
    const result = downsample([], 60);
    expect(result).toEqual([]);
  });

  it("handles single element", () => {
    const result = downsample([42], 10);
    expect(result).toEqual([42]);
  });

  it("produces evenly spaced samples from linear data", () => {
    const data: number[] = Array.from({ length: 100 }, (_, i) => i);
    const result = downsample(data, 10);
    expect(result.length).toBe(10);
    // Linear data: each sample should be ~10 apart
    for (let i = 1; i < result.length; i++) {
      const diff = (result[i] ?? 0) - (result[i - 1] ?? 0);
      expect(diff).toBeGreaterThan(5);
      expect(diff).toBeLessThan(15);
    }
  });
});

describe("padCenter", () => {
  it("pads shorter array to target length with zeros on both sides", () => {
    const data: number[] = [10, 20, 30];
    const result = padCenter(data, 7);
    expect(result.length).toBe(7);
    // 2 zeros left, [10,20,30], 2 zeros right
    expect(result[0]).toBe(0);
    expect(result[1]).toBe(0);
    expect(result[2]).toBe(10);
    expect(result[3]).toBe(20);
    expect(result[4]).toBe(30);
    expect(result[5]).toBe(0);
    expect(result[6]).toBe(0);
  });

  it("returns original when already at target length", () => {
    const data: number[] = [1, 2, 3, 4, 5];
    const result = padCenter(data, 5);
    expect(result).toEqual([1, 2, 3, 4, 5]);
  });

  it("returns original when longer than target", () => {
    const data: number[] = [1, 2, 3, 4, 5];
    const result = padCenter(data, 3);
    expect(result).toEqual([1, 2, 3, 4, 5]);
  });

  it("handles empty array — all zeros", () => {
    const result = padCenter([], 5);
    expect(result).toEqual([0, 0, 0, 0, 0]);
  });

  it("pads asymmetrically when difference is odd", () => {
    const data: number[] = [10, 20];
    const result = padCenter(data, 5);
    expect(result.length).toBe(5);
    // 1 zero left, [10, 20], 2 zeros right (or vice versa)
    expect(result).toContain(10);
    expect(result).toContain(20);
    const zeroCount = result.filter((v) => v === 0).length;
    expect(zeroCount).toBe(3);
  });
});

describe("ChartDataPoint", () => {
  it("has index and value fields", () => {
    const point: ChartDataPoint = { index: 0, value: 42 };
    expect(point.index).toBe(0);
    expect(point.value).toBe(42);
  });
});
