import { useState, useEffect, useCallback } from 'react';
import { useDashboard, WidgetConfig } from '@/contexts/DashboardContext';

/**
 * Custom hook for managing widget configurations
 */
export function useCustomWidgets() {
  const { 
    widgets, 
    addWidget, 
    removeWidget, 
    updateWidgetConfig, 
    resetDashboard 
  } = useDashboard();
  
  const [recentlyAddedWidgets, setRecentlyAddedWidgets] = useState<string[]>([]);
  const [userPreferences, setUserPreferences] = useState<{
    autoRefresh: boolean;
    refreshInterval: number;
    defaultProject?: number;
    colorScheme: string;
  }>({
    autoRefresh: true,
    refreshInterval: 30,
    colorScheme: 'default'
  });
  
  // Load user preferences from localStorage
  useEffect(() => {
    try {
      const storedPreferences = localStorage.getItem('dashboard-user-preferences');
      if (storedPreferences) {
        const preferences = JSON.parse(storedPreferences);
        setUserPreferences(prev => ({
          ...prev,
          autoRefresh: preferences.autoRefreshEnabled ?? prev.autoRefresh,
          refreshInterval: preferences.refreshInterval ?? prev.refreshInterval,
          defaultProject: preferences.defaultProjectId,
          colorScheme: preferences.colorScheme ?? prev.colorScheme
        }));
      }
    } catch (error) {
      console.error('Failed to load user preferences', error);
    }
  }, []);
  
  // Add a new widget with enhanced configuration
  const addEnhancedWidget = useCallback((widgetType: string, config?: Partial<WidgetConfig['config']>) => {
    // Call addWidget and generate a unique ID for the new widget
    const newWidgetId = `${widgetType}-${Date.now()}`;
    addWidget(widgetType);
    
    if (config) {
      // Apply user preferences to widget config
      const enhancedConfig = {
        ...config,
        projectId: config.projectId ?? userPreferences.defaultProject,
        autoRefresh: config.autoRefresh ?? userPreferences.autoRefresh,
        refreshInterval: config.refreshInterval ?? userPreferences.refreshInterval,
        colorScheme: config.colorScheme ?? userPreferences.colorScheme
      };
      
      updateWidgetConfig(newWidgetId, { config: enhancedConfig });
      
      // Mark as recently added for animation/highlighting
      setRecentlyAddedWidgets(prev => [...prev, newWidgetId]);
      setTimeout(() => {
        setRecentlyAddedWidgets(prev => prev.filter(id => id !== newWidgetId));
      }, 3000);
    }
    
    return newWidgetId;
  }, [addWidget, updateWidgetConfig, userPreferences]);
  
  // Update all widgets with user preferences
  const applyPreferencesToAllWidgets = useCallback(() => {
    widgets.forEach(widget => {
      if (!widget.config) return;
      
      // Only update if auto preferences are not explicitly set
      if (widget.config.autoRefreshConfigured === undefined) {
        updateWidgetConfig(widget.id, {
          config: {
            ...widget.config,
            autoRefresh: userPreferences.autoRefresh,
            refreshInterval: userPreferences.refreshInterval,
            colorScheme: userPreferences.colorScheme
          }
        });
      }
    });
  }, [widgets, updateWidgetConfig, userPreferences]);
  
  // Update user preferences
  const updateUserPreferences = useCallback((newPreferences: Partial<typeof userPreferences>) => {
    setUserPreferences(prev => {
      const updated = { ...prev, ...newPreferences };
      
      // Store in localStorage
      try {
        localStorage.setItem('dashboard-user-preferences', JSON.stringify(updated));
      } catch (error) {
        console.error('Failed to save user preferences', error);
      }
      
      return updated;
    });
  }, []);
  
  // Check if a widget was recently added (for animations)
  const isRecentlyAdded = useCallback((widgetId: string) => {
    return recentlyAddedWidgets.includes(widgetId);
  }, [recentlyAddedWidgets]);
  
  return {
    widgets,
    addWidget: addEnhancedWidget,
    removeWidget,
    updateWidgetConfig,
    resetDashboard,
    userPreferences,
    updateUserPreferences,
    applyPreferencesToAllWidgets,
    isRecentlyAdded
  };
}