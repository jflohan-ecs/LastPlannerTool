import { useState } from "react";
import KanbanBoard from "../ui/kanban/KanbanBoard";

export interface KanbanTask {
  id: string;
  title: string;
  daysRemaining?: number;
  completed?: boolean;
  trade: string;
  team: string;
  readiness: number;
}

export interface KanbanColumn {
  id: string;
  title: string;
  tasks: KanbanTask[];
}

export default function WeeklyCommitmentBoard() {
  const [currentWeek, setCurrentWeek] = useState("Oct 9 - Oct 15, 2023");
  
  // This would come from an API in a real app
  const [columns] = useState<KanbanColumn[]>([
    {
      id: "todo",
      title: "To Do",
      tasks: [
        {
          id: "1",
          title: "Interior Framing (2nd Floor)",
          daysRemaining: 3,
          trade: "Carpentry",
          team: "Team B",
          readiness: 90
        },
        {
          id: "2",
          title: "Electrical Rough-in (3rd Floor)",
          daysRemaining: 4,
          trade: "Electrical",
          team: "Power Co.",
          readiness: 75
        }
      ]
    },
    {
      id: "in-progress",
      title: "In Progress",
      tasks: [
        {
          id: "3",
          title: "MEP Rough-in (3rd Floor)",
          daysRemaining: 1,
          trade: "Mechanical",
          team: "MEP Inc.",
          readiness: 50
        },
        {
          id: "4",
          title: "Concrete Form Setup (4th Floor)",
          daysRemaining: 2,
          trade: "Structural",
          team: "Team A",
          readiness: 75
        }
      ]
    },
    {
      id: "quality-check",
      title: "Quality Check",
      tasks: [
        {
          id: "5",
          title: "Drywall Installation (1st Floor)",
          daysRemaining: 0,
          trade: "Interiors",
          team: "Drywall Co.",
          readiness: 100
        }
      ]
    },
    {
      id: "completed",
      title: "Completed",
      tasks: [
        {
          id: "6",
          title: "Foundation Waterproofing",
          completed: true,
          trade: "Moisture",
          team: "WP Experts",
          readiness: 100
        },
        {
          id: "7",
          title: "Steel Structure (2nd Floor)",
          completed: true,
          trade: "Structural",
          team: "Steel Inc.",
          readiness: 100
        },
        {
          id: "8",
          title: "Plumbing Rough-in (2nd Floor)",
          completed: true,
          trade: "Plumbing",
          team: "MEP Inc.",
          readiness: 100
        }
      ]
    }
  ]);

  return (
    <div className="bg-white rounded-lg shadow mt-6">
      <div className="p-4 border-b flex justify-between items-center">
        <h2 className="font-semibold">Weekly Commitment Board</h2>
        <div className="flex items-center space-x-2">
          <button className="text-gray-500 hover:text-gray-700">
            <span className="material-icons text-sm">chevron_left</span>
          </button>
          <span className="text-sm font-medium">{currentWeek}</span>
          <button className="text-gray-500 hover:text-gray-700">
            <span className="material-icons text-sm">chevron_right</span>
          </button>
        </div>
      </div>
      
      {/* Kanban Board */}
      <div className="p-4 overflow-x-auto">
        <KanbanBoard columns={columns} />
      </div>
    </div>
  );
}
