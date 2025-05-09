import { ConstraintType, ConstraintSummary } from "./ConstraintTracker";
import { ProgressIndicator } from "@/components/ui/status";
import { StatusBadge } from "@/components/ui/status";

interface ConstraintStatusChartProps {
  summary: ConstraintSummary;
  types: ConstraintType[];
}

export default function ConstraintStatusChart({ summary, types }: ConstraintStatusChartProps) {
  const total = summary.blocked + summary.inProgress + summary.resolved;
  
  return (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Constraint Status</h3>
        <div className="grid grid-cols-3 gap-2 text-center mb-2">
          <div className="rounded p-2 border border-gray-100 shadow-sm bg-white">
            <div className="text-red-700 font-semibold">{summary.blocked}</div>
            <div className="flex justify-center mt-1">
              <StatusBadge status="blocked" size="sm" />
            </div>
          </div>
          <div className="rounded p-2 border border-gray-100 shadow-sm bg-white">
            <div className="text-amber-700 font-semibold">{summary.inProgress}</div>
            <div className="flex justify-center mt-1">
              <StatusBadge status="in_progress" size="sm" />
            </div>
          </div>
          <div className="rounded p-2 border border-gray-100 shadow-sm bg-white">
            <div className="text-green-700 font-semibold">{summary.resolved}</div>
            <div className="flex justify-center mt-1">
              <StatusBadge status="resolved" size="sm" />
            </div>
          </div>
        </div>
        
        {/* Resolution Progress */}
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Resolution Progress</span>
            <span>{total > 0 ? Math.round((summary.resolved / total) * 100) : 0}%</span>
          </div>
          <ProgressIndicator 
            percentage={total > 0 ? Math.round((summary.resolved / total) * 100) : 0} 
            showLabel={false}
            size="sm"
          />
        </div>
      </div>

      {/* Constraint Categories */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Constraint Types</h3>
        <div className="space-y-3">
          {types.map((type) => (
            <div key={type.name} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="font-medium">{type.name}</span>
                <span className="text-gray-500">{type.percentage}%</span>
              </div>
              <ProgressIndicator 
                percentage={type.percentage} 
                showLabel={false}
                size="sm"
              />
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
