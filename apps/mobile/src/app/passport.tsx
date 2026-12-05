import { useRouter } from 'expo-router';
import { AlertTriangle, BadgeCheck, Radar } from 'lucide-react-native';
import { useState } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import {
  SegmentedPillBar,
  SmartInsightCard,
  ThreeZoneGaugeBar,
  TopBarHeader,
} from '@/components/design-system';
import { ScanPlotPanel } from '@/components/farm/scan-plot-panel';
import { ThemedText } from '@/components/themed-text';
import type { EvidencePassportEntry } from '@/constants/pilot-data';
import {
  BottomTabInset,
  CardShadow,
  MaxContentWidth,
  roofiRadii,
  roofiSpacing,
} from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { usePilotState } from '@/hooks/use-pilot-state';
import { useTheme } from '@/hooks/use-theme';

type TierFilter = 'all' | 'data' | 'science' | 'hypothesis';

const TIER_FILTER_OPTIONS = [
  { id: 'all', label: 'All' },
  { id: 'data', label: 'Data' },
  { id: 'science', label: 'Science' },
  { id: 'hypothesis', label: 'Hypoth.' },
] as const;

const EVIDENCE_TIER_LABELS: Record<
  EvidencePassportEntry['evidenceTier'],
  string
> = {
  established_science: 'Established science',
  data_derived_finding: 'Data-derived',
  farmer_reported_observation: 'Farmer-reported',
  unverified_hypothesis: 'Unverified hypothesis',
  expert_validated_insight: 'Expert-validated',
};

const CONFIDENCE_BY_TIER: Record<
  EvidencePassportEntry['evidenceTier'],
  number
> = {
  expert_validated_insight: 92,
  established_science: 86,
  data_derived_finding: 74,
  farmer_reported_observation: 58,
  unverified_hypothesis: 42,
};

export default function PassportScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { session } = useAuth();
  const isOfficer =
    session?.role === 'extension_officer' || session?.role === 'agronomist';
  const { selectedCell, passports } = usePilotState();
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');

  const visiblePassports = passports.filter((ep) => {
    if (tierFilter === 'data') return ep.evidenceTier === 'data_derived_finding';
    if (tierFilter === 'science')
      return ep.evidenceTier === 'established_science';
    if (tierFilter === 'hypothesis')
      return ep.evidenceTier === 'unverified_hypothesis';
    return true;
  });

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safeArea, { backgroundColor: theme.background }]}>
      <TopBarHeader
        title={isOfficer ? 'Evidence Passports' : 'Scan My Plot'}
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
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {isOfficer ? (
          <>
            <SegmentedPillBar
              options={TIER_FILTER_OPTIONS}
              selectedId={tierFilter}
              onSelect={setTierFilter}
            />

            {visiblePassports.map((passport) => {
              const isHypothesis =
                passport.evidenceTier === 'unverified_hypothesis';
              const isDataDerived =
                passport.evidenceTier === 'data_derived_finding';
              const pillBg = isHypothesis
                ? theme.gold.surface
                : isDataDerived
                  ? theme.personal.surface
                  : theme.sage.surface;
              const pillFg = isHypothesis
                ? theme.gold.ink
                : isDataDerived
                  ? theme.personal.ink
                  : theme.sage.ink;

              return (
                <View
                  key={passport.id}
                  style={[
                    styles.passportCard,
                    CardShadow,
                    { backgroundColor: theme.surface },
                  ]}>
                  <View style={styles.cardHeader}>
                    <ThemedText type="sectionTitle" style={styles.flexOne}>
                      {passport.title}
                    </ThemedText>
                    <View style={[styles.tierPill, { backgroundColor: pillBg }]}>
                      {isHypothesis ? (
                        <AlertTriangle size={12} color={pillFg} />
                      ) : isDataDerived ? (
                        <Radar size={12} color={pillFg} />
                      ) : (
                        <BadgeCheck size={12} color={pillFg} />
                      )}
                      <ThemedText type="code" style={{ color: pillFg }}>
                        {EVIDENCE_TIER_LABELS[
                          passport.evidenceTier
                        ].toUpperCase()}
                      </ThemedText>
                    </View>
                  </View>

                  <ThemedText type="default" themeColor="secondary">
                    {passport.observationSummary}
                  </ThemedText>

                  <View style={styles.datasetChipsRow}>
                    {passport.datasetsUsed.map((ds) => (
                      <View
                        key={ds}
                        style={[
                          styles.datasetChip,
                          { backgroundColor: theme.surfaceSubtle },
                        ]}>
                        <ThemedText type="code" themeColor="secondary">
                          {ds}
                        </ThemedText>
                      </View>
                    ))}
                  </View>

                  <ThreeZoneGaugeBar
                    label="Evidence strength & uncertainty"
                    scorePercent={CONFIDENCE_BY_TIER[passport.evidenceTier]}
                    zoneLabels={['Hypothesis', 'Data-derived', 'Validated']}
                  />

                  <View
                    style={[styles.divider, { backgroundColor: theme.border }]}
                  />

                  <ThemedText type="small" themeColor="secondary">
                    Coverage: {passport.spatialTemporalCoverage}
                  </ThemedText>
                  <ThemedText type="small" themeColor="secondary">
                    Scale honesty: {passport.scaleHonestyNote}
                  </ThemedText>

                  <SmartInsightCard
                    icon={{
                      ios: isHypothesis ? 'exclamationmark.triangle' : 'leaf',
                      android: isHypothesis ? 'warning' : 'eco',
                      web: isHypothesis ? 'warning' : 'eco',
                    }}
                    category="REQUIRED LOCAL REVIEW"
                    headline={passport.requiredLocalReview[0]}
                    footer={`Info gap: ${passport.informationGaps[0]}`}
                    tone={isHypothesis ? 'amber' : 'green'}
                  />
                </View>
              );
            })}
          </>
        ) : (
          <ScanPlotPanel />
        )}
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
  passportCard: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: roofiSpacing[2],
  },
  flexOne: { flex: 1, gap: 2 },
  tierPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: roofiRadii.pill,
  },
  datasetChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  datasetChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: roofiRadii.pill,
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
