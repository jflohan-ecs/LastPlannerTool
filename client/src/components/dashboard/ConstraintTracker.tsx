import ConstraintStatusChart from "./ConstraintStatusChart";
import ConstraintList from "./ConstraintList";
import { useState } from "react";

export interface ConstraintType {
  name: string;
  percentage: number;
}

export interface ConstraintSummary {
  blocked: number;
  inProgress: number;
  resolved: number;
}

export interface Constraint {
  id: string;
  title: string;
  description: string;
  status: "Blocked" | "In Progress" | "Resolved";
  assignee: string;
  date: string;
}

export default function ConstraintTracker() {
  // This would come from an API in a real app
  const [constraintSummary] = useState<ConstraintSummary>({
    blocked: 12,
    inProgress: 18,
    resolved: 6
  });

  const [constraintTypes] = useState<ConstraintType[]>([
    { name: "Material Delays", percentage: 35 },
    { name: "Design Issues", percentage: 25 },
    { name: "Labour Shortage", percentage: 20 },
    { name: "Permit Delays", percentage: 15 },
    { name: "Weather Issues", percentage: 5 },
  ]);

  const [constraints] = useState<Constraint[]>([
    {
      id: "1",
      title: "Facade Panel Delivery Delay",
      description: "Vendor reported 7-day delay due to manufacturing issues",
      status: "Blocked",
      assignee: "John M.",
      date: "Oct 10, 2023"
    },
    {
      id: "2",
      title: "MEP Coordination Issue",
      description: "Conflict between HVAC and plumbing in 3rd floor east wing",
      status: "In Progress",
      assignee: "Alex K.",
      date: "Oct 8, 2023"
    },
    {
      id: "3",
      title: "Concrete Mix Design Approval",
      description: "Waiting on engineer approval for revised mix design",
      status: "Resolved",
      assignee: "Maria L.",
      date: "Oct 5, 2023"
    },
  ]);

  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="font-semibold">Constraint Tracker</h2>
        <button className="text-primary-600 text-sm font-medium">View All</button>
      </div>
      
      <div className="p-4">
        {/* Constraint Status Chart */}
        <ConstraintStatusChart summary={constraintSummary} types={constraintTypes} />

        {/* Recent Constraints */}
        <div>
          <h3 className="text-sm font-medium text-gray-500 mb-2">Recent Constraints</h3>
          <ConstraintList constraints={constraints} />
        </div>
      </div>
    </div>
  );
}
