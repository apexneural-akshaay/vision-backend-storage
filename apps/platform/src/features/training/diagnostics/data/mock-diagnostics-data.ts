import type { LayerHistogramData } from "../components/gradient-histogram";

/* ══════════════════════════════════════════════════════
   1. GRADIENT MAGNITUDE VS LAYERS
   ══════════════════════════════════════════════════════ */

export interface LayerGradient {
  layer: string;
  magnitude: number;
  status: "normal" | "vanishing" | "exploding";
  saturation: number;
}

export const layerGradients: LayerGradient[] = [
  { layer: "embed", magnitude: 0.0021, status: "normal", saturation: 14 },
  { layer: "conv2d_1", magnitude: 0.0018, status: "normal", saturation: 11 },
  { layer: "conv2d_2", magnitude: 0.0009, status: "normal", saturation: 8 },
  { layer: "conv2d_3", magnitude: 0.0003, status: "vanishing", saturation: 3 },
  { layer: "conv2d_4", magnitude: 0.00008, status: "vanishing", saturation: 1 },
  { layer: "dense_1", magnitude: 0.0045, status: "normal", saturation: 22 },
  { layer: "dense_2", magnitude: 0.0089, status: "normal", saturation: 31 },
  { layer: "dense_3", magnitude: 0.0124, status: "normal", saturation: 40 },
  { layer: "dense_4", magnitude: 0.0310, status: "normal", saturation: 55 },
  { layer: "output", magnitude: 14.872, status: "exploding", saturation: 98 },
];

/* ══════════════════════════════════════════════════════
   2. GRADIENT NORM OVER EPOCHS
   ══════════════════════════════════════════════════════ */

export interface EpochGradient {
  epoch: number;
  gradNorm: number;
  avgGradNorm: number;
}

export const epochGradients: EpochGradient[] = Array.from({ length: 50 }, (_, i) => {
  const e = i + 1;
  // Simulate: stable first 30 epochs, then spikes
  const base = 0.005 + Math.sin(e * 0.15) * 0.001;
  const spike = e > 35 ? Math.random() * 0.08 * (e - 35) : 0;
  const noise = (Math.random() - 0.5) * 0.002;
  return {
    epoch: e,
    gradNorm: Math.max(0.0001, base + spike + noise),
    avgGradNorm: base + spike * 0.3,
  };
});

/* ══════════════════════════════════════════════════════
   3. LOSS CURVE + LEARNING RATE
   ══════════════════════════════════════════════════════ */

export interface LossLrPoint {
  epoch: number;
  loss: number;
  lr: number;
  valLoss: number;
}

export function generateLossLrCurve(
  baseLr: number,
  epochs = 50,
): LossLrPoint[] {
  const data: LossLrPoint[] = [];
  let loss = 2.5;
  let valLoss = 2.7;

  for (let e = 1; e <= epochs; e++) {
    // Cosine annealing LR schedule
    const lr = baseLr * 0.5 * (1 + Math.cos(Math.PI * e / epochs));

    // Loss dynamics depend on LR
    if (baseLr < 0.0005) {
      // Too low: very slow convergence
      loss -= 0.008 * Math.random();
      valLoss -= 0.006 * Math.random();
    } else if (baseLr > 0.05) {
      // Too high: unstable
      loss += (Math.random() - 0.4) * 0.3;
      valLoss += (Math.random() - 0.35) * 0.35;
    } else {
      // Sweet spot: smooth convergence
      const decay = Math.exp(-e * 0.06);
      loss = 0.15 + 2.2 * decay + (Math.random() - 0.5) * 0.04;
      valLoss = 0.22 + 2.3 * decay + (Math.random() - 0.5) * 0.06;
    }

    loss = Math.max(0.05, loss);
    valLoss = Math.max(0.08, valLoss);

    data.push({
      epoch: e,
      loss: parseFloat(loss.toFixed(4)),
      lr: parseFloat(lr.toFixed(6)),
      valLoss: parseFloat(valLoss.toFixed(4)),
    });
  }
  return data;
}

/* ══════════════════════════════════════════════════════
   4. INTERACTIVE LR PRESETS
   ══════════════════════════════════════════════════════ */

export interface LrPreset {
  label: string;
  value: number;
  behavior: string;
  gradientEffect: string;
  convergence: string;
  risk: "low" | "medium" | "high";
}

export const lrPresets: LrPreset[] = [
  {
    label: "Very Low",
    value: 0.00001,
    behavior: "Extremely slow learning",
    gradientEffect: "Gradients vanish — near-zero updates",
    convergence: "May never converge in reasonable time",
    risk: "high",
  },
  {
    label: "Low",
    value: 0.0001,
    behavior: "Slow but stable",
    gradientEffect: "Small gradient magnitudes, possible vanishing in deep layers",
    convergence: "Converges eventually but very slowly",
    risk: "medium",
  },
  {
    label: "Optimal",
    value: 0.001,
    behavior: "Stable convergence",
    gradientEffect: "Healthy gradient flow across all layers",
    convergence: "Smooth loss decrease, good generalization",
    risk: "low",
  },
  {
    label: "High",
    value: 0.01,
    behavior: "Fast but risky",
    gradientEffect: "Large gradient steps, may overshoot minima",
    convergence: "Fast initially, may oscillate near optimum",
    risk: "medium",
  },
  {
    label: "Too High",
    value: 0.1,
    behavior: "Unstable / divergent",
    gradientEffect: "Exploding gradients — massive weight updates",
    convergence: "Loss spikes, NaN values, training collapse",
    risk: "high",
  },
];

/* ══════════════════════════════════════════════════════
   5. RUN COMPARISON DATA
   ══════════════════════════════════════════════════════ */

