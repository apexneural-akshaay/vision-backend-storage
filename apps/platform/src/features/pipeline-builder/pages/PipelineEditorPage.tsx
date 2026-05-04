import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { mockPipelines } from "@/data/mock/pipelines.mock";
import { EditorToolbar } from "../components/toolbar/EditorToolbar";
import { BlockPalette } from "../components/palette/BlockPalette";
import { PipelineCanvas } from "../components/canvas/PipelineCanvas";
import { CanvasControls } from "../components/canvas/CanvasControls";
import { ExecutionPanel } from "../components/execution/ExecutionPanel";
import { SaveAsAssetDialog } from "../components/assets/SaveAsAssetDialog";
import { RunWorkflowPanel } from "../components/run/RunWorkflowPanel";
import { HelpButton } from "../components/canvas/HelpButton";
import { defaultNameForType, type WorkflowIOType } from "../components/canvas/IOTypes";
import { usePipelineNodes } from "../hooks/use-pipeline-nodes";
import { usePipelineCanvas } from "../hooks/use-pipeline-canvas";
import { usePipelineExecution } from "../hooks/use-pipeline-execution";
import { useSaveAsAsset } from "../hooks/use-save-as-asset";
import type { AnyAsset } from "../types/asset.types";
import type { BlockCategory } from "../types/block.types";

