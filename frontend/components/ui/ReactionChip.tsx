import React, { useEffect } from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { colors, sizing, rounded, typography } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ReactionChipProps {
  emoji: string;
  count: number;
  isActive?: boolean;
  onPress?: () => void;
}

export function ReactionChip({ emoji, count, isActive = false, onPress }: ReactionChipProps) {
  const scale = useSharedValue(0);

  useEffect(() => {
    scale.value = withSpring(1, {
      damping: 18,
      stiffness: 200,
    });
  }, [scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${count} ${emoji} reactions`}
      accessibilityState={{ selected: isActive }}
      style={[
        styles.container,
        isActive && styles.containerActive,
        animatedStyle,
      ]}
    >
      <Text style={styles.emoji}>{emoji}</Text>
      <Text style={[typography.bodySm, { color: isActive ? colors.primary : colors.textSecondary }]}>
        {count}
      </Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceRaised,
    borderRadius: rounded.chip,
    height: sizing.reactionChipH,
    paddingHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  containerActive: {
    backgroundColor: colors.primarySoft,
    borderColor: colors.primary,
  },
  emoji: {
    fontSize: 16,
  },
});
