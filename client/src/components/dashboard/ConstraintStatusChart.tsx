import { ConstraintType, ConstraintSummary } from "./ConstraintTracker";

interface ConstraintStatusChartProps {
  summary: ConstraintSummary;
  types: ConstraintType[];
}

export default function ConstraintStatusChart({ summary, types }: ConstraintStatusChartProps) {
  return (
    <>
      <div className="mb-6">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Constraint Status</h3>
        <div className="grid grid-cols-3 gap-2 text-center mb-2">
          <div className="bg-red-100 rounded p-2">
            <div className="text-red-700 font-semibold">{summary.blocked}</div>
            <div className="text-xs text-gray-600">Blocked</div>
          </div>
          <div className="bg-amber-100 rounded p-2">
            <div className="text-amber-700 font-semibold">{summary.inProgress}</div>
            <div className="text-xs text-gray-600">In Progress</div>
          </div>
          <div className="bg-green-100 rounded p-2">
            <div className="text-green-700 font-semibold">{summary.resolved}</div>
            <div className="text-xs text-gray-600">Resolved</div>
          </div>
        </div>
      </div>

      {/* Constraint Categories */}
      <div className="mb-4">
        <h3 className="text-sm font-medium text-gray-500 mb-2">Constraint Types</h3>
        <div className="space-y-2">
          {types.map((type) => (
            <div key={type.name} className="flex items-center">
              <div className="w-full bg-gray-200 rounded-full h-2.5 mr-2">
                <div className="bg-red-500 h-2.5 rounded-full" style={{ width: `${type.percentage}%` }}></div>
              </div>
              <span className="text-xs whitespace-nowrap">{type.name} ({type.percentage}%)</span>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
