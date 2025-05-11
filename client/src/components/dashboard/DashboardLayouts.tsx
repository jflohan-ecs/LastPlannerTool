import React, { useState, useEffect } from 'react';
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
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Layout, 
  Save, 
  FolderOpen, 
  Copy, 
  Trash2, 
  X, 
  Plus, 
  Check, 
  LayoutGrid, 
  ClipboardCheck,
  AlertCircle,
  Table,
  Columns
} from 'lucide-react';
import { useDashboard } from '@/contexts/DashboardContext';
import { useToast } from '@/hooks/use-toast';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';

interface LayoutTemplateCardProps {
  name: string;
  description: string;
  icon: React.ReactNode;
  onSelect: () => void;
}

function LayoutTemplateCard({ name, description, icon, onSelect }: LayoutTemplateCardProps) {
  return (
    <Card 
      className="border border-gray-200 hover:border-blue-400 hover:shadow-sm cursor-pointer transition-all"
      onClick={onSelect}
    >
      <CardContent className="p-4 flex items-start space-x-4">
        <div className="bg-blue-50 p-2 rounded-full">
          {icon}
        </div>
        <div className="space-y-1">
          <h4 className="font-medium text-sm">{name}</h4>
          <p className="text-xs text-gray-500">{description}</p>
        </div>
      </CardContent>
    </Card>
  );
}

interface DashboardLayoutsProps {
  onClose?: () => void;
}

