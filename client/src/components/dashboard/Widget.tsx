import React from 'react';
import { Grip, X, ChevronUp, ChevronDown, Maximize2, Minimize2 } from 'lucide-react';
import { useDashboard } from '@/contexts/DashboardContext';

interface WidgetProps {
  id: string;
  title: string;
  children: React.ReactNode;
  height?: 'small' | 'medium' | 'large';
  width?: 'small' | 'medium' | 'large' | 'full';
  canExpand?: boolean;
  canRemove?: boolean;
  canResize?: boolean;
  dragHandle?: React.RefObject<HTMLDivElement>;
}

export default function Widget({ 
  id, 
  title, 
  children, 
  canExpand = true, 
  canRemove = true, 
  canResize = true,
  dragHandle
}: WidgetProps) {
  const { removeWidget, expandWidget, collapseWidget, expandedWidgets } = useDashboard();
  const [isCollapsed, setIsCollapsed] = React.useState(false);
  const isExpanded = expandedWidgets.includes(id);

  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    removeWidget(id);
  };

  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isExpanded) {
      collapseWidget(id);
    } else {
      expandWidget(id);
    }
  };

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col transition-all duration-200
      ${isExpanded ? 'fixed inset-4 z-50' : 'h-full'}`}>
      <div 
        className="p-3 border-b border-gray-100 flex items-center justify-between cursor-move"
        ref={dragHandle}
      >
        <div className="flex items-center">
          <Grip className="h-4 w-4 text-gray-400 mr-2" />
          <h3 className="font-medium text-sm">{title}</h3>
        </div>
        <div className="flex items-center space-x-1">
          {canResize && !isExpanded && (
            <button onClick={toggleCollapse} className="p-1 rounded hover:bg-gray-100">
              {isCollapsed ? <ChevronDown className="h-4 w-4 text-gray-500" /> : <ChevronUp className="h-4 w-4 text-gray-500" />}
            </button>
          )}
          {canExpand && (
            <button onClick={handleExpand} className="p-1 rounded hover:bg-gray-100">
              {isExpanded ? <Minimize2 className="h-4 w-4 text-gray-500" /> : <Maximize2 className="h-4 w-4 text-gray-500" />}
            </button>
          )}
          {canRemove && (
            <button onClick={handleRemove} className="p-1 rounded hover:bg-gray-100 hover:text-red-500">
              <X className="h-4 w-4 text-gray-500 hover:text-red-500" />
            </button>
          )}
        </div>
      </div>
      <div className={`flex-1 p-4 overflow-auto ${isCollapsed ? 'hidden' : 'block'}`}>
        {children}
      </div>
    </div>
  );
}