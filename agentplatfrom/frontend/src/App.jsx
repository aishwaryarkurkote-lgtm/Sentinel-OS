import { useCallback, useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { ApiError, getAdminToken, sentinelApi } from "./api/client";
import AdminAuthGate from "./components/AdminAuthGate";
import Sidebar from "./components/Sidebar";
import TopBar from "./components/TopBar";
import AgentManagement from "./pages/AgentManagement";
import ApprovalCenter from "./pages/ApprovalCenter";
import AttackSimulationLab from "./pages/AttackSimulationLab";
import AuditLogs from "./pages/AuditLogs";
import OverviewDashboard from "./pages/OverviewDashboard";
import PermissionManagement from "./pages/PermissionManagement";
import SecurityMonitoring from "./pages/SecurityMonitoring";
import Settings from "./pages/Settings";

const ROUTE_TITLES = {
  "/": "Overview Dashboard",
  "/agents": "Agent Identity Management",
  "/permissions": "Permission Management & Live Gateway",
  "/monitoring": "Security Monitoring",
  "/approvals": "Human Approval Center",
  "/audit": "Audit Logs",
  "/simulation": "Attack Simulation Lab",
  "/settings": "Security Settings",
};

export default function App() {
  const location = useLocation();
  const [refreshKey, setRefreshKey] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [backendHealthy, setBackendHealthy] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(!getAdminToken());
  const [authError, setAuthError] = useState("");

  const triggerRefresh = useCallback(() => {
    setRefreshKey((k) => k + 1);
  }, []);

  const handleAuthError = useCallback((err) => {
    if (err instanceof ApiError && err.status === 401) {
      setAuthError(err.message);
      setAuthModalOpen(true);
    }
  }, []);

  useEffect(() => {
    sentinelApi
      .health()
      .then(() => setBackendHealthy(true))
      .catch(() => setBackendHealthy(false));

    if (getAdminToken()) {
      sentinelApi
        .getStats()
        .then((s) => {
          setPendingCount(s.pending_approvals || 0);
          setAuthError("");
        })
        .catch(handleAuthError);
    }
  }, [refreshKey, handleAuthError]);

  const pageTitle = ROUTE_TITLES[location.pathname] || "SENTINEL OS";

  return (
    <div className="flex min-h-screen bg-obsidian text-slate-100">
      <Sidebar pendingCount={pendingCount} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          title={pageTitle}
          backendHealthy={backendHealthy}
          onRefresh={triggerRefresh}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="cyber-grid-bg flex-1 p-6">
          <div className="mx-auto max-w-7xl">
            <Routes>
              <Route
                path="/"
                element={
                  <OverviewDashboard
                    refreshKey={refreshKey}
                    onAuthError={handleAuthError}
                  />
                }
              />
              <Route
                path="/agents"
                element={
                  <AgentManagement
                    refreshKey={refreshKey}
                    onDataChanged={triggerRefresh}
                    onAuthError={handleAuthError}
                  />
                }
              />
              <Route
                path="/permissions"
                element={
                  <PermissionManagement
                    refreshKey={refreshKey}
                    onDataChanged={triggerRefresh}
                    onAuthError={handleAuthError}
                  />
                }
              />
              <Route
                path="/monitoring"
                element={
                  <SecurityMonitoring
                    refreshKey={refreshKey}
                    onAuthError={handleAuthError}
                  />
                }
              />
              <Route
                path="/approvals"
                element={
                  <ApprovalCenter
                    refreshKey={refreshKey}
                    onDataChanged={triggerRefresh}
                    onAuthError={handleAuthError}
                  />
                }
              />
              <Route
                path="/audit"
                element={
                  <AuditLogs
                    refreshKey={refreshKey}
                    onAuthError={handleAuthError}
                  />
                }
              />
              <Route
                path="/simulation"
                element={
                  <AttackSimulationLab
                    onDataChanged={triggerRefresh}
                    onAuthError={handleAuthError}
                  />
                }
              />
              <Route
                path="/settings"
                element={<Settings onAuthError={handleAuthError} />}
              />
            </Routes>
          </div>
        </main>
      </div>

      <AdminAuthGate
        open={authModalOpen}
        errorMsg={authError}
        onClose={getAdminToken() ? () => setAuthModalOpen(false) : undefined}
        onAuthenticated={() => {
          setAuthModalOpen(false);
          setAuthError("");
          triggerRefresh();
        }}
      />
    </div>
  );
}
