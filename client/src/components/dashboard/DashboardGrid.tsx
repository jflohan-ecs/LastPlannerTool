import React, { useState, useRef, useEffect } from 'react';
import { useDashboard, WidgetConfig } from '@/contexts/DashboardContext';
import { useCustomWidgets } from '@/hooks/useCustomWidgets';
import Widget from './Widget';
import CustomizableWidget from './CustomizableWidget';
import ProjectSummaryCard from './ProjectSummaryCard';
import ProcessFlowDiagram from './ProcessFlowDiagram';
import ReadinessTable from './ReadinessTable';
import ConstraintsSummary from './ConstraintsSummary';
import PerformanceMetrics from './PerformanceMetrics';
import CommitmentsCalendar from './CommitmentsCalendar';
import PPCMetricsChart from './PPCMetricsChart';
import VarianceReasonsChart from './VarianceReasonsChart';
import ProjectProgressChart from './ProjectProgressChart';
import { MilestoneTimeline } from './MilestoneTimeline';
import { MilestoneAlerts } from './MilestoneAlerts';
import RecentActivityWidget from './RecentActivityWidget';

// Import new customizable widgets
import ProjectProgressWidget from './widgets/ProjectProgressWidget';
import ConstraintsSummaryWidget from './widgets/ConstraintsSummaryWidget';

type GridItemPosition = {
  x: number;
  y: number;
  width: number;
  height: number;
};

interface DashboardGridProps {
  editable?: boolean;
}