export interface RunConfig {
  id: string;
  name: string;
  lr: number;
  optimizer: string;
  epochs: number;
  finalLoss: number;
  finalAccuracy: number;
  gradientHealth: string;
  convergenceSpeed: string;
  status: "completed" | "diverged";
}

export const comparisonRuns: RunConfig[] = [
  {
    id: "run-a",
    name: "Run A",
    lr: 0.0001,
    optimizer: "Adam",
    epochs: 50,
    finalLoss: 1.82,
    finalAccuracy: 0.421,
    gradientHealth: "Vanishing in layers 3-5",
    convergenceSpeed: "Very slow",
    status: "completed",
  },
  {
    id: "run-b",
    name: "Run B",
    lr: 0.001,
    optimizer: "Adam",
    epochs: 50,
    finalLoss: 0.18,
    finalAccuracy: 0.946,
    gradientHealth: "Healthy across all layers",
    convergenceSpeed: "Fast & stable",
    status: "completed",
  },
  {
    id: "run-c",
    name: "Run C",
    lr: 0.01,
    optimizer: "SGD",
    epochs: 50,
    finalLoss: 0.34,
    finalAccuracy: 0.891,
    gradientHealth: "Mild instability in final layers",
    convergenceSpeed: "Fast, some oscillation",
    status: "completed",
  },
  {
    id: "run-d",
    name: "Run D",
    lr: 0.1,
    optimizer: "SGD",
    epochs: 50,
    finalLoss: 8.72,
    finalAccuracy: 0.102,
    gradientHealth: "Exploding — diverged at epoch 12",
    convergenceSpeed: "Diverged",
    status: "diverged",
  },
];

export function generateRunLossCurve(run: RunConfig): LossLrPoint[] {
  return generateLossLrCurve(run.lr, run.epochs);
}

/* ══════════════════════════════════════════════════════
   6. HISTOGRAM DATA (reuse from existing)
   ══════════════════════════════════════════════════════ */

function generateBins(
  center: number,
  spread: number,
  numBins: number,
  maxCount: number,
) {
  const bins = [];
  const binWidth = (spread * 2) / numBins;
  const start = center - spread;
  for (let i = 0; i < numBins; i++) {
    const binMin = start + i * binWidth;
    const binMax = binMin + binWidth;
    const binCenter = (binMin + binMax) / 2;
    const dist = (binCenter - center) / (spread * 0.4);
    const count = Math.max(0, Math.round(maxCount * Math.exp(-0.5 * dist * dist)));
    bins.push({ min: binMin, max: binMax, count });
  }
  return bins;
}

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

export const histogramLayers: LayerHistogramData[] = [
  {
    layerName: "dense_10",
    subLayers: [
      { name: "bias_0", tag: "train", snapshots: generateSnapshots(steps, 0.02, 0.18, 0.003) },
      { name: "kernel_0", tag: "train", snapshots: generateSnapshots(steps, 0.0, 0.5, 0.01) },
    ],
  },
  {
    layerName: "dense_11",
    subLayers: [
      { name: "bias_0", tag: "train", snapshots: generateSnapshots(steps, -0.01, 0.15, 0.002) },
      { name: "kernel_0", tag: "train", snapshots: generateSnapshots(steps, 0.0, 0.8, -0.02) },
    ],
  },
  {
    layerName: "conv2d_1",
    subLayers: [
      { name: "bias_0", tag: "train", snapshots: generateSnapshots(steps, 0.0, 0.1, 0.001) },
      { name: "kernel_0", tag: "train", snapshots: generateSnapshots(steps, 0.0, 0.3, 0.005) },
    ],
  },
  {
    layerName: "conv2d_2",
    subLayers: [
      { name: "bias_0", tag: "train", snapshots: generateSnapshots(steps, 0.01, 0.12, -0.001) },
      { name: "kernel_0", tag: "train", snapshots: generateSnapshots(steps, 0.0, 0.45, 0.008) },
    ],
  },
  {
    layerName: "batch_norm_1",
    subLayers: [
      { name: "gamma_0", tag: "train", snapshots: generateSnapshots(steps, 1.0, 0.2, -0.005) },
      { name: "beta_0", tag: "train", snapshots: generateSnapshots(steps, 0.0, 0.15, 0.003) },
    ],
  },
];

/* ══════════════════════════════════════════════════════
   ANOMALIES
   ══════════════════════════════════════════════════════ */

export interface Anomaly {
  type: string;
  layer: string;
  severity: "critical" | "warning" | "info";
  cause: string;
  impact: string;
  fix: string;
}

export const anomalies: Anomaly[] = [
  {
    type: "Exploding Gradient",
    layer: "output",
    severity: "critical",
    cause: "Learning rate too high for this layer depth",
    impact: "Training divergence, NaN loss values",
    fix: "Reduce learning rate by 10x or add gradient clipping (max_norm=1.0)",
  },
  {
    type: "Vanishing Gradient",
    layer: "conv2d_3",
    severity: "warning",
    cause: "Sigmoid activation causing saturation in early layers",
    impact: "Slow convergence, early layers not learning",
    fix: "Switch to ReLU/GELU activation or use residual connections",
  },
  {
    type: "Vanishing Gradient",
    layer: "conv2d_4",
    severity: "warning",
    cause: "Gradient signal attenuated through 4 conv layers without skip connections",
    impact: "First conv layers effectively frozen — not adapting",
    fix: "Add skip/residual connections or use batch normalization between layers",
  },
  {
    type: "Dead Neurons",
    layer: "conv2d_1",
    severity: "info",
    cause: "3% of neurons never activate (ReLU dying)",
    impact: "Reduced model capacity in first conv layer",
    fix: "Use Leaky ReLU or apply He initialization",
  },
];
