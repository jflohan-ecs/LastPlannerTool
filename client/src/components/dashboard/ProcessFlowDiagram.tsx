import { ProcessElement } from "./MakeReadyOverview";

interface ProcessFlowDiagramProps {
  processes: ProcessElement[];
}

export default function ProcessFlowDiagram({ processes }: ProcessFlowDiagramProps) {
  return (
    <div className="bg-gray-50 p-4 rounded-lg">
      <div className="flex flex-nowrap justify-between gap-2 overflow-x-auto pb-2 scrollbar-hide">
        {processes.map((process, index) => (
          <div key={process.id} className="flex flex-col items-center min-w-[120px]">
            <div 
              className={`
                text-white w-24 p-2 rounded-md text-center text-sm mb-2
                ${process.status === 'ready' ? 'bg-green-500' : 
                  process.status === 'at-risk' ? 'bg-amber-500' : 
                  'bg-gray-500'}
              `}
            >
              {process.name}
            </div>
            <div 
              className={`
                w-24 p-1 rounded text-center text-xs
                ${process.status === 'ready' ? 'bg-green-100' : 
                  process.status === 'at-risk' ? 'bg-amber-100' : 
                  'bg-gray-100'}
              `}
            >
              {process.completion}% Ready
            </div>
            {/* Add connector line for all except the last item */}
            {index < processes.length - 1 && (
              <div className="h-6 border-r border-gray-300"></div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