export default function DashboardLayouts({ onClose }: DashboardLayoutsProps) {
  const { 
    resetDashboard, 
    saveCurrentLayout, 
    loadSavedLayout, 
    deleteSavedLayout, 
    getSavedLayouts 
  } = useDashboard();
  
  const { toast } = useToast();
  const [savedLayouts, setSavedLayouts] = useState<string[]>([]);
  const [layoutName, setLayoutName] = useState('');
  const [saveError, setSaveError] = useState('');
  const [showTemplates, setShowTemplates] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showImportDialog, setShowImportDialog] = useState(false);
  const [exportData, setExportData] = useState('');
  const [importData, setImportData] = useState('');
  const [confirmDeleteLayout, setConfirmDeleteLayout] = useState<string | null>(null);
  
  // Templates for different dashboard layouts
  const layoutTemplates = [
    {
      name: 'Project Management Focus',
      description: 'Emphasizes project timelines, milestones, and tasks',
      icon: <LayoutGrid className="h-6 w-6 text-blue-500" />,
      apply: () => {
        resetDashboard();
        // Here we would configure the dashboard with specific widgets
        // For now, we'll just use the default reset
        toast({
          title: 'Project Management Layout Applied',
          description: 'Your dashboard has been configured for project management.'
        });
      }
    },
    {
      name: 'Weekly Planning View',
      description: 'Optimized for weekly commitment planning',
      icon: <ClipboardCheck className="h-6 w-6 text-green-500" />,
      apply: () => {
        resetDashboard();
        // Here we would configure the dashboard with specific widgets
        toast({
          title: 'Weekly Planning Layout Applied',
          description: 'Your dashboard has been configured for weekly planning.'
        });
      }
    },
    {
      name: 'Constraints Tracking',
      description: 'Focus on identifying and resolving project constraints',
      icon: <AlertCircle className="h-6 w-6 text-orange-500" />,
      apply: () => {
        resetDashboard();
        // Here we would configure the dashboard with specific widgets
        toast({
          title: 'Constraints Tracking Layout Applied',
          description: 'Your dashboard has been configured for constraints tracking.'
        });
      }
    },
    {
      name: 'Performance Metrics',
      description: 'Analytics-focused view for tracking team performance',
      icon: <Table className="h-6 w-6 text-purple-500" />,
      apply: () => {
        resetDashboard();
        // Here we would configure the dashboard with specific widgets
        toast({
          title: 'Performance Metrics Layout Applied',
          description: 'Your dashboard has been configured for performance analytics.'
        });
      }
    },
    {
      name: 'Mobile Optimized',
      description: 'Simple, focused layout for mobile devices',
      icon: <Columns className="h-6 w-6 text-blue-500" />,
      apply: () => {
        resetDashboard();
        // Here we would configure the dashboard with specific widgets
        toast({
          title: 'Mobile Optimized Layout Applied',
          description: 'Your dashboard has been configured for mobile use.'
        });
      }
    }
  ];
  
  // Load saved layouts
  useEffect(() => {
    setSavedLayouts(getSavedLayouts());
  }, [getSavedLayouts]);
  
  // Handle saving a layout
  const handleSaveLayout = () => {
    if (!layoutName.trim()) {
      setSaveError('Please enter a layout name');
      return;
    }
    
    if (savedLayouts.includes(layoutName) && 
        !window.confirm(`A layout with the name "${layoutName}" already exists. Do you want to overwrite it?`)) {
      return;
    }
    
    saveCurrentLayout(layoutName);
    setLayoutName('');
    setSavedLayouts(getSavedLayouts());
    setSaveError('');
    
    toast({
      title: 'Layout Saved',
      description: `Your layout "${layoutName}" has been saved.`
    });
  };
  
  // Handle loading a layout
  const handleLoadLayout = (name: string) => {
    loadSavedLayout(name);
    
    toast({
      title: 'Layout Loaded',
      description: `The "${name}" layout has been loaded.`
    });
    
    if (onClose) onClose();
  };
  
  // Handle deleting a layout
  const handleDeleteLayout = (name: string) => {
    setConfirmDeleteLayout(name);
  };
  
  const confirmDelete = () => {
    if (confirmDeleteLayout) {
      deleteSavedLayout(confirmDeleteLayout);
      setSavedLayouts(getSavedLayouts());
      
      toast({
        title: 'Layout Deleted',
        description: `The "${confirmDeleteLayout}" layout has been deleted.`
      });
      
      setConfirmDeleteLayout(null);
    }
  };
  
  // Handle exporting layouts
  const handleExportLayouts = () => {
    try {
      const layouts = localStorage.getItem('dashboard-layouts');
      if (layouts) {
        setExportData(layouts);
        setShowExportDialog(true);
      } else {
        toast({
          title: 'No Layouts Found',
          description: 'There are no saved layouts to export.',
          variant: 'destructive'
        });
      }
    } catch (error) {
      toast({
        title: 'Export Failed',
        description: 'Failed to export layouts. Please try again.',
        variant: 'destructive'
      });
    }
  };
  
  // Handle copying export data to clipboard
  const handleCopyExport = () => {
    navigator.clipboard.writeText(exportData);
    toast({
      title: 'Copied to Clipboard',
      description: 'Layout configuration has been copied to your clipboard.'
    });
  };
  
  // Handle importing layouts
  const handleImportLayouts = () => {
    try {
      if (!importData.trim()) {
        toast({
          title: 'Import Failed',
          description: 'Please paste a valid layout configuration.',
          variant: 'destructive'
        });
        return;
      }
      
      const parsed = JSON.parse(importData);
      
      // Simple validation to ensure it's a layout object
      if (typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Invalid layout format');
      }
      
      // Save the imported layouts
      localStorage.setItem('dashboard-layouts', importData);
      setSavedLayouts(getSavedLayouts());
      
      toast({
        title: 'Layouts Imported',
        description: 'Your layouts have been imported successfully.'
      });
      
      setShowImportDialog(false);
      setImportData('');
    } catch (error) {
      toast({
        title: 'Import Failed',
        description: 'The provided configuration is not valid. Please check and try again.',
        variant: 'destructive'
      });
    }
  };
  
  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle className="text-lg font-semibold">Dashboard Layouts</CardTitle>
          <CardDescription>Save and load different dashboard configurations</CardDescription>
        </div>
        {onClose && (
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        )}
      </CardHeader>
      
      <CardContent className="space-y-6">
        {/* Layout templates */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <Label className="text-sm font-medium text-gray-700">Layout Templates</Label>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setShowTemplates(!showTemplates)}
            >
              {showTemplates ? 'Hide Templates' : 'Browse Templates'}
            </Button>
          </div>
          
          {showTemplates && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
              {layoutTemplates.map((template) => (
                <LayoutTemplateCard
                  key={template.name}
                  name={template.name}
                  description={template.description}
                  icon={template.icon}
                  onSelect={template.apply}
                />
              ))}
            </div>
          )}
        </div>
        
        <Separator />
        
        {/* Save current layout */}
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2 block">Save Current Layout</Label>
          <div className="flex space-x-2">
            <Input
              placeholder="Enter layout name"
              value={layoutName}
              onChange={(e) => {
                setLayoutName(e.target.value);
                if (e.target.value) setSaveError('');
              }}
              className="flex-1"
            />
            <Button 
              onClick={handleSaveLayout}
              disabled={!layoutName.trim()}
            >
              <Save className="h-4 w-4 mr-2" />
              Save
            </Button>
          </div>
          {saveError && <p className="text-xs text-red-500 mt-1">{saveError}</p>}
        </div>
        
        <Separator />
        
        {/* Saved layouts list */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <Label className="text-sm font-medium text-gray-700">Saved Layouts</Label>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowImportDialog(true)}
              >
                Import
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleExportLayouts}
                disabled={savedLayouts.length === 0}
              >
                Export
              </Button>
            </div>
          </div>
          
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {savedLayouts.length === 0 ? (
              <div className="text-center py-6 text-gray-500">
                <Layout className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No saved layouts yet</p>
                <p className="text-xs mt-1">Save your current layout to see it here</p>
              </div>
            ) : (
              savedLayouts.map((name) => (
                <div
                  key={name}
                  className="flex items-center justify-between p-3 border rounded-md hover:border-blue-100 hover:bg-blue-50/50"
                >
                  <div className="flex items-center space-x-2">
                    <Layout className="h-4 w-4 text-gray-400" />
                    <span className="font-medium text-sm">{name}</span>
                    {name === 'Default' && (
                      <Badge variant="outline" className="ml-1 bg-blue-50 text-blue-600 text-xs">Default</Badge>
                    )}
                  </div>
                  
                  <div className="flex space-x-1">
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 w-8 p-0"
                            onClick={() => handleLoadLayout(name)}
                          >
                            <FolderOpen className="h-4 w-4 text-gray-500" />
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
                            className="h-8 w-8 p-0"
                            onClick={() => {
                              navigator.clipboard.writeText(name);
                              toast({
                                title: 'Copied',
                                description: `Layout name "${name}" copied to clipboard.`,
                              });
                            }}
                          >
                            <Copy className="h-4 w-4 text-gray-500" />
                            <span className="sr-only">Copy</span>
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
                              className="h-8 w-8 p-0 text-red-500 hover:text-red-600 hover:bg-red-50"
                              onClick={() => handleDeleteLayout(name)}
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
      </CardContent>
      
      {/* Export dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Layouts</DialogTitle>
            <DialogDescription>
              Copy this configuration to import on another device or to backup your layouts.
            </DialogDescription>
          </DialogHeader>
          <div className="my-2">
            <Label htmlFor="export-data">Configuration Data</Label>
            <div className="mt-1 relative">
              <Input
                id="export-data"
                value={exportData}
                readOnly
                className="pr-10 font-mono text-xs h-24"
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute right-1 top-1"
                onClick={handleCopyExport}
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => setShowExportDialog(false)}
            >
              Done
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Import dialog */}
      <Dialog open={showImportDialog} onOpenChange={setShowImportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Import Layouts</DialogTitle>
            <DialogDescription>
              Paste a layout configuration to import it.
            </DialogDescription>
          </DialogHeader>
          <div className="my-2">
            <Label htmlFor="import-data">Configuration Data</Label>
            <Input
              id="import-data"
              value={importData}
              onChange={(e) => setImportData(e.target.value)}
              className="mt-1 font-mono text-xs h-24"
              placeholder='Paste configuration here...'
            />
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowImportDialog(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={handleImportLayouts}
              disabled={!importData.trim()}
            >
              Import
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Delete confirmation dialog */}
      <Dialog open={!!confirmDeleteLayout} onOpenChange={(open) => !open && setConfirmDeleteLayout(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Layout</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the "{confirmDeleteLayout}" layout? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setConfirmDeleteLayout(null)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Card>
  );
}