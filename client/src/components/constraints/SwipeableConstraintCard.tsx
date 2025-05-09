import React from 'react';
import { SwipeableCard } from '@/components/ui/swipeable-card';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistance } from 'date-fns';

interface SwipeableConstraintCardProps {
  constraint: {
    id: number;
    description: string;
    type: string;
    status: 'blocked' | 'in_progress' | 'resolved';
    assignedTo: string;
    createdAt: string;
    taskName?: string;
    dueDate?: string | null;
  };
  onResolve: (id: number) => void;
  onBlock: (id: number) => void;
  onViewDetails: (id: number) => void;
}

export function SwipeableConstraintCard({
  constraint,
  onResolve,
  onBlock,
  onViewDetails,
}: SwipeableConstraintCardProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'blocked':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'in_progress':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'resolved':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  const getTypeColor = (type: string) => {
    switch (type) {
      case 'labor':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'material':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'design':
        return 'bg-indigo-100 text-indigo-800 border-indigo-200';
      case 'permit':
        return 'bg-pink-100 text-pink-800 border-pink-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };
  
  const handleSwipeLeft = () => {
    if (constraint.status !== 'blocked') {
      onBlock(constraint.id);
    }
  };
  
  const handleSwipeRight = () => {
    if (constraint.status !== 'resolved') {
      onResolve(constraint.id);
    }
  };
  
  const handleTap = () => {
    onViewDetails(constraint.id);
  };
  
  // Calculate relative time
  const relativeTime = formatDistance(
    new Date(constraint.createdAt),
    new Date(),
    { addSuffix: true }
  );
  
  return (
    <SwipeableCard
      onSwipeLeft={handleSwipeLeft}
      onSwipeRight={handleSwipeRight}
      leftAction={{
        icon: <span className="material-icons text-xl">cancel</span>,
        label: 'Block',
        color: '#ef4444',
      }}
      rightAction={{
        icon: <span className="material-icons text-xl">check_circle</span>,
        label: 'Resolve',
        color: '#10b981',
      }}
      className="mb-3"
    >
      <Card 
        className="border shadow-none" 
        onClick={handleTap}
      >
        <div 
          className={`h-1 ${
            constraint.status === 'blocked' ? 'bg-red-500' : 
            constraint.status === 'in_progress' ? 'bg-amber-500' : 
            'bg-green-500'
          }`}
        ></div>
        <CardContent className="p-4">
          <div className="flex flex-col gap-2">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <h3 className="font-medium text-sm">{constraint.description}</h3>
                  <Badge variant="outline" className={getTypeColor(constraint.type)}>
                    {constraint.type.charAt(0).toUpperCase() + constraint.type.slice(1)}
                  </Badge>
                </div>
                
                <div className="text-xs text-gray-500 flex flex-wrap gap-x-2">
                  {constraint.taskName && (
                    <span className="inline-flex items-center">
                      <span className="material-icons text-xs mr-1">assignment</span>
                      {constraint.taskName}
                    </span>
                  )}
                  <span className="inline-flex items-center">
                    <span className="material-icons text-xs mr-1">person</span>
                    {constraint.assignedTo}
                  </span>
                  <span className="inline-flex items-center">
                    <span className="material-icons text-xs mr-1">schedule</span>
                    {relativeTime}
                  </span>
                </div>
              </div>
              
              <Badge 
                className={`ml-2 whitespace-nowrap ${getStatusColor(constraint.status)}`}
              >
                {constraint.status === 'in_progress' ? 'In Progress' : 
                 constraint.status.charAt(0).toUpperCase() + constraint.status.slice(1)}
              </Badge>
            </div>
            
            {constraint.dueDate && (
              <div className="text-xs text-gray-500 flex items-center mt-1">
                <span className="material-icons text-xs mr-1">event</span>
                Due: {new Date(constraint.dueDate).toLocaleDateString()}
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </SwipeableCard>
  );
}