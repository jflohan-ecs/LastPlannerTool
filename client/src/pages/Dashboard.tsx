import { useState, useEffect } from "react";
import DashboardGrid from "@/components/dashboard/DashboardGrid";
import DashboardCustomizer from "@/components/dashboard/DashboardCustomizer";
import { DashboardProvider } from "@/contexts/DashboardContext";
import { LayoutGrid, Settings, X, PanelRight } from "lucide-react";

export default function Dashboard() {
  const [showCustomizer, setShowCustomizer] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768); // 768px is standard md breakpoint
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIsMobile);
    
    // Cleanup
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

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
          {/* Desktop controls */}
          {!isMobile && (
            <>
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
            </>
          )}
          
          {/* Mobile optimized controls */}
          {isMobile && (
            <div className="flex gap-2">
              <button
                onClick={toggleEditMode}
                className={`p-2 rounded-md flex items-center justify-center
                  ${editMode 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700'}`}
                aria-label={editMode ? "Done Editing" : "Edit Layout"}
              >
                <LayoutGrid className="h-5 w-5" />
              </button>
              
              <button
                onClick={toggleCustomizer}
                className={`p-2 rounded-md flex items-center justify-center
                  ${showCustomizer 
                    ? 'bg-blue-100 text-blue-700' 
                    : 'bg-gray-100 text-gray-700'}`}
                aria-label="Customize Dashboard"
              >
                <PanelRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Customizer panel - full screen on mobile */}
      {showCustomizer && (
        <div className={`${isMobile ? 'fixed inset-0 z-50 bg-white p-4 overflow-auto' : 'mb-6'}`}>
          {isMobile && (
            <div className="flex justify-between items-center mb-4 sticky top-0 bg-white py-2">
              <h2 className="text-lg font-medium">Customize Dashboard</h2>
              <button 
                onClick={() => setShowCustomizer(false)}
                className="p-1 rounded-full hover:bg-gray-100"
                aria-label="Close customizer"
              >
                <X className="h-5 w-5 text-gray-500" />
              </button>
            </div>
          )}
          <DashboardCustomizer onClose={() => setShowCustomizer(false)} />
        </div>
      )}

      <DashboardGrid editable={editMode} />
      
      {/* Mobile floating edit button when in edit mode */}
      {isMobile && editMode && (
        <div className="fixed bottom-16 right-4 z-40">
          <button
            onClick={toggleEditMode}
            className="bg-blue-600 text-white p-3 rounded-full shadow-lg"
            aria-label="Finish editing"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}
    </DashboardProvider>
  );
}
