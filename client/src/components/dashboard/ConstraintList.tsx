import { Constraint } from "./ConstraintTracker";

interface ConstraintListProps {
  constraints: Constraint[];
}

export default function ConstraintList({ constraints }: ConstraintListProps) {
  return (
    <div className="space-y-3 max-h-[300px] overflow-y-auto scrollbar-hide">
      {constraints.map((constraint) => (
        <div key={constraint.id} className="bg-gray-50 p-3 rounded-md">
          <div className="flex justify-between items-start">
            <div>
              <h4 className="font-medium text-sm">{constraint.title}</h4>
              <p className="text-xs text-gray-500 mt-1">{constraint.description}</p>
            </div>
            <span 
              className={`
                inline-flex items-center px-2 py-0.5 rounded text-xs font-medium
                ${constraint.status === 'Blocked' ? 'bg-red-100 text-red-800' : 
                  constraint.status === 'In Progress' ? 'bg-amber-100 text-amber-800' : 
                  'bg-green-100 text-green-800'}
              `}
            >
              {constraint.status}
            </span>
          </div>
          <div className="flex justify-between mt-2 text-xs">
            <span className="text-gray-500">Assigned to: {constraint.assignee}</span>
            <span className="text-gray-500">{constraint.date}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
