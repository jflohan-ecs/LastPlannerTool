import { Constraint } from "./ConstraintTracker";
import { StatusBadge } from "@/components/ui/status";

interface ConstraintListProps {
  constraints: Constraint[];
}

// Helper function to map constraint status to StatusType
const mapConstraintStatus = (status: string): 'blocked' | 'in_progress' | 'resolved' => {
  switch (status) {
    case 'Blocked':
      return 'blocked';
    case 'In Progress':
      return 'in_progress';
    case 'Resolved':
      return 'resolved';
    default:
      return 'blocked';
  }
};

export default function ConstraintList({ constraints }: ConstraintListProps) {
  return (
    <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-hide">
      {constraints.map((constraint) => (
        <div key={constraint.id} className="bg-gray-50 p-3 rounded-md hover:bg-gray-100 transition-colors">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-medium text-sm">{constraint.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{constraint.description}</p>
            </div>
            <StatusBadge 
              status={mapConstraintStatus(constraint.status)} 
              size="sm" 
            />
          </div>
          <div className="flex justify-between mt-2 text-xs">
            <span className="text-gray-500 flex items-center">
              <span className="material-icons text-[14px] mr-1">person</span>
              {constraint.assignee}
            </span>
            <span className="text-gray-500 flex items-center">
              <span className="material-icons text-[14px] mr-1">event</span>
              {constraint.date}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
