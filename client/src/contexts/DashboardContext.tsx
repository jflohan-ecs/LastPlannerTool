import React, { createContext, useContext, useState, useEffect } from 'react';

export interface WidgetConfig {
  id: string;
  type: string;
  title: string;
  size: 'small' | 'medium' | 'large' | 'full';
  position: { x: number; y: number };
  visible: boolean;
  config?: {
    projectId?: number;
    maxAlerts?: number;
    [key: string]: any;
  };
}

interface DashboardContextProps {
  widgets: WidgetConfig[];
  availableWidgets: WidgetConfig[];
  expandedWidgets: string[];
  addWidget: (widgetType: string) => void;
  removeWidget: (id: string) => void;
  updateWidgetPosition: (id: string, position: { x: number; y: number }) => void;
  updateWidgetConfig: (id: string, updates: Partial<WidgetConfig>) => void;
  expandWidget: (id: string) => void;
  collapseWidget: (id: string) => void;
  resetDashboard: () => void;
  saveCurrentLayout: (layoutName: string) => void;
  loadSavedLayout: (layoutName: string) => void;
  getSavedLayouts: () => string[];
}

const DashboardContext = createContext<DashboardContextProps | undefined>(undefined);

// Default widget configurations
const defaultWidgets: WidgetConfig[] = [
  {
    id: 'project-summary',
    type: 'project-summary',
    title: 'Project Summary',
    size: 'medium',
    position: { x: 0, y: 0 },
    visible: true,
  },
  {
    id: 'project-progress-chart',
    type: 'project-progress-chart',
    title: 'Project Progress Timeline',
    size: 'large',
    position: { x: 1, y: 0 },
    visible: true,
  },
  {
    id: 'milestone-timeline',
    type: 'milestone-timeline',
    title: 'Milestone Timeline',
    size: 'large',
    position: { x: 0, y: 1 },
    visible: true,
    config: {
      projectId: undefined,
      displayMode: 'timeline',
      sortBy: 'date',
      sortOrder: 'asc',
      colorScheme: 'default'
    }
  },
  {
    id: 'milestone-alerts',
    type: 'milestone-alerts',
    title: 'Milestone Alerts',
    size: 'medium',
    position: { x: 1, y: 1 },
    visible: true,
    config: {
      projectId: undefined,
      maxItems: 3,
      alertThreshold: 14,
      displayMode: 'cards',
      sortBy: 'date',
      sortOrder: 'asc'
    }
  },
  {
    id: 'ppc-metrics-chart',
    type: 'ppc-metrics-chart',
    title: 'PPC Metrics',
    size: 'large',
    position: { x: 0, y: 2 },
    visible: true,
    config: {
      dataRange: 'week',
      displayMode: 'chart',
      showLabels: true,
      showLegend: true,
      colorScheme: 'default',
      sortBy: 'date',
      sortOrder: 'desc'
    },
  },
  {
    id: 'variance-reasons-chart',
    type: 'variance-reasons-chart',
    title: 'Variance Reasons',
    size: 'large',
    position: { x: 1, y: 2 },
    visible: true,
    config: {
      dataRange: 'month',
      displayMode: 'chart',
      showLabels: true,
      showLegend: true,
      colorScheme: 'blue',
      sortBy: 'frequency',
      sortOrder: 'desc'
    },
  },
  {
    id: 'process-flow',
    type: 'process-flow',
    title: 'Process Flow',
    size: 'medium',
    position: { x: 0, y: 3 },
    visible: true,
    config: {
      flowDirection: 'horizontal',
      showLabels: true,
      highlightActive: true,
      colorScheme: 'default'
    },
  },
  {
    id: 'readiness-table',
    type: 'readiness-table',
    title: 'Make-Ready Status',
    size: 'medium',
    position: { x: 1, y: 3 },
    visible: true,
    config: {
      maxItems: 5,
      displayMode: 'table',
      filterByStatus: ['at_risk', 'not_ready'],
      sortBy: 'dueDate',
      sortOrder: 'asc'
    },
  },
  {
    id: 'constraints-summary',
    type: 'constraints-summary',
    title: 'Constraints Summary',
    size: 'medium',
    position: { x: 0, y: 4 },
    visible: true,
    config: {
      groupBy: 'type',
      displayMode: 'cards',
      showCounts: true,
      filterByStatus: ['in_progress', 'blocked'],
      colorScheme: 'default'
    },
  },
  {
    id: 'performance-metrics',
    type: 'performance-metrics',
    title: 'Performance Metrics',
    size: 'small',
    position: { x: 1, y: 4 },
    visible: true,
    config: {
      timeRange: 'month',
      metrics: ['ppc', 'constraints', 'variance'],
      displayMode: 'cards',
      showTrends: true,
      colorScheme: 'default'
    },
  },
];

