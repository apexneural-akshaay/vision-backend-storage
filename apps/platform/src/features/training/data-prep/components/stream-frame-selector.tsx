import { useState } from "react";
import {
  Video,
  ImagePlus,
  Check,
  Clock,
  Layers,
  ChevronDown,
  Play,
  Pause,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { Button } from "@vision/ui";
import { Badge } from "@vision/ui";
import { Select } from "@vision/ui";
import { Input } from "@vision/ui";
import { Card, CardHeader, CardTitle, CardBody, CardFooter } from "@vision/ui";
import { StatusDot } from "@vision/ui";

/* ── Stream sources ── */
interface StreamSource {
  id: string;
  name: string;
  url: string;
  status: "healthy" | "needs-review" | "blocked";
  fps: number;
  resolution: string;
}

const streams: StreamSource[] = [
  { id: "s1", name: "Warehouse Entrance A", url: "rtsp://10.0.1.20:554/cam01", status: "healthy", fps: 30, resolution: "1920x1080" },
  { id: "s2", name: "Assembly Line B2", url: "rtsp://10.0.1.21:554/cam02", status: "healthy", fps: 30, resolution: "1920x1080" },
  { id: "s3", name: "Loading Dock North", url: "rtsp://10.0.1.22:554/cam03", status: "healthy", fps: 25, resolution: "2560x1440" },
  { id: "s4", name: "Parking Lot West", url: "rtsp://10.0.1.23:554/cam04", status: "needs-review", fps: 15, resolution: "1920x1080" },
  { id: "s5", name: "Fire Exit Corridor", url: "rtsp://10.0.1.25:554/cam06", status: "healthy", fps: 30, resolution: "1920x1080" },
  { id: "s6", name: "Main Gate Security", url: "rtsp://10.0.1.26:554/cam08", status: "healthy", fps: 30, resolution: "1920x1080" },
];

/* ── Extracted frames ── */
export interface ExtractedFrame {
  id: string;
  streamId: string;
  streamName: string;
  filename: string;
  timestamp: string;
  selected: boolean;
  labeled: boolean;
}

// Generate mock frames per stream
function generateFrames(stream: StreamSource, count: number): ExtractedFrame[] {
  return Array.from({ length: count }, (_, i) => ({
    id: `${stream.id}-f${i}`,
    streamId: stream.id,
    streamName: stream.name,
    filename: `${stream.name.toLowerCase().replace(/ /g, "_")}_${String(1000 + i).padStart(5, "0")}.jpg`,
    timestamp: `2026-04-03 ${String(8 + Math.floor(i / 10)).padStart(2, "0")}:${String((i * 3) % 60).padStart(2, "0")}:${String((i * 7) % 60).padStart(2, "0")}`,
    selected: false,
    labeled: false,
  }));
}

interface Props {
  onFramesSelected: (frames: ExtractedFrame[]) => void;
}

export function StreamFrameSelector({ onFramesSelected }: Props) {
  const [activeStream, setActiveStream] = useState<string>(streams[0].id);
  const [extracting, setExtracting] = useState(false);
  const [extractedFrames, setExtractedFrames] = useState<ExtractedFrame[]>([]);
  const [samplingRate, setSamplingRate] = useState("5");
  const [timeRange, setTimeRange] = useState("last-10m");

  const currentStream = streams.find((s) => s.id === activeStream)!;
  const selectedCount = extractedFrames.filter((f) => f.selected).length;

  const handleExtract = () => {
    setExtracting(true);
    setTimeout(() => {
      const frames = generateFrames(currentStream, 24);
      setExtractedFrames(frames);
      setExtracting(false);
    }, 1200);
  };

  const toggleFrame = (id: string) => {
    setExtractedFrames((prev) =>
      prev.map((f) => (f.id === id ? { ...f, selected: !f.selected } : f)),
    );
  };

  const selectAll = () => {
    setExtractedFrames((prev) => prev.map((f) => ({ ...f, selected: true })));
  };

  const deselectAll = () => {
    setExtractedFrames((prev) => prev.map((f) => ({ ...f, selected: false })));
  };

  const handleSendToLabeling = () => {
    const selected = extractedFrames.filter((f) => f.selected);
    onFramesSelected(selected);
  };

  return (
    <div className="space-y-4">
      {/* Stream selector + extraction config */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Video size={18} className="text-stage-inference" />
            <CardTitle>Select Stream & Extract Frames</CardTitle>
          </div>
        </CardHeader>
        <CardBody>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Stream picker */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Video Stream
              </label>
              <Select
                value={activeStream}
                onChange={setActiveStream}
                options={streams.map((s) => ({
                  value: s.id,
                  label: `${s.name} (${s.resolution})`,
                }))}
              />
            </div>

            {/* Time range */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Time Range
              </label>
              <Select
                value={timeRange}
                onChange={setTimeRange}
                options={[
                  { value: "last-5m", label: "Last 5 minutes" },
                  { value: "last-10m", label: "Last 10 minutes" },
                  { value: "last-30m", label: "Last 30 minutes" },
                  { value: "last-1h", label: "Last 1 hour" },
                  { value: "last-6h", label: "Last 6 hours" },
                  { value: "custom", label: "Custom range..." },
                ]}
              />
            </div>

            {/* Sampling rate */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-text-muted">
                Sampling (every N frames)
              </label>
              <Select
                value={samplingRate}
                onChange={setSamplingRate}
                options={[
                  { value: "1", label: "Every frame" },
                  { value: "5", label: "Every 5th frame" },
                  { value: "10", label: "Every 10th frame" },
                  { value: "30", label: "Every 30th frame (1/sec)" },
                  { value: "150", label: "Every 150th frame (1/5sec)" },
                ]}
              />
            </div>

            {/* Extract button */}
            <div className="flex items-end">
              <Button
                onClick={handleExtract}
                isLoading={extracting}
                leftIcon={<ImagePlus size={14} />}
                className="w-full"
              >
                Extract Frames
              </Button>
            </div>
          </div>

          {/* Stream info */}
          <div className="mt-3 flex items-center gap-4 text-xs text-text-muted">
            <StatusDot status={currentStream.status} label={currentStream.status === "healthy" ? "Active" : "Degraded"} />
            <span>{currentStream.fps} FPS</span>
            <span>{currentStream.resolution}</span>
            <span className="font-mono">{currentStream.url}</span>
          </div>
        </CardBody>
      </Card>

      {/* Extracted frames grid */}
      {extractedFrames.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Layers size={16} className="text-text-muted" />
              <CardTitle>Extracted Frames ({extractedFrames.length})</CardTitle>
              <Badge variant={selectedCount > 0 ? "accent" : "default"} size="sm">
                {selectedCount} selected
              </Badge>
            </div>
            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={selectAll}>
                Select All
              </Button>
              <Button variant="ghost" size="sm" onClick={deselectAll}>
                Deselect
              </Button>
            </div>
          </CardHeader>
          <CardBody>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
              {extractedFrames.map((frame) => (
                <button
                  key={frame.id}
                  onClick={() => toggleFrame(frame.id)}
                  className={cn(
                    "group relative cursor-pointer overflow-hidden rounded-input border-2 transition-all",
                    frame.selected
                      ? "border-accent ring-2 ring-accent/30"
                      : "border-border hover:border-border-emphasis",
                  )}
                >
                  {/* Thumbnail placeholder */}
                  <div className="flex aspect-video items-center justify-center bg-surface-2">
                    <Video size={16} className="text-text-disabled" />
                  </div>

                  {/* Selection indicator */}
                  {frame.selected && (
                    <div className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-accent text-white">
                      <Check size={12} />
                    </div>
                  )}

                  {/* Timestamp */}
                  <div className="px-1 py-1">
                    <p className="truncate text-2xs text-text-muted">
                      {frame.timestamp.split(" ")[1]}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </CardBody>
          <CardFooter className="justify-between">
            <p className="text-xs text-text-muted">
              From: <span className="font-medium text-text-secondary">{currentStream.name}</span>
              {" · "}Sampling: 1/{samplingRate}
            </p>
            <Button
              size="sm"
              leftIcon={<ImagePlus size={14} />}
              disabled={selectedCount === 0}
              onClick={handleSendToLabeling}
            >
              Send {selectedCount} Frames to Labeling
            </Button>
          </CardFooter>
        </Card>
      )}
    </div>
  );
}
