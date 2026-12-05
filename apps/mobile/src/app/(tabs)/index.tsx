import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  KpiMetricCard,
  TopSearchRegionHeader,
} from '@/components/design-system';
import { PlannerIcon } from '@/components/icons';
import { PlotSelectorPill } from '@/components/plot-selector-modal';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Label } from '@/components/ui';
import { SEASONAL_VULNERABILITY_CALENDAR } from '@/constants/pilot-data';
import {
  BottomTabInset,
  CardShadow,
  MaxContentWidth,
  roofiRadii,
  roofiSpacing,
  roofiTypography,
} from '@/constants/theme';
import { usePilotState } from '@/hooks/use-pilot-state';
import { useTheme } from '@/hooks/use-theme';

export default function HomeScreen() {
  const theme = useTheme();
  const router = useRouter();
  const isDark = theme.background === '#111214';
  const { selectedCell, strategies } = usePilotState();

  const topPlan = strategies.find((s) => !s.isBaseline) ?? strategies[0];
  const monthIdx = Math.min(11, Math.max(0, new Date().getMonth()));
  const currentSeason =
    SEASONAL_VULNERABILITY_CALENDAR[monthIdx] ??
    SEASONAL_VULNERABILITY_CALENDAR[0];

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <TopSearchRegionHeader
        regionCaption="Ashanti Region"
        regionName="Ghana"
        rightAction={<PlotSelectorPill />}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <View style={styles.kpiGrid}>
          <View style={styles.kpiRow}>
            <KpiMetricCard
              icon={{
                ios: 'drop',
                android: 'water_drop',
                web: 'water_drop',
              }}
              value={selectedCell.soilMoisturePct}
              unit="%"
              label="Soil Moisture"
            />
            <KpiMetricCard
              icon={{
                ios: 'leaf',
                android: 'eco',
                web: 'eco',
              }}
              value={selectedCell.canopyPct}
              unit="%"
              label="Ground Cover"
            />
          </View>
          <View style={styles.kpiRow}>
            <KpiMetricCard
              icon={{
                ios: 'thermometer.medium',
                android: 'thermostat',
                web: 'thermostat',
              }}
              value={selectedCell.airTempC}
              unit="°C"
              label="Air Temp"
            />
            <KpiMetricCard
              icon={{
                ios: 'cloud.rain',
                android: 'water_drop',
                web: 'water_drop',
              }}
              value={`${selectedCell.typicalAnnualRainMm}`}
              unit=" mm"
              label="Typical Rain"
            />
          </View>
        </View>

        {/* This Month Window Glance */}
        <PressableScale
          accessibilityRole="button"
          pressedScale={0.98}
          onPress={() =>
            router.push({
              pathname: '/(tabs)/tools',
              params: { segment: 'seasons' },
            })
          }
          style={[
            styles.card,
            !isDark && CardShadow,
            { backgroundColor: theme.surface },
          ]}>
          <View style={styles.cardHeaderRow}>
            <View style={styles.flexOne}>
              <Label>THIS MONTH</Label>
              <ThemedText type="sectionTitle">
                {currentSeason.monthLabel} · {currentSeason.seasonLabel}
              </ThemedText>
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: currentSeason.bareFieldRisk
                    ? theme.gold.surface
                    : theme.sage.surface,
                },
              ]}>
              <Text
                style={[
                  styles.statusBadgeText,
                  {
                    color: currentSeason.bareFieldRisk
                      ? theme.gold.ink
                      : theme.sage.ink,
                  },
                ]}>
                {currentSeason.bareFieldRisk
                  ? 'Bare Risk'
                  : `${currentSeason.rainMm} mm Rain`}
              </Text>
            </View>
          </View>

          <ThemedText type="small" themeColor="secondary">
            {currentSeason.summaryNote}
          </ThemedText>

          <View style={styles.linkRow}>
            <Text style={[styles.linkText, { color: theme.primary }]}>
              View Planting Seasons
            </Text>
            <PlannerIcon name="chevron" size={14} color={theme.primary} />
          </View>
        </PressableScale>

        {/* Suggested Crop Plan */}
        {topPlan ? (
          <View
            style={[
              styles.card,
              !isDark && CardShadow,
              { backgroundColor: theme.surface },
            ]}>
            <View style={styles.scaleLauncherTop}>
              <View
                style={[
                  styles.scaleLauncherIconBox,
                  { backgroundColor: theme.sage.surface },
                ]}>
                <PlannerIcon name="zap" size={20} color={theme.sage.ink} />
              </View>
              <View style={styles.flexOne}>
                <Label>SUGGESTED PLAN</Label>
                <ThemedText type="sectionTitle">{topPlan.name}</ThemedText>
                <ThemedText type="small" themeColor="secondary">
                  {topPlan.sequence}
                </ThemedText>
              </View>
            </View>

            <View style={styles.kpiRow}>
              <PressableScale
                accessibilityRole="button"
                pressedScale={0.97}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/tools',
                    params: { segment: 'plans' },
                  })
                }
                style={[
                  styles.actionBtn,
                  {
                    flex: 1,
                    backgroundColor: theme.primary,
                  },
                ]}>
                <Text style={[styles.actionBtnText, { color: '#FFFFFF' }]}>
                  Compare Plans
                </Text>
                <PlannerIcon name="chevron" size={16} color="#FFFFFF" />
              </PressableScale>

              <PressableScale
                accessibilityRole="button"
                pressedScale={0.97}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/tools',
                    params: { segment: 'scan' },
                  })
                }
                style={[
                  styles.actionBtn,
                  {
                    flex: 1,
                    backgroundColor: theme.surfaceSubtle,
                  },
                ]}>
                <Text
                  style={[styles.actionBtnText, { color: theme.foreground }]}>
                  Scan Plot
                </Text>
                <PlannerIcon
                  name="passport"
                  size={16}
                  color={theme.foreground}
                />
              </PressableScale>
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  scrollContent: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: roofiSpacing[5],
    paddingTop: roofiSpacing[2],
    paddingBottom: BottomTabInset + roofiSpacing[6],
    gap: roofiSpacing[4],
  },
  kpiGrid: {
    gap: 12,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: 12,
  },
  card: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  statusBadgeText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 11.5,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingTop: 2,
  },
  linkText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 13,
  },
  scaleLauncherTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  scaleLauncherIconBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexOne: { flex: 1, gap: 3 },
  actionBtn: {
    height: 46,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    paddingHorizontal: roofiSpacing[4],
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actionBtnText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 13.5,
    letterSpacing: -0.1,
  },
});
