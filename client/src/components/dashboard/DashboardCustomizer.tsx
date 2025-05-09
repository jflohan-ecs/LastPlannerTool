import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
  SheetFooter,
} from '@/components/ui/sheet';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  useDashboard, 
  DashboardWidget, 
  WIDGET_TYPES 
} from '@/contexts/DashboardContext';
import { ChevronRight, Plus, LayoutDashboard, RotateCcw } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

interface WidgetCatalogItemProps {
  widget: DashboardWidget;
  onAdd: (type: string) => void;
}

function WidgetCatalogItem({ widget, onAdd }: WidgetCatalogItemProps) {
  return (
    <div className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50 transition-colors">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center">
          <LayoutDashboard className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-medium">{widget.title}</h3>
          <p className="text-xs text-muted-foreground">
            {widget.width}x{widget.height} size
          </p>
        </div>
      </div>
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={() => onAdd(widget.type)}
      >
        <Plus className="h-4 w-4 mr-1" />
        Add
      </Button>
    </div>
  );
}

interface ActiveWidgetItemProps {
  widget: DashboardWidget;
  onToggleVisibility: (id: string) => void;
}

function ActiveWidgetItem({ widget, onToggleVisibility }: ActiveWidgetItemProps) {
  return (
    <div className="flex items-center justify-between p-3 border rounded-md hover:bg-muted/50 transition-colors">
      <div className="flex items-center space-x-3">
        <div className="w-10 h-10 bg-primary/10 rounded-md flex items-center justify-center">
          <LayoutDashboard className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h3 className="font-medium">{widget.title}</h3>
          <p className="text-xs text-muted-foreground">
            {widget.width}x{widget.height} size
          </p>
        </div>
      </div>
      <div className="flex items-center space-x-2">
        <Switch 
          id={`visible-${widget.id}`}
          checked={widget.visible}
          onCheckedChange={() => onToggleVisibility(widget.id)}
        />
        <Label htmlFor={`visible-${widget.id}`}>
          {widget.visible ? 'Visible' : 'Hidden'}
        </Label>
      </div>
    </div>
  );
}

export default function DashboardCustomizer() {
  const { 
    widgets, 
    availableWidgets, 
    addWidget, 
    toggleWidgetVisibility,
    resetDashboard,
    isEditMode,
    setEditMode
  } = useDashboard();
  const [confirmReset, setConfirmReset] = useState(false);
  
  const handleAddWidget = (type: string) => {
    addWidget(type);
    toast({
      title: "Widget added",
      description: "New widget has been added to your dashboard",
    });
  };

  const handleResetDashboard = () => {
    resetDashboard();
    setConfirmReset(false);
    toast({
      title: "Dashboard reset",
      description: "Your dashboard has been reset to the default layout",
    });
  };

  const toggleEditMode = () => {
    setEditMode(!isEditMode);
    if (!isEditMode) {
      toast({
        title: "Edit mode enabled",
        description: "You can now drag widgets to rearrange them",
      });
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <Button
        variant={isEditMode ? "default" : "outline"}
        onClick={toggleEditMode}
        size="sm"
      >
        {isEditMode ? "Done Editing" : "Customize Dashboard"}
      </Button>

      {isEditMode && (
        <>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="sm">
                Manage Widgets
                <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </SheetTrigger>
            <SheetContent className="sm:max-w-md">
              <SheetHeader>
                <SheetTitle>Dashboard Widgets</SheetTitle>
                <SheetDescription>
                  Customize your dashboard by adding, removing, or rearranging widgets.
                </SheetDescription>
              </SheetHeader>
              
              <Tabs defaultValue="active" className="mt-6">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="active">Active Widgets</TabsTrigger>
                  <TabsTrigger value="add">Add Widgets</TabsTrigger>
                </TabsList>
                
                <TabsContent value="active" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    {widgets.map(widget => (
                      <ActiveWidgetItem 
                        key={widget.id}
                        widget={widget}
                        onToggleVisibility={toggleWidgetVisibility}
                      />
                    ))}
                  </div>
                </TabsContent>
                
                <TabsContent value="add" className="space-y-4 mt-4">
                  <div className="space-y-2">
                    {availableWidgets.map(widget => (
                      <WidgetCatalogItem 
                        key={widget.id}
                        widget={widget}
                        onAdd={handleAddWidget}
                      />
                    ))}
                  </div>
                </TabsContent>
              </Tabs>
              
              <Separator className="my-4" />
              
              <div className="text-center">
                <Dialog open={confirmReset} onOpenChange={setConfirmReset}>
                  <DialogTrigger asChild>
                    <Button variant="outline" className="w-full">
                      <RotateCcw className="mr-2 h-4 w-4" />
                      Reset to Default Layout
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Reset Dashboard</DialogTitle>
                      <DialogDescription>
                        This will reset your dashboard to the default layout. All customizations will be lost.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter className="mt-4">
                      <Button variant="outline" onClick={() => setConfirmReset(false)}>Cancel</Button>
                      <Button variant="destructive" onClick={handleResetDashboard}>Reset Dashboard</Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              </div>
              
              <SheetFooter className="mt-4">
                <Button variant="outline" onClick={() => setEditMode(false)}>Done</Button>
              </SheetFooter>
            </SheetContent>
          </Sheet>
        </>
      )}
    </div>
  );
}