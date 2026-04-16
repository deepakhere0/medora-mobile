import React, { useRef, useEffect } from 'react';
import { Animated } from 'react-native';

type Direction = 'up' | 'down' | 'left' | 'right' | 'none';

interface FadeInProps {
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  direction?: Direction;
  style?: any;
}

function getInitialOffset(direction: Direction): number {
  switch (direction) {
    case 'up':    return 20;   // starts below, moves up
    case 'down':  return -20;  // starts above, moves down
    case 'left':  return 20;   // starts right, moves left
    case 'right': return -20;  // starts left, moves right
    case 'none':  return 0;
  }
}

export function FadeIn({
  children,
  delay = 0,
  duration = 400,
  direction = 'up',
  style,
}: FadeInProps) {
  const opacity = useRef(new Animated.Value(0)).current;
  const offset  = useRef(new Animated.Value(getInitialOffset(direction))).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration, delay, useNativeDriver: true }),
      Animated.timing(offset,  { toValue: 0, duration, delay, useNativeDriver: true }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const isVertical  = direction === 'up'   || direction === 'down';
  const isHorizontal = direction === 'left' || direction === 'right';

  const transform = [];
  if (isVertical)   transform.push({ translateY: offset });
  if (isHorizontal) transform.push({ translateX: offset });

  return (
    <Animated.View style={[{ opacity, transform }, style]}>
      {children}
    </Animated.View>
  );
}
