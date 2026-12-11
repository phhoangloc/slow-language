import { Card } from "@/components/ui/card";

/** Empty state for the Dashboard content area (FR-18). No backend endpoint provides metrics yet (A-17). */
export function ContentPanel() {
  return (
    <Card kicker="Overview" title="No data yet">
      <p className="text-sm text-text/80">
        Dashboard metrics will appear here once the backend provides them.
      </p>
    </Card>
  );
}
