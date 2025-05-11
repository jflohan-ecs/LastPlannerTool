import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardFooter, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Maximize2, 
  Minimize2,
  Settings, 
  X, 
  Grip, 
  MoveHorizontal, 
  RefreshCw,
  ChevronUp,
  ChevronDown,
  Bookmark,
  Pin,
  Eye,
  EyeOff
} from 'lucide-react';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Separator } from '@/components/ui/separator';
import { useDashboard, WidgetConfig } from '@/contexts/DashboardContext';
import WidgetConfigPanel from './WidgetConfigPanel';

export type WidgetSize = 'small' | 'medium' | 'large' | 'full';

interface CustomizableWidgetProps {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
  dragHandle?: React.RefObject<HTMLDivElement>;
  widgetConfig?: WidgetConfig;
  isLoading?: boolean;
  loadingText?: string;
  autoRefresh?: boolean;
  refreshInterval?: number;
  onRefresh?: () => void;
  footer?: React.ReactNode;
  headerActions?: React.ReactNode;
  className?: string;
}

export default function CustomizableWidget({
  id,
  title,
  description,
  children,
  dragHandle,
  widgetConfig,
  isLoading = false,
  loadingText = "Loading widget data...",
  autoRefresh = false,
  refreshInterval = 30,
  onRefresh,
  footer,
  headerActions,
  className = ""
}: CustomizableWidgetProps) {
  const { 
    removeWidget, 
    expandWidget, 
    collapseWidget, 
    expandedWidgets, 
    widgets, 
    updateWidgetConfig 
  } = useDashboard();
  
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 768);
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  // Find the widget config if not provided directly
  const config = widgetConfig || widgets.find(w => w.id === id);
  const isExpanded = expandedWidgets.includes(id);
  
  // Handle manual refresh
  const handleRefresh = () => {
    if (onRefresh) {
      setIsRefreshing(true);
      onRefresh();
      
      // Simulate loading state for a minimum time for UX
      setTimeout(() => {
        setIsRefreshing(false);
      }, 500);
    }
  };
  
  // Handle toggle collapse
  const toggleCollapse = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsCollapsed(!isCollapsed);
  };
  
  // Handle remove widget
  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(`Are you sure you want to remove the "${title}" widget?`)) {
      removeWidget(id);
    }
  };
  
  // Handle expand/collapse widget
  const handleExpand = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isExpanded) {
      collapseWidget(id);
    } else {
      expandWidget(id);
    }
  };
  
  // Handle configure widget
  const handleConfigClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowConfigPanel(!showConfigPanel);
  };
  
  // Handle pin widget
  const handlePinWidget = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateWidgetConfig(id, { 
      config: {
        ...(config?.config || {}),
        isPinned: !(config?.config?.isPinned)
      }
    });
  };
  
  // Handle toggle visibility
  const handleToggleVisibility = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateWidgetConfig(id, { visible: !(config?.visible) });
  };
  
  // Define expanded container styles
  const expandedContainerStyles = isExpanded ? 
    isMobile ? 
      'fixed inset-0 z-50 pb-14' : // Leave space for bottom navigation on mobile
      'fixed inset-4 z-50' 
    : '';
  
  // Define card styles based on widget state
  const cardStyles = `
    ${className}
    ${expandedContainerStyles}
    ${config?.config?.isPinned ? 'border-blue-200 shadow-sm' : ''}
    ${isLoading || isRefreshing ? 'opacity-80' : ''}
    ${!config?.visible ? 'opacity-50' : ''}
  `;
  
  return (
    <Card className={cardStyles}>
      <CardHeader className="p-3 flex flex-row items-center justify-between space-y-0">
        <div 
          className="flex items-center cursor-move space-x-2"
          ref={dragHandle}
        >
          <Grip className="h-4 w-4 text-gray-400 flex-shrink-0" />
          <div>
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            {description && 
              <CardDescription className="text-xs">{description}</CardDescription>
            }
          </div>
        </div>
        
        <div className="flex items-center space-x-1">
          {/* Custom header actions */}
          {headerActions && (
            <>
              {headerActions}
              <Separator orientation="vertical" className="h-4 mx-1" />
            </>
          )}
          
          {/* Default actions */}
          {onRefresh && (
            <Button 
              variant="ghost" 
              size="icon" 
              className="h-7 w-7" 
              onClick={handleRefresh}
              disabled={isLoading || isRefreshing}
            >
              <RefreshCw className={`h-3.5 w-3.5 text-gray-500 ${isRefreshing ? 'animate-spin' : ''}`} />
              <span className="sr-only">Refresh</span>
            </Button>
          )}
          
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7">
                <Settings className="h-3.5 w-3.5 text-gray-500" />
                <span className="sr-only">Widget Menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>Widget Options</DropdownMenuLabel>
              
              <DropdownMenuItem onClick={handleConfigClick}>
                <Settings className="h-4 w-4 mr-2" />
                Configure
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={toggleCollapse}>
                {isCollapsed ? 
                  <ChevronDown className="h-4 w-4 mr-2" /> : 
                  <ChevronUp className="h-4 w-4 mr-2" />
                }
                {isCollapsed ? 'Expand' : 'Collapse'}
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={handleExpand}>
                {isExpanded ? 
                  <Minimize2 className="h-4 w-4 mr-2" /> : 
                  <Maximize2 className="h-4 w-4 mr-2" />
                }
                {isExpanded ? 'Exit Fullscreen' : 'Fullscreen'}
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={handlePinWidget}>
                <Pin className={`h-4 w-4 mr-2 ${config?.config?.isPinned ? 'text-blue-500' : ''}`} />
                {config?.config?.isPinned ? 'Unpin Widget' : 'Pin Widget'}
              </DropdownMenuItem>
              
              <DropdownMenuItem onClick={handleToggleVisibility}>
                {config?.visible ? 
                  <EyeOff className="h-4 w-4 mr-2" /> : 
                  <Eye className="h-4 w-4 mr-2" />
                }
                {config?.visible ? 'Hide Widget' : 'Show Widget'}
              </DropdownMenuItem>
              
              <DropdownMenuSeparator />
              
              <DropdownMenuItem 
                className="text-red-600 focus:text-red-600" 
                onClick={handleRemove}
              >
                <X className="h-4 w-4 mr-2" />
                Remove
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      
      {/* Widget content */}
      <CardContent className={`p-4 overflow-auto ${isCollapsed ? 'hidden' : ''}`}>
        {isLoading || isRefreshing ? (
          <div className="space-y-3">
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-5 w-1/2" />
          </div>
        ) : (
          children
        )}
        
        {/* Configuration panel */}
        {showConfigPanel && config && (
          <div className="absolute inset-0 bg-white/95 z-10 flex items-center justify-center p-4 overflow-auto">
            <WidgetConfigPanel 
              widget={config} 
              onClose={() => setShowConfigPanel(false)} 
            />
          </div>
        )}
      </CardContent>
      
      {/* Optional footer */}
      {footer && !isCollapsed && (
        <CardFooter className="p-3 pt-0">
          {footer}
        </CardFooter>
      )}
      
      {/* Mobile fullscreen exit button */}
      {isExpanded && isMobile && (
        <Button 
          onClick={handleExpand}
          className="fixed bottom-16 left-1/2 transform -translate-x-1/2 bg-blue-600 text-white px-4 py-2 rounded-full shadow-lg flex items-center justify-center z-50"
          aria-label="Close expanded view"
        >
          <Minimize2 className="h-4 w-4 mr-1" />
          Close Fullscreen
        </Button>
      )}
    </Card>
  );
}