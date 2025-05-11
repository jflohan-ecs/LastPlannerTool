import React, { useState, useEffect } from 'react';
import { Grip, X, ChevronUp, ChevronDown, Maximize2, Minimize2, Settings } from 'lucide-react';
import { useDashboard, WidgetConfig } from '@/contexts/DashboardContext';
import WidgetConfigPanel from './WidgetConfigPanel';

interface WidgetProps {
  id: string;
  title: string;
  children: React.ReactNode;
  height?: 'small' | 'medium' | 'large';
  width?: 'small' | 'medium' | 'large' | 'full';
  canExpand?: boolean;
  canRemove?: boolean;
  canResize?: boolean;
  canConfigure?: boolean;
  dragHandle?: React.RefObject<HTMLDivElement>;
  widgetConfig?: WidgetConfig;
}

export default function Widget({ 
  id, 
  title, 
  children, 
  canExpand = true, 
  canRemove = true, 
  canResize = true,
  canConfigure = true,
  dragHandle,
  widgetConfig
}: WidgetProps) {
  const { removeWidget, expandWidget, collapseWidget, expandedWidgets, widgets } = useDashboard();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const isExpanded = expandedWidgets.includes(id);
  
  // Find the widget config if not provided directly
  const config = widgetConfig || widgets.find(w => w.id === id);

  // Check if the device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is standard md breakpoint
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener
    window.addEventListener('resize', checkIsMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  const toggleCollapse = (e: React.MouseEvent) => {
    e.stopPropagation();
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
  
  const handleConfigClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfigPanel(!showConfigPanel);
  };

  // For mobile devices, adjust the expanded widget styles
  const expandedStyles = isExpanded ? 
    isMobile ? 
      'fixed inset-0 z-50 pb-14' : // Leave space for bottom navigation on mobile
      'fixed inset-4 z-50' 
    : 'h-full';

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-gray-100 flex flex-col transition-all duration-200 ${expandedStyles}`}>
      <div 
        className="p-3 border-b border-gray-100 flex items-center justify-between cursor-move"
        ref={dragHandle}
      >
        <div className="flex items-center overflow-hidden">
          {!isMobile && <Grip className="h-4 w-4 text-gray-400 mr-2 flex-shrink-0" />}
          <h3 className="font-medium text-sm truncate">{title}</h3>
        </div>
        <div className="flex items-center space-x-1 flex-shrink-0">
          {canResize && !isExpanded && (
            <button 
              onClick={toggleCollapse} 
              className="p-1 rounded hover:bg-gray-100"
              aria-label={isCollapsed ? "Expand" : "Collapse"}
            >
              {isCollapsed ? <ChevronDown className="h-4 w-4 text-gray-500" /> : <ChevronUp className="h-4 w-4 text-gray-500" />}
            </button>
          )}
          {canConfigure && (
            <button 
              onClick={handleConfigClick} 
              className={`p-1 rounded hover:bg-gray-100 ${showConfigPanel ? 'bg-blue-100 text-blue-600' : ''}`}
              aria-label="Configure widget"
            >
              <Settings className="h-4 w-4 text-gray-500 hover:text-blue-500" />
            </button>
          )}
          {canExpand && (
            <button 
              onClick={handleExpand} 
              className="p-1 rounded hover:bg-gray-100"
              aria-label={isExpanded ? "Minimize" : "Maximize"}
            >
              {isExpanded ? <Minimize2 className="h-4 w-4 text-gray-500" /> : <Maximize2 className="h-4 w-4 text-gray-500" />}
            </button>
          )}
          {canRemove && (
            <button 
              onClick={handleRemove} 
              className="p-1 rounded hover:bg-gray-100 hover:text-red-500"
              aria-label="Remove widget"
            >
              <X className="h-4 w-4 text-gray-500 hover:text-red-500" />
            </button>
          )}
        </div>
      </div>
      <div className={`flex-1 p-4 overflow-auto ${isCollapsed ? 'hidden' : 'block'}`}>
        {children}
        
        {showConfigPanel && config && (
          <div className="absolute inset-0 bg-white/95 z-10 flex items-center justify-center p-4 overflow-auto">
            <WidgetConfigPanel 
              widget={config} 
              onClose={() => setShowConfigPanel(false)} 
            />
          </div>
        )}
      </div>
      
      {/* Add a close button for expanded mobile view */}
      {isExpanded && isMobile && (
        <button 
          onClick={handleExpand}
          className="fixed bottom-16 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center justify-center z-50"
          aria-label="Close expanded view"
        >
          <Minimize2 className="h-4 w-4 mr-1" />
          Close Fullscreen
        </button>
      )}
    </div>
  );
}