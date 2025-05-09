import { 
  useState, 
  ReactNode, 
  useRef, 
  MouseEvent,
  TouchEvent,
  useEffect
} from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useDashboard } from '@/contexts/DashboardContext';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Menu, X, ChevronDown, RefreshCw, Move } from 'lucide-react';

export interface WidgetProps {
  id: string;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  width?: 1 | 2 | 3 | 4;
  height?: 1 | 2 | 3;
  onRemove?: () => void;
  onConfigure?: () => void;
  hasConfiguration?: boolean;
  collapsible?: boolean;
}

export default function Widget({
  id,
  title,
  description,
  children,
  className = '',
  width = 1,
  height = 1,
  onRemove,
  onConfigure,
  hasConfiguration = false,
  collapsible = true,
}: WidgetProps) {
  const { isEditMode, toggleWidgetVisibility } = useDashboard();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const startResizePos = useRef({ x: 0, y: 0 });
  const startSize = useRef({ width, height });
  
  // Set up sortable for drag and drop
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id,
    disabled: !isEditMode,
  });
  
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : 1,
  };

  const getWidthClass = () => {
    switch (width) {
      case 1: return 'col-span-1';
      case 2: return 'col-span-1 md:col-span-2';
      case 3: return 'col-span-1 md:col-span-3';
      case 4: return 'col-span-1 md:col-span-4';
      default: return 'col-span-1';
    }
  };

  const getHeightClass = () => {
    switch (height) {
      case 1: return '';
      case 2: return 'row-span-2';
      case 3: return 'row-span-3';
      default: return '';
    }
  };

  // Toggle collapse state
  const toggleCollapse = () => {
    setIsCollapsed(!isCollapsed);
  };

  // Start resize
  const startResize = (e: MouseEvent<HTMLDivElement> | TouchEvent<HTMLDivElement>) => {
    if (!isEditMode) return;
    
    setIsResizing(true);
    const clientX = 'touches' in e 
      ? e.touches[0].clientX 
      : e.clientX;
    const clientY = 'touches' in e 
      ? e.touches[0].clientY 
      : e.clientY;
    
    startResizePos.current = { x: clientX, y: clientY };
    startSize.current = { width, height };
    
    document.addEventListener('mousemove', handleResize as any);
    document.addEventListener('touchmove', handleResize as any);
    document.addEventListener('mouseup', stopResize);
    document.addEventListener('touchend', stopResize);
  };

  // Handle resize movement
  const handleResize = (e: MouseEvent | TouchEvent) => {
    if (!isResizing) return;
    
    e.preventDefault();
    
    const clientX = 'touches' in e 
      ? e.touches[0].clientX 
      : (e as MouseEvent).clientX;
    const clientY = 'touches' in e 
      ? e.touches[0].clientY 
      : (e as MouseEvent).clientY;
    
    const deltaX = clientX - startResizePos.current.x;
    const deltaY = clientY - startResizePos.current.y;
    
    // Determine new size based on drag distance
    // This is a simplified approach - in a real implementation,
    // you'd want to base this on the actual grid size
    let newWidth = startSize.current.width;
    let newHeight = startSize.current.height;
    
    // Check if dragged horizontally enough to change width
    if (Math.abs(deltaX) > 100) {
      const widthChange = Math.sign(deltaX);
      newWidth = Math.max(1, Math.min(4, startSize.current.width + widthChange)) as 1 | 2 | 3 | 4;
    }
    
    // Check if dragged vertically enough to change height
    if (Math.abs(deltaY) > 100) {
      const heightChange = Math.sign(deltaY);
      newHeight = Math.max(1, Math.min(3, startSize.current.height + heightChange)) as 1 | 2 | 3;
    }
    
    // TODO: Implement actual resize logic
    // For now, this is just a placeholder for the future implementation
  };

  // Stop resize
  const stopResize = () => {
    setIsResizing(false);
    document.removeEventListener('mousemove', handleResize as any);
    document.removeEventListener('touchmove', handleResize as any);
    document.removeEventListener('mouseup', stopResize);
    document.removeEventListener('touchend', stopResize);
  };

  // Clean up event listeners
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', handleResize as any);
      document.removeEventListener('touchmove', handleResize as any);
      document.removeEventListener('mouseup', stopResize);
      document.removeEventListener('touchend', stopResize);
    };
  }, []);

  return (
    <div 
      ref={setNodeRef}
      className={`${getWidthClass()} ${getHeightClass()} ${className}`}
      style={style}
    >
      <Card className="h-full">
        <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg">{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          
          <div className="flex items-center space-x-1">
            {isEditMode && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground"
                {...attributes}
                {...listeners}
              >
                <Move className="h-4 w-4" />
                <span className="sr-only">Move</span>
              </Button>
            )}

            {collapsible && (
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0 text-muted-foreground"
                onClick={toggleCollapse}
              >
                <ChevronDown 
                  className={`h-4 w-4 transition-transform ${isCollapsed ? 'rotate-180' : ''}`} 
                />
                <span className="sr-only">{isCollapsed ? 'Expand' : 'Collapse'}</span>
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground"
                >
                  <Menu className="h-4 w-4" />
                  <span className="sr-only">Widget menu</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => toggleWidgetVisibility(id)}>
                  Hide widget
                </DropdownMenuItem>
                
                {hasConfiguration && onConfigure && (
                  <DropdownMenuItem onClick={onConfigure}>
                    Configure
                  </DropdownMenuItem>
                )}
                
                <DropdownMenuItem onClick={() => {}}>
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Refresh
                </DropdownMenuItem>
                
                {isEditMode && onRemove && (
                  <DropdownMenuItem 
                    className="text-red-600"
                    onClick={onRemove}
                  >
                    <X className="mr-2 h-4 w-4" />
                    Remove
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardHeader>
        
        {!isCollapsed && (
          <CardContent className="p-4 overflow-auto">
            {children}
          </CardContent>
        )}
        
        {isEditMode && (
          <div 
            className="absolute bottom-0 right-0 w-6 h-6 cursor-se-resize"
            onMouseDown={startResize}
            onTouchStart={startResize}
          />
        )}
      </Card>
    </div>
  );
}