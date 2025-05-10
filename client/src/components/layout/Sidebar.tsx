import { Link, useLocation } from "wouter";
import { useRef, useEffect } from "react";

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  userName?: string;
  onLogout?: () => void;
}

export default function Sidebar({ isOpen, toggleSidebar, userName = 'Guest', onLogout }: SidebarProps) {
  const [location] = useLocation();
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Main navigation items
  const navigationItems = [
    { path: "/howitworks", label: "How It Works", icon: "help_outline" },
    { path: "/", label: "Dashboard", icon: "dashboard" },
    { path: "/projects", label: "Projects", icon: "assignment" },
    { path: "/milestones", label: "Milestones", icon: "timeline" },
    { path: "/pullplan", label: "Pull Plan", icon: "calendar_today" },
    { path: "/lookahead", label: "Lookahead", icon: "pending_actions" },
    { path: "/tasks/prioritization", label: "Task Prioritization", icon: "drag_indicator" },
    { path: "/makeready", label: "Make-Ready", icon: "account_tree" },
    { path: "/constraints", label: "Constraints", icon: "error_outline" },
    { path: "/commitments", label: "Commitments", icon: "view_kanban" },
    { path: "/metrics", label: "Metrics", icon: "insights" },
    { path: "/settings", label: "Settings", icon: "settings" },
  ];

  // AI features navigation items
  const aiNavigationItems = [
    { 
      path: "/ai/constraint-prediction", 
      label: "Constraint Prediction", 
      icon: "psychology" 
    },
    { 
      path: "/ai/risk-analysis", 
      label: "Risk Analysis", 
      icon: "analytics" 
    },
  ];

  // Close sidebar when clicking outside on mobile
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        isOpen && 
        sidebarRef.current && 
        !sidebarRef.current.contains(event.target as Node) && 
        window.innerWidth < 768
      ) {
        toggleSidebar();
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, toggleSidebar]);
  
  // Setup simple swipe detection instead of using complex gesture library
  // which might be causing rendering issues
  useEffect(() => {
    let touchStartX = 0;
    let touchEndX = 0;
    
    const handleTouchStart = (e: TouchEvent) => {
      touchStartX = e.touches[0].clientX;
    };
    
    const handleTouchMove = (e: TouchEvent) => {
      touchEndX = e.touches[0].clientX;
    };
    
    const handleTouchEnd = () => {
      if (window.innerWidth >= 768) return;
      
      const swipeDistance = touchEndX - touchStartX;
      const minSwipeDistance = 50;
      
      // Swipe right to open
      if (swipeDistance > minSwipeDistance && !isOpen) {
        toggleSidebar();
      }
      
      // Swipe left to close
      if (swipeDistance < -minSwipeDistance && isOpen) {
        toggleSidebar();
      }
    };
    
    // Only apply touch handlers on mobile
    if (window.innerWidth < 768) {
      document.addEventListener('touchstart', handleTouchStart);
      document.addEventListener('touchmove', handleTouchMove);
      document.addEventListener('touchend', handleTouchEnd);
      
      return () => {
        document.removeEventListener('touchstart', handleTouchStart);
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
      };
    }
  }, [isOpen, toggleSidebar]);

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      <aside 
        ref={sidebarRef}
        className={`
          bg-slate-800 text-white w-full max-w-[280px] md:w-72 fixed md:static h-full z-30
          transition-transform duration-300 ease-in-out overflow-y-auto shadow-lg
          ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        <div className="sticky top-0 bg-slate-800 z-10 px-6 py-4 flex items-center justify-between md:justify-center border-b border-slate-700">
          <h1 className="text-2xl font-bold tracking-tight">LastPlanner</h1>
          <button 
            className="md:hidden text-white p-2 rounded-full hover:bg-slate-700"
            onClick={toggleSidebar}
            aria-label="Close menu"
          >
            <span className="material-icons">close</span>
          </button>
        </div>
        
        <div className="px-6 py-4">
          <div className="flex items-center space-x-2 bg-slate-700 rounded-md p-3">
            <span className="material-icons">person</span>
            <span className="font-medium">{userName}</span>
          </div>
        </div>

        <nav className="px-6 py-2 pb-20">
          <ul className="space-y-1">
            {navigationItems.map((item) => (
              <li key={item.path}>
                <Link 
                  href={item.path} 
                  onClick={() => toggleSidebar()}
                  className={`
                    flex items-center space-x-3 p-3 rounded-md transition-colors
                    active:bg-slate-600 touch-manipulation
                    ${location === item.path 
                      ? 'bg-slate-700' 
                      : 'hover:bg-slate-700'
                    }
                  `}
                >
                  <span className="material-icons">{item.icon}</span>
                  <span className="font-medium">{item.label}</span>
                </Link>
              </li>
            ))}
            
            {/* AI Features Section */}
            <li className="pt-5 mt-3 border-t border-slate-700">
              <div className="px-3 mb-2">
                <span className="text-sm uppercase font-semibold text-slate-300">AI Features</span>
              </div>
              <ul className="space-y-1 mt-2">
                {aiNavigationItems.map((item) => (
                  <li key={item.path}>
                    <Link 
                      href={item.path} 
                      onClick={() => toggleSidebar()}
                      className={`
                        flex items-center space-x-3 p-3 rounded-md transition-colors
                        active:bg-slate-600 touch-manipulation
                        ${location === item.path 
                          ? 'bg-slate-700' 
                          : 'hover:bg-slate-700'
                        }
                      `}
                    >
                      <span className="material-icons">{item.icon}</span>
                      <span className="font-medium">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            
            {/* Logout button */}
            {onLogout && (
              <li className="pt-5 mt-3 border-t border-slate-700">
                <button 
                  onClick={onLogout} 
                  className="w-full flex items-center space-x-3 p-3 rounded-md hover:bg-slate-700 
                    active:bg-slate-600 transition-colors touch-manipulation"
                >
                  <span className="material-icons">logout</span>
                  <span className="font-medium">Logout</span>
                </button>
              </li>
            )}
          </ul>
        </nav>
      </aside>
    </>
  );
}
