import React from 'react';
import { AlertTriangle, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { Progress } from '@/components/ui/progress';

export default function ConstraintsSummary() {
  // Mock data - in a real app, this would come from API/context
  const constraintStats = {
    total: 24,
    resolved: 8,
    inProgress: 12,
    blocked: 4,
    byType: [
      { type: 'labour', count: 5, resolvedCount: 2 },
      { type: 'material', count: 7, resolvedCount: 3 },
      { type: 'design', count: 4, resolvedCount: 1 },
      { type: 'permit', count: 3, resolvedCount: 2 },
      { type: 'predecessor', count: 5, resolvedCount: 0 }
    ],
    recentlyResolved: [
      { id: '1', description: 'Steel delivery delayed', type: 'material' },
      { id: '2', description: 'Missing structural drawings', type: 'design' },
      { id: '3', description: 'Electrical crew unavailable', type: 'labour' }
    ]
  };

  // Calculate percentages
  const resolvedPercentage = Math.round((constraintStats.resolved / constraintStats.total) * 100);
  const inProgressPercentage = Math.round((constraintStats.inProgress / constraintStats.total) * 100);
  const blockedPercentage = Math.round((constraintStats.blocked / constraintStats.total) * 100);

  // Get type color
  const getTypeColor = (type: string) => {
    const colors: { [key: string]: string } = {
      labour: 'bg-blue-500',
      material: 'bg-amber-500',
      design: 'bg-purple-500',
      permit: 'bg-green-500',
      predecessor: 'bg-red-500',
      access: 'bg-cyan-500',
      tools: 'bg-orange-500',
      environment: 'bg-emerald-500'
    };
    return colors[type] || 'bg-gray-500';
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'resolved': return 'text-green-500';
      case 'inProgress': return 'text-blue-500';
      case 'blocked': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };
  
  // Get status icon
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'resolved': 
        return <CheckCircle2 className="h-5 w-5 text-green-500" />;
      case 'inProgress': 
        return <Clock className="h-5 w-5 text-blue-500" />;
      case 'blocked': 
        return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default: 
        return null;
    }
  };

  return (
    <div className="space-y-5">
      {/* Constraints Status Summary */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex-1 border rounded-lg p-3 bg-green-50">
          <div className="flex justify-between items-center mb-1">
            <h4 className="text-sm font-medium text-green-700">Resolved</h4>
            {getStatusIcon('resolved')}
          </div>
          <div className="text-2xl font-bold text-green-700">{constraintStats.resolved}</div>
          <Progress value={resolvedPercentage} className="h-2 mt-1 bg-green-100" indicatorClassName="bg-green-500" />
          <div className="text-xs text-green-700 mt-1">{resolvedPercentage}% of total</div>
        </div>
        
        <div className="flex-1 border rounded-lg p-3 bg-blue-50">
          <div className="flex justify-between items-center mb-1">
            <h4 className="text-sm font-medium text-blue-700">In Progress</h4>
            {getStatusIcon('inProgress')}
          </div>
          <div className="text-2xl font-bold text-blue-700">{constraintStats.inProgress}</div>
          <Progress value={inProgressPercentage} className="h-2 mt-1 bg-blue-100" indicatorClassName="bg-blue-500" />
          <div className="text-xs text-blue-700 mt-1">{inProgressPercentage}% of total</div>
        </div>
        
        <div className="flex-1 border rounded-lg p-3 bg-red-50">
          <div className="flex justify-between items-center mb-1">
            <h4 className="text-sm font-medium text-red-700">Blocked</h4>
            {getStatusIcon('blocked')}
          </div>
          <div className="text-2xl font-bold text-red-700">{constraintStats.blocked}</div>
          <Progress value={blockedPercentage} className="h-2 mt-1 bg-red-100" indicatorClassName="bg-red-500" />
          <div className="text-xs text-red-700 mt-1">{blockedPercentage}% of total</div>
        </div>
      </div>
      
      {/* Constraints by Type */}
      <div className="border rounded-lg p-4">
        <h4 className="text-sm font-medium mb-3">Constraints by Type</h4>
        <div className="space-y-3">
          {constraintStats.byType.map((item) => {
            const resolvedPercent = Math.round((item.resolvedCount / item.count) * 100);
            return (
              <div key={item.type} className="flex items-center">
                <div className={`w-3 h-3 rounded-full mr-2 ${getTypeColor(item.type)}`}></div>
                <div className="w-1/4 text-sm capitalize">{item.type}</div>
                <div className="flex-1 mx-2">
                  <div className="w-full bg-gray-200 rounded-full h-2.5">
                    <div 
                      className={`h-2.5 rounded-full ${getTypeColor(item.type)}`} 
                      style={{ width: `${resolvedPercent}%` }}
                    ></div>
                  </div>
                </div>
                <div className="text-xs text-gray-500 w-24 text-right">
                  {item.resolvedCount} of {item.count} resolved
                </div>
              </div>
            );
          })}
        </div>
      </div>
      
      {/* Recently Resolved */}
      <div className="border rounded-lg p-4">
        <h4 className="text-sm font-medium mb-2">Recently Resolved Constraints</h4>
        <div className="space-y-2">
          {constraintStats.recentlyResolved.map((item) => (
            <div key={item.id} className="flex items-center p-2 bg-gray-50 rounded-md">
              <CheckCircle2 className="h-4 w-4 text-green-500 mr-2" />
              <div className="text-sm flex-1">{item.description}</div>
              <div className={`text-xs px-2 py-1 rounded-full ${getTypeColor(item.type)} text-white`}>
                {item.type}
              </div>
            </div>
          ))}
        </div>
        <div className="mt-2 flex justify-end">
          <a href="/constraints" className="text-xs text-blue-500 hover:text-blue-700 flex items-center">
            View all constraints <ArrowRight className="h-3 w-3 ml-1" />
          </a>
        </div>
      </div>
    </div>
  );
}