import React, { useState, useRef } from 'react';
import { Settings, Plus, Check, X, LayoutGrid, RotateCcw, Save, FolderOpen } from 'lucide-react';
import { useDashboard, WidgetConfig } from '@/contexts/DashboardContext';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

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
        <TabsList className="grid w-full grid-cols-2 mb-4">
          <TabsTrigger value="widgets">Widgets</TabsTrigger>
          <TabsTrigger value="layouts">Layouts</TabsTrigger>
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
                    <span className="text-sm">{name}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLoadLayout(name)}
                      className="h-8 px-2 text-xs"
                    >
                      <FolderOpen className="h-3 w-3 mr-1" />
                      Load
                    </Button>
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
      </Tabs>
    </div>
  );
}