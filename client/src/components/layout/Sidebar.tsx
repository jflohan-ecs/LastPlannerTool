import { Link, useLocation } from "wouter";

interface SidebarProps {
  isOpen: boolean;
  toggleSidebar: () => void;
  userName?: string;
  onLogout?: () => void;
}

export default function Sidebar({ isOpen, toggleSidebar, userName = 'Guest', onLogout }: SidebarProps) {
  const [location] = useLocation();

  // Main navigation items
  const navigationItems = [
    { path: "/", label: "Dashboard", icon: "dashboard" },
    { path: "/projects", label: "Projects", icon: "assignment" },
    { path: "/milestones", label: "Milestones", icon: "timeline" },
    { path: "/pullplan", label: "Pull Plan", icon: "calendar_today" },
    { path: "/lookahead", label: "Lookahead", icon: "pending_actions" },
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

  return (
    <>
      {/* Overlay for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-20 md:hidden"
          onClick={toggleSidebar}
        />
      )}
      
      <aside className={`
        bg-primary-700 text-white w-full md:w-64 fixed md:static h-full z-30
        transition-transform duration-300 ease-in-out 
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-4 flex items-center justify-between md:justify-center">
          <h1 className="text-xl font-bold tracking-tight">LastPlanner</h1>
          <button className="md:hidden text-white" onClick={toggleSidebar}>
            <span className="material-icons">close</span>
          </button>
        </div>
        
        <div className="px-4 py-2">
          <div className="flex items-center space-x-2 bg-primary-800 rounded-md p-2">
            <span className="material-icons text-sm">person</span>
            <span className="text-sm font-medium">{userName}</span>
          </div>
        </div>

        <nav className="p-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => (
              <li key={item.path}>
                <Link 
                  href={item.path} 
                  className={`
                    flex items-center space-x-2 p-2 rounded-md transition-colors
                    ${location === item.path 
                      ? 'bg-primary-800' 
                      : 'hover:bg-primary-600'
                    }
                  `}
                >
                  <span className="material-icons text-sm">{item.icon}</span>
                  <span className="text-sm font-medium">{item.label}</span>
                </Link>
              </li>
            ))}
            
            {/* AI Features Section */}
            <li className="pt-4 mt-4 border-t border-primary-600">
              <div className="px-2 mb-2">
                <span className="text-xs uppercase font-semibold text-primary-300">AI Features</span>
              </div>
              <ul className="space-y-2">
                {aiNavigationItems.map((item) => (
                  <li key={item.path}>
                    <Link 
                      href={item.path} 
                      className={`
                        flex items-center space-x-2 p-2 rounded-md transition-colors
                        ${location === item.path 
                          ? 'bg-primary-800' 
                          : 'hover:bg-primary-600'
                        }
                      `}
                    >
                      <span className="material-icons text-sm">{item.icon}</span>
                      <span className="text-sm font-medium">{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>
            
            {/* Logout button */}
            {onLogout && (
              <li className="pt-4 mt-4 border-t border-primary-600">
                <button 
                  onClick={onLogout} 
                  className="w-full flex items-center space-x-2 p-2 rounded-md hover:bg-primary-600 transition-colors"
                >
                  <span className="material-icons text-sm">logout</span>
                  <span className="text-sm font-medium">Logout</span>
                </button>
              </li>
            )}
          </ul>
        </nav>
      </aside>
    </>
  );
}
