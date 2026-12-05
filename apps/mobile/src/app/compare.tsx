import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBarHeader } from '@/components/design-system';
import { PlansPanel } from '@/components/farm/plans-panel';
import {
  BottomTabInset,
  MaxContentWidth,
  roofiSpacing,
} from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { usePilotState } from '@/hooks/use-pilot-state';
import { useTheme } from '@/hooks/use-theme';

export default function CompareScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session } = useAuth();
  const isOfficer =
    session?.role === 'extension_officer' || session?.role === 'agronomist';
  const { selectedCell } = usePilotState();
  const [showPriorityEditor, setShowPriorityEditor] = useState(false);

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <TopBarHeader
        title="Compare Plans"
        subtitle={selectedCell.zoneName.split(' ')[0]}
        leftAction={{
          id: 'back',
          icon: {
            ios: 'chevron.left',
            android: 'arrow_back',
            web: 'arrow_back',
          },
          onPress: () => router.back(),
          accessibilityLabel: 'Back',
        }}
        rightActions={
          isOfficer
            ? [
                {
                  id: 'preset-filter',
                  icon: {
                    ios: 'slider.horizontal.3',
                    android: 'tune',
                    web: 'tune',
                  },
                  onPress: () => setShowPriorityEditor((v) => !v),
                  accessibilityLabel: 'Toggle priority weight sliders',
                },
              ]
            : undefined
        }
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        <PlansPanel
          showPriorityEditor={showPriorityEditor}
          onTogglePriorityEditor={() => setShowPriorityEditor((v) => !v)}
        />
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
});
