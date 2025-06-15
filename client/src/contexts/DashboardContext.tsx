import React, { createContext, useContext, useState, useEffect } from 'react';

export type WidgetSize = 'small' | 'medium' | 'large' | 'full';

export interface WidgetConfig {
  id: string;
  type: string;
  title: string;
  size: WidgetSize;
  position: { x: number; y: number };
  visible: boolean;
  config?: {
    projectId?: number;
    maxAlerts?: number;
    [key: string]: any;
  };
}

export interface DashboardTheme {
  name: string;
  colorScheme: string;
  density: 'compact' | 'standard' | 'comfortable';
  isDefault?: boolean;
}

interface DashboardContextProps {
  widgets: WidgetConfig[];
  availableWidgets: WidgetConfig[];
  expandedWidgets: string[];
  currentTheme: DashboardTheme;
  availableThemes: DashboardTheme[];
  selectedProjectId: string | null;
  setSelectedProjectId: (projectId: string | null) => void;
  addWidget: (widgetType: string) => void;
  removeWidget: (id: string) => void;
  updateWidgetPosition: (id: string, position: { x: number; y: number }) => void;
  updateWidgetConfig: (id: string, updates: Partial<WidgetConfig>) => void;
  expandWidget: (id: string) => void;
  collapseWidget: (id: string) => void;
  resetDashboard: () => void;
  saveCurrentLayout: (layoutName: string) => void;
  loadSavedLayout: (layoutName: string) => void;
  deleteSavedLayout: (layoutName: string) => void;
  getSavedLayouts: () => string[];
  applyTheme: (themeName: string) => void;
  setDensity: (density: 'compact' | 'standard' | 'comfortable') => void;
  setColorScheme: (scheme: string) => void;
}

const DashboardContext = createContext<DashboardContextProps | undefined>(undefined);

// Default widget configurations
const defaultWidgets: WidgetConfig[] = [
  {
    id: 'project-summary',
    type: 'project-summary',
    title: 'Project Summary',
    size: 'medium',
    position: { x: 0, y: 1 },
    visible: true,
  },
  {
    id: 'project-progress-chart',
    type: 'project-progress-chart',
    title: 'Project Progress Timeline',
    size: 'large',
    position: { x: 1, y: 1 },
    visible: true,
  },
  {
    id: 'milestone-timeline',
    type: 'milestone-timeline',
    title: 'Milestone Timeline',
    size: 'large',
    position: { x: 0, y: 2 },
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
    position: { x: 1, y: 0 },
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
    position: { x: 0, y: 3 },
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
  {
    id: 'recent-activity',
    type: 'recent-activity',
    title: 'Recent Activity',
    size: 'medium',
    position: { x: 0, y: 5 },
    visible: true,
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
  {
    id: 'recent-activity',
    type: 'recent-activity',
    title: 'Recent Activity',
    size: 'medium',
    position: { x: 0, y: 0 },
    visible: true,
    config: {
      maxItems: 10,
      filterByType: [],
      showAll: true
    }
  },
];

// Default themes
const defaultThemes: DashboardTheme[] = [
  {
    name: 'Default',
    colorScheme: 'default',
    density: 'standard',
    isDefault: true
  },
  {
    name: 'Professional',
    colorScheme: 'ocean',
    density: 'compact'
  },
  {
    name: 'Bold',
    colorScheme: 'sunset',
    density: 'standard'
  },
  {
    name: 'Minimal',
    colorScheme: 'monochrome',
    density: 'standard'
  },
  {
    name: 'Focus',
    colorScheme: 'forest',
    density: 'comfortable'
  }
];

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [widgets, setWidgets] = useState<WidgetConfig[]>([]);
  const [expandedWidgets, setExpandedWidgets] = useState<string[]>([]);
  const [currentTheme, setCurrentTheme] = useState<DashboardTheme>(defaultThemes[0]);
  const [availableThemes, setAvailableThemes] = useState<DashboardTheme[]>(defaultThemes);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);
  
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
    
    // Load saved theme settings
    const savedTheme = localStorage.getItem('dashboard-theme');
    if (savedTheme) {
      try {
        const themeData = JSON.parse(savedTheme);
        setCurrentTheme(themeData);
      } catch (error) {
        console.error('Failed to parse saved theme', error);
      }
    }
    
    // Load custom themes if any
    const savedThemes = localStorage.getItem('dashboard-custom-themes');
    if (savedThemes) {
      try {
        const customThemes = JSON.parse(savedThemes);
        setAvailableThemes([...defaultThemes, ...customThemes]);
      } catch (error) {
        console.error('Failed to parse custom themes', error);
      }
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
  
  const deleteSavedLayout = (layoutName: string) => {
    try {
      if (layoutName === 'Default') return; // Can't delete default layout
      
      const savedLayouts = localStorage.getItem('dashboard-layouts');
      if (!savedLayouts) return;
      
      const layouts = JSON.parse(savedLayouts);
      if (layouts[layoutName]) {
        delete layouts[layoutName];
        localStorage.setItem('dashboard-layouts', JSON.stringify(layouts));
      }
    } catch (error) {
      console.error('Failed to delete layout', error);
    }
  };
  
  // Theme-related methods
  const applyTheme = (themeName: string) => {
    const theme = availableThemes.find(t => t.name === themeName);
    if (!theme) return;
    
    setCurrentTheme(theme);
    localStorage.setItem('dashboard-theme', JSON.stringify(theme));
    
    // Apply theme classes to root element or implement CSS variables
    document.documentElement.dataset.theme = themeName.toLowerCase();
    document.documentElement.dataset.colorScheme = theme.colorScheme;
    document.documentElement.dataset.density = theme.density;
    
    console.log(`Applied theme: ${themeName}`);
  };
  
  const setDensity = (density: 'compact' | 'standard' | 'comfortable') => {
    const updatedTheme = { ...currentTheme, density };
    setCurrentTheme(updatedTheme);
    localStorage.setItem('dashboard-theme', JSON.stringify(updatedTheme));
    
    document.documentElement.dataset.density = density;
    console.log(`Applied density: ${density}`);
  };
  
  const setColorScheme = (colorScheme: string) => {
    const updatedTheme = { ...currentTheme, colorScheme };
    setCurrentTheme(updatedTheme);
    localStorage.setItem('dashboard-theme', JSON.stringify(updatedTheme));
    
    document.documentElement.dataset.colorScheme = colorScheme;
    console.log(`Applied color scheme: ${colorScheme}`);
  };
  
  // Apply theme when it changes
  useEffect(() => {
    if (currentTheme) {
      document.documentElement.dataset.theme = currentTheme.name.toLowerCase();
      document.documentElement.dataset.colorScheme = currentTheme.colorScheme;
      document.documentElement.dataset.density = currentTheme.density;
    }
  }, [currentTheme]);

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
        currentTheme,
        availableThemes,
        selectedProjectId,
        setSelectedProjectId,
        addWidget,
        removeWidget,
        updateWidgetPosition,
        updateWidgetConfig,
        expandWidget,
        collapseWidget,
        resetDashboard,
        saveCurrentLayout,
        loadSavedLayout,
        deleteSavedLayout,
        getSavedLayouts,
        applyTheme,
        setDensity,
        setColorScheme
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