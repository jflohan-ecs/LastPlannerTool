import { useState } from "react";
import DashboardGrid from "@/components/dashboard/DashboardGrid";
import DashboardCustomizer from "@/components/dashboard/DashboardCustomizer";
import { DashboardProvider } from "@/contexts/DashboardContext";
import { LayoutGrid, Settings } from "lucide-react";

export default function Dashboard() {
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const toggleCustomizer = () => {
    setShowCustomizer(!showCustomizer);
  };

  const toggleEditMode = () => {
    setEditMode(!editMode);
    if (showCustomizer && !editMode) {
      setShowCustomizer(false);
    }
  };

  return (
    <DashboardProvider>
      <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">Project Dashboard</h1>
          <p className="text-gray-600">Overview of your current project status and metrics</p>
        </div>
        
        <div className="flex gap-3">
          <button
            onClick={toggleEditMode}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium
              ${editMode 
                ? 'bg-blue-100 text-blue-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            <LayoutGrid className="h-4 w-4" />
            {editMode ? 'Done Editing' : 'Edit Layout'}
          </button>
          
          <button
            onClick={toggleCustomizer}
            className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium
              ${showCustomizer 
                ? 'bg-blue-100 text-blue-700' 
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            <Settings className="h-4 w-4" />
            Customize
          </button>
        </div>
      </div>

      {showCustomizer && (
        <div className="mb-6">
          <DashboardCustomizer onClose={() => setShowCustomizer(false)} />
        </div>
      )}

      <DashboardGrid editable={editMode} />
    </DashboardProvider>
  );
}
