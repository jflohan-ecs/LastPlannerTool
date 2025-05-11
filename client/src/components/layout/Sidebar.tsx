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
    { path: "/pull-planning", label: "Pull Planning", icon: "calendar_today" },
    { path: "/lookahead-planning", label: "Lookahead Planning", icon: "pending_actions" },
    { path: "/daily-planning", label: "Daily Planning", icon: "today" },
    { path: "/variance-analysis", label: "Variance Analysis", icon: "analytics" },
    { path: "/tasks/prioritization", label: "Task Prioritization", icon: "drag_indicator" },
    { path: "/makeready", label: "Make-Ready", icon: "account_tree" },
    { path: "/constraints", label: "Constraints", icon: "error_outline" },
    { path: "/commitments", label: "Commitments", icon: "view_kanban" },
    { path: "/metrics", label: "Metrics", icon: "insights" },
    { path: "/settings", label: "Settings", icon: "settings" },
  ];

  // AI features navigation items
  const aiNavigationItems = [
    { path: "/ai/constraint-prediction", label: "Constraint Prediction", icon: "psychology" },
    { path: "/ai/risk-analysis", label: "Risk Analysis", icon: "analytics" },
  ];

  // Handle click outside to close sidebar on mobile
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node) && window.innerWidth < 768) {
        if (isOpen) toggleSidebar();
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, toggleSidebar]);

  // Sidebar mobile class that shows/hides based on isOpen state
  const sidebarMobileClass = isOpen 
    ? "translate-x-0" 
    : "-translate-x-full";

  return (
    <>
      {/* Mobile backdrop overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden" 
          onClick={toggleSidebar}
        />
      )}

      {/* Main sidebar */}
      <div 
        ref={sidebarRef}
        className={`
          fixed top-0 left-0 bottom-0 w-64 bg-slate-800 text-white z-30
          transform transition-transform duration-300 ease-in-out md:translate-x-0 ${sidebarMobileClass}
          overflow-y-auto shadow-xl
        `}
      >
        {/* Header */}
        <div className="flex flex-col items-center p-3 border-b border-slate-700">
          <div className="w-full bg-white rounded px-2 py-1">
            <img 
              src="/effectus-logo.jpg" 
              alt="Effectus" 
              className="w-full h-auto"
              style={{ transform: 'scale(0.95)' }}
            />
          </div>
          <button 
            onClick={toggleSidebar}
            className="mt-3 p-2 rounded hover:bg-slate-700 md:hidden"
          >
            <span className="material-icons">close</span>
          </button>
        </div>

        {/* User profile */}
        <div className="p-4">
          <div className="flex items-center space-x-3 p-2 bg-slate-700 rounded">
            <span className="material-icons">person</span>
            <span>{userName}</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4">
          <ul className="space-y-1">
            {navigationItems.map((item) => (
              <li key={item.path}>
                <Link
                  href={item.path}
                  onClick={() => window.innerWidth < 768 && toggleSidebar()}
                  className={`
                    flex items-center space-x-3 px-3 py-2 rounded-md
                    ${location === item.path ? 'bg-slate-700' : 'hover:bg-slate-700'}
                  `}
                >
                  <span className="material-icons">{item.icon}</span>
                  <span>{item.label}</span>
                </Link>
              </li>
            ))}

            {/* AI Features section */}
            <li className="pt-4 mt-4 border-t border-slate-700">
              <span className="px-3 text-xs font-semibold uppercase text-slate-400">
                AI Features
              </span>
              <ul className="mt-2 space-y-1">
                {aiNavigationItems.map((item) => (
                  <li key={item.path}>
                    <Link
                      href={item.path}
                      onClick={() => window.innerWidth < 768 && toggleSidebar()}
                      className={`
                        flex items-center space-x-3 px-3 py-2 rounded-md
                        ${location === item.path ? 'bg-slate-700' : 'hover:bg-slate-700'}
                      `}
                    >
                      <span className="material-icons">{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </li>

            {/* Logout button */}
            {onLogout && (
              <li className="pt-4 mt-4 border-t border-slate-700">
                <button
                  onClick={onLogout}
                  className="w-full flex items-center space-x-3 px-3 py-2 rounded-md hover:bg-slate-700"
                >
                  <span className="material-icons">logout</span>
                  <span>Logout</span>
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </>
  );
}
