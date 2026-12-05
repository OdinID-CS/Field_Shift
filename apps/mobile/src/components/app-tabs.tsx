import { Tabs } from 'expo-router';
import React, { useEffect, useRef } from 'react';
import { Text, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { PlannerIcon, type PlannerIconName } from '@/components/icons';
import { PressableScale } from '@/components/pressable-scale';
import {
  brandPalette,
  roofiNavigation,
  roofiRadii,
  roofiTypography,
  rvemMotion,
} from '@/constants/theme';
import { usePilotState } from '@/hooks/use-pilot-state';
import { toast } from '@/lib/toast';
import { useTheme } from '@/theme/useTheme';

const VISIBLE_TABS = new Set(['index', 'guide', 'scan', 'profile']);

const tabIcons: Record<string, PlannerIconName> = {
  index: 'chat',
  guide: 'calendar',
  scan: 'camera',
  profile: 'profile',
};

const DOCK_PADDING = 6;
const DOCK_RADIUS = 22;
const INNER_RADIUS = DOCK_RADIUS - DOCK_PADDING; // Exact concentric 16px squircle
const TAB_HEIGHT = 44;
const DOCK_TOTAL_HEIGHT = TAB_HEIGHT + DOCK_PADDING * 2; // 56px

type BottomTabBarProps = Parameters<
  NonNullable<React.ComponentProps<typeof Tabs>['tabBar']>
>[0];

export function RoofiBottomTabBar({
  state,
  descriptors,
  emitter,
  navigateToTab,
}: BottomTabBarProps) {
  const { colors, scheme } = useTheme();
  const insets = useSafeAreaInsets();
  const reduceMotion = useReducedMotion();
  const isDark = scheme === 'dark';
  const {
    isConnected,
    isSyncing,
    queuedLogsCount,
    refreshLivePilotData,
  } = usePilotState();

  const activeRoute = state.routes[state.index];
  const activeRouteKey = activeRoute?.key;
  const activeRouteName = activeRoute?.name;

  const layoutsRef = useRef<
    Record<string, { x: number; y: number; width: number; height: number }>
  >({});
  const hasInitializedRef = useRef(false);
  const pillX = useSharedValue(0);
  const pillY = useSharedValue(DOCK_PADDING);
  const pillWidth = useSharedValue(0);
  const pillHeight = useSharedValue(TAB_HEIGHT);
  const pillOpacity = useSharedValue(0);

  const syncPillToKey = (key: string | undefined) => {
    if (!key) return;
    const frame = layoutsRef.current[key];
    if (!frame || frame.width <= 0) return;

    if (!hasInitializedRef.current || reduceMotion) {
      pillX.value = frame.x;
      pillY.value = frame.y;
      pillWidth.value = frame.width;
      pillHeight.value = frame.height;
      hasInitializedRef.current = true;
    } else {
      pillX.value = withSpring(frame.x, rvemMotion.springSnappy);
      pillY.value = frame.y;
      pillWidth.value = withSpring(frame.width, rvemMotion.springSnappy);
      pillHeight.value = frame.height;
    }
    pillOpacity.value = 1;
  };

  useEffect(() => {
    syncPillToKey(activeRouteKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeRouteKey, reduceMotion]);

  const activeSquircleStyle = useAnimatedStyle(() => ({
    opacity: pillOpacity.value,
    width: pillWidth.value,
    height: pillHeight.value,
    top: pillY.value,
    transform: [{ translateX: pillX.value }],
  }));

  if (activeRouteName && !VISIBLE_TABS.has(activeRouteName)) {
    return null;
  }

  // RVeM elevated dark dock in both light & dark modes for unmistakable contrast
  const dockBg = isDark ? '#20222A' : brandPalette.chineseBlack;
  const inactiveFg = isDark ? '#A1A5B2' : roofiNavigation.inactive;

  // Dynamic tri-electric fill for the detached right-side Sync squircle button
  const syncFillColor = isSyncing
    ? brandPalette.ultramarineBlue
    : !isConnected
      ? colors.error
      : queuedLogsCount > 0
        ? brandPalette.electricYellow
        : brandPalette.electricGreen;

  const syncIconColor =
    isSyncing || !isConnected ? '#FFFFFF' : brandPalette.chineseBlack;

  const handleSyncPress = async () => {
    await refreshLivePilotData();
    if (!isConnected) {
      toast.warning(
        'Offline',
        queuedLogsCount > 0 ? `${queuedLogsCount} saved on phone` : undefined,
      );
    } else if (queuedLogsCount > 0) {
      toast.info('Syncing', `Uploading ${queuedLogsCount} item(s)...`);
    } else {
      toast.success('Synced', 'Data is up to date.');
    }
  };

  const visibleRoutes = state.routes.filter((route) => {
    if (!VISIBLE_TABS.has(route.name)) return false;
    const options = descriptors[route.key]?.options as
      | { href?: string | null }
      | undefined;
    return options?.href !== null;
  });

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        bottom: 0,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 14,
        gap: 10,
        paddingBottom: Math.max(insets.bottom, 12),
      }}>
      {/* RVeM Floating Concentric Squircle Dock */}
      <View
        style={{
          position: 'relative',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          height: DOCK_TOTAL_HEIGHT,
          padding: DOCK_PADDING,
          borderRadius: DOCK_RADIUS,
          borderCurve: 'continuous',
          backgroundColor: dockBg,
          elevation: 10,
          shadowColor: '#0A0B0E',
          shadowOpacity: isDark ? 0.45 : 0.22,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: 8 },
          gap: 2,
        }}>
        {/* Spring-Sliding Selected Squircle Fill */}
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: 'absolute',
              left: 0,
              borderRadius: INNER_RADIUS,
              borderCurve: 'continuous',
              backgroundColor: roofiNavigation.activeSurface,
            },
            activeSquircleStyle,
          ]}
        />

        {visibleRoutes.map((route) => {
          const routeIndex = state.routes.findIndex((r) => r.key === route.key);
          const options = descriptors[route.key]?.options as
            | {
                tabBarLabel?: string;
                title?: string;
                tabBarAccessibilityLabel?: string;
              }
            | undefined;

          const isFocused = state.index === routeIndex;
          const label =
            typeof options?.tabBarLabel === 'string'
              ? options.tabBarLabel
              : typeof options?.title === 'string'
                ? options.title
                : route.name;

          const iconName = tabIcons[route.name] ?? 'home';
          const fg = isFocused ? roofiNavigation.foreground : inactiveFg;

          const onPress = () => {
            const event = emitter.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const onLongPress = () => {
            emitter.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          const handleLayout = (e: LayoutChangeEvent) => {
            const { x, y, width, height } = e.nativeEvent.layout;
            layoutsRef.current[route.key] = { x, y, width, height };
            if (isFocused) {
              syncPillToKey(route.key);
            }
          };

          return (
            <PressableScale
              key={route.key}
              onLayout={handleLayout}
              accessibilityRole="button"
              accessibilityState={{ selected: isFocused }}
              accessibilityLabel={options?.tabBarAccessibilityLabel ?? label}
              pressedScale={0.96}
              onPress={onPress}
              onLongPress={onLongPress}
              style={{
                height: TAB_HEIGHT,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 5,
                paddingHorizontal: 11,
                borderRadius: INNER_RADIUS,
                borderCurve: 'continuous',
                zIndex: 1,
              }}>
              <PlannerIcon
                name={iconName}
                size={18}
                color={fg}
                strokeWidth={isFocused ? 2.2 : 1.75}
              />
              <Text
                numberOfLines={1}
                style={{
                  color: fg,
                  fontFamily: isFocused
                    ? roofiTypography.fontFamily.bodyBold
                    : roofiTypography.fontFamily.body,
                  fontSize: 12.5,
                  letterSpacing: -0.15,
                }}>
                {label}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      {/* Detached Matching Squircle Sync Action Button */}
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`Sync satellite data and offline queue (${queuedLogsCount} queued)`}
        pressedScale={0.95}
        onPress={() => void handleSyncPress()}
        style={{
          position: 'relative',
          width: DOCK_TOTAL_HEIGHT,
          height: DOCK_TOTAL_HEIGHT,
          borderRadius: DOCK_RADIUS,
          borderCurve: 'continuous',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: syncFillColor,
          elevation: 10,
          shadowColor: '#0A0B0E',
          shadowOpacity: isDark ? 0.42 : 0.2,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
        }}>
        <PlannerIcon
          name="repeat"
          size={20}
          color={syncIconColor}
          strokeWidth={2.2}
        />

        {queuedLogsCount > 0 && (
          <View
            style={{
              position: 'absolute',
              top: -4,
              right: -4,
              minWidth: 20,
              height: 20,
              paddingHorizontal: 5,
              borderRadius: roofiRadii.pill,
              backgroundColor: brandPalette.chineseBlack,
              borderWidth: 2,
              borderColor: isDark ? '#20222A' : '#FFFFFF',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Text
              style={{
                color: '#FFFFFF',
                fontFamily: roofiTypography.fontFamily.bodyBold,
                fontSize: 10.5,
              }}>
              {queuedLogsCount > 99 ? '99+' : queuedLogsCount}
            </Text>
          </View>
        )}
      </PressableScale>
    </View>
  );
}

export default function AppTabs() {
  return (
    <Tabs
      tabBar={(props) => <RoofiBottomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: 'Chat', tabBarAccessibilityLabel: 'Chat' }}
      />
      <Tabs.Screen
        name="guide"
        options={{ title: 'Guide', tabBarAccessibilityLabel: 'Planting Guide' }}
      />
      <Tabs.Screen
        name="scan"
        options={{ title: 'Scan', tabBarAccessibilityLabel: 'Plot Check' }}
      />
      <Tabs.Screen
        name="profile"
        options={{ title: 'Profile', tabBarAccessibilityLabel: 'Profile' }}
      />
    </Tabs>
  );
}
