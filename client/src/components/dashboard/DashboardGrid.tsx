import React, { useState } from 'react';
import { DndContext, DragEndEvent, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, rectSortingStrategy } from '@dnd-kit/sortable';
import { useDashboard, DashboardWidget } from '@/contexts/DashboardContext';
import StatCard from './StatCard';
import MakeReadyOverview from './MakeReadyOverview';
import ConstraintTracker from './ConstraintTracker';
import WeeklyCommitmentBoard from './WeeklyCommitmentBoard';
import ProjectSummaryCard from './ProjectSummaryCard';
import ProcessFlowDiagram from './ProcessFlowDiagram';
import ReadinessTable from './ReadinessTable';
import Widget from './Widget';
import { WIDGET_TYPES } from '@/contexts/DashboardContext';
import { toast } from '@/hooks/use-toast';

// Map widget types to their components
const WIDGET_COMPONENTS: Record<string, React.FC<any>> = {
  [WIDGET_TYPES.STAT_CARD]: () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      <StatCard 
        title="Tasks Planned"
        value={248}
        change={{ value: "12%", isPositive: true, label: "from last week" }}
        icon="assignment"
        color="primary"
      />
      
      <StatCard 
        title="Constraints"
        value={36}
        change={{ value: "4%", isPositive: false, label: "from last week" }}
        icon="error_outline"
        color="red"
      />
      
      <StatCard 
        title="PPC"
        value="78%"
        change={{ value: "6%", isPositive: true, label: "from last week" }}
        icon="verified"
        color="green"
      />
      
      <StatCard 
        title="Project Completion"
        value="42%"
        change={{ value: "2 days", isPositive: false, label: "behind" }}
        icon="donut_large"
        color="blue"
      />
    </div>
  ),
  [WIDGET_TYPES.MAKE_READY_OVERVIEW]: MakeReadyOverview,
  [WIDGET_TYPES.CONSTRAINT_TRACKER]: ConstraintTracker,
  [WIDGET_TYPES.WEEKLY_COMMITMENT]: WeeklyCommitmentBoard,
  [WIDGET_TYPES.PROJECT_SUMMARY]: ProjectSummaryCard,
  [WIDGET_TYPES.PROCESS_FLOW]: ProcessFlowDiagram,
  [WIDGET_TYPES.READINESS_TABLE]: ReadinessTable,
};

export default function DashboardGrid() {
  const { widgets, updateWidgetOrder, removeWidget, isEditMode } = useDashboard();
  
  // Only use visible widgets and sort by order
  const visibleWidgets = widgets
    .filter(widget => widget.visible)
    .sort((a, b) => a.order - b.order);

  // Configure DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5, // 5px of movement required before drag starts
      },
    })
  );

  // Handle drag end
  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    
    if (!over || active.id === over.id) {
      return;
    }
    
    // Find indices of the dragged widget and the drop target
    const activeIndex = visibleWidgets.findIndex(widget => widget.id === active.id);
    const overIndex = visibleWidgets.findIndex(widget => widget.id === over.id);
    
    if (activeIndex !== -1 && overIndex !== -1) {
      // Create updated widget array with new order
      const newWidgets = arrayMove(visibleWidgets, activeIndex, overIndex);
      
      // Update order properties
      const updatedWidgets = newWidgets.map((widget, index) => ({
        ...widget,
        order: index,
      }));
      
      // Update all widgets (including hidden ones)
      const finalWidgets = widgets.map(widget => {
        const updatedWidget = updatedWidgets.find(w => w.id === widget.id);
        return updatedWidget || widget;
      });
      
      updateWidgetOrder(finalWidgets);
      toast({
        title: "Widget moved",
        description: "Your dashboard layout has been updated",
      });
    }
  };

  // Handle widget removal
  const handleRemoveWidget = (id: string) => {
    removeWidget(id);
    toast({
      title: "Widget removed",
      description: "The widget has been removed from your dashboard",
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={visibleWidgets.map(widget => widget.id)}
        strategy={rectSortingStrategy}
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 auto-rows-auto">
          {visibleWidgets.map(widget => {
            const WidgetComponent = WIDGET_COMPONENTS[widget.type];
            
            if (!WidgetComponent) {
              return null;
            }
            
            return (
              <Widget
                key={widget.id}
                id={widget.id}
                title={widget.title}
                width={widget.width}
                height={widget.height}
                onRemove={isEditMode ? () => handleRemoveWidget(widget.id) : undefined}
                hasConfiguration={!!widget.config}
              >
                <WidgetComponent {...widget.config} />
              </Widget>
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}