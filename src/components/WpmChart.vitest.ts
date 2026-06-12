import { describe, it, expect } from "vitest";
import { render } from "@testing-library/svelte";
import WpmChart from "./WpmChart.svelte";

describe("WpmChart", () => {
  const sampleData = [30, 45, 50, 55, 60, 58, 62, 65, 70, 68];

  it("renders an SVG element with role img", () => {
    const { container } = render(WpmChart, { props: { data: sampleData } });
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("role")).toBe("img");
  });

  it("renders with an accessible label", () => {
    const { container } = render(WpmChart, {
      props: { data: sampleData, label: "WPM over time" },
    });
    const svg = container.querySelector("svg");
    expect(svg?.getAttribute("aria-label")).toBe("WPM over time");
  });

  it("renders a path element for the line", () => {
    const { container } = render(WpmChart, { props: { data: sampleData } });
    const path = container.querySelector("path");
    expect(path).not.toBeNull();
  });

  it("renders axis text labels", () => {
    const { container } = render(WpmChart, { props: { data: sampleData } });
    const texts = container.querySelectorAll("text");
    expect(texts.length).toBeGreaterThan(0);
  });

  it("handles empty data gracefully — shows placeholder text", () => {
    const { container } = render(WpmChart, { props: { data: [] } });
    const text = container.querySelector("text");
    expect(text?.textContent).toContain("No data");
  });

  it("handles short data (less than 5 points)", () => {
    const { container } = render(WpmChart, { props: { data: [40, 50, 60] } });
    const path = container.querySelector("path");
    expect(path).not.toBeNull();
  });

  it("renders circles for data points", () => {
    const { container } = render(WpmChart, { props: { data: sampleData } });
    const circles = container.querySelectorAll("circle");
    expect(circles.length).toBe(sampleData.length);
  });

  it("shows tooltip on circle hover with WPM and time", async () => {
    const { container } = render(WpmChart, { props: { data: sampleData } });
    const circles = container.querySelectorAll("circle");
    const firstCircle = circles[0];
    expect(firstCircle).toBeTruthy();

    // Simulate mouseover
    firstCircle?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 0));

    const tooltip = container.querySelector(".chart-tooltip");
    expect(tooltip).not.toBeNull();
    expect(tooltip?.textContent).toContain("WPM");
  });

  it("hides tooltip on mouseout", async () => {
    const { container } = render(WpmChart, { props: { data: sampleData } });
    const circles = container.querySelectorAll("circle");
    const firstCircle = circles[0];

    firstCircle?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 0));
    expect(container.querySelector(".chart-tooltip")).not.toBeNull();

    firstCircle?.dispatchEvent(new MouseEvent("mouseout", { bubbles: true }));
    await new Promise((r) => setTimeout(r, 0));
    expect(container.querySelector(".chart-tooltip")).toBeNull();
  });
});
