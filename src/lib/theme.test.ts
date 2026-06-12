import { describe, it, expect } from "bun:test";
import { resolveTheme, applyThemeToDocument } from "./theme";

describe("resolveTheme", () => {
  it("returns 'dark' when theme is 'dark'", () => {
    expect(resolveTheme("dark", true)).toBe("dark");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("returns 'light' when theme is 'light'", () => {
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("light", false)).toBe("light");
  });

  it("returns 'dark' when theme is 'system' and prefers dark", () => {
    expect(resolveTheme("system", true)).toBe("dark");
  });

  it("returns 'light' when theme is 'system' and prefers light", () => {
    expect(resolveTheme("system", false)).toBe("light");
  });
});

describe("applyThemeToDocument", () => {
  it("sets data-theme attribute on documentElement", () => {
    const mockElement = { setAttribute: (attr: string, val: string) => {} };
    const calls: [string, string][] = [];
    mockElement.setAttribute = (attr: string, val: string) => {
      calls.push([attr, val]);
    };
    applyThemeToDocument("dark", mockElement as unknown as HTMLElement);
    expect(calls).toEqual([["data-theme", "dark"]]);
  });

  it("sets data-theme to 'light' when resolved as light", () => {
    const mockElement = { setAttribute: (attr: string, val: string) => {} };
    const calls: [string, string][] = [];
    mockElement.setAttribute = (attr: string, val: string) => {
      calls.push([attr, val]);
    };
    applyThemeToDocument("light", mockElement as unknown as HTMLElement);
    expect(calls).toEqual([["data-theme", "light"]]);
  });
});
