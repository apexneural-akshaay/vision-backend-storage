import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft, Save, Rocket, Cpu, ChevronDown, X, Plus, Trash2,
  ArrowUp, ArrowDown, Search, Layers, Box, Eye, Shield, Scan,
  LayoutGrid, Grid3X3, Sparkles, Minus, Target, CircleDot, GitMerge,
  ZoomIn, ZoomOut, Maximize,
} from "lucide-react";
import { Button, Badge, Card, CardHeader, CardTitle, CardBody, CardFooter, InfoCard, Select, Input } from "@vision/ui";
import { cn } from "@/lib/cn";
import type { LucideIcon } from "lucide-react";

/* ════════════════════════════════════════
   Layer Catalog — what you can add
   ════════════════════════════════════════ */

interface LayerTemplate {
  type: string;
  label: string;
  description: string;
  category: string;
  icon: LucideIcon;
  color: string;
  defaultChannels: number;
  defaultDetails: string;
  defaultSubLayers: { name: string; params: string }[];
  defaultParams: Record<string, string>;
}

const LAYER_CATALOG: Record<string, LayerTemplate[]> = {
  Input: [
    { type: "image_input", label: "Image Input", description: "Input tensor (B, C, H, W)", category: "Input", icon: Eye, color: "#7c3aed", defaultChannels: 3, defaultDetails: "RGB image", defaultSubLayers: [{ name: "Input", params: "H×W×3" }], defaultParams: { height: "640", width: "640", channels: "3", dtype: "float32", normalize: "true", mean: "0.485,0.456,0.406", std: "0.229,0.224,0.225" } },
  ],
  Convolution: [
    { type: "conv_block", label: "Conv + BN + Act", description: "Conv2d → BatchNorm → Activation fused block", category: "Convolution", icon: Grid3X3, color: "#3b82f6", defaultChannels: 64, defaultDetails: "3×3, stride=1, SiLU", defaultSubLayers: [{ name: "Conv2d", params: "3×3, 64f, s=1" }, { name: "BatchNorm2d", params: "64" }, { name: "SiLU", params: "" }], defaultParams: { in_channels: "auto", out_channels: "64", kernel_size: "3", stride: "1", padding: "1", dilation: "1", groups: "1", bias: "false", padding_mode: "zeros", activation: "SiLU", weight_init: "kaiming_uniform" } },
    { type: "conv2d", label: "Conv2d (bare)", description: "torch.nn.Conv2d — plain 2D convolution", category: "Convolution", icon: Grid3X3, color: "#3b82f6", defaultChannels: 64, defaultDetails: "3×3, stride=1", defaultSubLayers: [{ name: "Conv2d", params: "3×3, 64f, s=1" }], defaultParams: { in_channels: "auto", out_channels: "64", kernel_size: "3", stride: "1", padding: "1", dilation: "1", groups: "1", bias: "true", padding_mode: "zeros", weight_init: "kaiming_uniform" } },
    { type: "depthwise_conv", label: "Depthwise Conv", description: "Depthwise separable convolution (groups=in_channels)", category: "Convolution", icon: Grid3X3, color: "#3b82f6", defaultChannels: 64, defaultDetails: "3×3, depthwise", defaultSubLayers: [{ name: "DepthwiseConv2d", params: "3×3" }, { name: "Conv2d 1×1", params: "→ 64" }], defaultParams: { in_channels: "auto", out_channels: "64", kernel_size: "3", stride: "1", padding: "1", dilation: "1", bias: "false", activation: "SiLU" } },
  ],
  Normalization: [
    { type: "batchnorm", label: "BatchNorm2d", description: "torch.nn.BatchNorm2d — batch normalization", category: "Normalization", icon: Layers, color: "#06b6d4", defaultChannels: 64, defaultDetails: "momentum=0.1", defaultSubLayers: [{ name: "BatchNorm2d", params: "momentum=0.1, eps=1e-5" }], defaultParams: { num_features: "auto", eps: "1e-5", momentum: "0.1", affine: "true", track_running_stats: "true" } },
    { type: "groupnorm", label: "GroupNorm", description: "torch.nn.GroupNorm — group normalization", category: "Normalization", icon: Layers, color: "#06b6d4", defaultChannels: 64, defaultDetails: "32 groups", defaultSubLayers: [{ name: "GroupNorm", params: "32 groups" }], defaultParams: { num_groups: "32", num_channels: "auto", eps: "1e-5", affine: "true" } },
  ],
  Activation: [
    { type: "relu", label: "ReLU", description: "torch.nn.ReLU — Rectified Linear Unit", category: "Activation", icon: Sparkles, color: "#22c55e", defaultChannels: 0, defaultDetails: "inplace", defaultSubLayers: [{ name: "ReLU", params: "inplace=True" }], defaultParams: { inplace: "true" } },
    { type: "silu", label: "SiLU / Swish", description: "torch.nn.SiLU — Sigmoid Linear Unit (x·σ(x))", category: "Activation", icon: Sparkles, color: "#22c55e", defaultChannels: 0, defaultDetails: "", defaultSubLayers: [{ name: "SiLU", params: "" }], defaultParams: { inplace: "false" } },
    { type: "gelu", label: "GELU", description: "torch.nn.GELU — Gaussian Error Linear Unit", category: "Activation", icon: Sparkles, color: "#22c55e", defaultChannels: 0, defaultDetails: "", defaultSubLayers: [{ name: "GELU", params: "" }], defaultParams: { approximate: "none" } },
  ],
  Pooling: [
    { type: "maxpool", label: "MaxPool2d", description: "torch.nn.MaxPool2d — max pooling", category: "Pooling", icon: Minus, color: "#f59e0b", defaultChannels: 0, defaultDetails: "2×2, stride=2", defaultSubLayers: [{ name: "MaxPool2d", params: "k=2, s=2" }], defaultParams: { kernel_size: "2", stride: "2", padding: "0", dilation: "1", ceil_mode: "false", return_indices: "false" } },
    { type: "avgpool", label: "AvgPool2d", description: "torch.nn.AvgPool2d — average pooling", category: "Pooling", icon: Minus, color: "#f59e0b", defaultChannels: 0, defaultDetails: "2×2, stride=2", defaultSubLayers: [{ name: "AvgPool2d", params: "k=2, s=2" }], defaultParams: { kernel_size: "2", stride: "2", padding: "0", ceil_mode: "false", count_include_pad: "true" } },
    { type: "adaptive_avgpool", label: "AdaptiveAvgPool", description: "torch.nn.AdaptiveAvgPool2d", category: "Pooling", icon: Minus, color: "#f59e0b", defaultChannels: 0, defaultDetails: "output=1×1", defaultSubLayers: [{ name: "AdaptiveAvgPool2d", params: "(1,1)" }], defaultParams: { output_height: "1", output_width: "1" } },
    { type: "sppf", label: "SPPF", description: "Spatial Pyramid Pooling - Fast (YOLOv8)", category: "Pooling", icon: Minus, color: "#f59e0b", defaultChannels: 512, defaultDetails: "kernel=5", defaultSubLayers: [{ name: "Conv2d 1×1", params: "→ c/2" }, { name: "MaxPool2d ×3", params: "k=5, sequential concat" }, { name: "Conv2d 1×1", params: "→ c" }], defaultParams: { in_channels: "auto", out_channels: "512", pool_kernel: "5" } },
  ],
  Block: [
    { type: "residual_block", label: "Residual Block", description: "ResNet bottleneck block with skip connection", category: "Block", icon: Box, color: "#6366f1", defaultChannels: 64, defaultDetails: "64ch, ×1", defaultSubLayers: [{ name: "Conv2d 1×1", params: "downproject" }, { name: "Conv2d 3×3", params: "spatial" }, { name: "Conv2d 1×1", params: "upproject" }, { name: "Skip + Add", params: "residual" }], defaultParams: { in_channels: "auto", bottleneck_channels: "64", out_channels: "256", repeat: "1", stride: "1", downsample: "auto", shortcut: "true", weight_init: "kaiming_uniform" } },
    { type: "c2f", label: "C2f Block", description: "CSP Bottleneck with 2 convolutions (YOLOv8)", category: "Block", icon: Box, color: "#6366f1", defaultChannels: 128, defaultDetails: "128ch, ×2", defaultSubLayers: [{ name: "Conv2d 1×1", params: "split channels" }, { name: "Bottleneck ×n", params: "with shortcut" }, { name: "Conv2d 1×1", params: "concat + project" }], defaultParams: { in_channels: "auto", out_channels: "128", num_bottlenecks: "2", shortcut: "true", expansion: "0.5", activation: "SiLU" } },
    { type: "mbconv", label: "MBConv", description: "Mobile Inverted Bottleneck + Squeeze-Excite (EfficientNet)", category: "Block", icon: Box, color: "#6366f1", defaultChannels: 64, defaultDetails: "expand=6, SE", defaultSubLayers: [{ name: "Conv2d 1×1", params: "expand" }, { name: "DepthwiseConv k×k", params: "" }, { name: "SE Block", params: "" }, { name: "Conv2d 1×1", params: "project" }], defaultParams: { in_channels: "auto", out_channels: "64", expand_ratio: "6", kernel_size: "3", stride: "1", se_ratio: "0.25", drop_path_rate: "0.0", activation: "SiLU", repeat: "1" } },
  ],
  Attention: [
    { type: "self_attention", label: "Self-Attention", description: "Multi-Head Self Attention (transformer)", category: "Attention", icon: Target, color: "#ec4899", defaultChannels: 256, defaultDetails: "8 heads", defaultSubLayers: [{ name: "Q/K/V Linear", params: "dim=256" }, { name: "Scaled Dot-Product", params: "8 heads" }, { name: "Output Linear", params: "256" }], defaultParams: { embed_dim: "256", num_heads: "8", dropout: "0.0", bias: "true", add_bias_kv: "false", batch_first: "true" } },
    { type: "se_block", label: "SE Block", description: "Squeeze-and-Excitation channel attention", category: "Attention", icon: Target, color: "#ec4899", defaultChannels: 0, defaultDetails: "reduction=16", defaultSubLayers: [{ name: "AdaptiveAvgPool", params: "(1,1)" }, { name: "FC → ReLU → FC → Sigmoid", params: "" }, { name: "Channel-wise scale", params: "" }], defaultParams: { channels: "auto", reduction_ratio: "16", activation: "ReLU" } },
  ],
  Head: [
    { type: "detect_head", label: "Detection Head", description: "Decoupled detection head (cls + reg branches)", category: "Head", icon: Scan, color: "#ef4444", defaultChannels: 128, defaultDetails: "7 cls, 3 scales", defaultSubLayers: [{ name: "Conv2d 3×3", params: "cls branch" }, { name: "Conv2d 3×3", params: "reg branch" }, { name: "Conv2d 1×1", params: "→ (4+nc)" }], defaultParams: { in_channels: "auto", num_classes: "7", num_scales: "3", strides: "8,16,32", reg_max: "16", cls_activation: "sigmoid", anchor_free: "true" } },
    { type: "classify_head", label: "Classify Head", description: "Global pool → Linear → Softmax", category: "Head", icon: Shield, color: "#ef4444", defaultChannels: 1000, defaultDetails: "1000 classes", defaultSubLayers: [{ name: "Flatten", params: "" }, { name: "Linear", params: "→ num_classes" }, { name: "Softmax", params: "" }], defaultParams: { in_features: "auto", num_classes: "1000", dropout: "0.0", weight_init: "normal_0.01" } },
    { type: "segment_head", label: "Segment Head", description: "Instance segmentation mask prediction", category: "Head", icon: LayoutGrid, color: "#ef4444", defaultChannels: 32, defaultDetails: "7 cls, 32 masks", defaultSubLayers: [{ name: "Conv2d 3×3", params: "mask branch" }, { name: "Proto head", params: "32 prototypes" }, { name: "Coefficient head", params: "per class" }], defaultParams: { in_channels: "auto", num_classes: "7", mask_dim: "32", num_protos: "256", proto_kernel: "1" } },
  ],
  Utility: [
    { type: "flatten", label: "Flatten", description: "torch.nn.Flatten — reshape to 1D", category: "Utility", icon: ArrowDown, color: "#64748b", defaultChannels: 0, defaultDetails: "", defaultSubLayers: [{ name: "Flatten", params: "start_dim=1" }], defaultParams: { start_dim: "1", end_dim: "-1" } },
    { type: "dropout", label: "Dropout", description: "torch.nn.Dropout — regularization", category: "Utility", icon: CircleDot, color: "#64748b", defaultChannels: 0, defaultDetails: "p=0.5", defaultSubLayers: [{ name: "Dropout", params: "p=0.5" }], defaultParams: { p: "0.5", inplace: "false" } },
    { type: "upsample", label: "Upsample", description: "torch.nn.Upsample — spatial upsampling", category: "Utility", icon: Plus, color: "#64748b", defaultChannels: 0, defaultDetails: "2×, nearest", defaultSubLayers: [{ name: "Upsample", params: "scale=2, nearest" }], defaultParams: { scale_factor: "2", mode: "nearest", align_corners: "false" } },
    { type: "concat", label: "Concat", description: "torch.cat — concatenate along channel dim", category: "Utility", icon: GitMerge, color: "#64748b", defaultChannels: 0, defaultDetails: "dim=1", defaultSubLayers: [{ name: "Concat", params: "dim=1" }], defaultParams: { dim: "1" } },
  ],
};

