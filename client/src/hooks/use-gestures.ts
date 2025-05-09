import { useRef, useState } from 'react';
import { useGesture } from '@use-gesture/react';
import { AnimationControls, useAnimation } from 'framer-motion';

// Custom hook for swipe gestures
export function useSwipeGesture({
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  threshold = 50,
}: {
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  threshold?: number;
}) {
  const bind = useGesture({
    onDrag: ({ movement: [mx, my], direction: [dx, dy], distance }) => {
      if (distance < threshold) return;
      
      const absX = Math.abs(mx);
      const absY = Math.abs(my);
      
      if (dx > 0 && onSwipeRight && absY < absX) {
        onSwipeRight();
      } else if (dx < 0 && onSwipeLeft && absY < absX) {
        onSwipeLeft();
      } else if (dy > 0 && onSwipeDown && absX < absY) {
        onSwipeDown();
      } else if (dy < 0 && onSwipeUp && absX < absY) {
        onSwipeUp();
      }
    },
  });

  return bind;
}

// Custom hook for pinch-to-zoom
export function usePinchGesture({
  onZoomIn,
  onZoomOut,
  minScale = 1,
  maxScale = 3,
}: {
  onZoomIn?: (scale: number) => void;
  onZoomOut?: (scale: number) => void;
  minScale?: number;
  maxScale?: number;
}) {
  const [scale, setScale] = useState(1);
  
  const bind = useGesture({
    onPinch: ({ offset: [d], memo }) => {
      const newScale = Math.min(Math.max(d, minScale), maxScale);
      
      if (newScale > scale && onZoomIn) {
        onZoomIn(newScale);
      } else if (newScale < scale && onZoomOut) {
        onZoomOut(newScale);
      }
      
      setScale(newScale);
      return memo;
    },
  });

  return { bind, scale };
}

// Custom hook for drag-and-drop with animation
export function useDragGesture({
  onDragStart,
  onDragEnd,
  onDrag,
  animationControls,
  axis,
}: {
  onDragStart?: () => void;
  onDragEnd?: (offset: [number, number]) => void;
  onDrag?: (offset: [number, number], movement: [number, number]) => void;
  animationControls?: AnimationControls;
  axis?: 'x' | 'y' | 'both';
}) {
  const dragRef = useRef<HTMLDivElement>(null);
  const controls = animationControls || useAnimation();
  
  const bind = useGesture({
    onDragStart: () => {
      if (onDragStart) onDragStart();
    },
    onDrag: ({ offset: [x, y], movement }) => {
      if (axis === 'x' || axis === 'both') {
        controls.set({ x });
      }
      if (axis === 'y' || axis === 'both') {
        controls.set({ y });
      }
      
      if (onDrag) onDrag([x, y], movement);
    },
    onDragEnd: ({ offset: [x, y] }) => {
      if (onDragEnd) onDragEnd([x, y]);
    },
  }, {
    drag: {
      from: () => {
        if (axis === 'x') return [0, 0];
        if (axis === 'y') return [0, 0];
        return [0, 0];
      },
    },
  });

  return { bind, controls, dragRef };
}

// Custom hook for pull-to-refresh
export function usePullToRefresh({
  onRefresh,
  pullDistance = 100,
}: {
  onRefresh: () => Promise<void>;
  pullDistance?: number;
}) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [pullProgress, setPullProgress] = useState(0);
  const controls = useAnimation();
  
  const bind = useGesture({
    onDrag: ({ movement, cancel, direction }) => {
      const [, my] = movement;
      const [, dy] = direction;
      
      if (dy < 0 || isRefreshing) return;
      
      const progress = Math.min(1, my / pullDistance);
      setPullProgress(progress);
      controls.set({ y: my });
      
      if (progress >= 1) {
        cancel();
        setIsRefreshing(true);
        controls.start({ y: 60 }).then(() => {
          onRefresh().finally(() => {
            setIsRefreshing(false);
            setPullProgress(0);
            controls.start({ y: 0 });
          });
        });
      }
    },
    onDragEnd: () => {
      if (!isRefreshing) {
        setPullProgress(0);
        controls.start({ y: 0 });
      }
    },
  });

  return { bind, controls, isRefreshing, pullProgress };
}

// Custom hook for long press
export function useLongPress({
  onLongPress,
  delay = 500,
}: {
  onLongPress: () => void;
  delay?: number;
}) {
  const [isLongPressing, setIsLongPressing] = useState(false);
  let timeout: NodeJS.Timeout;
  
  const bind = useGesture({
    onTouchStart: () => {
      timeout = setTimeout(() => {
        setIsLongPressing(true);
        onLongPress();
      }, delay);
    },
    onTouchEnd: () => {
      clearTimeout(timeout);
      setIsLongPressing(false);
    },
  });

  return { bind, isLongPressing };
}