import React, { forwardRef, useState, useEffect } from 'react';
import { WidgetConfig } from '@/contexts/DashboardContext';
import CustomizableWidget from '@/components/dashboard/CustomizableWidget';
import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface WidgetDataOptions<T> {
  url?: string;
  queryKey?: string[];
  defaultData?: T;
  transformResponse?: (data: any) => T;
  refreshInterval?: number;
  enabled?: boolean;
  projectId?: number;
  timeRange?: string;
  filter?: Record<string, any>;
}

interface WidgetComponentProps<T> {
  data: T;
  isLoading: boolean;
  error: Error | null;
  widgetConfig?: WidgetConfig;
  refresh: () => void;
  projectId?: number;
  filter?: Record<string, any>;
  timeRange?: string;
  className?: string;
}

/**
 * A utility function to create a reusable dashboard widget
 */
export function createCustomWidget<T = any>({
  widgetName,
  defaultTitle,
  description,
  renderContent,
  renderFooter,
  renderEmptyState,
  dataOptions,
}: {
  widgetName: string;
  defaultTitle: string;
  description?: string;
  renderContent: (props: WidgetComponentProps<T>) => React.ReactNode;
  renderFooter?: (props: WidgetComponentProps<T>) => React.ReactNode;
  renderEmptyState?: (props: { refresh: () => void }) => React.ReactNode;
  dataOptions?: WidgetDataOptions<T>;
}) {
  
  // Create a widget component with customization capabilities
  const Widget = forwardRef<HTMLDivElement, {
    id: string;
    widgetConfig?: WidgetConfig;
    className?: string;
    dragHandle?: React.RefObject<HTMLDivElement>;
  }>(({ id, widgetConfig, className, dragHandle }, ref) => {
    // Extract configuration from widget config
    const projectId = widgetConfig?.config?.projectId;
    const refreshInterval = widgetConfig?.config?.refreshInterval || dataOptions?.refreshInterval || 0;
    const timeRange = widgetConfig?.config?.timeRange || dataOptions?.timeRange || 'month';
    const filter = widgetConfig?.config?.filter || dataOptions?.filter || {};
    
    // Build query key with widget-specific parameters
    const queryKey = dataOptions?.queryKey || 
      (dataOptions?.url ? [`${dataOptions.url}${projectId ? `?projectId=${projectId}` : ''}`] : []);
    
    // Only add additional parameters to queryKey if they exist and dataOptions.url is defined
    if (projectId && queryKey.length > 0 && !queryKey[0].includes('projectId')) {
      queryKey.push(`projectId=${projectId}`);
    }
    
    if (timeRange && queryKey.length > 0) {
      queryKey.push(`timeRange=${timeRange}`);
    }
    
    if (Object.keys(filter).length > 0 && queryKey.length > 0) {
      Object.entries(filter).forEach(([key, value]) => {
        queryKey.push(`${key}=${value}`);
      });
    }
    
    // Data fetching with React Query
    const {
      data,
      isLoading,
      error,
      refetch
    } = useQuery({
      queryKey,
      queryFn: dataOptions?.url ? 
        () => {
          let url = dataOptions.url || '';
          
          // Add query parameters
          const params = new URLSearchParams();
          if (projectId) params.append('projectId', projectId.toString());
          if (timeRange) params.append('timeRange', timeRange);
          
          // Add any additional filters
          if (Object.keys(filter).length > 0) {
            Object.entries(filter).forEach(([key, value]) => {
              params.append(key, String(value));
            });
          }
          
          const queryString = params.toString();
          if (queryString) {
            url += url.includes('?') ? `&${queryString}` : `?${queryString}`;
          }
          
          return apiRequest('GET', url).then(res => res.json());
        } : 
        undefined,
      select: dataOptions?.transformResponse,
      initialData: dataOptions?.defaultData,
      refetchInterval: refreshInterval > 0 ? refreshInterval * 1000 : false,
      enabled: dataOptions?.enabled !== false && !!dataOptions?.url
    });
    
    // Function to manually refresh data
    const refresh = () => {
      if (refetch) refetch();
    };
    
    // Check if data is empty
    const isEmpty = Array.isArray(data) ? data.length === 0 : !data;
    
    // Widget content
    const content = isEmpty && renderEmptyState ? 
      renderEmptyState({ refresh }) : 
      renderContent({ 
        data, 
        isLoading, 
        error, 
        widgetConfig, 
        refresh, 
        projectId, 
        filter, 
        timeRange,
        className
      });
    
    // Optional footer
    const footer = renderFooter ? 
      renderFooter({ 
        data, 
        isLoading, 
        error, 
        widgetConfig, 
        refresh, 
        projectId, 
        filter, 
        timeRange,
        className
      }) : 
      undefined;
    
    return (
      <div ref={ref} className={className}>
        <CustomizableWidget
          id={id}
          title={widgetConfig?.title || defaultTitle}
          description={description}
          dragHandle={dragHandle}
          widgetConfig={widgetConfig}
          isLoading={isLoading}
          loadingText={`Loading ${defaultTitle.toLowerCase()}...`}
          autoRefresh={refreshInterval > 0}
          refreshInterval={refreshInterval}
          onRefresh={refresh}
          footer={footer}
        >
          {content}
        </CustomizableWidget>
      </div>
    );
  });
  
  Widget.displayName = widgetName;
  
  return Widget;
}

/**
 * Example usage:
 * 
 * const ProjectSummaryWidget = createCustomWidget({
 *   widgetName: 'ProjectSummaryWidget',
 *   defaultTitle: 'Project Summary',
 *   description: 'Overview of project status and progress',
 *   dataOptions: {
 *     url: '/api/projects/summary',
 *     refreshInterval: 30,
 *   },
 *   renderContent: ({ data, isLoading }) => (
 *     <div>
 *       {data && <ProjectSummaryContent data={data} />}
 *     </div>
 *   ),
 *   renderEmptyState: ({ refresh }) => (
 *     <div className="text-center p-4">
 *       <p>No project data available</p>
 *       <button onClick={refresh}>Refresh</button>
 *     </div>
 *   )
 * });
 */