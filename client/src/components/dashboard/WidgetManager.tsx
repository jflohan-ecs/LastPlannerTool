import React, { useState, useEffect } from 'react';
import { 
  MoreHorizontal, 
  GripVertical, 
  Settings, 
  X, 
  Maximize2, 
  Minimize2, 
  Copy, 
  Trash2, 
  MoveHorizontal,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff
} from 'lucide-react';
import { useDashboard, WidgetConfig } from '@/contexts/DashboardContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Toggle } from '@/components/ui/toggle';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogFooter, 
  DialogHeader, 
  DialogTitle 
} from '@/components/ui/dialog';
import WidgetConfigPanel from './WidgetConfigPanel';
import { 
  DndContext, 
  closestCenter, 
  KeyboardSensor, 
  PointerSensor, 
  useSensor, 
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface SortableWidgetItemProps {
  widget: WidgetConfig;
  index: number;
  onOpenConfig: (widget: WidgetConfig) => void;
  onToggleVisibility: (id: string, visible: boolean) => void;
  onRemove: (id: string) => void;
  onDuplicate: (widget: WidgetConfig) => void;
}

function SortableWidgetItem({ 
  widget, 
  index, 
  onOpenConfig, 
  onToggleVisibility, 
  onRemove,
  onDuplicate
}: SortableWidgetItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 'auto',
    opacity: isDragging ? 0.8 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex items-center justify-between p-3 rounded-md mb-2 border bg-white hover:shadow-sm ${isDragging ? 'shadow-md border-blue-200' : 'border-gray-200'}`}
      {...attributes}
    >
      <div className="flex items-center flex-1 min-w-0">
        <div
          className="flex items-center justify-center p-1 text-gray-400 cursor-grab mr-2"
          {...listeners}
        >
          <GripVertical className="h-4 w-4" />
        </div>
        
        <div className="min-w-0 flex-1">
          <div className="flex items-center">
            <h4 className="font-medium text-sm mr-2 truncate">{widget.title}</h4>
            <span className={`text-xs rounded-full px-2 py-0.5 ${widget.visible ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
              {widget.visible ? 'Visible' : 'Hidden'}
            </span>
          </div>
          <p className="text-xs text-gray-500 truncate">
            Size: {widget.size} {widget.config?.projectId && `· Project ID: ${widget.config.projectId}`}
          </p>
        </div>
      </div>
      
      <div className="flex items-center ml-4 space-x-1">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => onToggleVisibility(widget.id, !widget.visible)}
              >
                {widget.visible ? 
                  <Eye className="h-4 w-4 text-gray-500" /> : 
                  <EyeOff className="h-4 w-4 text-gray-500" />
                }
                <span className="sr-only">{widget.visible ? 'Hide' : 'Show'}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>{widget.visible ? 'Hide widget' : 'Show widget'}</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="h-8 w-8 p-0"
                onClick={() => onOpenConfig(widget)}
              >
                <Settings className="h-4 w-4 text-gray-500" />
                <span className="sr-only">Configure</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p>Configure widget</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
        
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
              <MoreHorizontal className="h-4 w-4 text-gray-500" />
              <span className="sr-only">More options</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Widget Options</DropdownMenuLabel>
            <DropdownMenuItem onClick={() => onDuplicate(widget)}>
              <Copy className="h-4 w-4 mr-2" />
              Duplicate Widget
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem 
              onClick={() => onRemove(widget.id)}
              className="text-red-600 focus:text-red-600"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Remove Widget
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

interface WidgetManagerProps {
  onClose?: () => void;
}

export default function WidgetManager({ onClose }: WidgetManagerProps) {
  const { 
    widgets, 
    updateWidgetConfig, 
    removeWidget, 
    addWidget,
  } = useDashboard();
  
  const [localWidgets, setLocalWidgets] = useState<WidgetConfig[]>([]);
  const [selectedWidget, setSelectedWidget] = useState<WidgetConfig | null>(null);
  const [showConfigPanel, setShowConfigPanel] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  
  // Initialize sensors for drag and drop
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );
  
  // Load widgets on component mount
  useEffect(() => {
    setLocalWidgets([...widgets]);
  }, [widgets]);
  
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (over && active.id !== over.id) {
      setLocalWidgets((items) => {
        const oldIndex = items.findIndex(item => item.id === active.id);
        const newIndex = items.findIndex(item => item.id === over.id);
        
        return arrayMove(items, oldIndex, newIndex);
      });
      
      // Here we would update the positions in the dashboard context
      // This would require adding a new method to reorder widgets in the DashboardContext
      // For now, we'll just update the local state
    }
  };
  
  const handleOpenConfig = (widget: WidgetConfig) => {
    setSelectedWidget(widget);
    setShowConfigPanel(true);
  };
  
  const handleCloseConfig = () => {
    setSelectedWidget(null);
    setShowConfigPanel(false);
  };
  
  const handleToggleVisibility = (id: string, visible: boolean) => {
    // Update local state
    setLocalWidgets(prev => 
      prev.map(widget => 
        widget.id === id ? { ...widget, visible } : widget
      )
    );
    
    // Update in dashboard context
    updateWidgetConfig(id, { visible });
  };
  
  const handleRemoveWidget = (id: string) => {
    setConfirmDelete(id);
  };
  
  const confirmRemoveWidget = () => {
    if (confirmDelete) {
      removeWidget(confirmDelete);
      setLocalWidgets(prev => prev.filter(widget => widget.id !== confirmDelete));
      setConfirmDelete(null);
    }
  };
  
  const handleDuplicateWidget = (widget: WidgetConfig) => {
    // Create a duplicate of the widget with a new ID
    const newId = `${widget.type}-${Date.now()}`;
    const duplicatedWidget: WidgetConfig = {
      ...widget,
      id: newId,
      title: `${widget.title} (Copy)`,
    };
    
    // Add the duplicated widget to local state
    setLocalWidgets(prev => [...prev, duplicatedWidget]);
    
    // Add to dashboard context
    // Here we would need a method to add a specific widget
    // For now, we'll just add a widget of the same type
    addWidget(widget.type);
  };
  
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-lg font-semibold">Widget Manager</CardTitle>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-gray-700">
              Current Widgets ({localWidgets.length})
            </h3>
            <div className="flex items-center space-x-2">
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button variant="outline" size="sm">
                      <ArrowUp className="h-3.5 w-3.5 mr-1" />
                      <span className="text-xs">Apply Order</span>
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>Apply the current widget order to the dashboard</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </div>
          </div>
          
          <div className="max-h-[400px] overflow-y-auto pr-1">
            <DndContext 
              sensors={sensors}
              collisionDetection={closestCenter}
              onDragEnd={handleDragEnd}
            >
              <SortableContext 
                items={localWidgets.map(w => w.id)}
                strategy={verticalListSortingStrategy}
              >
                {localWidgets.map((widget, index) => (
                  <SortableWidgetItem
                    key={widget.id}
                    widget={widget}
                    index={index}
                    onOpenConfig={handleOpenConfig}
                    onToggleVisibility={handleToggleVisibility}
                    onRemove={handleRemoveWidget}
                    onDuplicate={handleDuplicateWidget}
                  />
                ))}
              </SortableContext>
            </DndContext>
            
            {localWidgets.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <p>No widgets added to the dashboard yet.</p>
                <p className="text-sm mt-1">Click "Add Widget" to get started.</p>
              </div>
            )}
          </div>
          
          <div className="flex justify-end mt-4">
            <Button
              className="mr-2"
              variant="outline"
              onClick={() => setShowConfigPanel(false)}
            >
              Cancel
            </Button>
            <Button onClick={() => setShowConfigPanel(false)}>
              Apply Changes
            </Button>
          </div>
        </div>
      </CardContent>
      
      {/* Delete confirmation dialog */}
      <Dialog open={!!confirmDelete} onOpenChange={(open) => !open && setConfirmDelete(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove Widget</DialogTitle>
            <DialogDescription>
              Are you sure you want to remove this widget from your dashboard? This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDelete(null)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={confirmRemoveWidget}>
              Delete Widget
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Widget configuration dialog */}
      <Dialog open={showConfigPanel} onOpenChange={setShowConfigPanel}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Configure Widget</DialogTitle>
            <DialogDescription>
              Customize the widget settings to meet your needs.
            </DialogDescription>
          </DialogHeader>
          
          {selectedWidget && (
            <WidgetConfigPanel 
              widget={selectedWidget}
              onClose={handleCloseConfig}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  );
}