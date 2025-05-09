import { ReactNode, useState, useEffect } from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";

interface AppLayoutProps {
  children: ReactNode;
  user: any;
  onLogout: () => void;
}

export default function AppLayout({ children, user, onLogout }: AppLayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if device is mobile
  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    // Initial check
    checkIsMobile();
    
    // Add event listener for window resize
    window.addEventListener('resize', checkIsMobile);
    
    // Clean up
    return () => {
      window.removeEventListener('resize', checkIsMobile);
    };
  }, []);

  if (!user) {
    return null;
  }

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gray-100">
      <Sidebar 
        isOpen={isSidebarOpen} 
        toggleSidebar={toggleSidebar} 
        userName={user.fullName}
        onLogout={onLogout}
      />
      
      <main className={`
        flex-grow transition-all duration-300
        ${isMobile ? 'w-full' : 'md:ml-72'}
      `}>
        <Header 
          toggleSidebar={toggleSidebar} 
          projectName="Central Tower Project"
          projectStatus="Active"
          userName={user.fullName}
          onLogout={onLogout}
        />
        <div className="p-4 md:p-6 pb-20 md:pb-6 overflow-x-hidden">
          {children}
        </div>
        
        {/* Mobile bottom navigation bar */}
        <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white flex justify-around items-center p-2 border-t border-gray-200 shadow-lg z-10">
          <button 
            onClick={toggleSidebar}
            className="p-2 rounded-full hover:bg-gray-100 flex flex-col items-center"
            aria-label="Menu"
          >
            <span className="material-icons">menu</span>
            <span className="text-xs mt-1">Menu</span>
          </button>
          <a 
            href="/" 
            className="p-2 rounded-full hover:bg-gray-100 flex flex-col items-center"
            aria-label="Dashboard"
          >
            <span className="material-icons">dashboard</span>
            <span className="text-xs mt-1">Dashboard</span>
          </a>
          <a 
            href="/tasks/prioritization" 
            className="p-2 rounded-full hover:bg-gray-100 flex flex-col items-center"
            aria-label="Tasks"
          >
            <span className="material-icons">drag_indicator</span>
            <span className="text-xs mt-1">Tasks</span>
          </a>
          <a 
            href="/constraints" 
            className="p-2 rounded-full hover:bg-gray-100 flex flex-col items-center"
            aria-label="Constraints"
          >
            <span className="material-icons">error_outline</span>
            <span className="text-xs mt-1">Constraints</span>
          </a>
        </nav>
      </main>
    </div>
  );
}
