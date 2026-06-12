<script lang="ts">
  import { scaleLinear } from "d3-scale";
  import { line } from "d3-shape";
  import { downsample, toDataPoints, type ChartDataPoint } from "$lib/chart";

  interface Props {
    data: number[];
    label?: string;
    width?: number;
    height?: number;
  }

  let { data, label = "WPM chart", width = 600, height = 200 }: Props = $props();

  const margin = { top: 20, right: 20, bottom: 40, left: 50 };
  const innerWidth = $derived(width - margin.left - margin.right);
  const innerHeight = $derived(height - margin.top - margin.bottom);

  const chartData = $derived(downsample(data, 60));
  const dataPoints = $derived(toDataPoints(chartData));

  const xScale = $derived(
    scaleLinear()
      .domain([0, Math.max(1, chartData.length - 1)])
      .range([0, innerWidth])
  );

  const yScale = $derived(
    scaleLinear()
      .domain([0, Math.max(1, ...chartData)])
      .nice()
      .range([innerHeight, 0])
  );

  const linePath = $derived(
    line<{ index: number; value: number }>()
      .x((d) => xScale(d.index) ?? 0)
      .y((d) => yScale(d.value) ?? 0)(dataPoints) ?? ""
  );

  const yTicks = $derived(yScale.ticks(5));
  const xTicks = $derived(xScale.ticks(5));

  let tooltipData: ChartDataPoint | null = $state(null);
  let tooltipX = $state(0);
  let tooltipY = $state(0);

  function showTooltip(event: MouseEvent, point: ChartDataPoint): void {
    tooltipData = point;
    tooltipX = event.offsetX;
    tooltipY = event.offsetY;
  }

  function hideTooltip(): void {
    tooltipData = null;
  }
</script>

{#if chartData.length === 0}
  <svg {width} {height} role="img" aria-label={label}>
    <text x={width / 2} y={height / 2} text-anchor="middle" fill="currentColor">
      No data available
    </text>
  </svg>
{:else}
  <svg {width} {height} role="img" aria-label={label} class="wpm-chart">
    <g transform="translate({margin.left},{margin.top})">
      <!-- Y axis -->
      <g class="axis y-axis">
        {#each yTicks as tick}
          <g transform="translate(0,{yScale(tick) ?? 0})">
            <line x2={innerWidth} stroke="var(--border-color)" stroke-opacity="0.3" />
            <text x="-10" dy="0.32em" text-anchor="end" fill="currentColor" font-size="12">
              {tick}
            </text>
          </g>
        {/each}
      </g>

      <!-- X axis -->
      <g class="axis x-axis" transform="translate(0,{innerHeight})">
        <line x2={innerWidth} stroke="var(--border-color)" />
        {#each xTicks as tick}
          <g transform="translate({xScale(tick) ?? 0},0)">
            <text y="20" text-anchor="middle" fill="currentColor" font-size="12">
              {Math.round(tick)}s
            </text>
          </g>
        {/each}
      </g>

      <!-- Line -->
      <path d={linePath} fill="none" stroke="var(--accent)" stroke-width="2" />

      <!-- Data points -->
      {#each dataPoints as point}
        <circle
          cx={xScale(point.index) ?? 0}
          cy={yScale(point.value) ?? 0}
          r="3"
          fill="var(--accent)"
          role="graphics-symbol"
          aria-label="{point.value} WPM at {point.index}s"
          tabindex="-1"
          onmouseover={(e) => showTooltip(e, point)}
          onmouseout={hideTooltip}
          onfocus={(e) => showTooltip(e as unknown as MouseEvent, point)}
          onblur={hideTooltip}
        >
          <title>{point.value} WPM at {point.index}s</title>
        </circle>
      {/each}

      <!-- Axis labels -->
      <text
        x={innerWidth / 2}
        y={innerHeight + 35}
        text-anchor="middle"
        fill="currentColor"
        font-size="12"
      >
        Time (seconds)
      </text>
      <text
        x={-innerHeight / 2}
        y={-35}
        transform="rotate(-90)"
        text-anchor="middle"
        fill="currentColor"
        font-size="12"
      >
        WPM
      </text>
    </g>
  </svg>
  {#if tooltipData}
    <div
      class="chart-tooltip"
      style="left: {tooltipX + 10}px; top: {tooltipY - 30}px;"
    >
      <strong>{tooltipData.value} WPM</strong>
      <span>at {tooltipData.index}s</span>
    </div>
  {/if}
{/if}

<style>
  .wpm-chart {
    max-width: 100%;
    height: auto;
  }

  .chart-tooltip {
    position: absolute;
    background: var(--bg-secondary);
    border: 1px solid var(--border-color);
    border-radius: var(--border-radius);
    padding: var(--space-xs) var(--space-sm);
    font-size: var(--font-size-sm);
    color: var(--text-primary);
    pointer-events: none;
    white-space: nowrap;
    z-index: 10;
  }

  .chart-tooltip strong {
    color: var(--accent);
    margin-right: var(--space-xs);
  }
</style>
