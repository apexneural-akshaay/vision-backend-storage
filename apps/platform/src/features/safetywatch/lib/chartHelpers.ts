import { ChartOptions } from 'chart.js';

const TICK_COLOR = '#888780';

export function baseLineOptions(isDark: boolean): ChartOptions<'line'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { mode: 'index', intersect: false } },
    scales: {
      x: {
        grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' },
        ticks: { color: TICK_COLOR, font: { family: 'JetBrains Mono', size: 10 } },
        border: { display: false },
      },
      y: {
        grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' },
        ticks: { color: TICK_COLOR, font: { family: 'JetBrains Mono', size: 10 } },
        border: { display: false },
      },
    },
    elements: { point: { radius: 0, hoverRadius: 4 } },
  };
}

export function baseDoughnutOptions(): ChartOptions<'doughnut'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: { legend: { display: false }, tooltip: { mode: 'point', intersect: true } },
  };
}

export function baseBarOptions(isDark: boolean, horizontal = false): ChartOptions<'bar'> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    plugins: { legend: { display: false } },
    scales: {
      x: {
        grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' },
        ticks: { color: TICK_COLOR, font: { family: 'JetBrains Mono', size: 10 } },
        border: { display: false },
      },
      y: {
        grid: { color: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.05)' },
        ticks: { color: TICK_COLOR, font: { family: 'JetBrains Mono', size: 10 } },
        border: { display: false },
      },
    },
    elements: {
      bar: { borderRadius: horizontal ? 3 : 4 },
    },
  };
}

export function hexToRgba(hex: string, alpha: number): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}