const ALL_TEMPLATES = Object.values(LAYER_CATALOG).flat();
function findTemplate(type: string) { return ALL_TEMPLATES.find((t) => t.type === type); }

/* ════════════════════════════════════════
   Architecture Node (user-built layer)
   ════════════════════════════════════════ */

interface ArchNode {
  id: string;
  type: string;
  label: string;
  category: string;
  channels: number;
  details: string;
  color: string;
  repeat?: number;
  outputShape: string;
  subLayers: { name: string; params: string }[];
  params: Record<string, string>;
}

let nodeCounter = 0;
function nextId() { return `n-${++nodeCounter}`; }

/* ════════════════════════════════════════
   Pre-built templates (quick-start)
   ════════════════════════════════════════ */

interface PresetArch {
  id: string;
  name: string;
  desc: string;
  params: string;
  nodes: Omit<ArchNode, "id">[];
}

function mk(type: string, overrides?: Partial<Omit<ArchNode, "id">>): Omit<ArchNode, "id"> {
  const t = findTemplate(type)!;
  return {
    type, label: overrides?.label ?? t.label, category: t.category, channels: overrides?.channels ?? t.defaultChannels,
    details: overrides?.details ?? t.defaultDetails, color: overrides?.color ?? t.color, repeat: overrides?.repeat,
    outputShape: overrides?.outputShape ?? "", subLayers: overrides?.subLayers ?? t.defaultSubLayers,
    params: { ...t.defaultParams, ...overrides?.params },
  };
}

