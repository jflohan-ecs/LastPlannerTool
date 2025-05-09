import { KanbanColumn } from "@/components/dashboard/WeeklyCommitmentBoard";
import TaskCard from "./TaskCard";

interface KanbanBoardProps {
  columns: KanbanColumn[];
}

export default function KanbanBoard({ columns }: KanbanBoardProps) {
  return (
    <div className="flex space-x-4 min-w-max pb-2">
      {columns.map((column) => (
        <div key={column.id} className="w-72">
          <div className="bg-gray-100 rounded-md p-3">
            <h3 className="font-medium text-gray-700 mb-2">{column.title}</h3>
            
            <div className="space-y-2">
              {column.tasks.map((task) => (
                <TaskCard key={task.id} task={task} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
