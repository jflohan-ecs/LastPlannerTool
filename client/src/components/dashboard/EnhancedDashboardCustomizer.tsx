import React, { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  LayoutGrid, 
  User, 
  Palette, 
  Settings, 
  X, 
  PanelRight,
  Layers
} from 'lucide-react';
import WidgetManager from './WidgetManager';
import PersonalPreferences from './PersonalPreferences';
import DashboardLayouts from './DashboardLayouts';

interface EnhancedDashboardCustomizerProps {
  onClose?: () => void;
}

export default function EnhancedDashboardCustomizer({ onClose }: EnhancedDashboardCustomizerProps) {
  const [activeTab, setActiveTab] = useState<string>('widgets');
  
  return (
    <div className="bg-white rounded-lg w-full max-w-[800px] mx-auto">
      <div className="sticky top-0 z-10 bg-white p-4 border-b rounded-t-lg shadow-sm">
        <div className="flex justify-between items-center">
          <h2 className="text-lg font-medium flex items-center">
            <Settings className="h-5 w-5 mr-2 text-blue-500" />
            Dashboard Customization
          </h2>
          {onClose && (
            <button 
              onClick={onClose}
              className="p-1 rounded-full hover:bg-gray-100"
              aria-label="Close customizer"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          )}
        </div>
        
        <Tabs 
          value={activeTab} 
          onValueChange={setActiveTab} 
          className="w-full mt-4"
        >
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="widgets" className="flex items-center">
              <LayoutGrid className="h-4 w-4 mr-2" />
              <span>Widgets</span>
            </TabsTrigger>
            <TabsTrigger value="layouts" className="flex items-center">
              <Layers className="h-4 w-4 mr-2" />
              <span>Layouts</span>
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center">
              <User className="h-4 w-4 mr-2" />
              <span>Preferences</span>
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="widgets" className="p-1">
            <WidgetManager onClose={onClose} />
          </TabsContent>
          
          <TabsContent value="layouts" className="p-1">
            <DashboardLayouts onClose={onClose} />
          </TabsContent>
          
          <TabsContent value="preferences" className="p-1">
            <PersonalPreferences onClose={onClose} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}