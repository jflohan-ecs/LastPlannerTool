import DashboardGrid from "@/components/dashboard/DashboardGrid";
import DashboardCustomizer from "@/components/dashboard/DashboardCustomizer";
import { DashboardProvider } from "@/contexts/DashboardContext";

export default function Dashboard() {
  return (
    <DashboardProvider>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Project Dashboard</h1>
          <p className="text-gray-600">Overview of your current project status and metrics</p>
        </div>
        
        <DashboardCustomizer />
      </div>

      <DashboardGrid />
    </DashboardProvider>
  );
}
