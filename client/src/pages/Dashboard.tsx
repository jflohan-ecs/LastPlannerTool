import StatCard from "@/components/dashboard/StatCard";
import MakeReadyOverview from "@/components/dashboard/MakeReadyOverview";
import ConstraintTracker from "@/components/dashboard/ConstraintTracker";
import WeeklyCommitmentBoard from "@/components/dashboard/WeeklyCommitmentBoard";

export default function Dashboard() {
  return (
    <>
      {/* Page Title */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Project Dashboard</h1>
        <p className="text-gray-600">Overview of your current project status and metrics</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <StatCard 
          title="Tasks Planned"
          value={248}
          change={{ value: "12%", isPositive: true, label: "from last week" }}
          icon="assignment"
          color="primary"
        />
        
        <StatCard 
          title="Constraints"
          value={36}
          change={{ value: "4%", isPositive: false, label: "from last week" }}
          icon="error_outline"
          color="red"
        />
        
        <StatCard 
          title="PPC"
          value="78%"
          change={{ value: "6%", isPositive: true, label: "from last week" }}
          icon="verified"
          color="green"
        />
        
        <StatCard 
          title="Project Completion"
          value="42%"
          change={{ value: "2 days", isPositive: false, label: "behind" }}
          icon="donut_large"
          color="blue"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <MakeReadyOverview />
        <ConstraintTracker />
      </div>

      <WeeklyCommitmentBoard />
    </>
  );
}
