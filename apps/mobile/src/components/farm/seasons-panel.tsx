import { useEffect, useRef, useState, type ReactNode } from 'react';
import {
  Animated,
  Easing,
  LayoutAnimation,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { BarChart } from 'react-native-gifted-charts';

import { DekadHeatmapMatrix } from '@/components/dekad-heatmap-matrix';
import {
  type ChartPoint,
  HeroStatusCard,
  InteractiveAreaChartCard,
} from '@/components/design-system';
import { PlannerIcon } from '@/components/icons';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Heading } from '@/components/ui';
import { SEASONAL_VULNERABILITY_CALENDAR } from '@/constants/pilot-data';
import {
  brandPalette,
  CardShadow,
  roofiRadii,
  roofiSpacing,
  roofiTypography,
} from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';

export type SeasonFilter = 'all' | 'bare' | 'cloud' | 'windows';

const FARMER_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'bare', label: 'Bare Risk' },
  { id: 'windows', label: 'Months' },
] as const;

const OFFICER_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'bare', label: 'Bare Risk' },
  { id: 'cloud', label: 'Cloud QA' },
  { id: 'windows', label: 'Windows' },
] as const;

const QA_TIER_LABELS = {
  high: 'QA: High clear-sky',
  moderate: 'QA: Moderate',
  low_cloud_gap: 'QA: Cloud-gap fill',
} as const;

const TEMP_BY_MONTH = [33, 35, 34, 31, 29, 27, 27, 28, 29, 29, 31, 32];
const ET0_BY_MONTH = [138, 140, 144, 130, 122, 112, 114, 118, 118, 120, 126, 132];

type ChartSectionKey = 'rain' | 'moisture' | 'temperature';

function CollapsibleChartSection({
  title,
  metricValue,
  summary,
  accentColor,
  span = 'full',
  isOpen,
  onToggle,
  children,
}: {
  title: string;
  metricValue: string;
  summary: string;
  accentColor: string;
  span?: 'half' | 'full';
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  const theme = useTheme();
  const anim = useRef(new Animated.Value(isOpen ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: isOpen ? 1 : 0,
      duration: 240,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, [anim, isOpen]);

  const chevronRotate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '90deg'],
  });
  const bodyTranslateY = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [10, 0],
  });
  const bodyScale = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1],
  });

  const isFullWidth = isOpen || span === 'full';

  return (
    <View
      style={[
        styles.windowCard,
        styles.bentoTile,
        CardShadow,
        {
          width: isFullWidth ? '100%' : undefined,
          flexBasis: isFullWidth ? '100%' : '48%',
          flexGrow: isFullWidth ? 0 : 1,
          backgroundColor: theme.surface,
          borderColor: isOpen ? accentColor : 'transparent',
          borderWidth: isOpen ? 1.5 : 0,
        },
      ]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.chartAccordionHeader,
          { opacity: pressed ? 0.8 : 1 },
        ]}>
        <View style={styles.bentoHeaderTop}>
          <View style={styles.chartTitleRow}>
            <View style={[styles.chartDot, { backgroundColor: accentColor }]} />
            <ThemedText
              type="small"
              themeColor="mutedText"
              style={styles.bentoMetaText}
              numberOfLines={1}>
              {metricValue}
            </ThemedText>
          </View>
          <View
            style={[
              styles.chartTogglePill,
              { backgroundColor: theme.surfaceSubtle },
            ]}>
            <ThemedText
              type="small"
              themeColor="secondary"
              style={styles.bentoMetaText}>
              {isOpen ? 'HIDE' : 'VIEW'}
            </ThemedText>
            <Animated.View style={{ transform: [{ rotate: chevronRotate }] }}>
              <PlannerIcon name="chevron" size={14} color={theme.secondary} />
            </Animated.View>
          </View>
        </View>

        <View style={styles.bentoTitleBlock}>
          <ThemedText
            type="default"
            style={styles.bentoTitleText}
            numberOfLines={2}>
            {title}
          </ThemedText>
          <ThemedText
            type="small"
            themeColor="mutedText"
            style={styles.bentoSummaryText}
            numberOfLines={1}>
            {summary}
          </ThemedText>
        </View>
      </Pressable>

      {isOpen && (
        <Animated.View
          style={[
            styles.chartBodyWrap,
            {
              opacity: anim,
              transform: [{ translateY: bodyTranslateY }, { scale: bodyScale }],
            },
          ]}>
          {children}
        </Animated.View>
      )}
    </View>
  );
}

