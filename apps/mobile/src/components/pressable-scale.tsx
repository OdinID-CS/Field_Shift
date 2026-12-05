import React, { useCallback } from 'react';
import {
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';

import { rvemMotion } from '@/constants/theme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const EASE_OUT = rvemMotion.easeOut;

export type PressableScaleProps = PressableProps & {
  pressedScale?: number;
  activeOpacity?: number;
};

export function PressableScale({
  pressedScale = 0.97,
  activeOpacity = 0.92,
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  style,
  children,
  ...rest
}: PressableScaleProps) {
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const handlePressIn = useCallback(
    (e: GestureResponderEvent) => {
      if (!disabled) {
        if (!reduceMotion) {
          scale.value = withTiming(pressedScale, {
            duration: 100,
            easing: EASE_OUT,
          });
        }
        opacity.value = withTiming(reduceMotion ? 0.8 : activeOpacity, {
          duration: 100,
          easing: EASE_OUT,
        });
      }
      onPressIn?.(e);
    },
    [
      disabled,
      reduceMotion,
      pressedScale,
      activeOpacity,
      scale,
      opacity,
      onPressIn,
    ],
  );

  const handlePressOut = useCallback(
    (e: GestureResponderEvent) => {
      if (!reduceMotion) {
        scale.value = withTiming(1, {
          duration: rvemMotion.duration.press,
          easing: EASE_OUT,
        });
      }
      opacity.value = withTiming(1, {
        duration: rvemMotion.duration.press,
        easing: EASE_OUT,
      });
      onPressOut?.(e);
    },
    [reduceMotion, scale, opacity, onPressOut],
  );

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (typeof style === 'function') {
    return (
      <Pressable
        {...rest}
        disabled={disabled}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        onPress={onPress}
        style={style}>
        {(state) => (
          <Animated.View style={animStyle}>
            {typeof children === 'function' ? children(state) : children}
          </Animated.View>
        )}
      </Pressable>
    );
  }

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[style, animStyle as StyleProp<ViewStyle>]}>
      {children}
    </AnimatedPressable>
  );
}

export default PressableScale;
