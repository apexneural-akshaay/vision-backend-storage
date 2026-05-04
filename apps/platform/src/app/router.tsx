import { createBrowserRouter, Navigate } from "react-router-dom";
import { Role } from "@vision/auth";
import { RoleGuard } from "@vision/auth";

// ── Platform shell ──────────────────────────────────────────────────────────
import { PlatformLayout } from "@/components/layout/PlatformLayout";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";

// ── Auth pages ──────────────────────────────────────────────────────────────
import { LoginPage } from "@/components/auth/LoginPage";
import { UnauthorizedPage } from "@/components/auth/UnauthorizedPage";

// ── SafetyWatch ──────────────────────────────────────────────────────────────
import { SafetyWatchApp } from "@/features/safetywatch/SafetyWatchApp";

// ── User app shell ──────────────────────────────────────────────────────────
import { AppShell } from "@/components/layout/AppShell";
import { UserProtectedRoute } from "@/components/auth/UserProtectedRoute";
import { UserRoleGuard, RoleDefaultRedirect } from "@/components/auth/UserRoleGuard";
import { SignupPage } from "@/components/auth/SignupPage";

// ── User app pages ──────────────────────────────────────────────────────────
import { OnboardingPage } from "@/features/onboarding/pages/OnboardingPage";
import { HomePage } from "@/features/user-home/pages/HomePage";
import { LivePage } from "@/features/live/pages/LivePage";
import { MacsPage } from "@/features/macs/pages/MacsPage";
import { MacDetailPage } from "@/features/macs/pages/MacDetailPage";
import { MacConnectivityPage } from "@/features/macs/pages/MacConnectivityPage";
import { DevicesPage as UserDevicesPage } from "@/features/user-devices/pages/DevicesPage";
import { CameraDetailPage } from "@/features/user-devices/pages/CameraDetailPage";
import { AlertsGalleryPage } from "@/features/user-devices/pages/AlertsGalleryPage";
import { ZoneEditorPage } from "@/features/zones/pages/ZoneEditorPage";
import { EventsPage } from "@/features/events/pages/EventsPage";
import { EventDetailPage } from "@/features/events/pages/EventDetailPage";
import { AlertsPage } from "@/features/alerts/pages/AlertsPage";
import { IncidentsPage } from "@/features/incidents/pages/IncidentsPage";
import { IncidentDetailPage } from "@/features/incidents/pages/IncidentDetailPage";
import { PipelinesPage } from "@/features/pipelines/pages/PipelinesPage";
import { VegaPage } from "@/features/gennie/pages/VegaPage";
import { ModelsPage } from "@/features/user-ai/pages/ModelsPage";
import { DeploymentsPage as UserDeploymentsPage } from "@/features/user-ai/pages/DeploymentsPage";
import { TestBenchPage } from "@/features/user-ai/pages/TestBenchPage";

// ── User settings ───────────────────────────────────────────────────────────
import { SettingsShell } from "@/features/user-settings/components/SettingsShell";
import { ProfilePage } from "@/features/user-settings/pages/ProfilePage";
import { TeamPage } from "@/features/user-settings/pages/TeamPage";
import { NotificationChannelsPage } from "@/features/user-settings/pages/NotificationChannelsPage";
import { RetentionPage } from "@/features/user-settings/pages/RetentionPage";
import { PreferencesPage } from "@/features/user-settings/pages/PreferencesPage";
import { IntegrationsPage } from "@/features/user-settings/pages/IntegrationsPage";
import { AlertRoutingPage } from "@/features/user-settings/pages/AlertRoutingPage";
import { OrgSettingsPage } from "@/features/user-settings/pages/OrgSettingsPage";
import { AuditLogPage as UserAuditLogPage } from "@/features/user-settings/pages/AuditLogPage";
import { WhiteLabelPage } from "@/features/user-settings/pages/WhiteLabelPage";
import { SecurityPage } from "@/features/user-settings/pages/SecurityPage";
import { AlertSLAPage } from "@/features/user-settings/pages/AlertSLAPage";
import { SavedViewsPage } from "@/features/user-settings/pages/SavedViewsPage";

