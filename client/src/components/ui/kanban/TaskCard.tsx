import { KanbanTask } from "@/components/dashboard/WeeklyCommitmentBoard";

interface TaskCardProps {
  task: KanbanTask;
}

export default function TaskCard({ task }: TaskCardProps) {
  return (
    <div className="bg-white p-3 rounded shadow-sm border border-gray-200">
      <div className="flex justify-between items-start">
        <h4 className="font-medium text-sm">{task.title}</h4>
        {task.completed ? (
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-green-100 text-green-700 text-xs">
            <span className="material-icons text-xs">check</span>
          </span>
        ) : (
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-gray-200 text-gray-700 text-xs">
            {task.daysRemaining}d
          </span>
        )}
      </div>
      
      <div className="flex items-center mt-2">
        <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 mr-2">
          {task.trade}
        </span>
        <div className="flex items-center space-x-1 text-gray-500 text-xs">
          <span className="material-icons text-xs">person</span>
          <span>{task.team}</span>
        </div>
      </div>
      
      <div className="mt-2 flex justify-between items-center">
        <div className="w-24 bg-gray-200 rounded-full h-1.5">
          <div 
            className={`h-1.5 rounded-full ${
              task.readiness >= 80 ? 'bg-green-500' : 
              task.readiness >= 60 ? 'bg-amber-500' : 
              'bg-red-500'
            }`} 
            style={{ width: `${task.readiness}%` }}
          ></div>
        </div>
        <span className="text-xs text-gray-500">
          {task.completed ? 'Completed' : `${task.readiness}% ready`}
        </span>
      </div>
    </div>
  );
}
