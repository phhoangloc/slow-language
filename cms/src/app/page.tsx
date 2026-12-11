import { BackendStatusCard } from "@/components/dashboard/backend-status-card";
import { ContentPanel } from "@/components/dashboard/content-panel";

/** Dashboard at `/`. The page title "Dashboard" is rendered by the app shell header. */
export default function DashboardPage() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2">
      <BackendStatusCard />
      <ContentPanel />
    </div>
  );
}
