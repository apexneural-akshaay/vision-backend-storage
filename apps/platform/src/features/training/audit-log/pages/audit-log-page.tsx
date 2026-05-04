import { useState } from "react";
import { ScrollText, Search } from "lucide-react";
import { PageHeader } from "@vision/ui";
import { Input } from "@vision/ui";
import { Select } from "@vision/ui";
import { Badge } from "@vision/ui";
import {
  Table,
  TableHead,
  TableTh,
  TableBody,
  TableRow,
  TableCell,
} from "@vision/ui";

const typeOptions = [
  { value: "all", label: "All Types" },
  { value: "dataset", label: "Dataset" },
  { value: "training", label: "Training" },
  { value: "labeling", label: "Labeling" },
  { value: "promotion", label: "Promotion" },
  { value: "config", label: "Config" },
];

const userOptions = [
  { value: "all", label: "All Users" },
  { value: "sarah", label: "Sarah Chen" },
  { value: "james", label: "James Wu" },
  { value: "maria", label: "Maria Lopez" },
  { value: "alex", label: "Alex Rivera" },
];

const entries = [
  { timestamp: "2026-04-03 11:42:18", user: "Sarah Chen", action: "Promoted model v2.4 to production", target: "YOLOv8-PPE-v2", type: "promotion" },
  { timestamp: "2026-04-03 10:15:42", user: "James Wu", action: "Started training run run-0043", target: "ResNet50-Defect-v1", type: "training" },
  { timestamp: "2026-04-03 09:28:05", user: "Maria Lopez", action: "Approved 45 labels in review queue", target: "Output Review", type: "labeling" },
  { timestamp: "2026-04-03 08:51:33", user: "Sarah Chen", action: "Updated learning rate config to 0.00025", target: "Training Config", type: "config" },
  { timestamp: "2026-04-02 17:12:10", user: "Alex Rivera", action: "Uploaded dataset version v6.2", target: "ppe-construction", type: "dataset" },
  { timestamp: "2026-04-02 16:44:28", user: "James Wu", action: "Rolled back deployment at Solar Farm", target: "EfficientDet-Fire-v1", type: "promotion" },
  { timestamp: "2026-04-02 14:30:55", user: "Maria Lopez", action: "Rejected 12 mislabeled smoke detections", target: "Output Review", type: "labeling" },
  { timestamp: "2026-04-02 11:08:00", user: "Maria Lopez", action: "Promoted v1.1-fire to staging", target: "EfficientDet-Fire-v1", type: "promotion" },
  { timestamp: "2026-04-01 22:14:33", user: "System", action: "Training run run-0039 completed successfully", target: "EfficientDet-Fire-v1", type: "training" },
  { timestamp: "2026-04-01 16:05:21", user: "Alex Rivera", action: "Updated auto-accept threshold to 0.95", target: "Review Settings", type: "config" },
  { timestamp: "2026-04-01 14:22:00", user: "Sarah Chen", action: "Promoted model v2.4 to staging", target: "YOLOv8-PPE-v2", type: "promotion" },
  { timestamp: "2026-04-01 09:45:17", user: "James Wu", action: "Added 1,200 images to surface-defect-v2.0", target: "surface-defect", type: "dataset" },
];

const typeBadge: Record<string, "accent" | "success" | "warning" | "info" | "error" | "default"> = {
  promotion: "success",
  training: "accent",
  labeling: "info",
  config: "warning",
  dataset: "default",
};

export function AuditLogPage() {
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [userFilter, setUserFilter] = useState("all");

  const filtered = entries.filter((e) => {
    if (typeFilter !== "all" && e.type !== typeFilter) return false;
    if (userFilter !== "all" && !e.user.toLowerCase().includes(userFilter)) return false;
    if (search && !e.action.toLowerCase().includes(search.toLowerCase()) && !e.target.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div>
      <PageHeader
        title="Audit Log"
        description="Complete activity trail across the platform"
        icon={<ScrollText size={20} className="text-accent" />}
      />

      <div className="mb-6 flex items-center gap-3">
        <Input
          placeholder="Search actions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          leftIcon={<Search size={14} />}
          className="w-64"
        />
        <Select
          value={typeFilter}
          onChange={setTypeFilter}
          options={typeOptions}
          className="w-44"
        />
        <Select
          value={userFilter}
          onChange={setUserFilter}
          options={userOptions}
          className="w-44"
        />
        <span className="ml-auto text-xs text-text-muted">{filtered.length} entries</span>
      </div>

      <div className="rounded-card border border-border bg-surface-1">
        <Table>
          <TableHead>
            <TableTh>Timestamp</TableTh>
            <TableTh>User</TableTh>
            <TableTh>Action</TableTh>
            <TableTh>Target</TableTh>
            <TableTh>Type</TableTh>
          </TableHead>
          <TableBody>
            {filtered.map((e, i) => (
              <TableRow key={i}>
                <TableCell className="whitespace-nowrap font-mono text-xs text-text-muted">{e.timestamp}</TableCell>
                <TableCell className="text-sm font-medium">{e.user}</TableCell>
                <TableCell className="text-sm">{e.action}</TableCell>
                <TableCell className="text-xs text-text-muted">{e.target}</TableCell>
                <TableCell>
                  <Badge variant={typeBadge[e.type] ?? "default"} size="sm">{e.type}</Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
