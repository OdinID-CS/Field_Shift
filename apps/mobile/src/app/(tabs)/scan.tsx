import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBarHeader } from '@/components/design-system';
import { ScanPlotPanel } from '@/components/farm/scan-plot-panel';
import { PlotSelectorPill } from '@/components/plot-selector-modal';
import {
  BottomTabInset,
  MaxContentWidth,
  roofiSpacing,
} from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export default function ScanTabScreen() {
  const theme = useTheme();

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: theme.background }]}>
      <TopBarHeader title="Plot Check" rightSlot={<PlotSelectorPill />} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <ScanPlotPanel />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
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
