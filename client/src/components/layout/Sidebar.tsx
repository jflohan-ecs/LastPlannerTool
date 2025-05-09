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
        bg-slate-800 text-white w-full md:w-72 fixed md:static h-full z-30
        transition-transform duration-300 ease-in-out 
        ${isOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 flex items-center justify-between md:justify-center">
          <h1 className="text-2xl font-bold tracking-tight">LastPlanner</h1>
          <button className="md:hidden text-white" onClick={toggleSidebar}>
            <span className="material-icons">close</span>
          </button>
        </div>
        
        <div className="px-6 py-3">
          <div className="flex items-center space-x-2 bg-slate-700 rounded-md p-3">
            <span className="material-icons">person</span>
            <span className="font-medium">{userName}</span>
          </div>
        </div>

        <nav className="px-6 py-4">
          <ul className="space-y-3">
            {navigationItems.map((item) => (
              <li key={item.path}>
                <Link 
                  href={item.path} 
                  className={`
                    flex items-center space-x-3 p-3 rounded-md transition-colors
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
            <li className="pt-5 mt-5 border-t border-slate-700">
              <div className="px-3 mb-3">
                <span className="text-sm uppercase font-semibold text-slate-300">AI Features</span>
              </div>
              <ul className="space-y-3">
                {aiNavigationItems.map((item) => (
                  <li key={item.path}>
                    <Link 
                      href={item.path} 
                      className={`
                        flex items-center space-x-3 p-3 rounded-md transition-colors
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
              <li className="pt-5 mt-5 border-t border-slate-700">
                <button 
                  onClick={onLogout} 
                  className="w-full flex items-center space-x-3 p-3 rounded-md hover:bg-slate-700 transition-colors"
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
