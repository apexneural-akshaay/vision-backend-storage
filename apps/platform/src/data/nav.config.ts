import type { LucideIcon } from "lucide-react";
import {
  LayoutDashboard,
  Brain,
  Database,
  Activity,
  BarChart3,
  Rocket,
  Settings,
  Building2,
  Globe,
  Cpu,
  Workflow,
  Map,
  Users,
  Video,
  Layers,
  FlaskConical,
  Shield,
} from "lucide-react";
import { Role } from "@vision/auth";

export interface NavItem {
  id: string;
  label: string;
  i18nKey: string;
  path: string;
  icon: LucideIcon;
  roles: Role[];
  badge?: number;
  group?: string;
  groupI18nKey?: string;
}

export interface NavSection {
  id: string;
  label: string;
  i18nKey: string;
  icon: LucideIcon;
  roles: Role[];
  children?: NavItem[];
  path?: string;
}

export const navConfig: NavSection[] = [
  // ── PLATFORM ──
  {
    id: "training",
    label: "Training",
    i18nKey: "platform.training",
    icon: Brain,
    roles: [Role.SuperAdmin, Role.Admin],
    children: [
      {
        id: "training-dashboard",
        label: "Dashboard",
        i18nKey: "platform.trainingDashboard",
        path: "/training/dashboard",
        icon: LayoutDashboard,
        roles: [Role.SuperAdmin, Role.Admin],
      },

      // ── Workflow ──
      {
        id: "my-models",
        label: "My Models",
        i18nKey: "platform.myModels",
        path: "/training/models",
        icon: Layers,
        roles: [Role.SuperAdmin, Role.Admin],
        group: "Workflow",
        groupI18nKey: "platform.workflowGroup",
      },
      {
        id: "model-designer",
        label: "Model Designer",
        i18nKey: "platform.modelDesigner",
        path: "/training/designer",
        icon: Workflow,
        roles: [Role.SuperAdmin, Role.Admin],
      },
      {
        id: "datasets",
        label: "Datasets",
        i18nKey: "platform.datasets",
        path: "/training/datasets",
        icon: Database,
        roles: [Role.SuperAdmin, Role.Admin],
      },

      // ── Run & Evaluate ──
      {
        id: "training-jobs",
        label: "Training Jobs",
        i18nKey: "platform.trainingJobs",
        path: "/training/jobs",
        icon: Activity,
        roles: [Role.SuperAdmin, Role.Admin],
        group: "Run & Evaluate",
        groupI18nKey: "platform.runEvaluateGroup",
      },
      {
        id: "evaluation",
        label: "Evaluation",
        i18nKey: "platform.evaluation",
        path: "/training/evaluation",
        icon: BarChart3,
        roles: [Role.SuperAdmin, Role.Admin],
      },

      // ── Ship ──
      {
        id: "training-deployments",
        label: "Deployments",
        i18nKey: "platform.trainingDeployments",
        path: "/training/deployments",
        icon: Rocket,
        roles: [Role.SuperAdmin, Role.Admin],
        group: "Ship",
        groupI18nKey: "platform.shipGroup",
      },
      {
        id: "playground",
        label: "Playground",
        i18nKey: "platform.playground",
        path: "/training/playground",
        icon: FlaskConical,
        roles: [Role.SuperAdmin, Role.Admin],
      },
    ],
  },
  {
    id: "client-deployments",
    label: "Client Deployments",
    i18nKey: "platform.clientDeployments",
    icon: Building2,
    roles: [Role.SuperAdmin, Role.Admin, Role.Operator, Role.Viewer],
    children: [
      {
        id: "deployment-dashboard",
        label: "Dashboard",
        i18nKey: "platform.deploymentDashboard",
        path: "/client-deployments/dashboard",
        icon: Map,
        roles: [Role.SuperAdmin, Role.Admin, Role.Operator, Role.Viewer],
      },
      {
        id: "client-list",
        label: "Clients",
        i18nKey: "platform.clients",
        path: "/client-deployments/clients",
        icon: Users,
        roles: [Role.SuperAdmin, Role.Admin, Role.Operator, Role.Viewer],
      },
      {
        id: "live-feed-review",
        label: "Live Feed Review",
        i18nKey: "platform.liveFeedReview",
        path: "/client-deployments/live-review",
        icon: Video,
        roles: [Role.SuperAdmin, Role.Admin, Role.Operator],
      },
    ],
  },
  {
    id: "model-zoo",
    label: "Model Zoo",
    i18nKey: "platform.modelZoo",
    icon: Globe,
    roles: [Role.SuperAdmin, Role.Admin, Role.Operator],
    path: "/model-zoo/catalog",
  },
  {
    id: "pipeline-builder",
    label: "Pipeline Builder",
    i18nKey: "platform.pipelineBuilder",
    icon: Workflow,
    roles: [Role.SuperAdmin, Role.Admin, Role.Operator],
    path: "/pipeline-builder/pipelines",
  },

  // ── OPERATIONS ──
  {
    id: "devices",
    label: "Devices",
    i18nKey: "platform.devices",
    icon: Cpu,
    roles: [Role.SuperAdmin, Role.Admin, Role.Operator],
    path: "/devices/overview",
  },

  // ── ACCOUNT ──
  {
    id: "settings",
    label: "Settings",
    i18nKey: "platform.settings",
    icon: Settings,
    roles: [Role.SuperAdmin, Role.Admin],
    path: "/settings",
  },
  {
    id: "platform-access",
    label: "Access Control",
    i18nKey: "platform.accessControl",
    icon: Shield,
    roles: [Role.SuperAdmin, Role.Admin, Role.Viewer],
    path: "/platform/access",
  },
];
