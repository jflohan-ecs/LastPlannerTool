import { Task } from "./MakeReadyOverview";

interface ReadinessTableProps {
  tasks: Task[];
}

export default function ReadinessTable({ tasks }: ReadinessTableProps) {
  return (
    <table className="min-w-full divide-y divide-gray-200">
      <thead className="bg-gray-50">
        <tr>
          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Task</th>
          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Trade</th>
          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Planned Start</th>
          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Readiness</th>
          <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200 text-sm">
        {tasks.map((task) => (
          <tr key={task.id}>
            <td className="px-3 py-2 whitespace-nowrap">{task.name}</td>
            <td className="px-3 py-2 whitespace-nowrap">{task.trade}</td>
            <td className="px-3 py-2 whitespace-nowrap">{task.plannedStart}</td>
            <td className="px-3 py-2 whitespace-nowrap">
              <div className="w-full bg-gray-200 rounded-full h-2.5">
                <div 
                  className={`h-2.5 rounded-full ${
                    task.readinessPercentage >= 80 ? 'bg-green-500' : 
                    task.readinessPercentage >= 60 ? 'bg-amber-500' : 
                    'bg-red-500'
                  }`} 
                  style={{ width: `${task.readinessPercentage}%` }}
                ></div>
              </div>
              <span className="text-xs text-gray-500">{task.readinessPercentage}%</span>
            </td>
            <td className="px-3 py-2 whitespace-nowrap">
              <span 
                className={`
                  px-2 inline-flex text-xs leading-5 font-semibold rounded-full
                  ${task.status === 'On Track' ? 'bg-green-100 text-green-800' : 
                    task.status === 'At Risk' ? 'bg-amber-100 text-amber-800' : 
                    'bg-red-100 text-red-800'}
                `}
              >
                {task.status}
              </span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
