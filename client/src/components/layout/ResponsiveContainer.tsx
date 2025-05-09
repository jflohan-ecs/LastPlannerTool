import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';

// Define breakpoints
const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024, 
  xl: 1280,
  '2xl': 1536,
};

type BreakpointKey = keyof typeof BREAKPOINTS;

// Context for responsive state
interface ResponsiveContextState {
  width: number;
  height: number;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  breakpoint: BreakpointKey | null;
}

const ResponsiveContext = createContext<ResponsiveContextState>({
  width: typeof window !== 'undefined' ? window.innerWidth : 0,
  height: typeof window !== 'undefined' ? window.innerHeight : 0,
  isMobile: false,
  isTablet: false, 
  isDesktop: true,
  breakpoint: null,
});

interface ResponsiveProviderProps {
  children: ReactNode;
}

export function ResponsiveProvider({ children }: ResponsiveProviderProps) {
  const [dimensions, setDimensions] = useState({
    width: typeof window !== 'undefined' ? window.innerWidth : 0,
    height: typeof window !== 'undefined' ? window.innerHeight : 0,
  });

  useEffect(() => {
    const handleResize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    handleResize(); // Set initial dimensions

    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Determine current breakpoint
  const getBreakpoint = (width: number): BreakpointKey | null => {
    if (width < BREAKPOINTS.sm) return null; // Below smallest breakpoint
    if (width < BREAKPOINTS.md) return 'sm';
    if (width < BREAKPOINTS.lg) return 'md';
    if (width < BREAKPOINTS.xl) return 'lg';
    if (width < BREAKPOINTS['2xl']) return 'xl';
    return '2xl';
  };

  const breakpoint = getBreakpoint(dimensions.width);
  const isMobile = dimensions.width < BREAKPOINTS.md; 
  const isTablet = dimensions.width >= BREAKPOINTS.md && dimensions.width < BREAKPOINTS.lg;
  const isDesktop = dimensions.width >= BREAKPOINTS.lg;

  const value = {
    ...dimensions,
    isMobile,
    isTablet,
    isDesktop,
    breakpoint,
  };

  return (
    <ResponsiveContext.Provider value={value}>
      {children}
    </ResponsiveContext.Provider>
  );
}

// Hook to get responsive information
export function useResponsive() {
  const context = useContext(ResponsiveContext);
  if (context === undefined) {
    throw new Error('useResponsive must be used within a ResponsiveProvider');
  }
  return context;
}

// Component that only renders on mobile
interface ResponsiveComponentProps {
  children: ReactNode;
}

export function MobileOnly({ children }: ResponsiveComponentProps) {
  const { isMobile } = useResponsive();
  if (!isMobile) return null;
  return <>{children}</>;
}

// Component that only renders on tablet 
export function TabletOnly({ children }: ResponsiveComponentProps) {
  const { isTablet } = useResponsive();
  if (!isTablet) return null;
  return <>{children}</>;
}

// Component that only renders on desktop
export function DesktopOnly({ children }: ResponsiveComponentProps) {
  const { isDesktop } = useResponsive();
  if (!isDesktop) return null;
  return <>{children}</>;
}

// Component for mobile and tablet
export function MobileAndTablet({ children }: ResponsiveComponentProps) {
  const { isMobile, isTablet } = useResponsive();
  if (!isMobile && !isTablet) return null;
  return <>{children}</>;
}

// Responsive container that adjusts layout based on screen size
interface ResponsiveContainerProps {
  children: ReactNode;
  className?: string;
  mobileClassName?: string;
  tabletClassName?: string;
  desktopClassName?: string;
}

export function ResponsiveContainer({
  children,
  className = '',
  mobileClassName = '',
  tabletClassName = '', 
  desktopClassName = '',
}: ResponsiveContainerProps) {
  const { isMobile, isTablet, isDesktop } = useResponsive();
  
  let responsiveClass = className;
  
  if (isMobile && mobileClassName) {
    responsiveClass += ` ${mobileClassName}`;
  } else if (isTablet && tabletClassName) {
    responsiveClass += ` ${tabletClassName}`;
  } else if (isDesktop && desktopClassName) {
    responsiveClass += ` ${desktopClassName}`;
  }

  return <div className={responsiveClass}>{children}</div>;
}

export default ResponsiveProvider;