export default function PipelineEditorPage() {
  const { pipelineId } = useParams();
  const navigate = useNavigate();

  const [pipelineName, setPipelineName] = useState("Untitled pipeline");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [saveAsOpen, setSaveAsOpen] = useState(false);
  const [hyperparams, setHyperparams] = useState<Record<string, string | number>>({});
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [runPanelOpen, setRunPanelOpen] = useState(false);
  const [builderAssistMode, setBuilderAssistMode] = useState<"manual" | "quick" | "auto">("auto");

  // Workflow inputs (top Inputs canvas node) and outputs (bottom Outputs canvas node)
  const [workflowInputs, setWorkflowInputs] = useState<Array<{ id: string; name: string; type: WorkflowIOType }>>([
    { id: "in-1", name: "image", type: "image" },
  ]);
  const [workflowOutputs, setWorkflowOutputs] = useState<Array<{ id: string; name: string; type: WorkflowIOType }>>([
    { id: "out-1", name: "output", type: "image" },
  ]);

  // Positions of the Inputs and Outputs canvas cards (both draggable)
  const [inputsNodePos, setInputsNodePos] = useState({ x: 340, y: 40 });
  const [outputsNodePos, setOutputsNodePos] = useState({ x: 320, y: 400 });

  // Core state hooks
  const nodesApi = usePipelineNodes();
  const { nodes, edges, groups, addNode, addAssetNode, deleteNode, moveNode, updateNode, updateNodeConfig, updateNodeLabel, addEdge, deleteEdge } = nodesApi;

  const canvas = usePipelineCanvas(
    (id, x, y) => {
      if (id === "io:inputs-node") setInputsNodePos({ x, y });
      else if (id === "io:outputs-node") setOutputsNodePos({ x, y });
      else moveNode(id, x, y);
    },
    (source, target, sp, tp) => addEdge(source, target, sp, tp),
  );

  const exec = usePipelineExecution();
  const { saveAsModel, saveAsTask } = useSaveAsAsset();

  useEffect(() => {
    if (pipelineId && pipelineId !== "new") {
      const p = mockPipelines.find((x) => x.id === pipelineId);
      if (p) setPipelineName(p.name);
    }
  }, [pipelineId]);

  const hasAnySelection = !!selectedId;
  const selected = useMemo(() => nodes.find((n) => n.id === selectedId) ?? null, [nodes, selectedId]);

  // ── Handlers ───────────────────────────────────────────────
  const handleAddBlock = useCallback((type: string) => {
    const node = addNode(type);
    if (node) setSelectedId(node.id);
  }, [addNode]);

  const handleAddWorkflowInput = useCallback((name: string, type: WorkflowIOType) => {
    const id = `in-${Date.now()}`;
    setWorkflowInputs((prev) => {
      const cleanName = name?.trim() || defaultNameForType(type, prev.filter((p) => p.type === type).length);
      return [...prev, { id, name: cleanName, type }];
    });
  }, []);

  const handleRemoveWorkflowInput = useCallback((id: string) => {
    setWorkflowInputs((prev) => prev.filter((x) => x.id !== id));
    // Also purge edges that referenced this virtual input as a source
    const virtualId = `io:in:${id}`;
    edges.filter((e) => e.source === virtualId).forEach((e) => deleteEdge(e.id));
  }, [edges, deleteEdge]);

  const handleRenameWorkflowInput = useCallback((id: string, name: string) => {
    setWorkflowInputs((prev) => prev.map((x) => (x.id === id ? { ...x, name } : x)));
  }, []);

  const handleAddWorkflowOutput = useCallback((name: string, type: WorkflowIOType) => {
    const id = `out-${Date.now()}`;
    setWorkflowOutputs((prev) => {
      const cleanName = name?.trim() || defaultNameForType(type, prev.filter((p) => p.type === type).length);
      return [...prev, { id, name: cleanName, type }];
    });
  }, []);

  const handleRemoveWorkflowOutput = useCallback((id: string) => {
    setWorkflowOutputs((prev) => prev.filter((x) => x.id !== id));
    // Purge edges that pointed to this virtual output as a target
    const virtualId = `io:out:${id}`;
    edges.filter((e) => e.target === virtualId).forEach((e) => deleteEdge(e.id));
  }, [edges, deleteEdge]);

  const handleRenameWorkflowOutput = useCallback((id: string, name: string) => {
    setWorkflowOutputs((prev) => prev.map((x) => (x.id === id ? { ...x, name } : x)));
  }, []);


  const handleAddAsset = useCallback((asset: AnyAsset) => {
    // Custom assets render as Model-category composite blocks.
    const category: BlockCategory = "Model";
    const n = addAssetNode({ kind: asset.kind, assetId: asset.id, label: asset.name, category });
    setSelectedId(n.id);
  }, [addAssetNode]);

  const handleSaveAsAsset = useCallback(
    ({ kind, name, description, icon, taskType }: { kind: "model" | "task"; name: string; description: string; icon: string; taskType?: string }) => {
      const target = selected ? [selected] : nodes;
      const targetEdges = edges.filter(
        (e) => target.some((n) => n.id === e.source) && target.some((n) => n.id === e.target),
      );
      if (kind === "model") {
        const a = saveAsModel(target, targetEdges, { name, description, icon });
        toast.success(`Saved as model: ${a.name}`);
      } else {
        const a = saveAsTask(target, targetEdges, { name, description, icon, taskType: taskType as "detection" | "classification" | "segmentation" | "pose" | "ocr" | "tracking" | "counting" | "anomaly" | "custom" });
        toast.success(`Saved as task: ${a.name}`);
      }
      setSaveAsOpen(false);
    },
    [selected, nodes, edges, saveAsModel, saveAsTask],
  );

  const handleRun = useCallback(() => {
    exec.runPipeline(nodes);
  }, [exec, nodes]);

  const handleSave = useCallback(() => {
    toast.success(`"${pipelineName}" saved (${nodes.length} blocks)`);
  }, [pipelineName, nodes.length]);

  const handleAutoLayout = useCallback(() => {
    const step = 220;
    nodes.forEach((n, i) => moveNode(n.id, 60 + i * step, 120));
  }, [nodes, moveNode]);

  const handleParamsChange = useCallback((key: string, value: string) => {
    setHyperparams((p) => ({ ...p, [key]: value }));
  }, []);

  return (
    <div className="flex h-screen flex-col bg-surface-0">
      <EditorToolbar
        name={pipelineName}
        onNameChange={setPipelineName}
        onBack={() => navigate("/pipeline-builder/pipelines")}
        onAutoLayout={handleAutoLayout}
        onToggleExec={() => exec.setExecOpen(!exec.execOpen)}
        onRun={() => setRunPanelOpen(true)}
        onOpenRunPanel={() => setRunPanelOpen(true)}
        onSave={handleSave}
        onSaveAsAsset={() => setSaveAsOpen(true)}
        isRunning={exec.isRunning}
        hasSelection={hasAnySelection || nodes.length > 0}
        nodeCount={nodes.length}
        execOpen={exec.execOpen}
        hasUnsavedChanges={nodes.length > 0}
        alertCount={builderAssistMode === "manual" ? 0 : 2}
        builderAssistMode={builderAssistMode}
        onBuilderAssistChange={setBuilderAssistMode}
      />

      <div className="flex min-h-0 flex-1">
        <BlockPalette
          open={paletteOpen}
          onToggle={() => setPaletteOpen((v) => !v)}
          onAddBlock={(type) => { handleAddBlock(type); setPaletteOpen(false); }}
          onAddAsset={(asset) => { handleAddAsset(asset); setPaletteOpen(false); }}
        />

        <div className="relative flex min-w-0 flex-1 flex-col">
          <PipelineCanvas
            ref={canvas.canvasRef}
            nodes={nodes}
            edges={edges}
            groups={groups}
            zoom={canvas.zoom}
            selectedId={selectedId}
            drawingEdge={canvas.drawingEdge}
            onSelect={setSelectedId}
            onDeleteNode={(id) => { deleteNode(id); if (selectedId === id) setSelectedId(null); }}
            onDeleteEdge={deleteEdge}
            onDragStart={canvas.startDragNode}
            onPortMouseDown={(id, port, x, y) => canvas.startDrawingEdge(id, port, x, y)}
            onPortMouseUp={(id, port) => canvas.completeDrawingEdge(id, port)}
            onMouseMove={canvas.handleMouseMove}
            onMouseUp={canvas.handleMouseUp}
            onLabelChange={updateNodeLabel}
            onConfigChange={updateNodeConfig}
            onConnectEdge={addEdge}
            workflowInputs={workflowInputs}
            workflowOutputs={workflowOutputs}
            onAddWorkflowInput={handleAddWorkflowInput}
            onRemoveWorkflowInput={handleRemoveWorkflowInput}
            onRenameWorkflowInput={handleRenameWorkflowInput}
            onAddWorkflowOutput={handleAddWorkflowOutput}
            onRemoveWorkflowOutput={handleRemoveWorkflowOutput}
            onRenameWorkflowOutput={handleRenameWorkflowOutput}
            inputsNodePos={inputsNodePos}
            outputsNodePos={outputsNodePos}
          />
          <CanvasControls zoom={canvas.zoom} onZoomIn={canvas.zoomIn} onZoomOut={canvas.zoomOut} onZoomReset={canvas.zoomReset} onAutoLayout={handleAutoLayout} />
          <HelpButton onClick={() => toast("Shortcut help coming soon.")} />

          {exec.execOpen && (
            <ExecutionPanel
              tab={exec.execTab}
              setTab={exec.setExecTab}
              logs={exec.execLogs}
              nodes={nodes}
              params={hyperparams}
              onParamsChange={handleParamsChange}
              onClose={() => exec.setExecOpen(false)}
              isRunning={exec.isRunning}
            />
          )}
        </div>

      </div>

      <SaveAsAssetDialog open={saveAsOpen} onClose={() => setSaveAsOpen(false)} onSave={handleSaveAsAsset} />
      <RunWorkflowPanel
        open={runPanelOpen}
        onClose={() => setRunPanelOpen(false)}
        onRun={() => {
          setRunPanelOpen(false);
          handleRun();
        }}
        isRunning={exec.isRunning}
      />
    </div>
  );
}

export { PipelineEditorPage };
