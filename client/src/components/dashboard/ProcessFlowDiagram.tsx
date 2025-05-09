import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

interface ProcessStep {
  id: string;
  name: string;
  status: 'completed' | 'current' | 'pending';
  description: string;
}

export default function ProcessFlowDiagram() {
  const [steps] = useState<ProcessStep[]>([
    {
      id: '1',
      name: 'Planning',
      status: 'completed',
      description: 'Define project scope, timeline, and resource requirements'
    },
    {
      id: '2',
      name: 'Design',
      status: 'completed',
      description: 'Develop detailed architectural and engineering plans'
    },
    {
      id: '3',
      name: 'Procurement',
      status: 'completed',
      description: 'Acquire materials, equipment, and subcontractor services'
    },
    {
      id: '4',
      name: 'Foundation',
      status: 'completed',
      description: 'Complete site preparation and foundation construction'
    },
    {
      id: '5',
      name: 'Structure',
      status: 'current',
      description: 'Erect structural framework and building envelope'
    },
    {
      id: '6',
      name: 'Interior',
      status: 'pending',
      description: 'Install interior systems, finishes, and fixtures'
    },
    {
      id: '7',
      name: 'Commissioning',
      status: 'pending',
      description: 'Test and verify building systems and functionality'
    },
    {
      id: '8',
      name: 'Handover',
      status: 'pending',
      description: 'Complete final inspections and deliver to client'
    }
  ]);

  // Get the status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-500 text-white';
      case 'current':
        return 'bg-blue-500 text-white';
      case 'pending':
        return 'bg-gray-200 text-gray-500';
      default:
        return 'bg-gray-200 text-gray-500';
    }
  };

  // Get the connector color
  const getConnectorColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'border-green-500';
      case 'current':
        return 'border-blue-500';
      case 'pending':
        return 'border-gray-300';
      default:
        return 'border-gray-300';
    }
  };

  return (
    <div className="bg-white rounded-lg p-4">
      <h3 className="font-medium text-lg mb-4">Project Process Flow</h3>
      
      <div className="flow-diagram space-y-6">
        {steps.map((step, index) => (
          <div key={step.id} className="relative">
            <div className="flex items-center">
              <div className={`flex-shrink-0 w-10 h-10 rounded-full ${getStatusColor(step.status)} flex items-center justify-center font-medium`}>
                {index + 1}
              </div>
              
              <div className="ml-4 flex-grow">
                <h4 className="font-medium">{step.name}</h4>
                <p className="text-sm text-gray-500">{step.description}</p>
              </div>
              
              <div className="flex-shrink-0">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  step.status === 'completed' ? 'bg-green-100 text-green-800' :
                  step.status === 'current' ? 'bg-blue-100 text-blue-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {step.status === 'completed' ? 'Completed' :
                   step.status === 'current' ? 'In Progress' :
                   'Pending'}
                </span>
              </div>
            </div>
            
            {/* Connector */}
            {index < steps.length - 1 && (
              <div className="ml-5 h-12 border-l-2 relative my-1">
                <ArrowRight className="absolute text-gray-400 -right-3 top-4 h-4 w-4" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}