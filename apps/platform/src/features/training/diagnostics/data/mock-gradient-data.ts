import type { LayerHistogramData } from "../components/gradient-histogram";

// Generate a gaussian-ish distribution of histogram bins
function generateBins(
  center: number,
  spread: number,
  numBins: number,
  maxCount: number,
): { min: number; max: number; count: number }[] {
  const bins = [];
  const binWidth = (spread * 2) / numBins;
  const start = center - spread;
  for (let i = 0; i < numBins; i++) {
    const binMin = start + i * binWidth;
    const binMax = binMin + binWidth;
    const binCenter = (binMin + binMax) / 2;
    // Gaussian-like shape
    const dist = (binCenter - center) / (spread * 0.4);
    const count = Math.max(0, Math.round(maxCount * Math.exp(-0.5 * dist * dist)));
    bins.push({ min: binMin, max: binMax, count });
  }
  return bins;
}

// Generate snapshots with slight drift per step
function generateSnapshots(
  steps: number[],
  centerInit: number,
  spread: number,
  drift: number,
) {
  return steps.map((step, i) => ({
    step,
    bins: generateBins(
      centerInit + drift * i * (Math.random() * 0.5 + 0.75),
      spread * (1 + i * 0.05),
      30,
      200 + Math.round(Math.random() * 80),
    ),
  }));
}

const steps = [1, 50, 100, 200, 400, 600, 800, 1000];

export const mockGradientData: LayerHistogramData[] = [
  {
    layerName: "dense_10",
    subLayers: [
      {
        name: "bias_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.02, 0.18, 0.003),
      },
      {
        name: "kernel_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.0, 0.5, 0.01),
      },
    ],
  },
  {
    layerName: "dense_11",
    subLayers: [
      {
        name: "bias_0",
        tag: "train",
        snapshots: generateSnapshots(steps, -0.01, 0.15, 0.002),
      },
      {
        name: "kernel_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.0, 0.8, -0.02),
      },
    ],
  },
  {
    layerName: "conv2d_1",
    subLayers: [
      {
        name: "bias_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.0, 0.1, 0.001),
      },
      {
        name: "kernel_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.0, 0.3, 0.005),
      },
    ],
  },
  {
    layerName: "conv2d_2",
    subLayers: [
      {
        name: "bias_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.01, 0.12, -0.001),
      },
      {
        name: "kernel_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.0, 0.45, 0.008),
      },
    ],
  },
  {
    layerName: "batch_norm_1",
    subLayers: [
      {
        name: "gamma_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 1.0, 0.2, -0.005),
      },
      {
        name: "beta_0",
        tag: "train",
        snapshots: generateSnapshots(steps, 0.0, 0.15, 0.003),
      },
    ],
  },
];