// ── Platform training pages ─────────────────────────────────────────────────
import { PlaygroundPage } from "@/features/training/playground/pages/playground-page";
import { MyModelsPage } from "@/features/training/model-hub/pages/my-models-page";
import { ModelHubPage } from "@/features/training/model-hub/pages/model-hub-page";
import { NewModelPage } from "@/features/training/model-hub/pages/new-model-page";
import { ModelDesignerPage } from "@/features/training/model-designer/pages/model-designer-page";
import { DashboardPage } from "@/features/training/dashboard/pages/dashboard-page";
import { ModelZooPage as TrainingModelZooPage } from "@/features/training/model-zoo/pages/model-zoo-page";
import { DatasetsPage } from "@/features/training/datasets/pages/datasets-page";
import { FineTuningPage } from "@/features/training/fine-tuning/pages/fine-tuning-page";
import { TrainingPage } from "@/features/training/jobs/pages/training-page";
import { ExperimentsPage } from "@/features/training/experiments/pages/experiments-page";
import { EvaluationPage } from "@/features/training/evaluation/pages/evaluation-page";
import { ModelRegistryPage } from "@/features/training/model-registry/pages/model-registry-page";
import { DeploymentsPage as TrainingDeploymentsPage } from "@/features/training/deployments/pages/deployments-page";
import { DiagnosticsPage } from "@/features/training/diagnostics/pages/diagnostics-page";
import { DataPrepPage } from "@/features/training/data-prep/pages/data-prep-page";
import { DataQualityPage } from "@/features/training/data-quality/pages/data-quality-page";
import { StreamsPage } from "@/features/training/streams/pages/streams-page";
import { InferencePage } from "@/features/training/inference/pages/inference-page";
import { OutputReviewPage } from "@/features/training/output-review/pages/output-review-page";
import { AuditLogPage } from "@/features/training/audit-log/pages/audit-log-page";
import { SettingsPage } from "@/features/training/settings/pages/settings-page";

// ── Platform feature pages ──────────────────────────────────────────────────
import ClientListPage from "@/features/client-deployments/pages/ClientListPage";
import BranchListPage from "@/features/client-deployments/pages/BranchListPage";
import MacMiniListPage from "@/features/client-deployments/pages/MacMiniListPage";
import MacMiniDetailPage from "@/features/client-deployments/pages/MacMiniDetailPage";
import DeploymentDashboardPage from "@/features/client-deployments/pages/DeploymentDashboardPage";
import ClientDetailPage from "@/features/client-deployments/pages/ClientDetailPage";
import LiveFeedReviewPage from "@/features/client-deployments/pages/LiveFeedReviewPage";
import LiveFeedPage from "@/features/client-deployments/pages/LiveFeedPage";
import ModelZooPage from "@/features/model-zoo/pages/ModelZooPage";
import ModelDeployPage from "@/features/model-zoo/pages/ModelDeployPage";
import PipelineListPage from "@/features/pipeline-builder/pages/PipelineListPage";
import PipelineEditorPage from "@/features/pipeline-builder/pages/PipelineEditorPage";
import PipelineDeployPage from "@/features/pipeline-builder/pages/PipelineDeployPage";
import DevicesPage from "@/features/devices/pages/DevicesPage";
import DeviceDetailPage from "@/features/devices/pages/DeviceDetailPage";
import OpsPage from "@/features/ops/pages/OpsPage";
import PlatformAccessPage from "@/features/tenant-access/pages/PlatformAccessPage";
import CustomerAccessPage from "@/features/tenant-access/pages/CustomerAccessPage";
import ChangePasswordPage from "@/features/tenant-access/pages/ChangePasswordPage";
import { ForcePasswordChange } from "@/components/auth/ForcePasswordChange";