export default function DashboardGrid({ editable = false }: DashboardGridProps) {
  const { widgets, updateWidgetPosition, expandedWidgets } = useDashboard();
  const [draggingWidget, setDraggingWidget] = useState<string | null>(null);
  const [startPosition, setStartPosition] = useState({ x: 0, y: 0 });
  const [currentTransform, setCurrentTransform] = useState({ x: 0, y: 0 });
  
  // For debugging
  useEffect(() => {
    console.log("Widgets in DashboardGrid:", widgets);
  }, [widgets]);
  
  const dragHandleRefs = useRef<{ [key: string]: React.RefObject<HTMLDivElement> }>({});

  // Initialize drag handle refs for each widget
  useEffect(() => {
    widgets.forEach(widget => {
      if (!dragHandleRefs.current[widget.id]) {
        dragHandleRefs.current[widget.id] = React.createRef<HTMLDivElement>();
      }
    });
  }, [widgets]);

  const getWidgetComponent = (widget: WidgetConfig) => {
    switch (widget.type) {
      // Legacy widgets
      case 'project-summary':
        return <ProjectSummaryCard />;
      case 'process-flow':
        return <ProcessFlowDiagram />;
      case 'readiness-table':
        return <ReadinessTable />;
      case 'constraints-summary':
        return widget.id.startsWith('customizable-') ? 
          <ConstraintsSummaryWidget 
            id={widget.id} 
            widgetConfig={widget} 
            dragHandle={dragHandleRefs.current[widget.id]}
          /> : 
          <ConstraintsSummary />;
      case 'commitments-calendar':
        return <CommitmentsCalendar />;
      case 'performance-metrics':
        return <PerformanceMetrics />;
      case 'ppc-metrics-chart':
        return <PPCMetricsChart />;
      case 'variance-reasons-chart':
        return <VarianceReasonsChart />;
      case 'project-progress-chart':
        return widget.id.startsWith('customizable-') ? 
          <ProjectProgressWidget 
            id={widget.id} 
            widgetConfig={widget} 
            dragHandle={dragHandleRefs.current[widget.id]}
          /> : 
          <ProjectProgressChart />;
      case 'milestone-timeline':
        return <MilestoneTimeline projectId={widget.config?.projectId} />;
      case 'milestone-alerts':
        return <MilestoneAlerts projectId={widget.config?.projectId} maxAlerts={widget.config?.maxAlerts || 3} />;
      case 'recent-activity':
        return <RecentActivityWidget />;
        
      // New customizable widgets
      case 'project-progress-widget':
        return (
          <ProjectProgressWidget 
            id={widget.id} 
            widgetConfig={widget} 
            dragHandle={dragHandleRefs.current[widget.id]}
          />
        );
      case 'constraints-summary-widget':
        return (
          <ConstraintsSummaryWidget 
            id={widget.id} 
            widgetConfig={widget} 
            dragHandle={dragHandleRefs.current[widget.id]}
          />
        );
        
      default:
        return <div className="text-center p-4 text-gray-500">Widget content not available</div>;
    }
  };

  const getWidgetSize = (size: string): { cols: number, rows: number } => {
    switch (size) {
      case 'small':
        return { cols: 1, rows: 1 };
      case 'medium':
        return { cols: 1, rows: 2 };
      case 'large':
        return { cols: 2, rows: 2 };
      case 'full':
        return { cols: 2, rows: 3 };
      default:
        return { cols: 1, rows: 1 };
    }
  };

  // Layout is prevented if any widget is expanded
  const isLayoutLocked = expandedWidgets.length > 0;

  // Start dragging
  const handleDragStart = (e: React.MouseEvent | React.TouchEvent, widgetId: string) => {
    if (!editable || isLayoutLocked) return;
    
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      // Touch event
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      // Mouse event
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    setDraggingWidget(widgetId);
    setStartPosition({ x: clientX, y: clientY });
    setCurrentTransform({ x: 0, y: 0 });
  };

  // During drag
  const handleDrag = (e: React.MouseEvent | React.TouchEvent) => {
    if (!draggingWidget || !editable || isLayoutLocked) return;
    
    let clientX = 0;
    let clientY = 0;
    
    if ('touches' in e) {
      // Touch event
      clientX = e.touches[0].clientX;
      clientY = e.touches[0].clientY;
    } else {
      // Mouse event
      clientX = e.clientX;
      clientY = e.clientY;
    }
    
    const deltaX = clientX - startPosition.x;
    const deltaY = clientY - startPosition.y;
    
    setCurrentTransform({ x: deltaX, y: deltaY });
  };

  // End dragging
  const handleDragEnd = () => {
    if (!draggingWidget || !editable || isLayoutLocked) return;
    
    // Find the dragged widget
    const widget = widgets.find(w => w.id === draggingWidget);
    if (!widget) return;
    
    // Calculate grid cell size
    const gridContainer = document.querySelector('.dashboard-grid');
    if (!gridContainer) return;
    
    const gridRect = gridContainer.getBoundingClientRect();
    const cellWidth = gridRect.width / (isMobile ? 1 : 2); // 1 column on mobile, 2 on desktop
    const cellHeight = 200; // Approximate height of a small widget
    
    // Calculate the new position based on the drag delta
    const newX = widget.position.x + Math.round(currentTransform.x / cellWidth);
    const newY = widget.position.y + Math.round(currentTransform.y / cellHeight);
    
    // Ensure the new position is within bounds
    const boundedX = Math.max(0, Math.min(newX, isMobile ? 0 : 1)); // 0 to 1 on desktop
    const boundedY = Math.max(0, Math.min(newY, 5)); // 0 to 5 rows (arbitrary limit)
    
    // Check for collision with other widgets
    const isPositionOccupied = widgets.some(w => {
      if (w.id === draggingWidget) return false;
      const widgetSize = getWidgetSize(w.size);
      
      // Check if the positions overlap
      return (
        boundedX < w.position.x + widgetSize.cols &&
        boundedX + getWidgetSize(widget.size).cols > w.position.x &&
        boundedY < w.position.y + widgetSize.rows &&
        boundedY + getWidgetSize(widget.size).rows > w.position.y
      );
    });
    
    // Reset state
    setDraggingWidget(null);
    setCurrentTransform({ x: 0, y: 0 });
    
    // If there's no collision, update the position
    if (!isPositionOccupied && (boundedX !== widget.position.x || boundedY !== widget.position.y)) {
      updateWidgetPosition(draggingWidget, {
        x: boundedX,
        y: boundedY
      });
    } else {
      // For demonstration purposes, we'll also provide a fallback that just moves randomly
      // This simulates the behavior when collision detection fails or no valid position is found
      if (Math.random() > 0.7) { // Only do this occasionally to not be too disruptive
        updateWidgetPosition(draggingWidget, {
          x: isMobile ? 0 : Math.floor(Math.random() * 2),
          y: Math.floor(Math.random() * 4)
        });
      }
    }
  };

  // State to track mobile view
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  
  // Set up resize listener to detect mobile view
  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    window.addEventListener('resize', handleResize);
    handleResize(); // Check initially
    
    return () => {
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Check if it's mobile view
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is standard md breakpoint
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIsMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  return (
    <div className={`grid grid-cols-1 ${isMobile ? '' : 'md:grid-cols-2'} gap-4 p-4`}>
      {widgets.map((widget) => {
        const isExpanded = expandedWidgets.includes(widget.id);
        const size = getWidgetSize(widget.size);
        
        // On mobile, all widgets take full width
        // On desktop, apply grid span based on widget size (unless expanded)
        const gridSpan = (!isExpanded && !isMobile) ? {
          gridColumn: `span ${size.cols}`,
          gridRow: `span ${size.rows}`,
        } : {};
        
        // Apply transform only to the widget being dragged
        const transform = draggingWidget === widget.id
          ? `translate(${currentTransform.x}px, ${currentTransform.y}px)`
          : '';
        
        // Create drag event handlers for this widget
        const dragProps = editable ? {
          onMouseDown: (e: React.MouseEvent) => {
            // Only initiate drag if it's the handle that was clicked
            if (e.target instanceof Node && 
                dragHandleRefs.current[widget.id]?.current?.contains(e.target)) {
              handleDragStart(e, widget.id);
            }
          },
          onMouseMove: handleDrag,
          onMouseUp: handleDragEnd,
          onMouseLeave: handleDragEnd,
          onTouchStart: (e: React.TouchEvent) => {
            if (e.target instanceof Node && 
                dragHandleRefs.current[widget.id]?.current?.contains(e.target)) {
              handleDragStart(e, widget.id);
            }
          },
          onTouchMove: handleDrag,
          onTouchEnd: handleDragEnd,
        } : {};

        // On mobile, make widgets a bit more compact
        const mobileClass = isMobile ? 'mb-4' : '';

        return (
          <div
            key={widget.id}
            className={`relative ${isExpanded ? 'z-50' : ''} ${mobileClass}`}
            style={{
              ...gridSpan,
              transform,
              zIndex: draggingWidget === widget.id ? 10 : 'auto',
              transition: draggingWidget === widget.id ? 'none' : 'all 0.2s ease',
              // Adjust height on mobile for better proportions
              minHeight: isMobile && !isExpanded ? 
                (widget.size === 'small' ? '200px' : 
                 widget.size === 'medium' ? '300px' : '400px') : undefined
            }}
            {...dragProps}
          >
            <Widget 
              id={widget.id}
              title={widget.title}
              dragHandle={dragHandleRefs.current[widget.id]}
              widgetConfig={widget}
              canConfigure={editable}
            >
              <div key={`widget-content-${widget.id}`} className="w-full h-full">
                {getWidgetComponent(widget)}
              </div>
            </Widget>
          </div>
        );
      })}
    </div>
  );
}