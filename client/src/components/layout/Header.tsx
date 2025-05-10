import { useState, useEffect } from "react";
import { useLocation } from "wouter";

interface HeaderProps {
  toggleSidebar: () => void;
  projectName: string;
  projectStatus: string;
  userName?: string;
  onLogout?: () => void;
}

export default function Header({ toggleSidebar, projectName, projectStatus, userName, onLogout }: HeaderProps) {
  const [isMobile, setIsMobile] = useState(false);
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [location] = useLocation();
  
  // Check if device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIsMobile);
    
    // Hide search on mobile/show on desktop
    setIsSearchVisible(window.innerWidth >= 768);
    
    // Clean up
    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);
  
  // Toggle search visibility on mobile
  const toggleSearch = () => {
    if (isMobile) {
      setIsSearchVisible(!isSearchVisible);
    }
  };

  return (
    <header className="bg-white shadow-sm sticky top-0 z-20">
      <div className="flex flex-col">
        {/* Main header row */}
        <div className="flex items-center justify-between p-4">
          <div className="flex items-center gap-2">
            <button 
              className="text-gray-600 p-1.5 rounded-full hover:bg-gray-100 active:bg-gray-200"
              onClick={toggleSidebar}
              aria-label="Menu"
            >
              <span className="material-icons">menu</span>
            </button>
            {/* Only show project info when on a specific project page */}
            {location && location.startsWith('/project/') && (
              <>
                <h2 className="text-lg font-semibold truncate max-w-[150px] md:max-w-full">{projectName}</h2>
                <span className={`
                  text-xs font-medium px-2.5 py-0.5 rounded whitespace-nowrap
                  ${projectStatus === 'Active' ? 'bg-green-100 text-green-800' : 
                    projectStatus === 'At Risk' ? 'bg-amber-100 text-amber-800' : 
                    'bg-red-100 text-red-800'}
                `}>
                  {projectStatus}
                </span>
              </>
            )}
          </div>
          
          <div className="flex items-center gap-2 md:gap-4">
            {/* Desktop search */}
            {!isMobile && (
              <div className="relative">
                <input 
                  type="text" 
                  className="bg-gray-100 rounded-full py-1 px-4 pl-9 text-sm w-[200px]" 
                  placeholder="Search..."
                />
                <span className="material-icons text-gray-500 text-sm absolute left-2 top-1">search</span>
              </div>
            )}
            
            {/* Mobile search toggle */}
            {isMobile && (
              <button 
                className="relative p-1.5 rounded-full hover:bg-gray-100 active:bg-gray-200 touch-manipulation" 
                onClick={toggleSearch}
                aria-label="Toggle search"
              >
                <span className="material-icons text-gray-600">
                  {isSearchVisible ? 'close' : 'search'}
                </span>
              </button>
            )}
            
            <button className="relative p-1.5 rounded-full hover:bg-gray-100 active:bg-gray-200 touch-manipulation">
              <span className="material-icons text-gray-600">notifications</span>
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">3</span>
            </button>
            
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-700">
                {userName?.charAt(0) || 'U'}
              </div>
              {onLogout && !isMobile && (
                <button 
                  onClick={onLogout} 
                  className="p-1.5 rounded-full hover:bg-gray-100 active:bg-gray-200 text-gray-600 touch-manipulation"
                  title="Logout"
                  aria-label="Logout"
                >
                  <span className="material-icons text-sm">logout</span>
                </button>
              )}
            </div>
          </div>
        </div>
        
        {/* Mobile search row */}
        {isMobile && isSearchVisible && (
          <div className="p-2 pb-3 border-t border-gray-100 animate-fadeIn">
            <div className="relative">
              <input 
                type="text" 
                className="bg-gray-100 rounded-full py-2 px-4 pl-9 text-sm w-full" 
                placeholder="Search tasks, constraints, users..."
                autoFocus
              />
              <span className="material-icons text-gray-500 text-sm absolute left-3 top-2">search</span>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