const availableWidgetTypes: WidgetConfig[] = [
  {
    id: 'project-summary',
    type: 'project-summary',
    title: 'Project Summary',
    size: 'medium',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      projectId: undefined,
      showMetrics: true,
      showContacts: true,
      showStatus: true,
      displayMode: 'detailed'
    },
  },
  {
    id: 'project-progress-chart',
    type: 'project-progress-chart',
    title: 'Project Progress Timeline',
    size: 'large',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      projectId: undefined,
      displayMode: 'chart',
      showLabels: true,
      showLegend: true,
      colorScheme: 'default',
      timeRange: 'all',
      chartType: 'line'
    },
  },
  {
    id: 'process-flow',
    type: 'process-flow',
    title: 'Process Flow',
    size: 'medium',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      flowDirection: 'horizontal',
      showLabels: true,
      highlightActive: true,
      colorScheme: 'default'
    },
  },
  {
    id: 'readiness-table',
    type: 'readiness-table',
    title: 'Make-Ready Status',
    size: 'large',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      maxItems: 5,
      displayMode: 'table',
      filterByStatus: ['at_risk', 'not_ready'],
      sortBy: 'dueDate',
      sortOrder: 'asc'
    },
  },
  {
    id: 'constraints-summary',
    type: 'constraints-summary',
    title: 'Constraints Summary',
    size: 'medium',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      groupBy: 'type',
      displayMode: 'cards',
      showCounts: true,
      filterByStatus: ['in_progress', 'blocked'],
      colorScheme: 'default'
    },
  },
  {
    id: 'commitments-calendar',
    type: 'commitments-calendar',
    title: 'Weekly Commitments',
    size: 'large',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      projectId: undefined,
      viewMode: 'week',
      showDetails: true,
      highlightToday: true,
      colorByStatus: true
    },
  },
  {
    id: 'performance-metrics',
    type: 'performance-metrics',
    title: 'Performance Metrics',
    size: 'medium',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      timeRange: 'month',
      metrics: ['ppc', 'constraints', 'variance'],
      displayMode: 'cards',
      showTrends: true,
      colorScheme: 'default'
    },
  },
  {
    id: 'ppc-metrics-chart',
    type: 'ppc-metrics-chart',
    title: 'PPC Metrics',
    size: 'large',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      dataRange: 'week',
      displayMode: 'chart',
      showLabels: true,
      showLegend: true,
      colorScheme: 'default',
      sortBy: 'date',
      sortOrder: 'desc'
    },
  },
  {
    id: 'variance-reasons-chart',
    type: 'variance-reasons-chart',
    title: 'Variance Reasons',
    size: 'large',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      dataRange: 'month',
      displayMode: 'chart',
      showLabels: true,
      showLegend: true,
      colorScheme: 'blue',
      sortBy: 'name',
      sortOrder: 'asc'
    },
  },
  {
    id: 'milestone-timeline',
    type: 'milestone-timeline',
    title: 'Milestone Timeline',
    size: 'large',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      projectId: undefined,
      displayMode: 'timeline',
      sortBy: 'date',
      sortOrder: 'asc',
      colorScheme: 'default'
    }
  },
  {
    id: 'milestone-alerts',
    type: 'milestone-alerts',
    title: 'Milestone Alerts',
    size: 'medium',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      projectId: undefined,
      maxAlerts: 3
    }
  },
];

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [expandedWidgets, setExpandedWidgets] = useState<string[]>([]);
  
  // Initialize widgets from localStorage or use defaults
  useEffect(() => {
    const savedWidgets = localStorage.getItem('dashboard-widgets');
    if (savedWidgets) {
      try {
        setWidgets(JSON.parse(savedWidgets));
      } catch (error) {
        console.error('Failed to parse saved widgets', error);
        setWidgets(defaultWidgets);
      }
    } else {
      setWidgets(defaultWidgets);
    }
  }, []);

  // Save widgets to localStorage when they change
  useEffect(() => {
    if (widgets.length > 0) {
      localStorage.setItem('dashboard-widgets', JSON.stringify(widgets));
    }
  }, [widgets]);

  const addWidget = (widgetType: string) => {
    const widgetTemplate = availableWidgetTypes.find(w => w.type === widgetType);
    if (!widgetTemplate) return;

    const newId = `${widgetType}-${Date.now()}`;
    const newWidget: WidgetConfig = {
      ...widgetTemplate,
      id: newId,
      position: { 
        x: Math.floor(Math.random() * 2), 
        y: Math.floor(Math.random() * 2) 
      },
    };

    setWidgets(prev => [...prev, newWidget]);
  };

  const removeWidget = (id: string) => {
    setWidgets(prev => prev.filter(widget => widget.id !== id));
    setExpandedWidgets(prev => prev.filter(widgetId => widgetId !== id));
  };

  const updateWidgetPosition = (id: string, position: { x: number; y: number }) => {
    setWidgets(prev => 
      prev.map(widget => 
        widget.id === id ? { ...widget, position } : widget
      )
    );
  };
  
  const updateWidgetConfig = (id: string, updates: Partial<WidgetConfig>) => {
    setWidgets(prev => 
      prev.map(widget => 
        widget.id === id 
          ? { 
              ...widget, 
              ...updates,
              config: {
                ...(widget.config || {}),
                ...(updates.config || {}),
              }
            } 
          : widget
      )
    );
  };

  const expandWidget = (id: string) => {
    setExpandedWidgets(prev => [...prev, id]);
  };

  const collapseWidget = (id: string) => {
    setExpandedWidgets(prev => prev.filter(widgetId => widgetId !== id));
  };

  const resetDashboard = () => {
    setWidgets(defaultWidgets);
    setExpandedWidgets([]);
    localStorage.removeItem('dashboard-widgets');
    localStorage.removeItem('dashboard-layouts');
  };
  
  // Saved layouts functionality
  const saveCurrentLayout = (layoutName: string) => {
    if (!layoutName) return;
    
    try {
      // Get existing layouts
      const savedLayouts = localStorage.getItem('dashboard-layouts');
      let layouts = savedLayouts ? JSON.parse(savedLayouts) : {};
      
      // Add or update this layout
      layouts[layoutName] = widgets;
      
      // Save back to storage
      localStorage.setItem('dashboard-layouts', JSON.stringify(layouts));
    } catch (error) {
      console.error('Failed to save layout', error);
    }
  };
  
  const loadSavedLayout = (layoutName: string) => {
    try {
      const savedLayouts = localStorage.getItem('dashboard-layouts');
      if (!savedLayouts) return;
      
      const layouts = JSON.parse(savedLayouts);
      if (layouts[layoutName]) {
        setWidgets(layouts[layoutName]);
      }
    } catch (error) {
      console.error('Failed to load layout', error);
    }
  };
  
  const getSavedLayouts = (): string[] => {
    try {
      const savedLayouts = localStorage.getItem('dashboard-layouts');
      if (!savedLayouts) return [];
      
      const layouts = JSON.parse(savedLayouts);
      return Object.keys(layouts);
    } catch (error) {
      console.error('Failed to get saved layouts', error);
      return [];
    }
  };

  // Make this function available in the browser console for development/testing
  if (typeof window !== 'undefined') {
    (window as any).resetDashboard = resetDashboard;
  }

  return (
    <DashboardContext.Provider
      value={{
        widgets,
        availableWidgets: availableWidgetTypes,
        expandedWidgets,
        addWidget,
        removeWidget,
        updateWidgetPosition,
        updateWidgetConfig,
        expandWidget,
        collapseWidget,
        resetDashboard,
        saveCurrentLayout,
        loadSavedLayout,
        getSavedLayouts
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = () => {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};