import React, { useState, useRef, useEffect } from 'react';
import { Settings, Plus, Check, X, LayoutGrid, RotateCcw, Save, FolderOpen, Copy, Trash2, ShareIcon, Eye, User, Users, FileText } from 'lucide-react';
import { useDashboard, WidgetConfig } from '@/contexts/DashboardContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

interface DashboardCustomizerProps {
  onClose?: () => void;
}

export default function DashboardCustomizer({ onClose }: DashboardCustomizerProps) {
  const { 
    widgets, 
    availableWidgets, 
    addWidget, 
    removeWidget, 
    resetDashboard,
    saveCurrentLayout,
    loadSavedLayout,
    getSavedLayouts
  } = useDashboard();
  
  const [showWidgetSelector, setShowWidgetSelector] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [layoutName, setLayoutName] = useState('');
  const [activeTab, setActiveTab] = useState('widgets');
  const [savedLayouts, setSavedLayouts] = useState<string[]>([]);
  const [saveError, setSaveError] = useState('');
  
  // Load saved layouts
  React.useEffect(() => {
    setSavedLayouts(getSavedLayouts());
  }, [getSavedLayouts]);

  // Find available widgets that aren't already on the dashboard
  const getAvailableWidgetTypes = () => {
    const currentWidgetTypes = new Set(widgets.map(w => w.type));
    return availableWidgets.filter(w => !currentWidgetTypes.has(w.type));
  };

  const handleAddWidget = (widgetType: string) => {
    addWidget(widgetType);
    setShowWidgetSelector(false);
  };

  const handleResetDashboard = () => {
    if (confirmReset) {
      resetDashboard();
      setConfirmReset(false);
    } else {
      setConfirmReset(true);
    }
  };
  
  const handleSaveLayout = () => {
    if (!layoutName.trim()) {
      setSaveError('Please enter a layout name');
      return;
    }
    
    saveCurrentLayout(layoutName);
    setLayoutName('');
    setSavedLayouts(getSavedLayouts());
    setSaveError('');
  };
  
  const handleLoadLayout = (name: string) => {
    loadSavedLayout(name);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-4 w-full md:w-96">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-medium flex items-center">
          <LayoutGrid className="h-5 w-5 mr-2 text-blue-500" />
          Dashboard Customization
        </h3>
        {onClose && (
          <button 
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        )}
      </div>
      
      <Tabs 
        value={activeTab} 
        onValueChange={setActiveTab} 
        className="w-full"
      >
        <TabsList className="grid w-full grid-cols-3 mb-4">
          <TabsTrigger value="widgets">Widgets</TabsTrigger>
          <TabsTrigger value="layouts">Layouts</TabsTrigger>
          <TabsTrigger value="themes">Themes</TabsTrigger>
        </TabsList>
        
        <TabsContent value="widgets" className="space-y-6">
          {/* Current widgets section */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Current Widgets</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
              {widgets.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No widgets added yet</p>
              ) : (
                widgets.map(widget => (
                  <div 
                    key={widget.id}
                    className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-100"
                  >
                    <span className="text-sm">{widget.title}</span>
                    <button
                      onClick={() => removeWidget(widget.id)}
                      className="p-1 rounded hover:bg-gray-200 text-gray-500 hover:text-red-500"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Add widget section */}
          <div>
            {!showWidgetSelector ? (
              <button
                onClick={() => setShowWidgetSelector(true)}
                className="flex items-center justify-center w-full p-2 border border-dashed border-gray-300 rounded text-sm text-gray-600 hover:border-blue-400 hover:text-blue-500 transition-colors"
              >
                <Plus className="h-4 w-4 mr-1" />
                Add Widget
              </button>
            ) : (
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700 mb-1">Add Widget</h4>
                <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-2">
                  {getAvailableWidgetTypes().length === 0 ? (
                    <p className="text-sm text-gray-500 italic">No more widgets available</p>
                  ) : (
                    getAvailableWidgetTypes().map(widget => (
                      <button
                        key={widget.type}
                        onClick={() => handleAddWidget(widget.type)}
                        className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-100 hover:border-blue-400 hover:bg-blue-50 text-left"
                      >
                        <span className="text-sm">{widget.title}</span>
                        <Plus className="h-4 w-4 text-gray-500" />
                      </button>
                    ))
                  )}
                </div>
                <button
                  onClick={() => setShowWidgetSelector(false)}
                  className="text-sm text-gray-500 hover:text-gray-700 mt-1"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>

          {/* Reset dashboard button */}
          <div className="pt-2 border-t border-gray-100">
            <button
              onClick={handleResetDashboard}
              className={`flex items-center justify-center w-full p-2 rounded text-sm 
                ${confirmReset 
                  ? 'bg-red-500 text-white hover:bg-red-600' 
                  : 'border border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-500'
                } transition-colors`}
            >
              {confirmReset ? (
                <>
                  <Check className="h-4 w-4 mr-1" />
                  Confirm Reset
                </>
              ) : (
                <>
                  <RotateCcw className="h-4 w-4 mr-1" />
                  Reset Dashboard
                </>
              )}
            </button>
          </div>
        </TabsContent>
        
        <TabsContent value="layouts" className="space-y-6">
          {/* Save current layout section */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Save Current Layout</h4>
            <div className="space-y-2">
              <div className="flex gap-2">
                <Input
                  placeholder="Layout name"
                  value={layoutName}
                  onChange={(e) => {
                    setLayoutName(e.target.value);
                    if (e.target.value.trim()) setSaveError('');
                  }}
                  className="flex-1"
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={handleSaveLayout}
                  disabled={!layoutName.trim()}
                >
                  <Save className="h-4 w-4 mr-1" />
                  Save
                </Button>
              </div>
              {saveError && <p className="text-xs text-red-500">{saveError}</p>}
            </div>
          </div>
          
          {/* Saved layouts section */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Saved Layouts</h4>
            <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
              {savedLayouts.length === 0 ? (
                <p className="text-sm text-gray-500 italic">No saved layouts</p>
              ) : (
                savedLayouts.map(name => (
                  <div 
                    key={name}
                    className="flex items-center justify-between p-2 rounded bg-gray-50 border border-gray-100"
                  >
                    <div className="flex items-center">
                      <span className="text-sm">{name}</span>
                      
                      {name === 'Default' && (
                        <Badge variant="outline" className="ml-2 bg-blue-50 text-blue-600 text-xs">Default</Badge>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleLoadLayout(name)}
                              className="h-8 w-8 p-0"
                            >
                              <FolderOpen className="h-4 w-4" />
                              <span className="sr-only">Load</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Load layout</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                // Copy layout name to clipboard (implementation to be added)
                                navigator.clipboard.writeText(name);
                              }}
                              className="h-8 w-8 p-0"
                            >
                              <Copy className="h-4 w-4" />
                              <span className="sr-only">Share</span>
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p>Copy layout name</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      
                      {name !== 'Default' && (
                        <TooltipProvider>
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => {
                                  // Delete layout implementation
                                  if (window.confirm(`Are you sure you want to delete the layout "${name}"?`)) {
                                    // Implementation will be added
                                  }
                                }}
                                className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="h-4 w-4" />
                                <span className="sr-only">Delete</span>
                              </Button>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Delete layout</p>
                            </TooltipContent>
                          </Tooltip>
                        </TooltipProvider>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          {/* Return to widget tab button */}
          <div className="pt-2 border-t border-gray-100">
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setActiveTab('widgets')}
            >
              <LayoutGrid className="h-4 w-4 mr-1" />
              Manage Widgets
            </Button>
          </div>
        </TabsContent>
        
        <TabsContent value="themes" className="space-y-6">
          {/* Dashboard themes section */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Dashboard Themes</h4>
            <div className="grid grid-cols-2 gap-2">
              {['Default', 'Professional', 'Bold', 'Minimal', 'Focus'].map(theme => (
                <div 
                  key={theme}
                  className={`p-3 rounded-md border cursor-pointer transition-all hover:border-blue-400 hover:shadow-sm ${theme === 'Default' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
                  onClick={() => {
                    // Theme application logic will be added
                    console.log(`Applying theme: ${theme}`);
                  }}
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-medium text-sm">{theme}</span>
                    {theme === 'Default' && <Check className="h-4 w-4 text-blue-500" />}
                  </div>
                  <div className="flex gap-1">
                    {['#3b82f6', '#10b981', '#f97316', '#8b5cf6', '#f43f5e'].map((color, index) => (
                      <div 
                        key={color}
                        className="w-4 h-4 rounded-full" 
                        style={{ 
                          backgroundColor: color,
                          opacity: theme === 'Minimal' ? 0.7 : 1,
                        }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Color schemes section */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Color Scheme</h4>
            <div className="grid grid-cols-3 gap-2">
              {[
                { name: 'Default', colors: ['#3b82f6', '#10b981', '#f97316', '#8b5cf6'] },
                { name: 'Ocean', colors: ['#0ea5e9', '#0891b2', '#0e7490', '#155e75'] },
                { name: 'Forest', colors: ['#16a34a', '#15803d', '#166534', '#14532d'] },
                { name: 'Sunset', colors: ['#f97316', '#ea580c', '#c2410c', '#9a3412'] },
                { name: 'Lavender', colors: ['#8b5cf6', '#7c3aed', '#6d28d9', '#5b21b6'] },
                { name: 'Monochrome', colors: ['#1e293b', '#334155', '#475569', '#64748b'] }
              ].map(scheme => (
                <div 
                  key={scheme.name}
                  className={`p-2 rounded-md border cursor-pointer transition-all hover:border-blue-400 hover:shadow-sm ${scheme.name === 'Default' ? 'border-blue-500' : 'border-gray-200'}`}
                  onClick={() => {
                    // Color scheme application logic will be added
                    console.log(`Applying scheme: ${scheme.name}`);
                  }}
                >
                  <span className="text-xs font-medium block mb-1 text-center">{scheme.name}</span>
                  <div className="flex gap-0.5 justify-center">
                    {scheme.colors.map(color => (
                      <div 
                        key={color}
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Density options */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Dashboard Density</h4>
            <div className="flex gap-2">
              {['Compact', 'Standard', 'Comfortable'].map(density => (
                <button
                  key={density}
                  className={`px-3 py-2 rounded text-sm ${density === 'Standard' ? 'bg-blue-100 border-blue-200 text-blue-700' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'} border`}
                  onClick={() => {
                    // Density application logic will be added
                    console.log(`Applying density: ${density}`);
                  }}
                >
                  {density}
                </button>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}