import { useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SegmentedPillBar,
  TopBarHeader,
} from '@/components/design-system';
import { PlansPanel } from '@/components/farm/plans-panel';
import { ScanPlotPanel } from '@/components/farm/scan-plot-panel';
import { SeasonsPanel } from '@/components/farm/seasons-panel';
import { PlotSelectorPill } from '@/components/plot-selector-modal';
import {
  BottomTabInset,
  MaxContentWidth,
  roofiSpacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type FarmSegment = 'plans' | 'seasons' | 'scan';

const FARM_SEGMENTS = [
  { id: 'plans', label: 'Plans' },
  { id: 'seasons', label: 'Seasons' },
  { id: 'scan', label: 'Scan Plot' },
] as const;

export default function FarmScreen() {
  const theme = useTheme();
  const { segment } = useLocalSearchParams<{ segment?: string }>();
  const [activeSegment, setActiveSegment] = useState<FarmSegment>('plans');

  useEffect(() => {
    if (segment === 'plans' || segment === 'seasons' || segment === 'scan') {
      setActiveSegment(segment);
    }
  }, [segment]);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBarHeader title="Farm" rightSlot={<PlotSelectorPill />} />

      <View style={styles.segmentWrap}>
        <SegmentedPillBar
          options={FARM_SEGMENTS}
          selectedId={activeSegment}
          onSelect={(id) => setActiveSegment(id as FarmSegment)}
        />
      </View>

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        {activeSegment === 'plans' ? <PlansPanel /> : null}
        {activeSegment === 'seasons' ? <SeasonsPanel /> : null}
        {activeSegment === 'scan' ? <ScanPlotPanel /> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  segmentWrap: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: roofiSpacing[5],
    paddingBottom: roofiSpacing[2],
  },
  scroll: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: roofiSpacing[5],
    paddingTop: roofiSpacing[2],
    paddingBottom: BottomTabInset + roofiSpacing[6],
    gap: roofiSpacing[4],
  },
});
