import { useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { CheckCircle2, AlertCircle, Clock } from 'lucide-react';

interface ReadinessItem {
  id: string;
  taskName: string;
  trade: string;
  status: 'ready' | 'at_risk' | 'not_ready';
  readinessPercentage: number;
  startDate: string;
}

export default function ReadinessTable() {
  const [readinessItems] = useState<ReadinessItem[]>([
    {
      id: '1',
      taskName: 'Install MEP roughin on 12th floor',
      trade: 'Mechanical',
      status: 'ready',
      readinessPercentage: 100,
      startDate: 'Oct 15, 2023'
    },
    {
      id: '2',
      taskName: 'Frame interior walls on 10th floor',
      trade: 'Carpentry',
      status: 'ready',
      readinessPercentage: 95,
      startDate: 'Oct 16, 2023'
    },
    {
      id: '3',
      taskName: 'Install curtain wall on east elevation',
      trade: 'Glazing',
      status: 'at_risk',
      readinessPercentage: 78,
      startDate: 'Oct 18, 2023'
    },
    {
      id: '4',
      taskName: 'Pour concrete slabs on 15th floor',
      trade: 'Concrete',
      status: 'at_risk',
      readinessPercentage: 65,
      startDate: 'Oct 20, 2023'
    },
    {
      id: '5',
      taskName: 'Install electrical panels on 8th floor',
      trade: 'Electrical',
      status: 'not_ready',
      readinessPercentage: 42,
      startDate: 'Oct 25, 2023'
    }
  ]);

  // Get the status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ready':
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'at_risk':
        return <AlertCircle className="h-5 w-5 text-amber-500" />;
      case 'not_ready':
        return <Clock className="h-5 w-5 text-red-500" />;
      default:
        return null;
    }
  };

  // Get the status text and color
  const getStatusText = (status: string) => {
    switch (status) {
      case 'ready':
        return <span className="text-green-600">Ready</span>;
      case 'at_risk':
        return <span className="text-amber-600">At Risk</span>;
      case 'not_ready':
        return <span className="text-red-600">Not Ready</span>;
      default:
        return null;
    }
  };

  // Get the progress color
  const getProgressColor = (status: string, percentage: number) => {
    if (status === 'ready') return 'bg-green-500';
    if (status === 'at_risk') {
      return percentage >= 75 ? 'bg-amber-500' : 'bg-amber-400';
    }
    return 'bg-red-500';
  };

  return (
    <div className="bg-white rounded-lg p-4">
      <h3 className="font-medium text-lg mb-4">Make-Ready Status</h3>
      
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Task
              </th>
              <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Trade
              </th>
              <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Readiness
              </th>
              <th scope="col" className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Start Date
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {readinessItems.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50">
                <td className="px-3 py-3 whitespace-nowrap">
                  {getStatusIcon(item.status)}
                </td>
                <td className="px-3 py-3">
                  <div className="text-sm font-medium text-gray-900">{item.taskName}</div>
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <div className="text-sm text-gray-500">{item.trade}</div>
                </td>
                <td className="px-3 py-3 whitespace-nowrap">
                  <div className="flex items-center">
                    <Progress 
                      value={item.readinessPercentage} 
                      className={`h-2 w-24 ${item.status === 'ready' ? 'bg-green-100' : item.status === 'at_risk' ? 'bg-amber-100' : 'bg-red-100'}`}
                      indicatorClassName={getProgressColor(item.status, item.readinessPercentage)}
                    />
                    <span className="ml-2 text-xs text-gray-500">{item.readinessPercentage}%</span>
                  </div>
                </td>
                <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500">
                  {item.startDate}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}