const PRESETS: PresetArch[] = [
  {
    id: "yolov8s", name: "YOLOv8-Small", desc: "CSPDarknet + PAN + Detect head", params: "11.2M",
    nodes: [
      mk("image_input", { outputShape: "[B,3,640,640]" }),
      mk("conv_block", { channels: 32, details: "3×3, s=2, SiLU", color: "#f97316", outputShape: "[B,32,320,320]" }),
      mk("conv_block", { channels: 64, details: "3×3, s=2, SiLU", color: "#f97316", outputShape: "[B,64,160,160]" }),
      mk("c2f", { channels: 64, details: "64ch, shortcut", repeat: 1, color: "#f97316", outputShape: "[B,64,160,160]" }),
      mk("conv_block", { channels: 128, details: "3×3, s=2, SiLU", color: "#f97316", outputShape: "[B,128,80,80]" }),
      mk("c2f", { channels: 128, details: "128ch, shortcut", repeat: 2, color: "#f97316", outputShape: "[B,128,80,80]" }),
      mk("conv_block", { channels: 256, details: "3×3, s=2, SiLU", color: "#ea580c", outputShape: "[B,256,40,40]" }),
      mk("c2f", { channels: 256, details: "256ch, shortcut", repeat: 2, color: "#ea580c", outputShape: "[B,256,40,40]" }),
      mk("conv_block", { channels: 512, details: "3×3, s=2, SiLU", color: "#dc2626", outputShape: "[B,512,20,20]" }),
      mk("c2f", { channels: 512, details: "512ch, shortcut", repeat: 1, color: "#dc2626", outputShape: "[B,512,20,20]" }),
      mk("sppf", { channels: 512, color: "#dc2626", outputShape: "[B,512,20,20]" }),
      mk("upsample", { color: "#8b5cf6", outputShape: "[B,512,40,40]" }),
      mk("c2f", { channels: 256, label: "C2f Neck", details: "256ch, no shortcut", repeat: 1, color: "#8b5cf6", outputShape: "[B,256,40,40]" }),
      mk("upsample", { color: "#8b5cf6", outputShape: "[B,256,80,80]" }),
      mk("c2f", { channels: 128, label: "C2f Neck", details: "128ch, no shortcut", repeat: 1, color: "#8b5cf6", outputShape: "[B,128,80,80]" }),
      mk("detect_head", { channels: 128, color: "#ef4444", outputShape: "[B,11,8400]" }),
    ],
  },
  {
    id: "resnet50", name: "ResNet-50", desc: "Deep residual network — 4 stages", params: "25.6M",
    nodes: [
      mk("image_input", { outputShape: "[B,3,224,224]" }),
      mk("conv_block", { channels: 64, details: "7×7, s=2, ReLU", color: "#f97316", outputShape: "[B,64,112,112]", params: { filters: "64", kernel: "7", stride: "2", activation: "ReLU" } }),
      mk("maxpool", { details: "3×3, s=2", color: "#f59e0b", outputShape: "[B,64,56,56]" }),
      mk("residual_block", { channels: 256, details: "64→256", repeat: 3, color: "#f97316", outputShape: "[B,256,56,56]" }),
      mk("residual_block", { channels: 512, details: "128→512", repeat: 4, color: "#ea580c", outputShape: "[B,512,28,28]" }),
      mk("residual_block", { channels: 1024, details: "256→1024", repeat: 6, color: "#dc2626", outputShape: "[B,1024,14,14]" }),
      mk("residual_block", { channels: 2048, details: "512→2048", repeat: 3, color: "#991b1b", outputShape: "[B,2048,7,7]" }),
      mk("adaptive_avgpool", { color: "#3b82f6", outputShape: "[B,2048,1,1]" }),
      mk("flatten", { color: "#64748b", outputShape: "[B,2048]" }),
      mk("classify_head", { channels: 1000, color: "#ef4444", outputShape: "[B,1000]" }),
    ],
  },
  {
    id: "efficientnet", name: "EfficientNet-B2", desc: "Compound-scaled MBConv backbone", params: "9.2M",
    nodes: [
      mk("image_input", { outputShape: "[B,3,260,260]" }),
      mk("conv_block", { channels: 32, details: "3×3, s=2, Swish", color: "#f97316", outputShape: "[B,32,130,130]" }),
      mk("mbconv", { channels: 16, details: "k=3, exp=1, SE", repeat: 2, color: "#f97316", outputShape: "[B,16,130,130]" }),
      mk("mbconv", { channels: 24, details: "k=3, exp=6, SE", repeat: 3, color: "#f97316", outputShape: "[B,24,65,65]" }),
      mk("mbconv", { channels: 48, details: "k=5, exp=6, SE", repeat: 3, color: "#ea580c", outputShape: "[B,48,33,33]" }),
      mk("mbconv", { channels: 88, details: "k=3, exp=6, SE", repeat: 4, color: "#ea580c", outputShape: "[B,88,17,17]" }),
      mk("mbconv", { channels: 120, details: "k=5, exp=6, SE", repeat: 4, color: "#dc2626", outputShape: "[B,120,17,17]" }),
      mk("mbconv", { channels: 208, details: "k=5, exp=6, SE", repeat: 5, color: "#dc2626", outputShape: "[B,208,9,9]" }),
      mk("mbconv", { channels: 352, details: "k=3, exp=6, SE", repeat: 2, color: "#991b1b", outputShape: "[B,352,5,5]" }),
      mk("adaptive_avgpool", { color: "#3b82f6", outputShape: "[B,352,1,1]" }),
      mk("flatten", { color: "#64748b", outputShape: "[B,352]" }),
      mk("dropout", { color: "#64748b", details: "p=0.3", outputShape: "[B,352]" }),
      mk("classify_head", { channels: 1000, color: "#ef4444", outputShape: "[B,1000]" }),
    ],
  },
];

