import React, { useEffect, useState } from 'react';
import { View, StyleSheet, DimensionValue, LayoutChangeEvent } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  Easing,
  interpolate,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, rounded } from '@/constants/theme';

interface SkeletonProps {
  width: DimensionValue;
  height: DimensionValue;
  borderRadius?: number;
  style?: any;
}

const AnimatedLinearGradient = Animated.createAnimatedComponent(LinearGradient);

export function Skeleton({ width, height, borderRadius = rounded.sm, style }: SkeletonProps) {
  const shimmerValue = useSharedValue(0);
  const [layoutWidth, setLayoutWidth] = useState(300);

  useEffect(() => {
    shimmerValue.value = withRepeat(
      withTiming(1, { duration: 1200, easing: Easing.linear }),
      -1,
      false
    );
  }, [shimmerValue]);

  const onLayout = (e: LayoutChangeEvent) => {
    setLayoutWidth(e.nativeEvent.layout.width);
  };

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateX: interpolate(shimmerValue.value, [0, 1], [-layoutWidth, layoutWidth]) }],
    };
  });

  return (
    <View style={[styles.container, { width, height, borderRadius }, style]} onLayout={onLayout}>
      <AnimatedLinearGradient
        colors={[
          'transparent',
          'rgba(255,255,255,0.06)',
          'transparent',
        ]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[StyleSheet.absoluteFill, animatedStyle]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceRaised,
    overflow: 'hidden',
  },
});