export function SeasonsPanel() {
  const theme = useTheme();
  const { session } = useAuth();
  const isOfficer =
    session?.role === 'extension_officer' || session?.role === 'agronomist';

  const [filter, setFilter] = useState<SeasonFilter>('all');
  const [openCharts, setOpenCharts] = useState<Record<ChartSectionKey, boolean>>({
    rain: false,
    moisture: false,
    temperature: false,
  });

  const toggleChart = (key: ChartSectionKey) => {
    if (Platform.OS !== 'web') {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    }
    setOpenCharts((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const filteredWindows = SEASONAL_VULNERABILITY_CALENDAR.filter((item) => {
    if (filter === 'bare') return item.bareFieldRisk;
    if (filter === 'cloud') return item.qaTier === 'low_cloud_gap';
    return true;
  });

  const bareCount = SEASONAL_VULNERABILITY_CALENDAR.filter(
    (item) => item.bareFieldRisk,
  ).length;

  const moistureChartPoints: ChartPoint[] = SEASONAL_VULNERABILITY_CALENDAR.map(
    (w) => ({
      xLabel: w.monthLabel,
      value: Math.round(w.ndviSmooth * 100),
      calloutTitle: `${w.monthLabel} ${w.dekadRange}`,
    }),
  );

  const tempChartPoints: ChartPoint[] = SEASONAL_VULNERABILITY_CALENDAR.map(
    (w, idx) => ({
      xLabel: w.monthLabel,
      value: TEMP_BY_MONTH[idx],
      calloutTitle: `${w.monthLabel} Tmax`,
    }),
  );

  const rainEt0BarData = SEASONAL_VULNERABILITY_CALENDAR.flatMap((w, idx) => [
    {
      value: w.rainMm,
      label: w.monthLabel,
      spacing: 2,
      labelWidth: 26,
      frontColor: w.bareFieldRisk ? theme.primary : theme.sage.edge,
    },
    {
      value: ET0_BY_MONTH[idx],
      frontColor: theme.pair.edge,
    },
  ]);

  const filterOptions = isOfficer ? OFFICER_FILTER_OPTIONS : FARMER_FILTER_OPTIONS;

  return (
    <View style={styles.root}>
      <View style={styles.filterChipsRow}>
        {filterOptions.map((opt) => {
          const active = filter === opt.id;
          return (
            <PressableScale
              key={opt.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              pressedScale={0.96}
              onPress={() => setFilter(opt.id as SeasonFilter)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active
                    ? brandPalette.electricBlue
                    : theme.surface,
                },
              ]}>
              <Text
                style={{
                  color: active ? '#FFFFFF' : theme.secondary,
                  fontFamily: active
                    ? roofiTypography.fontFamily.bodyBold
                    : roofiTypography.fontFamily.body,
                  fontSize: 12.5,
                }}>
                {opt.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      {filter !== 'windows' ? (
        <>
          <DekadHeatmapMatrix windows={filteredWindows} />

          <HeroStatusCard
            value="67"
            unit="%"
            deltaText={
              filter === 'bare'
                ? `↓ ${bareCount} bare months exposed`
                : '↑ +14% vs dry baseline'
            }
            statusLabel={filter === 'bare' ? 'Bare Risk' : 'Optimal'}
            statusTone={filter === 'bare' ? 'warning' : 'optimal'}
            subtitle="Canopy Greenness & Moisture Window"
          />

          {isOfficer ? (
            <>
              <View style={styles.sectionRow}>
                <Heading title="Climate & Canopy Charts" />
              </View>

              <View style={styles.bentoGrid}>
                <CollapsibleChartSection
                  title="Vegetation Cover & Moisture"
                  metricValue="46% AVG"
                  summary="MIN 22% · MAX 72%"
                  accentColor="#1FB26B"
                  span="half"
                  isOpen={openCharts.moisture}
                  onToggle={() => toggleChart('moisture')}>
                  <InteractiveAreaChartCard
                    title="Vegetation Cover & Moisture"
                    points={moistureChartPoints}
                    unit="%"
                    colorTone="green"
                    statChips={['Avg 46%', 'Min 22%', 'Max 72%']}
                    yMin={0}
                    yMax={100}
                    yTickCount={4}
                  />
                </CollapsibleChartSection>

                <CollapsibleChartSection
                  title="Air & Surface Temperature"
                  metricValue="30°C AVG"
                  summary="MIN 27°C · MAX 35°C"
                  accentColor="#F9D601"
                  span="half"
                  isOpen={openCharts.temperature}
                  onToggle={() => toggleChart('temperature')}>
                  <InteractiveAreaChartCard
                    title="Air & Surface Temperature"
                    points={tempChartPoints}
                    unit="°C"
                    colorTone="amber"
                    statChips={['Avg 30°C', 'Min 27°C', 'Max 35°C']}
                    yMin={20}
                    yMax={40}
                    yTickCount={4}
                  />
                </CollapsibleChartSection>

                <CollapsibleChartSection
                  title="Rainfall vs. ET₀ Demand"
                  metricValue="1,426 MM/YR"
                  summary="MM / MONTH · WET VS BARE DIP"
                  accentColor={theme.sage.ink}
                  span="full"
                  isOpen={openCharts.rain}
                  onToggle={() => toggleChart('rain')}>
                  <View style={styles.statChipsRow}>
                    <View
                      style={[
                        styles.miniChip,
                        { backgroundColor: theme.sage.surface },
                      ]}>
                      <ThemedText type="code" style={{ color: theme.sage.ink }}>
                        Rain (Wet)
                      </ThemedText>
                    </View>
                    <View
                      style={[
                        styles.miniChip,
                        { backgroundColor: theme.personal.surface },
                      ]}>
                      <ThemedText
                        type="code"
                        style={{ color: theme.personal.ink }}>
                        Rain (Bare Dip)
                      </ThemedText>
                    </View>
                    <View
                      style={[
                        styles.miniChip,
                        { backgroundColor: theme.pair.surface },
                      ]}>
                      <ThemedText type="code" style={{ color: theme.pair.ink }}>
                        ET₀ Demand
                      </ThemedText>
                    </View>
                  </View>
                  <BarChart
                    data={rainEt0BarData}
                    barWidth={8}
                    spacing={12}
                    roundedTop
                    hideRules
                    noOfSections={4}
                    maxValue={240}
                    height={145}
                    xAxisThickness={0}
                    yAxisThickness={0}
                    yAxisTextStyle={{
                      color: theme.mutedText,
                      fontFamily: roofiTypography.fontFamily.body,
                      fontSize: 10,
                    }}
                    xAxisLabelTextStyle={{
                      color: theme.secondary,
                      fontFamily: roofiTypography.fontFamily.body,
                      fontSize: 10,
                    }}
                  />
                </CollapsibleChartSection>
              </View>
            </>
          ) : null}
        </>
      ) : (
        <>
          <View style={styles.sectionRow}>
            <Heading title="Monthly Windows" />
            <View
              style={[
                styles.countBadge,
                { backgroundColor: theme.surfaceSubtle },
              ]}>
              <ThemedText type="code" themeColor="secondary">
                {filteredWindows.length} ·{' '}
                {isOfficer ? 'NDVI < 0.28 BARE' : 'Bare Soil Risk'}
              </ThemedText>
            </View>
          </View>

          {filteredWindows.map((win) => (
            <View
              key={win.id}
              style={[
                styles.windowCard,
                CardShadow,
                { backgroundColor: theme.surface },
              ]}>
              <View style={styles.windowTopRow}>
                <View style={styles.flexOne}>
                  <ThemedText type="sectionTitle">
                    {win.monthLabel} · {win.dekadRange}
                  </ThemedText>
                  <ThemedText type="small" themeColor="secondary">
                    {win.seasonLabel}
                  </ThemedText>
                </View>

                <View style={styles.badgeColumn}>
                  {win.bareFieldRisk && (
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: theme.personal.surface },
                      ]}>
                      <ThemedText
                        type="code"
                        style={{ color: theme.personal.ink }}>
                        BARE RISK
                      </ThemedText>
                    </View>
                  )}
                  {isOfficer && win.qaTier !== 'high' && (
                    <View
                      style={[
                        styles.badge,
                        { backgroundColor: theme.surfaceSubtle },
                      ]}>
                      <ThemedText type="code" themeColor="secondary">
                        {QA_TIER_LABELS[win.qaTier]}
                      </ThemedText>
                    </View>
                  )}
                </View>
              </View>

              <View style={styles.statChipsRow}>
                <View
                  style={[
                    styles.miniChip,
                    { backgroundColor: theme.surfaceSubtle },
                  ]}>
                  <ThemedText type="code" themeColor="secondary">
                    Rain {win.rainMm} mm ({win.rainReliability})
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.miniChip,
                    { backgroundColor: theme.surfaceSubtle },
                  ]}>
                  <ThemedText type="code" themeColor="secondary">
                    {isOfficer
                      ? `SMAP z=${win.smapAnomalyZ >= 0 ? '+' : ''}${win.smapAnomalyZ.toFixed(2)}`
                      : win.smapAnomalyZ < -0.8
                        ? 'Soil: Very Dry'
                        : win.smapAnomalyZ < 0
                          ? 'Soil: Dry'
                          : win.smapAnomalyZ > 0.6
                            ? 'Soil: Wet'
                            : 'Soil: Moist'}
                  </ThemedText>
                </View>
                <View
                  style={[
                    styles.miniChip,
                    { backgroundColor: theme.sage.surface },
                  ]}>
                  <ThemedText type="code" style={{ color: theme.sage.ink }}>
                    {isOfficer
                      ? `NDVI ${win.ndviSmooth.toFixed(2)}`
                      : `Cover ${Math.round(win.ndviSmooth * 100)}%`}
                  </ThemedText>
                </View>
              </View>

              <ThemedText type="default" themeColor="secondary">
                {win.summaryNote}
              </ThemedText>
            </View>
          ))}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: roofiSpacing[4],
  },
  filterChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  sectionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 2,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: roofiRadii.pill,
  },
  windowCard: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 12,
  },
  windowTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: roofiSpacing[2],
  },
  flexOne: { flex: 1, gap: 2 },
  badgeColumn: {
    alignItems: 'flex-end',
    gap: 4,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: roofiRadii.pill,
  },
  statChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  miniChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: roofiRadii.pill,
  },
  bentoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  bentoTile: {
    flexGrow: 1,
    minWidth: 150,
  },
  chartAccordionHeader: {
    gap: 10,
  },
  bentoHeaderTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
  },
  bentoTitleBlock: {
    gap: 3,
  },
  bentoTitleText: {
    fontFamily: roofiTypography.fontFamily.body,
    fontWeight: '500',
    fontSize: 16,
    lineHeight: 21,
  },
  bentoMetaText: {
    fontFamily: roofiTypography.fontFamily.body,
    fontWeight: '400',
    fontSize: 11,
    letterSpacing: 0.4,
  },
  bentoSummaryText: {
    fontFamily: roofiTypography.fontFamily.body,
    fontWeight: '400',
    fontSize: 12,
  },
  chartTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  chartDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  chartTogglePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  chartBodyWrap: {
    paddingTop: 6,
    gap: 10,
  },
});