/* ════════════════════════════════════════
   3D Isometric Block (SVG)
   ════════════════════════════════════════ */

function Iso3DBlock({ x, y, w, h, d, color, label, repeat, isSelected, onClick }: {
  x: number; y: number; w: number; h: number; d: number;
  color: string; label: string; repeat?: number;
  isSelected: boolean; onClick: () => void;
}) {
  const dx = d * 0.5;
  const dy = d * 0.35;
  const front = `M${x},${y} L${x + w},${y} L${x + w},${y + h} L${x},${y + h} Z`;
  const top = `M${x},${y} L${x + dx},${y - dy} L${x + w + dx},${y - dy} L${x + w},${y} Z`;
  const right = `M${x + w},${y} L${x + w + dx},${y - dy} L${x + w + dx},${y + h - dy} L${x + w},${y + h} Z`;

  return (
    <g className="cursor-pointer" onClick={onClick} style={{ filter: isSelected ? "drop-shadow(0 0 8px rgba(99,102,241,0.6))" : undefined }}>
      <path d={front} fill={color} opacity={0.9} stroke={isSelected ? "#6366f1" : color} strokeWidth={isSelected ? 2.5 : 0.5} />
      <path d={top} fill={color} opacity={0.65} stroke={isSelected ? "#6366f1" : color} strokeWidth={isSelected ? 2.5 : 0.5} />
      <path d={right} fill={color} opacity={0.45} stroke={isSelected ? "#6366f1" : color} strokeWidth={isSelected ? 2.5 : 0.5} />
      <text x={x + w / 2} y={y + h / 2 + 4} textAnchor="middle" fontSize={10} fontWeight={600} fill="white" style={{ pointerEvents: "none" }}>
        {label.length > 10 ? label.slice(0, 9) + "…" : label}
      </text>
      {repeat && repeat > 1 && (
        <>
          <rect x={x + w / 2 - 12} y={y + h + 3} width={24} height={15} rx={4} fill="white" opacity={0.9} />
          <text x={x + w / 2} y={y + h + 14} textAnchor="middle" fontSize={9} fontWeight={700} fill={color} style={{ pointerEvents: "none" }}>×{repeat}</text>
        </>
      )}
    </g>
  );
}

