import React from 'react';
import { Link, useLocation } from 'wouter';
import { MobileOnly } from './ResponsiveContainer';
import { motion } from 'framer-motion';

interface NavItem {
  label: string;
  path: string;
  icon: string;
}

export function BottomNav() {
  const [location] = useLocation();
  
  const navItems: NavItem[] = [
    { label: 'Dashboard', path: '/', icon: 'dashboard' },
    { label: 'Projects', path: '/projects', icon: 'assignment' },
    { label: 'Tasks', path: '/tasks/prioritization', icon: 'drag_indicator' },
    { label: 'Constraints', path: '/constraints', icon: 'error_outline' },
    { label: 'Commitments', path: '/commitments', icon: 'view_kanban' },
  ];

  return (
    <MobileOnly>
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 z-40 px-2 pb-safe">
        <nav className="grid grid-cols-5 py-2">
          {navItems.map((item) => {
            const isActive = location === item.path || 
                            (item.path !== '/' && location.startsWith(item.path));
            
            return (
              <Link 
                key={item.path} 
                href={item.path}
                className="relative flex flex-col items-center justify-center py-1"
              >
                <div className="relative">
                  <span 
                    className={`material-icons text-xl ${isActive ? 'text-primary-600' : 'text-gray-500'}`}
                  >
                    {item.icon}
                  </span>
                  
                  {isActive && (
                    <motion.div
                      layoutId="bottomNavIndicator"
                      className="absolute -bottom-1 left-1/2 transform -translate-x-1/2 w-5 h-1 bg-primary-600 rounded-full"
                      initial={false}
                      animate={{ opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                    />
                  )}
                </div>
                
                <span 
                  className={`text-xs mt-1 ${isActive ? 'text-primary-600 font-medium' : 'text-gray-500'}`}
                >
                  {item.label}
                </span>
              </Link>
            );
          })}
        </nav>
      </div>
      
      {/* Add bottom padding to prevent content from being hidden behind the bottom nav */}
      <div className="h-16 pb-safe"></div>
    </MobileOnly>
  );
}

// Helper function to add safe area padding for iOS devices
// Add this to your global CSS
export const bottomNavCSS = `
  .pb-safe {
    padding-bottom: env(safe-area-inset-bottom, 0.5rem);
  }
`;