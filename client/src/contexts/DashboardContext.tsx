import { 
  createContext, 
  useContext, 
  useState, 
  useEffect, 
  ReactNode 
} from 'react';

// Widget interface
export interface DashboardWidget {
  id: string;
  type: string;
  title: string;
  width: 1 | 2 | 3 | 4; // 1-4 columns
  height: 1 | 2 | 3; // 1-3 rows
  order: number;
  config?: Record<string, any>;
  visible: boolean;
}

// Type definitions for widget API
export interface DashboardContextType {
  widgets: DashboardWidget[];
  availableWidgets: DashboardWidget[];
  addWidget: (widgetType: string) => void;
  removeWidget: (id: string) => void;
  updateWidgetOrder: (updatedWidgets: DashboardWidget[]) => void;
  updateWidgetConfig: (id: string, config: Record<string, any>) => void;
  toggleWidgetVisibility: (id: string) => void;
  resetDashboard: () => void;
  isEditMode: boolean;
  setEditMode: (mode: boolean) => void;
}

// Available widget types
export const WIDGET_TYPES = {
  STAT_CARD: 'stat_card',
  CONSTRAINT_TRACKER: 'constraint_tracker',
  MAKE_READY_OVERVIEW: 'make_ready_overview',
  WEEKLY_COMMITMENT: 'weekly_commitment',
  PROJECT_SUMMARY: 'project_summary',
  PROCESS_FLOW: 'process_flow',
  READINESS_TABLE: 'readiness_table',
};

// Default widgets configuration
const DEFAULT_WIDGETS: DashboardWidget[] = [
  {
    id: 'stats',
    type: WIDGET_TYPES.STAT_CARD,
    title: 'Key Metrics',
    width: 4,
    height: 1,
    order: 0,
    visible: true,
  },
  {
    id: 'make-ready',
    type: WIDGET_TYPES.MAKE_READY_OVERVIEW,
    title: 'Make Ready Overview',
    width: 2,
    height: 2,
    order: 1,
    visible: true,
  },
  {
    id: 'constraints',
    type: WIDGET_TYPES.CONSTRAINT_TRACKER,
    title: 'Constraint Tracker',
    width: 2,
    height: 2,
    order: 2,
    visible: true,
  },
  {
    id: 'commitments',
    type: WIDGET_TYPES.WEEKLY_COMMITMENT,
    title: 'Weekly Commitments',
    width: 4,
    height: 2,
    order: 3,
    visible: true,
  },
];

// Available widgets that can be added
const AVAILABLE_WIDGET_TEMPLATES: DashboardWidget[] = [
  {
    id: 'template-summary',
    type: WIDGET_TYPES.PROJECT_SUMMARY,
    title: 'Project Summary',
    width: 2,
    height: 1,
    order: 0,
    visible: true,
  },
  {
    id: 'template-process',
    type: WIDGET_TYPES.PROCESS_FLOW,
    title: 'Process Flow',
    width: 2,
    height: 2,
    order: 0,
    visible: true,
  },
  {
    id: 'template-readiness',
    type: WIDGET_TYPES.READINESS_TABLE,
    title: 'Readiness Table',
    width: 2,
    height: 2,
    order: 0,
    visible: true,
  },
];

// Storage key for persisting dashboard configuration
const STORAGE_KEY = 'dashboard_widgets';

// Create the context
export const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

// Provider component
export function DashboardProvider({ children }: { children: ReactNode }) {
  const [widgets, setWidgets] = useState<DashboardWidget[]>(DEFAULT_WIDGETS);
  const [availableWidgets, setAvailableWidgets] = useState<DashboardWidget[]>(AVAILABLE_WIDGET_TEMPLATES);
  const [isEditMode, setEditMode] = useState(false);

  // Load widgets from localStorage on initial render
  useEffect(() => {
    const savedWidgets = localStorage.getItem(STORAGE_KEY);
    if (savedWidgets) {
      try {
        const parsedWidgets = JSON.parse(savedWidgets);
        // Validate the parsed data
        if (Array.isArray(parsedWidgets)) {
          setWidgets(parsedWidgets);
        }
      } catch (error) {
        console.error('Failed to parse dashboard configuration:', error);
      }
    }
  }, []);

  // Save widgets to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(widgets));
  }, [widgets]);

  // Add a new widget to the dashboard
  const addWidget = (widgetType: string) => {
    const template = availableWidgets.find(w => w.type === widgetType);
    if (!template) return;

    const newId = `${widgetType}-${Date.now()}`;
    const newWidget: DashboardWidget = {
      ...template,
      id: newId,
      order: widgets.length,
      visible: true,
    };

    setWidgets([...widgets, newWidget]);
  };

  // Remove a widget from the dashboard
  const removeWidget = (id: string) => {
    const updatedWidgets = widgets.filter(widget => widget.id !== id);
    
    // Recompute order after removal
    const reorderedWidgets = updatedWidgets.map((widget, index) => ({
      ...widget,
      order: index,
    }));
    
    setWidgets(reorderedWidgets);
  };

  // Update the order of widgets after drag and drop
  const updateWidgetOrder = (updatedWidgets: DashboardWidget[]) => {
    setWidgets(updatedWidgets);
  };

  // Update a widget's configuration
  const updateWidgetConfig = (id: string, config: Record<string, any>) => {
    setWidgets(prevWidgets => 
      prevWidgets.map(widget => 
        widget.id === id 
          ? { ...widget, config: { ...widget.config, ...config } }
          : widget
      )
    );
  };

  // Toggle widget visibility
  const toggleWidgetVisibility = (id: string) => {
    setWidgets(prevWidgets => 
      prevWidgets.map(widget => 
        widget.id === id 
          ? { ...widget, visible: !widget.visible }
          : widget
      )
    );
  };

  // Reset dashboard to default widgets
  const resetDashboard = () => {
    setWidgets(DEFAULT_WIDGETS);
  };

  return (
    <DashboardContext.Provider value={{
      widgets,
      availableWidgets,
      addWidget,
      removeWidget,
      updateWidgetOrder,
      updateWidgetConfig,
      toggleWidgetVisibility,
      resetDashboard,
      isEditMode,
      setEditMode,
    }}>
      {children}
    </DashboardContext.Provider>
  );
}

// Hook for using the dashboard context
export function useDashboard() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}