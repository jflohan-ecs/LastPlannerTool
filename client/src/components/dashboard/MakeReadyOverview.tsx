import { useState } from "react";
import ProcessFlowDiagram from "./ProcessFlowDiagram";
import ReadinessTable from "./ReadinessTable";

export interface ProcessElement {
  id: string;
  name: string;
  status: "ready" | "at-risk" | "not-ready";
  completion: number;
}

export interface Task {
  id: string;
  name: string;
  trade: string;
  plannedStart: string;
  readinessPercentage: number;
  status: "On Track" | "At Risk" | "Delayed";
}

export default function MakeReadyOverview() {
  // This would come from an API in a real app
  const [processes] = useState<ProcessElement[]>([
    { id: "1", name: "Labour", status: "ready", completion: 100 },
    { id: "2", name: "Materials", status: "at-risk", completion: 75 },
    { id: "3", name: "Design", status: "ready", completion: 100 },
    { id: "4", name: "Permits", status: "at-risk", completion: 90 },
    { id: "5", name: "Predecessor", status: "not-ready", completion: 60 },
    { id: "6", name: "Task", status: "not-ready", completion: 0 },
  ]);

  const [tasks] = useState<Task[]>([
    {
      id: "1",
      name: "MEP Rough-in (3rd Floor)",
      trade: "Mechanical",
      plannedStart: "Oct 12, 2023",
      readinessPercentage: 85,
      status: "On Track"
    },
    {
      id: "2",
      name: "Concrete Pour (4th Floor)",
      trade: "Structural",
      plannedStart: "Oct 15, 2023",
      readinessPercentage: 65,
      status: "At Risk"
    },
    {
      id: "3",
      name: "Facade Panel Installation",
      trade: "Exterior",
      plannedStart: "Oct 17, 2023",
      readinessPercentage: 40,
      status: "Delayed"
    },
    {
      id: "4",
      name: "Interior Framing (2nd Floor)",
      trade: "Carpentry",
      plannedStart: "Oct 20, 2023",
      readinessPercentage: 90,
      status: "On Track"
    },
  ]);

  return (
    <div className="bg-white rounded-lg shadow col-span-1 lg:col-span-2">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="font-semibold">Make-Ready Status</h2>
        <button className="text-primary-600 text-sm font-medium">View All</button>
      </div>
      
      <div className="p-4">
        <div className="overflow-x-auto">
          {/* Make-Ready Process Visual */}
          <div className="mb-6">
            <div className="flex justify-between text-sm text-gray-500 mb-2">
              <span>Make-Ready Process</span>
              <span>Status by Phase</span>
            </div>
            
            {/* Process Flow Diagram */}
            <ProcessFlowDiagram processes={processes} />
          </div>
          
          {/* Readiness Table */}
          <ReadinessTable tasks={tasks} />
        </div>
      </div>
    </div>
  );
}
