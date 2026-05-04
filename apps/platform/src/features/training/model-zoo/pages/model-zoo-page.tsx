import { useState, useMemo } from "react";
import {
  Brain,
  Search,
  Download,
  Star,
  SlidersHorizontal,
  ArrowRight,
  Rocket,
  Eye,
  Shield,
  Car,
  Users,
  Package,
  Scan,
  Factory,
  CircuitBoard,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { InfoCard } from "@vision/ui";
import { useNavigate } from "react-router-dom";
import { PageHeader } from "@vision/ui";
import { MetricCard } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Button } from "@vision/ui";
import { Input } from "@vision/ui";
import { Select } from "@vision/ui";
import { Tabs } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";

/* ── Base Model (pre-built solution) ── */

interface BaseModel {
  id: string;
  name: string;
  category: string;
  description: string;
  industries: string[];
  accuracy: number;
  classes: string[];
  inputType: "image" | "video" | "both";
  backbone: string;
  size: string;
  latency: string;
  downloaded: boolean;
  popular: boolean;
  version: string;
  deployments: number;
  tags: string[];
  childModels: number;
}

const models: BaseModel[] = [
  {
    id: "age-gender",
    name: "Age & Gender Detection",
    category: "People Analytics",
    description: "Detects age range and gender from face crops. Works with partial occlusion and low-res inputs.",
    industries: ["Retail", "Security", "Healthcare", "Marketing"],
    accuracy: 92.4,
    classes: ["child", "teen", "young-adult", "adult", "senior", "male", "female"],
    inputType: "both",
    backbone: "MobileNetV3",
    size: "12 MB",
    latency: "3ms",
    downloaded: true,
    popular: true,
    version: "v2.1",
    deployments: 847,
    tags: ["face", "demographics", "real-time"],
    childModels: 3,
  },
  {
    id: "lpr",
    name: "License Plate Recognition",
    category: "Traffic & Vehicles",
    description: "End-to-end plate detection + OCR. Supports 40+ country formats, multi-line plates, and nighttime IR.",
    industries: ["Traffic", "Parking", "Law Enforcement", "Logistics"],
    accuracy: 96.8,
    classes: ["plate-region", "plate-text"],
    inputType: "both",
    backbone: "YOLOv8-s + CRNN",
    size: "45 MB",
    latency: "8ms",
    downloaded: true,
    popular: true,
    version: "v3.4",
    deployments: 1243,
    tags: ["OCR", "plates", "multi-country", "night-vision"],
    childModels: 5,
  },
  {
    id: "ppe-detection",
    name: "PPE Compliance Detection",
    category: "Safety & Compliance",
    description: "Detects hardhat, safety vest, gloves, boots, goggles. Multi-person real-time compliance scoring.",
    industries: ["Construction", "Manufacturing", "Oil & Gas", "Mining"],
    accuracy: 94.1,
    classes: ["hardhat", "no-hardhat", "vest", "no-vest", "gloves", "goggles", "boots"],
    inputType: "both",
    backbone: "YOLOv8-s",
    size: "28 MB",
    latency: "4ms",
    downloaded: true,
    popular: true,
    version: "v4.2",
    deployments: 2156,
    tags: ["PPE", "safety", "compliance", "construction"],
    childModels: 8,
  },
  {
    id: "fire-smoke",
    name: "Fire & Smoke Detection",
    category: "Safety & Compliance",
    description: "Early detection of fire and smoke from visual feeds. Optimized for indoor and outdoor environments.",
    industries: ["All Industries"],
    accuracy: 91.7,
    classes: ["fire", "smoke", "spark"],
    inputType: "video",
    backbone: "EfficientDet-D2",
    size: "32 MB",
    latency: "6ms",
    downloaded: false,
    popular: true,
    version: "v2.0",
    deployments: 1890,
    tags: ["fire", "smoke", "early-warning", "safety"],
    childModels: 2,
  },
  {
    id: "face-detection",
    name: "Face Detection & Recognition",
    category: "People Analytics",
    description: "High-accuracy face detection with optional embedding extraction for recognition. Anti-spoofing built-in.",
    industries: ["Security", "Access Control", "Retail", "Hospitality"],
    accuracy: 98.2,
    classes: ["face", "face-mask", "face-occluded"],
    inputType: "both",
    backbone: "RetinaFace + ArcFace",
    size: "85 MB",
    latency: "5ms",
    downloaded: false,
    popular: true,
    version: "v3.1",
    deployments: 3421,
    tags: ["face", "recognition", "anti-spoof", "embeddings"],
    childModels: 6,
  },
  {
    id: "vehicle-counting",
    name: "Vehicle Counting & Classification",
    category: "Traffic & Vehicles",
    description: "Counts and classifies vehicles by type. Supports multi-lane counting with directional tracking.",
    industries: ["Traffic", "Smart City", "Parking", "Toll"],
    accuracy: 95.3,
    classes: ["car", "truck", "bus", "motorcycle", "bicycle", "van"],
    inputType: "video",
    backbone: "YOLOv8-s + ByteTrack",
    size: "35 MB",
    latency: "5ms",
    downloaded: true,
    popular: false,
    version: "v2.8",
    deployments: 967,
    tags: ["counting", "tracking", "multi-lane", "classification"],
    childModels: 4,
  },
  {
    id: "crowd-density",
    name: "Crowd Density Estimation",
    category: "People Analytics",
    description: "Estimates crowd count and generates density heatmaps. Works from 10 to 10,000+ people per frame.",
    industries: ["Events", "Retail", "Smart City", "Transport"],
    accuracy: 89.5,
    classes: ["person-head"],
    inputType: "both",
    backbone: "CSRNet",
    size: "67 MB",
    latency: "12ms",
    downloaded: false,
    popular: false,
    version: "v1.5",
    deployments: 412,
    tags: ["crowd", "density", "heatmap", "counting"],
    childModels: 1,
  },
  {
    id: "intrusion",
    name: "Intrusion & Perimeter Detection",
    category: "Security",
    description: "Detects unauthorized entry into restricted zones. Virtual tripwire and zone-based alerting.",
    industries: ["Security", "Critical Infrastructure", "Military", "Data Centers"],
    accuracy: 93.6,
    classes: ["person", "vehicle", "animal"],
    inputType: "video",
    backbone: "YOLOv8-m + Zone Engine",
    size: "52 MB",
    latency: "6ms",
    downloaded: false,
    popular: false,
    version: "v2.3",
    deployments: 678,
    tags: ["perimeter", "tripwire", "zone", "alert"],
    childModels: 0,
  },
  {
    id: "defect-surface",
    name: "Surface Defect Detection",
    category: "Quality Inspection",
    description: "Detects cracks, corrosion, scratches, dents on surfaces. Works on metal, concrete, and composite materials.",
    industries: ["Manufacturing", "Construction", "Aerospace", "Automotive"],
    accuracy: 90.2,
    classes: ["crack", "corrosion", "scratch", "dent", "delamination"],
    inputType: "image",
    backbone: "ResNet-50 + FPN",
    size: "98 MB",
    latency: "8ms",
    downloaded: false,
    popular: false,
    version: "v1.8",
    deployments: 534,
    tags: ["defect", "crack", "corrosion", "quality"],
    childModels: 1,
  },
  {
    id: "spill-detection",
    name: "Spill & Leak Detection",
    category: "Safety & Compliance",
    description: "Detects liquid spills, oil leaks, and chemical pools on floors and surfaces.",
    industries: ["Manufacturing", "Oil & Gas", "Warehouse", "Chemical"],
    accuracy: 88.9,
    classes: ["spill", "leak", "puddle"],
    inputType: "both",
    backbone: "DeepLabV3+",
    size: "44 MB",
    latency: "10ms",
    downloaded: false,
    popular: false,
    version: "v1.2",
    deployments: 289,
    tags: ["spill", "leak", "segmentation", "safety"],
    childModels: 0,
  },
  {
    id: "forklift-safety",
    name: "Forklift & Heavy Equipment Safety",
    category: "Safety & Compliance",
    description: "Detects forklifts, proximity to pedestrians, exclusion zone violations. Speed estimation included.",
    industries: ["Warehouse", "Manufacturing", "Logistics", "Ports"],
    accuracy: 93.1,
    classes: ["forklift", "person", "zone-violation", "proximity-alert"],
    inputType: "video",
    backbone: "YOLOv8-s + Proximity Engine",
    size: "38 MB",
    latency: "5ms",
    downloaded: false,
    popular: false,
    version: "v2.0",
    deployments: 445,
    tags: ["forklift", "proximity", "zone", "warehouse"],
    childModels: 2,
  },
  {
    id: "object-counting",
    name: "General Object Counting",
    category: "Operations",
    description: "Count any object type on conveyor belts, shelves, or staging areas. Configurable ROI regions.",
    industries: ["Manufacturing", "Retail", "Logistics", "Agriculture"],
    accuracy: 94.7,
    classes: ["object"],
    inputType: "both",
    backbone: "YOLOv8-n + Counter",
    size: "15 MB",
    latency: "2ms",
    downloaded: false,
    popular: false,
    version: "v1.4",
    deployments: 356,
    tags: ["counting", "conveyor", "ROI", "lightweight"],
    childModels: 0,
  },
];

