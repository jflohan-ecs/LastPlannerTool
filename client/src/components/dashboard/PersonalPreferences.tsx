import React, { useState } from 'react';
import { 
  Card, 
  CardContent, 
  CardDescription, 
  CardHeader, 
  CardTitle 
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Slider } from '@/components/ui/slider';
import { 
  User, 
  Settings, 
  Check, 
  BellRing, 
  Eye, 
  Layout, 
  Moon, 
  Sun, 
  Laptop, 
  SlidersHorizontal,
  X
} from 'lucide-react';
import { useDashboard, DashboardTheme } from '@/contexts/DashboardContext';

interface UserPreference {
  theme: string;
  colorScheme: string;
  density: 'compact' | 'standard' | 'comfortable';
  refreshInterval: number;
  notificationsEnabled: boolean;
  autoRefreshEnabled: boolean;
  defaultExpanded: boolean;
  dateFormat: string;
  timeFormat: string;
  autoLoadLastLayout: boolean;
  lastUsedLayout?: string;
  defaultPrioritization: 'date' | 'priority' | 'status';
  defaultProjectId?: number;
}

interface PersonalPreferencesProps {
  onClose?: () => void;
}

export default function PersonalPreferences({ onClose }: PersonalPreferencesProps) {
  const { 
    currentTheme, 
    availableThemes, 
    applyTheme, 
    setDensity, 
    setColorScheme
  } = useDashboard();
  
  // Get preferences from localStorage or use defaults
  const storedPreferences = localStorage.getItem('dashboard-user-preferences');
  const initialPreferences: UserPreference = storedPreferences ? 
    JSON.parse(storedPreferences) : 
    {
      theme: currentTheme.name,
      colorScheme: currentTheme.colorScheme,
      density: currentTheme.density,
      refreshInterval: 30,
      notificationsEnabled: true,
      autoRefreshEnabled: true,
      defaultExpanded: false,
      dateFormat: 'dd/MM/yy',
      timeFormat: '24h',
      autoLoadLastLayout: true,
      defaultPrioritization: 'date',
      defaultProjectId: undefined
    };
  
  const [preferences, setPreferences] = useState<UserPreference>(initialPreferences);
  const [activeTab, setActiveTab] = useState('appearance');
  const [isDirty, setIsDirty] = useState(false);
  
  // Update preference and mark form as dirty
  const updatePreference = <K extends keyof UserPreference>(key: K, value: UserPreference[K]) => {
    setPreferences(prev => ({ ...prev, [key]: value }));
    setIsDirty(true);
  };
  
  // Save preferences
  const savePreferences = () => {
    localStorage.setItem('dashboard-user-preferences', JSON.stringify(preferences));
    
    // Apply theme changes
    applyTheme(preferences.theme);
    setDensity(preferences.density);
    setColorScheme(preferences.colorScheme);
    
    setIsDirty(false);
    
    // Show success message (or use a toast)
    alert('Preferences saved successfully');
    
    if (onClose) onClose();
  };
  
  // Reset to defaults
  const resetToDefaults = () => {
    if (window.confirm('Are you sure you want to reset all preferences to their default values?')) {
      const defaultPreferences: UserPreference = {
        theme: 'Default',
        colorScheme: 'default',
        density: 'standard',
        refreshInterval: 30,
        notificationsEnabled: true,
        autoRefreshEnabled: true,
        defaultExpanded: false,
        dateFormat: 'dd/MM/yy',
        timeFormat: '24h',
        autoLoadLastLayout: true,
        defaultPrioritization: 'date',
        defaultProjectId: undefined
      };
      
      setPreferences(defaultPreferences);
      setIsDirty(true);
    }
  };
  
  // Discard changes
  const discardChanges = () => {
    if (isDirty && window.confirm('You have unsaved changes. Are you sure you want to discard them?')) {
      // Reset to stored preferences
      if (storedPreferences) {
        setPreferences(JSON.parse(storedPreferences));
      }
      setIsDirty(false);
      
      if (onClose) onClose();
    } else if (!isDirty && onClose) {
      onClose();
    }
  };
  
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-lg font-semibold">Personal Preferences</CardTitle>
          <CardDescription>Customize your dashboard experience</CardDescription>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={discardChanges}>
            <X className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-4">
            <TabsTrigger value="appearance">
              <Eye className="h-4 w-4 mr-1" />
              Appearance
            </TabsTrigger>
            <TabsTrigger value="behavior">
              <SlidersHorizontal className="h-4 w-4 mr-1" />
              Behavior
            </TabsTrigger>
            <TabsTrigger value="format">
              <Layout className="h-4 w-4 mr-1" />
              Format
            </TabsTrigger>
          </TabsList>
          
          {/* Appearance Tab */}
          <TabsContent value="appearance" className="space-y-4">
            {/* Theme selector */}
            <div className="space-y-2">
              <Label>Theme</Label>
              <RadioGroup 
                value={preferences.theme} 
                onValueChange={(value) => updatePreference('theme', value)}
                className="grid grid-cols-3 gap-2"
              >
                {availableThemes.map((theme) => (
                  <div key={theme.name} className="relative">
                    <RadioGroupItem 
                      value={theme.name} 
                      id={`theme-${theme.name}`} 
                      className="sr-only"
                    />
                    <Label
                      htmlFor={`theme-${theme.name}`}
                      className={`flex flex-col items-center justify-between p-2 border rounded-md cursor-pointer hover:border-blue-400 ${
                        preferences.theme === theme.name ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between w-full mb-1">
                        <span className="text-xs font-medium">{theme.name}</span>
                        {preferences.theme === theme.name && (
                          <Check className="h-3 w-3 text-blue-500" />
                        )}
                      </div>
                      <div className="flex gap-1">
                        <div className="w-3 h-3 rounded-full bg-blue-500" />
                        <div className="w-3 h-3 rounded-full bg-green-500" />
                        <div className="w-3 h-3 rounded-full bg-orange-500" />
                      </div>
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            </div>
            
            {/* Color scheme selector */}
            <div className="space-y-2">
              <Label>Color Scheme</Label>
              <Select 
                value={preferences.colorScheme}
                onValueChange={(value) => updatePreference('colorScheme', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select color scheme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">Default</SelectItem>
                  <SelectItem value="blue">Blue</SelectItem>
                  <SelectItem value="green">Green</SelectItem>
                  <SelectItem value="orange">Orange</SelectItem>
                  <SelectItem value="purple">Purple</SelectItem>
                  <SelectItem value="monochrome">Monochrome</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Density selector */}
            <div className="space-y-2">
              <Label>Layout Density</Label>
              <RadioGroup 
                value={preferences.density} 
                onValueChange={(value: 'compact' | 'standard' | 'comfortable') => 
                  updatePreference('density', value)
                }
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="compact" id="density-compact" />
                  <Label htmlFor="density-compact">Compact</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="standard" id="density-standard" />
                  <Label htmlFor="density-standard">Standard</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="comfortable" id="density-comfortable" />
                  <Label htmlFor="density-comfortable">Comfortable</Label>
                </div>
              </RadioGroup>
            </div>
          </TabsContent>
          
          {/* Behavior Tab */}
          <TabsContent value="behavior" className="space-y-4">
            {/* Auto refresh */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto Refresh Widgets</Label>
                <p className="text-xs text-gray-500">
                  Automatically refresh widget data
                </p>
              </div>
              <Switch
                checked={preferences.autoRefreshEnabled}
                onCheckedChange={(checked) => updatePreference('autoRefreshEnabled', checked)}
              />
            </div>
            
            {/* Refresh interval (if auto refresh enabled) */}
            {preferences.autoRefreshEnabled && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Refresh Interval: {preferences.refreshInterval} seconds</Label>
                </div>
                <Slider
                  value={[preferences.refreshInterval]}
                  min={10}
                  max={300}
                  step={10}
                  onValueChange={(value) => updatePreference('refreshInterval', value[0])}
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>10s</span>
                  <span>30s</span>
                  <span>1m</span>
                  <span>2m</span>
                  <span>5m</span>
                </div>
              </div>
            )}
            
            {/* Notifications */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable Notifications</Label>
                <p className="text-xs text-gray-500">
                  Display notifications for alerts and updates
                </p>
              </div>
              <Switch
                checked={preferences.notificationsEnabled}
                onCheckedChange={(checked) => updatePreference('notificationsEnabled', checked)}
              />
            </div>
            
            {/* Auto-load last layout */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-load Last Used Layout</Label>
                <p className="text-xs text-gray-500">
                  Automatically load your most recently used layout
                </p>
              </div>
              <Switch
                checked={preferences.autoLoadLastLayout}
                onCheckedChange={(checked) => updatePreference('autoLoadLastLayout', checked)}
              />
            </div>
            
            {/* Default expanded */}
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Expanded Widgets by Default</Label>
                <p className="text-xs text-gray-500">
                  Widgets will be fully expanded by default
                </p>
              </div>
              <Switch
                checked={preferences.defaultExpanded}
                onCheckedChange={(checked) => updatePreference('defaultExpanded', checked)}
              />
            </div>
          </TabsContent>
          
          {/* Format Tab */}
          <TabsContent value="format" className="space-y-4">
            {/* Date format */}
            <div className="space-y-2">
              <Label>Date Format</Label>
              <Select
                value={preferences.dateFormat}
                onValueChange={(value) => updatePreference('dateFormat', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select date format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dd/MM/yy">DD/MM/YY (British) - 25/12/23</SelectItem>
                  <SelectItem value="MM/dd/yy">MM/DD/YY (American) - 12/25/23</SelectItem>
                  <SelectItem value="yy/MM/dd">YY/MM/DD (ISO) - 23/12/25</SelectItem>
                  <SelectItem value="dd-MMM-yy">DD-MMM-YY - 25-Dec-23</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {/* Time format */}
            <div className="space-y-2">
              <Label>Time Format</Label>
              <RadioGroup
                value={preferences.timeFormat}
                onValueChange={(value) => updatePreference('timeFormat', value)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="12h" id="time-12h" />
                  <Label htmlFor="time-12h">12-hour (2:30 PM)</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="24h" id="time-24h" />
                  <Label htmlFor="time-24h">24-hour (14:30)</Label>
                </div>
              </RadioGroup>
            </div>
            
            {/* Default prioritization */}
            <div className="space-y-2">
              <Label>Default Prioritization</Label>
              <Select
                value={preferences.defaultPrioritization}
                onValueChange={(value: 'date' | 'priority' | 'status') => 
                  updatePreference('defaultPrioritization', value)
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select prioritization" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="date">By Date</SelectItem>
                  <SelectItem value="priority">By Priority</SelectItem>
                  <SelectItem value="status">By Status</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>
        </Tabs>
        
        {/* Actions */}
        <div className="flex justify-between mt-6 pt-4 border-t">
          <Button
            variant="outline"
            onClick={resetToDefaults}
          >
            Reset to Defaults
          </Button>
          
          <div className="space-x-2">
            <Button
              variant="outline"
              onClick={discardChanges}
            >
              Cancel
            </Button>
            
            <Button
              onClick={savePreferences}
              disabled={!isDirty}
            >
              Save Preferences
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}