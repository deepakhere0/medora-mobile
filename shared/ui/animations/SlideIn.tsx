import React, { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

type Direction = 'left' | 'right' | 'up' | 'down';

interface SlideInProps {
  children: React.ReactNode;
  direction?: Direction;
  delay?: number;
  distance?: number;
  duration?: number;
  style?: any;
}

function getInitialOffset(direction: Direction, distance: number): number {
  switch (direction) {
    case 'left':  return distance;   // starts right, slides left
    case 'right': return -distance;  // starts left,  slides right
    case 'up':    return distance;   // starts below, slides up
    case 'down':  return -distance;  // starts above, slides down
  }
}

export function SlideIn({
  children,
  direction = 'up',
  delay = 0,
  distance = 30,
  duration = 400,
  style,
}: SlideInProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const offset  = useRef(new Animated.Value(getInitialOffset(direction, distance))).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration, delay, useNativeDriver: true }),
      Animated.spring(offset,  { toValue: 0, tension: 60, friction: 10, delay, useNativeDriver: true }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isVertical   = direction === 'up'   || direction === 'down';
  const isHorizontal = direction === 'left' || direction === 'right';

  const transform = [];
  if (isVertical)    transform.push({ translateY: offset });
  if (isHorizontal)  transform.push({ translateX: offset });

  return (
    <Animated.View style={[{ opacity, transform }, style]}>
      {children}
    </Animated.View>
  );
}