export const router = createBrowserRouter([
  // ── Single unified login for all users (platform / org / branch) ──────────
  { path: "/login", element: <LoginPage /> },

  // ── Forced + voluntary password change (any logged-in user) ───────────────
  { path: "/change-password", element: <ChangePasswordPage /> },

  // ── User app public routes ─────────────────────────────────────────────────
  { path: "/app/signup", element: <SignupPage /> },
  {
    path: "/app/onboarding",
    element: (
      <UserProtectedRoute requireOnboarding={false}>
        <OnboardingPage />
      </UserProtectedRoute>
    ),
  },

  // ── USER APP (UserProtectedRoute → ForcePasswordChange → AppShell) ──────────
  {
    element: <UserProtectedRoute />,
    children: [
      {
        element: <ForcePasswordChange />,
        children: [
      {
        element: <AppShell />,
        children: [
          { path: "/app",                          element: <RoleDefaultRedirect /> },
          { path: "/app/home",                     element: <HomePage /> },
          { path: "/app/live",                     element: <LivePage /> },
          { path: "/app/macs",                     element: <MacsPage /> },
          { path: "/app/macs/:macId",              element: <MacDetailPage /> },
          { path: "/app/macs/:macId/connectivity", element: <MacConnectivityPage /> },
          { path: "/app/devices",                  element: <UserDevicesPage /> },
          { path: "/app/devices/:cameraId",        element: <CameraDetailPage /> },
          { path: "/app/camera-alerts",            element: <AlertsGalleryPage /> },
          { path: "/app/cameras/:cameraId/zones",  element: <ZoneEditorPage /> },
          { path: "/app/events",                   element: <EventsPage /> },
          { path: "/app/events/:eventId",          element: <EventDetailPage /> },
          { path: "/app/alerts",                   element: <AlertsPage /> },
          { path: "/app/incidents",                element: <IncidentsPage /> },
          { path: "/app/incidents/:incidentId",    element: <IncidentDetailPage /> },
          { path: "/app/pipelines",                element: <PipelinesPage /> },
          {
            path: "/app/access",
            element: (
              <RoleGuard allowed={[Role.OrgAdmin, Role.OrgViewer]} userType="org">
                <CustomerAccessPage />
              </RoleGuard>
            ),
          },
          {
            path: "/app/vega",
            element: (
              <UserRoleGuard roles={["Owner", "RegionManager"]}>
                <VegaPage />
              </UserRoleGuard>
            ),
          },
          { path: "/app/analytics",           element: <Navigate to="/app/safetywatch" replace /> },
          { path: "/app/analytics/:branchId", element: <Navigate to="/app/safetywatch" replace /> },
          {
            path: "/app/safetywatch",
            element: (
              <UserRoleGuard roles={["Owner", "RegionManager"]}>
                <SafetyWatchApp />
              </UserRoleGuard>
            ),
          },
          { path: "/app/ai", element: <Navigate to="/app/ai/models" replace /> },
          {
            path: "/app/ai/models",
            element: (
              <UserRoleGuard roles={["Owner", "RegionManager", "StoreManager"]}>
                <ModelsPage />
              </UserRoleGuard>
            ),
          },
          {
            path: "/app/ai/deployments",
            element: (
              <UserRoleGuard roles={["Owner", "RegionManager", "StoreManager"]}>
                <UserDeploymentsPage />
              </UserRoleGuard>
            ),
          },
          {
            path: "/app/ai/testbench",
            element: (
              <UserRoleGuard roles={["Owner", "RegionManager", "StoreManager"]}>
                <TestBenchPage />
              </UserRoleGuard>
            ),
          },
          {
            path: "/app/settings",
            element: <SettingsShell />,
            children: [
              { index: true,                 element: <Navigate to="profile" replace /> },
              { path: "profile",             element: <ProfilePage /> },
              { path: "preferences",         element: <PreferencesPage /> },
              { path: "security",            element: <SecurityPage /> },
              { path: "notifications",       element: <NotificationChannelsPage /> },
              { path: "integrations",        element: <IntegrationsPage /> },
              { path: "alert-routing",       element: <AlertRoutingPage /> },
              { path: "alert-sla",           element: <AlertSLAPage /> },
              { path: "saved-views",         element: <SavedViewsPage /> },
              { path: "team",                element: <TeamPage /> },
              { path: "retention",           element: <RetentionPage /> },
              {
                path: "org",
                element: (
                  <UserRoleGuard roles={["Owner"]}>
                    <OrgSettingsPage />
                  </UserRoleGuard>
                ),
              },
              {
                path: "audit-log",
                element: (
                  <UserRoleGuard roles={["Owner", "RegionManager"]}>
                    <UserAuditLogPage />
                  </UserRoleGuard>
                ),
              },
              {
                path: "white-label",
                element: (
                  <UserRoleGuard roles={["Owner"]}>
                    <WhiteLabelPage />
                  </UserRoleGuard>
                ),
              },
            ],
          },
          // Legacy redirects
          { path: "/app/overview", element: <Navigate to="/app/safetywatch" replace /> },
          { path: "/app/reports",  element: <Navigate to="/app/safetywatch" replace /> },
        ],
      },
        ],
      },
    ],
  },

  // ── PLATFORM APP (ProtectedRoute → ForcePasswordChange → PlatformLayout) ───
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <ForcePasswordChange />,
        children: [
      {
        element: <PlatformLayout />,
        children: [
          { index: true, element: <Navigate to="/training/dashboard" replace /> },

          // Training — SuperAdmin + Admin only
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin]} />,
            children: [
              { path: "training/dashboard",     element: <DashboardPage /> },
              { path: "training/models",        element: <MyModelsPage /> },
              { path: "training/models/new",    element: <NewModelPage /> },
              { path: "training/models/:modelId", element: <ModelHubPage /> },
              { path: "training/designer",      element: <ModelDesignerPage /> },
              { path: "training/base-models",   element: <TrainingModelZooPage /> },
              { path: "training/datasets",      element: <DatasetsPage /> },
              { path: "training/fine-tuning",   element: <FineTuningPage /> },
              { path: "training/jobs",          element: <TrainingPage /> },
              { path: "training/experiments",   element: <ExperimentsPage /> },
              { path: "training/evaluation",    element: <EvaluationPage /> },
              { path: "training/model-registry", element: <ModelRegistryPage /> },
              { path: "training/deployments",   element: <TrainingDeploymentsPage /> },
              { path: "training/diagnostics",   element: <DiagnosticsPage /> },
              { path: "training/playground",    element: <PlaygroundPage /> },
              { path: "training/data-prep",     element: <DataPrepPage /> },
              { path: "training/data-quality",  element: <DataQualityPage /> },
              { path: "training/streams",       element: <StreamsPage /> },
              { path: "training/inference",     element: <InferencePage /> },
              { path: "training/output-review", element: <OutputReviewPage /> },
              { path: "training/audit-log",     element: <AuditLogPage /> },
              { path: "training/settings",      element: <SettingsPage /> },
            ],
          },

          // Client Deployments — all platform roles
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin, Role.Operator, Role.Viewer]} />,
            children: [
              { path: "client-deployments/dashboard",                                     element: <DeploymentDashboardPage /> },
              { path: "client-deployments/clients",                                       element: <ClientListPage /> },
              { path: "client-deployments/clients/:clientId",                             element: <ClientDetailPage /> },
              { path: "client-deployments/clients/:clientId/branches",                   element: <BranchListPage /> },
              { path: "client-deployments/clients/:clientId/branches/:branchId",         element: <MacMiniListPage /> },
              { path: "client-deployments/mac-minis/:macMiniId",                         element: <MacMiniDetailPage /> },
              { path: "client-deployments/live-review",                                  element: <LiveFeedReviewPage /> },
              { path: "client-deployments/live-feed/:cameraId",                          element: <LiveFeedPage /> },
            ],
          },

          // Model Zoo
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin, Role.Operator]} />,
            children: [
              { path: "model-zoo/catalog", element: <ModelZooPage /> },
              { path: "model-zoo/deploy",  element: <ModelDeployPage /> },
            ],
          },

          // Pipeline Builder (list + deploy)
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin, Role.Operator]} />,
            children: [
              { path: "pipeline-builder/pipelines", element: <PipelineListPage /> },
              { path: "pipeline-builder/editor",    element: <PipelineEditorPage /> },
              { path: "pipeline-builder/deploy",    element: <PipelineDeployPage /> },
            ],
          },

          // Devices (platform infra)
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin, Role.Operator]} />,
            children: [
              { path: "devices/overview",              element: <DevicesPage /> },
              { path: "devices/devices/:deviceId",     element: <DeviceDetailPage /> },
            ],
          },

          // Ops
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin, Role.Operator]} />,
            children: [
              { path: "ops/overview", element: <OpsPage /> },
            ],
          },

          // Platform settings
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin]} />,
            children: [
              { path: "settings", element: <SettingsPage /> },
            ],
          },
          {
            element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin, Role.Viewer]} userType="platform" />,
            children: [
              { path: "platform/access", element: <PlatformAccessPage /> },
            ],
          },
        ],
      },

      // Pipeline Editor — full-screen, no sidebar
      {
        element: <RoleGuard allowed={[Role.SuperAdmin, Role.Admin, Role.Operator]} />,
        children: [
          { path: "pipeline-builder/pipelines/new",          element: <PipelineEditorPage /> },
          { path: "pipeline-builder/pipelines/:pipelineId",  element: <PipelineEditorPage /> },
        ],
      },
        ],
      },
    ],
  },

  // ── Misc ────────────────────────────────────────────────────────────────────
  { path: "/unauthorized", element: <UnauthorizedPage /> },

  { path: "*", element: <Navigate to="/login" replace /> },
]);