/* ════════════════════════════════════════
   Main Page
   ════════════════════════════════════════ */

export function ModelDesignerPage() {
  const navigate = useNavigate();
  const [nodes, setNodes] = useState<ArchNode[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [projectName, setProjectName] = useState("");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [expandedCats, setExpandedCats] = useState<Set<string>>(new Set(Object.keys(LAYER_CATALOG)));
  const [mode, setMode] = useState<"pick" | "build">("pick"); // pick template or build custom
  const [zoom, setZoom] = useState(1);

  const selectedNode = nodes.find((n) => n.id === selectedId);

  // ── Actions ──
  const loadPreset = (presetId: string) => {
    const preset = PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    nodeCounter = 0;
    setNodes(preset.nodes.map((n) => ({ ...n, id: nextId() })));
    setProjectName(`${preset.name}-custom`);
    setSelectedId(null);
    setMode("build");
  };

  const startBlank = () => {
    nodeCounter = 0;
    const input = mk("image_input", { outputShape: "[B,3,640,640]" });
    setNodes([{ ...input, id: nextId() }]);
    setProjectName("custom-model");
    setSelectedId(null);
    setMode("build");
  };

  const addLayer = (type: string) => {
    const t = findTemplate(type);
    if (!t) return;
    const node: ArchNode = {
      id: nextId(), type, label: t.label, category: t.category,
      channels: t.defaultChannels, details: t.defaultDetails, color: t.color,
      outputShape: "", subLayers: [...t.defaultSubLayers], params: { ...t.defaultParams },
    };
    setNodes((prev) => [...prev, node]);
    setSelectedId(node.id);
  };

  const removeNode = (id: string) => {
    setNodes((prev) => prev.filter((n) => n.id !== id));
    if (selectedId === id) setSelectedId(null);
  };

  const moveNode = (id: string, dir: "up" | "down") => {
    setNodes((prev) => {
      const idx = prev.findIndex((n) => n.id === id);
      if (idx === -1) return prev;
      const target = dir === "up" ? idx - 1 : idx + 1;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const updateParam = (id: string, key: string, value: string) => {
    setNodes((prev) => prev.map((n) => n.id === id ? { ...n, params: { ...n.params, [key]: value } } : n));
  };

  const toggleCat = (cat: string) => {
    setExpandedCats((prev) => { const next = new Set(prev); next.has(cat) ? next.delete(cat) : next.add(cat); return next; });
  };

  const filteredCatalog = catalogSearch
    ? Object.fromEntries(Object.entries(LAYER_CATALOG).map(([cat, layers]) => [cat, layers.filter((l) => l.label.toLowerCase().includes(catalogSearch.toLowerCase()))]).filter(([, v]) => (v as LayerTemplate[]).length > 0))
    : LAYER_CATALOG;

  // SVG layout
  const BLOCK_W = 65;
  const BLOCK_D = 18;
  const GAP = 24;
  const BASE_H = 45;
  let svgW = 40;
  const positions = nodes.map((node) => {
    const h = BASE_H + Math.min(node.channels / 10, 55);
    const x = svgW;
    svgW += BLOCK_W + GAP;
    return { node, x, h };
  });
  const SVG_H = 220;
  const BASELINE = SVG_H - 50;

  /* ════════ TEMPLATE PICKER ════════ */
  if (mode === "pick") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate("/training/models")} className="flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-accent transition-colors">
              <ArrowLeft size={14} /> My Models
            </button>
            <span className="text-text-muted">/</span>
            <h1 className="text-lg font-bold text-text-primary">Model Designer</h1>
          </div>
        </div>

        <InfoCard variant="onboarding" title="Design Your Architecture" compact>
          Choose a pre-built architecture as a starting point, or start from a blank canvas to build layer by layer.
        </InfoCard>

        <h2 className="text-sm font-semibold text-text-primary">Start from a Template</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PRESETS.map((preset) => (
            <Card key={preset.id} variant="interactive" className="cursor-pointer" onClick={() => loadPreset(preset.id)}>
              <CardBody className="p-5">
                <div className="mb-2 flex items-center gap-2">
                  <Cpu size={16} className="text-accent" />
                  <h3 className="text-sm font-bold text-text-primary">{preset.name}</h3>
                  <Badge variant="default" size="sm">{preset.params}</Badge>
                </div>
                <p className="mb-3 text-2xs text-text-muted">{preset.desc}</p>
                <div className="flex items-center justify-between">
                  <span className="text-2xs text-text-muted">{preset.nodes.length} layers</span>
                  <span className="text-2xs font-medium text-accent">Load & Edit &rarr;</span>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>

        <h2 className="text-sm font-semibold text-text-primary">Or Start from Scratch</h2>
        <Card variant="interactive" className="cursor-pointer" onClick={startBlank}>
          <CardBody className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-accent-muted">
              <Plus size={24} className="text-accent" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-text-primary">Blank Canvas</h3>
              <p className="text-2xs text-text-muted">Start with just an input layer and build your architecture from the ground up — add Conv, Pool, Block, Attention, and Head layers.</p>
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  /* ════════ BUILDER MODE ════════ */
  return (
    <div className="flex h-[calc(100vh-var(--topbar-height)-2rem)] flex-col">
      {/* Top bar */}
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button onClick={() => setMode("pick")} className="flex items-center gap-1.5 text-xs font-medium text-text-muted hover:text-accent transition-colors">
            <ArrowLeft size={14} /> Templates
          </button>
          <span className="text-text-muted">/</span>
          <h1 className="text-base font-bold text-text-primary">Model Designer</h1>
          <Badge variant="accent" size="sm">{nodes.length} layers</Badge>
        </div>
        <div className="flex items-center gap-2">
          <Input value={projectName} onChange={(e) => setProjectName(e.target.value)} placeholder="Model name..." inputSize="sm" className="w-44" />
          <Button variant="secondary" size="sm" leftIcon={<Save size={14} />}>Save</Button>
          <Button size="sm" leftIcon={<Rocket size={14} />} disabled={nodes.length < 2} onClick={() => navigate(`/training/datasets?model=${projectName || "custom"}`)}>
            Dataset & Train
          </Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-3">
        {/* LEFT: Layer Catalog — click to add */}
        <div className="w-48 shrink-0 overflow-y-auto rounded-xl border border-border bg-surface-1 p-2">
          <p className="mb-1.5 px-2 text-2xs font-semibold uppercase text-text-muted tracking-wider">Add Layer</p>
          <Input placeholder="Search..." inputSize="sm" leftIcon={<Search size={11} />} value={catalogSearch} onChange={(e) => setCatalogSearch(e.target.value)} className="mb-2" />
          {Object.entries(filteredCatalog).map(([cat, layers]) => {
            const isExpanded = expandedCats.has(cat);
            const catColor = (layers as LayerTemplate[])[0]?.color ?? "#64748b";
            return (
              <div key={cat} className="mb-0.5">
                <button onClick={() => toggleCat(cat)} className="flex w-full items-center gap-1.5 rounded-button px-2 py-1 text-2xs font-semibold text-text-secondary hover:bg-surface-2">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: catColor }} />
                  <span className="flex-1 text-left">{cat}</span>
                  <ChevronDown size={10} className={cn("text-text-muted transition-transform", isExpanded && "rotate-180")} />
                </button>
                {isExpanded && (
                  <div className="ml-3.5 space-y-px">
                    {(layers as LayerTemplate[]).map((layer) => (
                      <button
                        key={layer.type}
                        onClick={() => addLayer(layer.type)}
                        className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-2xs text-text-muted hover:bg-accent-muted hover:text-accent transition-colors"
                        title={layer.description}
                      >
                        <Plus size={9} className="shrink-0 opacity-50" />
                        <span className="truncate">{layer.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* CENTER: 3D Architecture Canvas */}
        <div className="relative flex-1 overflow-auto rounded-xl border border-border bg-surface-0" style={{ backgroundImage: "radial-gradient(circle, var(--color-border) 1px, transparent 1px)", backgroundSize: "20px 20px" }}>
          {/* Zoom controls — fixed top-right */}
          <div className="sticky top-2 left-2 z-10 ml-2 mt-2 inline-flex items-center gap-1 rounded-lg border border-border bg-surface-1/95 p-1 shadow-sm backdrop-blur-sm">
            <button onClick={() => setZoom((z) => Math.max(0.3, z - 0.15))} className="rounded p-1.5 text-text-muted hover:bg-surface-2 hover:text-text-primary transition-colors" title="Zoom Out">
              <ZoomOut size={15} />
            </button>
            <span className="w-12 text-center font-mono text-2xs text-text-muted">{Math.round(zoom * 100)}%</span>
            <button onClick={() => setZoom((z) => Math.min(2, z + 0.15))} className="rounded p-1.5 text-text-muted hover:bg-surface-2 hover:text-text-primary transition-colors" title="Zoom In">
              <ZoomIn size={15} />
            </button>
            <div className="mx-0.5 h-4 w-px bg-border" />
            <button onClick={() => setZoom(1)} className="rounded p-1.5 text-text-muted hover:bg-surface-2 hover:text-text-primary transition-colors" title="Reset Zoom">
              <Maximize size={15} />
            </button>
          </div>

          {nodes.length === 0 ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center"><Layers size={48} className="mx-auto text-text-muted/20" /><p className="mt-3 text-sm text-text-muted">Add layers from the catalog on the left</p></div>
            </div>
          ) : (
            <div className="overflow-x-auto overflow-y-auto p-6" style={{ minHeight: SVG_H * zoom + 60 }}>
              <div style={{ transform: `scale(${zoom})`, transformOrigin: "top left", width: (svgW + 40) * zoom, height: SVG_H * zoom }}>
                <svg width={svgW + 40} height={SVG_H} style={{ overflow: "visible" }}>
                  {/* Connection lines */}
                  {positions.slice(0, -1).map((cur, i) => {
                    const next = positions[i + 1];
                    return (
                      <line key={`e-${i}`} x1={cur.x + BLOCK_W + BLOCK_D * 0.5} y1={BASELINE - cur.h / 2} x2={next.x} y2={BASELINE - next.h / 2} stroke={next.node.color} strokeWidth={2} opacity={0.3} />
                    );
                  })}
                  {/* 3D Blocks */}
                  {positions.map(({ node, x, h }) => (
                    <Iso3DBlock
                      key={node.id} x={x} y={BASELINE - h} w={BLOCK_W} h={h} d={BLOCK_D}
                      color={node.color} label={node.label} repeat={node.repeat}
                      isSelected={node.id === selectedId}
                      onClick={() => setSelectedId(node.id === selectedId ? null : node.id)}
                    />
                  ))}
                  {/* Details below blocks */}
                  {positions.map(({ node, x, h }) => (
                    <text key={`d-${node.id}`} x={x + BLOCK_W / 2} y={BASELINE + (node.repeat && node.repeat > 1 ? 32 : 16)} textAnchor="middle" fontSize={7.5} fill="var(--color-text-muted)" opacity={0.6} fontFamily="monospace">
                      {node.details}
                    </text>
                  ))}
                </svg>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Config / Inspect Panel */}
        <div className="w-72 shrink-0 overflow-y-auto rounded-xl border border-border bg-surface-1 p-3" style={{ maxHeight: "calc(100vh - var(--topbar-height) - 6rem)" }}>
          {selectedNode ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="h-3 w-3 rounded" style={{ backgroundColor: selectedNode.color }} />
                  <h3 className="text-sm font-bold text-text-primary">{selectedNode.label}</h3>
                </div>
                <button onClick={() => setSelectedId(null)} className="text-text-muted hover:text-text-primary"><X size={14} /></button>
              </div>

              <p className="text-2xs text-text-muted">{findTemplate(selectedNode.type)?.description}</p>

              {/* Reorder + Delete */}
              <div className="flex gap-1">
                <Button variant="ghost" size="sm" leftIcon={<ArrowUp size={12} />} onClick={() => moveNode(selectedNode.id, "up")} disabled={nodes[0]?.id === selectedNode.id}>Up</Button>
                <Button variant="ghost" size="sm" leftIcon={<ArrowDown size={12} />} onClick={() => moveNode(selectedNode.id, "down")} disabled={nodes[nodes.length - 1]?.id === selectedNode.id}>Down</Button>
                <Button variant="danger" size="sm" leftIcon={<Trash2 size={12} />} onClick={() => removeNode(selectedNode.id)}>Del</Button>
              </div>

              {/* Params — full code-level configuration */}
              {Object.keys(selectedNode.params).length > 0 && (
                <div className="space-y-2">
                  <p className="text-2xs font-semibold uppercase text-text-muted tracking-wider">Parameters</p>
                  {Object.entries(selectedNode.params).map(([key, value]) => {
                    const isBool = value === "true" || value === "false";
                    const isActivation = key === "activation" || key === "cls_activation";
                    const isWeightInit = key === "weight_init";
                    const isMode = key === "mode" || key === "padding_mode";
                    const isApproximate = key === "approximate";
                    const isDtype = key === "dtype";
                    const isAuto = value === "auto";

                    return (
                      <div key={key}>
                        <label className="mb-0.5 flex items-center justify-between text-2xs font-medium text-text-muted">
                          <span className="font-mono">{key}</span>
                          {isAuto && <Badge size="sm" variant="default">auto</Badge>}
                        </label>
                        {isBool ? (
                          <button
                            onClick={() => updateParam(selectedNode.id, key, value === "true" ? "false" : "true")}
                            className={cn("flex h-7 items-center gap-1.5 rounded-button border px-2 text-2xs font-medium w-full justify-center", value === "true" ? "border-accent bg-accent-muted text-accent" : "border-border bg-surface-2 text-text-muted")}
                          >
                            {value === "true" ? "True" : "False"}
                          </button>
                        ) : isActivation ? (
                          <Select value={value} onChange={(v) => updateParam(selectedNode.id, key, v)} options={[{ value: "ReLU", label: "ReLU" }, { value: "SiLU", label: "SiLU" }, { value: "GELU", label: "GELU" }, { value: "Mish", label: "Mish" }, { value: "LeakyReLU", label: "LeakyReLU" }, { value: "sigmoid", label: "Sigmoid" }, { value: "None", label: "None" }]} />
                        ) : isWeightInit ? (
                          <Select value={value} onChange={(v) => updateParam(selectedNode.id, key, v)} options={[{ value: "kaiming_uniform", label: "Kaiming Uniform" }, { value: "kaiming_normal", label: "Kaiming Normal" }, { value: "xavier_uniform", label: "Xavier Uniform" }, { value: "xavier_normal", label: "Xavier Normal" }, { value: "normal_0.01", label: "Normal (σ=0.01)" }, { value: "zeros", label: "Zeros" }]} />
                        ) : isMode ? (
                          <Select value={value} onChange={(v) => updateParam(selectedNode.id, key, v)} options={[{ value: "zeros", label: "Zeros" }, { value: "reflect", label: "Reflect" }, { value: "replicate", label: "Replicate" }, { value: "circular", label: "Circular" }, { value: "nearest", label: "Nearest" }, { value: "bilinear", label: "Bilinear" }]} />
                        ) : isApproximate ? (
                          <Select value={value} onChange={(v) => updateParam(selectedNode.id, key, v)} options={[{ value: "none", label: "Exact" }, { value: "tanh", label: "Tanh approx" }]} />
                        ) : isDtype ? (
                          <Select value={value} onChange={(v) => updateParam(selectedNode.id, key, v)} options={[{ value: "float32", label: "float32" }, { value: "float16", label: "float16 (FP16)" }, { value: "bfloat16", label: "bfloat16" }]} />
                        ) : isAuto ? (
                          <div className="rounded-lg bg-surface-2 px-2 py-1 font-mono text-2xs text-text-muted">auto (inferred from prev layer)</div>
                        ) : (
                          <Input value={value} onChange={(e) => updateParam(selectedNode.id, key, e.target.value)} inputSize="sm" className="font-mono" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Output shape */}
              {selectedNode.outputShape && (
                <div>
                  <p className="text-2xs font-medium text-text-muted">Output Shape</p>
                  <p className="mt-0.5 rounded-lg bg-surface-2 px-2 py-1 font-mono text-xs text-accent">{selectedNode.outputShape}</p>
                </div>
              )}

              {/* Internal layers (deconstructed) */}
              {selectedNode.subLayers.length > 0 && (
                <div>
                  <p className="mb-1.5 text-2xs font-semibold uppercase text-text-muted tracking-wider">Internal Layers</p>
                  <div className="space-y-1">
                    {selectedNode.subLayers.map((layer, i) => (
                      <div key={i} className="flex items-start gap-2 rounded-lg border border-border bg-surface-0 px-2.5 py-1.5">
                        <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: selectedNode.color }} />
                        <div>
                          <p className="text-2xs font-semibold text-text-primary">{layer.name}</p>
                          {layer.params && <p className="font-mono text-[10px] text-text-muted">{layer.params}</p>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-text-primary">Architecture</h3>
              <p className="text-2xs text-text-muted">{nodes.length === 0 ? "Add layers from the catalog." : "Click a block to inspect and edit it."}</p>
              {nodes.length > 0 && (
                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between"><span className="text-text-muted">Layers</span><span className="font-bold">{nodes.length}</span></div>
                  <div className="flex justify-between"><span className="text-text-muted">Input</span><span className="font-mono text-text-primary">{nodes[0]?.outputShape || "—"}</span></div>
                  <div className="flex justify-between"><span className="text-text-muted">Output</span><span className="font-mono text-accent">{nodes[nodes.length - 1]?.outputShape || "—"}</span></div>
                  <div className="border-t border-border pt-1.5">
                    <p className="mb-1 text-2xs font-medium text-text-muted">Layer Stack</p>
                    {nodes.map((node) => (
                      <button
                        key={node.id}
                        onClick={() => setSelectedId(node.id)}
                        className={cn("flex w-full items-center justify-between rounded px-2 py-1 text-2xs transition-colors", selectedId === node.id ? "bg-accent-muted text-accent" : "text-text-muted hover:bg-surface-2")}
                      >
                        <div className="flex items-center gap-1.5">
                          <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: node.color }} />
                          <span>{node.label}{node.repeat && node.repeat > 1 ? ` ×${node.repeat}` : ""}</span>
                        </div>
                        {node.channels > 0 && <span className="font-mono">{node.channels}ch</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
