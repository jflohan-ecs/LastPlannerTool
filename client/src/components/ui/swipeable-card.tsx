import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useSwipeGesture } from '@/hooks/use-gestures';
import { cn } from '@/lib/utils';

interface SwipeableCardProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  leftAction?: {
    icon: React.ReactNode;
    label: string;
    color: string;
  };
  rightAction?: {
    icon: React.ReactNode;
    label: string;
    color: string;
  };
  threshold?: number;
  className?: string;
}

export function SwipeableCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  leftAction,
  rightAction,
  threshold = 80,
  className,
}: SwipeableCardProps) {
  const [offset, setOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);

  const bind = useSwipeGesture({
    onSwipeLeft: () => {
      if (onSwipeLeft) {
        onSwipeLeft();
        setOffset(0);
      }
    },
    onSwipeRight: () => {
      if (onSwipeRight) {
        onSwipeRight();
        setOffset(0);
      }
    },
    threshold,
  });

  // Enhanced touch handling to track offset during swipe
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isSwiping) return;
    
    const touch = e.touches[0];
    const target = e.currentTarget;
    const rect = target.getBoundingClientRect();
    const newOffset = touch.clientX - rect.left;
    setOffset(newOffset - rect.width / 2);
  };

  return (
    <div className={cn("relative overflow-hidden rounded-lg touch-manipulation", className)}>
      {/* Left action indicator */}
      {leftAction && (
        <div 
          className="absolute inset-y-0 left-0 flex items-center justify-center px-4 transition-opacity"
          style={{ 
            opacity: offset < -20 ? Math.min(1, Math.abs(offset) / threshold) : 0,
            backgroundColor: leftAction.color,
            color: 'white',
          }}
        >
          <div className="flex flex-col items-center">
            {leftAction.icon}
            <span className="text-xs font-medium mt-1">{leftAction.label}</span>
          </div>
        </div>
      )}
      
      {/* Right action indicator */}
      {rightAction && (
        <div 
          className="absolute inset-y-0 right-0 flex items-center justify-center px-4 transition-opacity"
          style={{ 
            opacity: offset > 20 ? Math.min(1, Math.abs(offset) / threshold) : 0,
            backgroundColor: rightAction.color,
            color: 'white',
          }}
        >
          <div className="flex flex-col items-center">
            {rightAction.icon}
            <span className="text-xs font-medium mt-1">{rightAction.label}</span>
          </div>
        </div>
      )}

      {/* Main card content with swipe animation */}
      <motion.div
        {...bind()}
        initial={false}
        animate={{ 
          x: offset,
          transition: { type: 'spring', stiffness: 300, damping: 30 }
        }}
        style={{ x: offset }}
        onPointerDown={() => setIsSwiping(true)}
        onPointerMove={e => {
          // Only handle as touch event on mobile
          if (e.pointerType === 'touch' && isSwiping) {
            handleTouchMove(e as unknown as React.TouchEvent<HTMLDivElement>);
          }
        }}
        onPointerUp={() => {
          setIsSwiping(false);
          // Return to original position if not past threshold
          if (Math.abs(offset) < threshold) {
            setOffset(0);
          }
        }}
        onPointerCancel={() => {
          setIsSwiping(false);
          setOffset(0);
        }}
        className="bg-white z-10 relative shadow-sm touch-manipulation"
      >
        {children}
      </motion.div>
    </div>
  );
}