const categories = [...new Set(models.map((m) => m.category))];
const allIndustries = [...new Set(models.flatMap((m) => m.industries))].sort();

const categoryIcons: Record<string, typeof Brain> = {
  "People Analytics": Users,
  "Traffic & Vehicles": Car,
  "Safety & Compliance": Shield,
  "Security": Eye,
  "Quality Inspection": Scan,
  "Operations": Factory,
};

export function ModelZooPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterIndustry, setFilterIndustry] = useState("all");
  const [view, setView] = useState<"grid" | "table">("grid");
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return models.filter((m) => {
      if (search) {
        const q = search.toLowerCase();
        if (
          !m.name.toLowerCase().includes(q) &&
          !m.description.toLowerCase().includes(q) &&
          !m.tags.some((t) => t.includes(q))
        )
          return false;
      }
      if (filterCategory !== "all" && m.category !== filterCategory) return false;
      if (filterIndustry !== "all" && !m.industries.includes(filterIndustry)) return false;
      return true;
    });
  }, [search, filterCategory, filterIndustry]);

  const handleDownload = (id: string) => {
    setDownloadingId(id);
    setTimeout(() => setDownloadingId(null), 2000);
  };

  const downloadedCount = models.filter((m) => m.downloaded).length;
  const totalDeployments = models.reduce((s, m) => s + m.deployments, 0);

  const modelsContent = (
    <>
      {/* Filters */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search models, use cases, tags..."
          inputSize="sm"
          leftIcon={<Search size={14} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-72"
        />
        <Select
          value={filterCategory}
          onChange={setFilterCategory}
          options={[
            { value: "all", label: "All Categories" },
            ...categories.map((c) => ({ value: c, label: c })),
          ]}
          className="w-52"
        />
        <Select
          value={filterIndustry}
          onChange={setFilterIndustry}
          options={[
            { value: "all", label: "All Industries" },
            ...allIndustries.map((i) => ({ value: i, label: i })),
          ]}
          className="w-48"
        />
        <div className="ml-auto flex rounded-button border border-border bg-surface-2 p-0.5">
          <button
            onClick={() => setView("grid")}
            className={cn(
              "rounded-badge px-2.5 py-1 text-xs font-medium transition-colors",
              view === "grid" ? "bg-surface-1 text-text-primary shadow-card" : "text-text-muted",
            )}
          >
            Cards
          </button>
          <button
            onClick={() => setView("table")}
            className={cn(
              "rounded-badge px-2.5 py-1 text-xs font-medium transition-colors",
              view === "table" ? "bg-surface-1 text-text-primary shadow-card" : "text-text-muted",
            )}
          >
            Table
          </button>
        </div>
      </div>

      {/* Grid view */}
      {view === "grid" && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((model) => {
            const CatIcon = categoryIcons[model.category] ?? CircuitBoard;
            return (
              <Card
                key={model.id}
                variant="elevated"
                className={cn(model.popular && "ring-1 ring-accent/30")}
              >
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-button bg-accent-muted">
                      <CatIcon size={16} className="text-accent" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <CardTitle>{model.name}</CardTitle>
                        {model.popular && <Star size={12} className="fill-accent text-accent" />}
                      </div>
                      <p className="text-2xs text-text-muted">{model.category}</p>
                    </div>
                  </div>
                  <Badge variant="default" size="sm">{model.version}</Badge>
                </CardHeader>

                <CardBody className="space-y-3">
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {model.description}
                  </p>

                  {/* Key stats */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-input bg-surface-2 px-2 py-1.5 text-center">
                      <p className="text-2xs text-text-muted">Accuracy</p>
                      <p className={cn(
                        "font-mono text-sm font-bold",
                        model.accuracy >= 95 ? "text-success" : model.accuracy >= 90 ? "text-accent" : "text-warning",
                      )}>
                        {model.accuracy}%
                      </p>
                    </div>
                    <div className="rounded-input bg-surface-2 px-2 py-1.5 text-center">
                      <p className="text-2xs text-text-muted">Latency</p>
                      <p className="font-mono text-sm font-bold text-text-primary">{model.latency}</p>
                    </div>
                    <div className="rounded-input bg-surface-2 px-2 py-1.5 text-center">
                      <p className="text-2xs text-text-muted">Size</p>
                      <p className="font-mono text-sm font-bold text-text-primary">{model.size}</p>
                    </div>
                  </div>

                  {/* Classes */}
                  <div>
                    <p className="mb-1 text-2xs font-medium text-text-muted">
                      Detects ({model.classes.length})
                    </p>
                    <div className="flex flex-wrap gap-1">
                      {model.classes.slice(0, 5).map((cls) => (
                        <Badge key={cls} variant="default" size="sm">{cls}</Badge>
                      ))}
                      {model.classes.length > 5 && (
                        <Badge variant="default" size="sm">+{model.classes.length - 5}</Badge>
                      )}
                    </div>
                  </div>

                  {/* Industries */}
                  <div className="flex flex-wrap gap-1.5 text-2xs text-text-muted">
                    {model.industries.map((ind) => (
                      <span key={ind} className="rounded-badge bg-surface-3 px-1.5 py-0.5">
                        {ind}
                      </span>
                    ))}
                  </div>

                  {/* Meta */}
                  <div className="flex items-center justify-between text-2xs text-text-muted">
                    <span>Backbone: {model.backbone}</span>
                    <span>{model.deployments.toLocaleString()} deployments</span>
                  </div>

                  {/* Child Models */}
                  {model.childModels > 0 && (
                    <button
                      className="flex cursor-pointer items-center gap-1.5 text-xs text-accent transition-colors hover:text-accent-hover"
                      onClick={(e) => { e.stopPropagation(); navigate(`/training/models/${model.id}`); }}
                    >
                      <span>{model.childModels} fine-tuned model{model.childModels !== 1 ? "s" : ""}</span>
                      <ArrowRight size={12} />
                    </button>
                  )}
                </CardBody>

                <CardFooter className="justify-between">
                  <div className="flex items-center gap-2">
                    {model.downloaded ? (
                      <Badge variant="success" size="sm" dot>Ready</Badge>
                    ) : (
                      <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Download size={14} />}
                        isLoading={downloadingId === model.id}
                        onClick={() => handleDownload(model.id)}
                      >
                        Download
                      </Button>
                    )}
                    <Badge variant="default" size="sm">
                      {model.inputType === "both" ? "Image + Video" : model.inputType}
                    </Badge>
                  </div>
                  <div className="flex gap-1.5">
                    {model.childModels > 0 && (
                      <Button
                        variant="ghost"
                        size="sm"
                        leftIcon={<Eye size={13} />}
                        onClick={() => navigate(`/training/models/${model.id}`)}
                      >
                        View
                      </Button>
                    )}
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<Rocket size={13} />}
                      onClick={() => navigate("/training/deployments")}
                    >
                      Deploy
                    </Button>
                    <Button
                      size="sm"
                      leftIcon={<SlidersHorizontal size={13} />}
                      onClick={() => navigate(`/training/fine-tuning?model=${model.id}`)}
                    >
                      Fine-tune
                    </Button>
                  </div>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      )}

      {/* Table view */}
      {view === "table" && (
        <div className="rounded-card border border-border bg-surface-1">
          <Table>
            <TableHead>
              <tr>
                <TableTh>Model</TableTh>
                <TableTh>Category</TableTh>
                <TableTh>Accuracy</TableTh>
                <TableTh>Classes</TableTh>
                <TableTh>Latency</TableTh>
                <TableTh>Size</TableTh>
                <TableTh>Backbone</TableTh>
                <TableTh>Deployments</TableTh>
                <TableTh>Status</TableTh>
                <TableTh>Actions</TableTh>
              </tr>
            </TableHead>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id}>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold">{m.name}</span>
                      {m.popular && <Star size={12} className="fill-accent text-accent" />}
                    </div>
                    <p className="text-2xs text-text-muted">{m.version}</p>
                  </TableCell>
                  <TableCell className="text-xs">{m.category}</TableCell>
                  <TableCell>
                    <span className={cn(
                      "font-mono text-xs font-bold",
                      m.accuracy >= 95 ? "text-success" : m.accuracy >= 90 ? "text-accent" : "text-warning",
                    )}>
                      {m.accuracy}%
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-text-muted">{m.classes.length}</TableCell>
                  <TableCell className="font-mono text-xs">{m.latency}</TableCell>
                  <TableCell className="font-mono text-xs">{m.size}</TableCell>
                  <TableCell className="text-xs text-text-muted">{m.backbone}</TableCell>
                  <TableCell className="font-mono text-xs">{m.deployments.toLocaleString()}</TableCell>
                  <TableCell>
                    {m.downloaded ? (
                      <Badge variant="success" size="sm" dot>Ready</Badge>
                    ) : (
                      <Badge variant="default" size="sm">Available</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-1.5">
                      {!m.downloaded && (
                        <Button variant="ghost" size="sm" leftIcon={<Download size={13} />}
                          isLoading={downloadingId === m.id}
                          onClick={() => handleDownload(m.id)}
                        >
                          Get
                        </Button>
                      )}
                      <Button size="sm" leftIcon={<ArrowRight size={13} />}
                        onClick={() => navigate(`/training/fine-tuning?model=${m.id}`)}
                      >
                        Fine-tune
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </>
  );

  const benchmarksContent = (
    <div className="rounded-card border border-border bg-surface-1">
      <Table>
        <TableHead>
          <tr>
            <TableTh>Model Name</TableTh>
            <TableTh>COCO mAP</TableTh>
            <TableTh>ImageNet Acc</TableTh>
            <TableTh>Latency</TableTh>
            <TableTh>Size</TableTh>
            <TableTh>Framework</TableTh>
          </tr>
        </TableHead>
        <TableBody>
          {models.map((m) => (
            <TableRow key={m.id}>
              <TableCell>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{m.name}</span>
                  <Badge variant="default" size="sm">{m.version}</Badge>
                </div>
              </TableCell>
              <TableCell>
                <span className={cn(
                  "font-mono text-xs font-bold",
                  m.accuracy >= 95 ? "text-success" : m.accuracy >= 90 ? "text-accent" : "text-warning",
                )}>
                  {m.accuracy}%
                </span>
              </TableCell>
              <TableCell className="font-mono text-xs">
                {(m.accuracy - 2 + Math.random() * 4).toFixed(1)}%
              </TableCell>
              <TableCell className="font-mono text-xs">{m.latency}</TableCell>
              <TableCell className="font-mono text-xs">{m.size}</TableCell>
              <TableCell className="text-xs text-text-muted">{m.backbone.split(" ")[0]}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );

  return (
    <div>
      <PageHeader
        title="Base Models"
        description="Pre-built Vision AI models for common use cases — deploy or fine-tune on your data"
        icon={<Brain size={22} className="text-accent" />}
      />

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MetricCard label="Available Models" value={models.length} icon={Brain} />
        <MetricCard label="Downloaded" value={downloadedCount} icon={Download} iconColor="var(--success)" />
        <MetricCard label="Categories" value={categories.length} icon={Package} />
        <MetricCard label="Total Deployments" value={totalDeployments.toLocaleString()} icon={Rocket} />
      </div>

      <InfoCard variant="onboarding" title="Getting Started" compact className="mb-4">
        Browse pre-built models below. <strong>Download</strong> a model to cache it locally, then <strong>Fine-tune</strong> on your dataset or <strong>Deploy</strong> directly to production.
      </InfoCard>

      <Tabs
        items={[
          {
            label: "Models",
            content: modelsContent,
          },
          {
            label: "Benchmarks",
            content: benchmarksContent,
          },
        ]}
      />
    </div>
  );
}
