import React, { useRef, useEffect, useCallback } from 'react';
import { Animated, FlatList, FlatListProps } from 'react-native';

interface StaggerItemProps {
  index: number;
  children: React.ReactNode;
}

function StaggerItem({ index, children }: StaggerItemProps) {
  const opacity   = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
      Animated.timing(translateY, {
        toValue: 0,
        duration: 350,
        delay: index * 60,
        useNativeDriver: true,
      }),
    ]).start();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View style={{ opacity, transform: [{ translateY }] }}>
      {children}
    </Animated.View>
  );
}

export function StaggerList<ItemT = any>(props: FlatListProps<ItemT>) {
  const { renderItem, ...rest } = props;

  const animatedRenderItem = useCallback(
    (info: { item: ItemT; index: number; separators: any }) => {
      const rendered = renderItem?.(info);
      if (rendered == null) return rendered ?? null;
      return <StaggerItem index={info.index}>{rendered}</StaggerItem>;
    },
    [renderItem]
  );

  return <FlatList<ItemT> {...rest} renderItem={animatedRenderItem} />;
}
