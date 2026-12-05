import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { CropSequenceStrip } from '@/components/crop-sequence-strip';
import { TopBarHeader } from '@/components/design-system';
import { PlotSelectorPill } from '@/components/plot-selector-modal';
import { SmsShareModal } from '@/components/sms-share-modal';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui';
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
import { baseScores, rankProbabilities } from '@/lib/scoring';
import {
  buildSmsSummaryCard,
  estimateNitrogenOffsetSummary,
} from '@/lib/sms-export';
import { toast } from '@/lib/toast';
import { useTheme } from '@/theme/useTheme';

function cleanStrategyName(name: string): string {
  return name.replace(/^(Strategy\s+[A-Z]|Baseline):\s*/i, '');
}

function cleanBenefitLine(text: string): string {
  return text.replace(
    /Biological nitrogen fixation \(~30-60 kg N\/ha\) lowers urea dependence/i,
    'Natural nitrogen saves 2 bags of urea per hectare',
  );
}

export default function PlantingGuideScreen() {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const { selectedCell, strategies, weights, logFarmerDecision } =
    usePilotState();

  const [smsPreview, setSmsPreview] = useState<{
    strategyName: string;
    message: string;
  } | null>(null);

  const ranked = useMemo(() => {
    const matrix = strategies.map((s) => [...s.criterionScores]);
    const scores = baseScores(matrix, [...weights]);
    const stability = rankProbabilities(matrix, [...weights], {
      runs: 2000,
      seed: 42,
    });
    return strategies
      .map((strategy, idx) => ({
        strategy,
        score: scores[idx] ?? 0,
        winProb: stability.probabilityFirst[idx] ?? 0,
      }))
      .sort((a, b) => b.score - a.score);
  }, [strategies, weights]);

  const handleSavePlan = async (code: string, name: string) => {
    const baseScoreMap: Record<string, number> = {};
    const rankProbMap: Record<string, number> = {};
    ranked.forEach((item) => {
      baseScoreMap[item.strategy.code] = Number(item.score.toFixed(4));
      rankProbMap[item.strategy.code] = Number(item.winProb.toFixed(4));
    });
    const res = await logFarmerDecision({
      selectedStrategyCode: code,
      computedBaseScores: baseScoreMap,
      rankProbabilities: rankProbMap,
      reasoningNotes: 'Chosen from Planting Guide',
    });
    if (res.status === 'submitted') {
      toast.success('Plan saved', cleanStrategyName(name));
    } else {
      toast.warning('Saved offline', 'Will sync when online.');
    }
  };

  const handleShareSms = (idx: number) => {
    const item = ranked[idx];
    if (!item) return;
    const message = buildSmsSummaryCard({
      cellId: selectedCell.cellId,
      strategy: item.strategy,
      baseScorePct: Math.round(item.score * 100),
      winProbPct: Math.round(item.winProb * 100),
      scenarioLabel: 'Normal',
    });
    setSmsPreview({
      strategyName: cleanStrategyName(item.strategy.name),
      message,
    });
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}>
      <TopBarHeader title="Guide" rightSlot={<PlotSelectorPill />} />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Section 1: What to Plant */}
        <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
          Best Crops to Plant
        </Text>

        {ranked.map((item, idx) => {
          const { strategy } = item;
          const isBest = idx === 0;
          const nOffset = estimateNitrogenOffsetSummary(strategy);
          const headlineBenefit = strategy.expectedBenefits[0]
            ? cleanBenefitLine(strategy.expectedBenefits[0])
            : '';

          return (
            <View
              key={strategy.code}
              style={[
                styles.card,
                !isDark && CardShadow,
                { backgroundColor: colors.surface },
              ]}>
              <View style={styles.cardHeader}>
                <Text
                  style={[styles.planName, { color: colors.foreground }]}
                  numberOfLines={2}>
                  {cleanStrategyName(strategy.name)}
                </Text>
                {isBest ? (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: colors.electricGreen.surface },
                    ]}>
                    <Text
                      style={[
                        styles.badgeText,
                        { color: colors.electricGreen.ink },
                      ]}>
                      Top Pick
                    </Text>
                  </View>
                ) : strategy.isBaseline ? (
                  <View
                    style={[
                      styles.badge,
                      { backgroundColor: colors.surfaceSubtle },
                    ]}>
                    <Text
                      style={[styles.badgeText, { color: colors.secondary }]}>
                      Usual Way
                    </Text>
                  </View>
                ) : null}
              </View>

              <CropSequenceStrip
                sequence={strategy.sequence}
                isBaseline={strategy.isBaseline}
              />

              {headlineBenefit ? (
                <ThemedText type="small" themeColor="secondary">
                  {headlineBenefit}
                </ThemedText>
              ) : null}

              {nOffset.ureaBagsSavedPerHa > 0 ? (
                <Text
                  style={[
                    styles.savingNote,
                    { color: colors.electricBlue.ink },
                  ]}>
                  Saves {nOffset.ureaBagsSavedPerHa} bags of urea / ha
                </Text>
              ) : null}

              <View style={styles.actionRow}>
                <View style={styles.flexOne}>
                  <Button
                    title="Share Twi SMS"
                    onPress={() => handleShareSms(idx)}
                    secondary
                  />
                </View>
                <View style={styles.flexOne}>
                  <Button
                    title="Save Plan"
                    onPress={() =>
                      void handleSavePlan(strategy.code, strategy.name)
                    }
                  />
                </View>
              </View>
            </View>
          );
        })}

        {/* Section 2: 12-Month Rain & Planting Guide */}
        <Text
          style={[
            styles.sectionTitle,
            { color: colors.foreground, marginTop: 6 },
          ]}>
          12-Month Rain &amp; Planting Guide
        </Text>

        <View
          style={[
            styles.card,
            !isDark && CardShadow,
            { backgroundColor: colors.surface, gap: 14 },
          ]}>
          {SEASONAL_VULNERABILITY_CALENDAR.map((month, idx) => {
            const isPlantingRain =
              !month.bareFieldRisk && month.rainReliability !== 'Low';
            const badgeBg = month.bareFieldRisk
              ? colors.electricYellow.surface
              : isPlantingRain
                ? colors.electricGreen.surface
                : colors.electricBlue.surface;
            const badgeText = month.bareFieldRisk
              ? colors.electricYellow.ink
              : isPlantingRain
                ? colors.electricGreen.ink
                : colors.electricBlue.ink;
            const statusLabel = month.bareFieldRisk
              ? 'Dry · Mulch'
              : isPlantingRain
                ? 'Rain · Plant'
                : 'Harvest';

            return (
              <View
                key={month.id}
                style={[
                  styles.monthRow,
                  idx > 0 && {
                    borderTopWidth: StyleSheet.hairlineWidth,
                    borderTopColor: colors.divider,
                    paddingTop: 12,
                  },
                ]}>
                <View style={styles.monthTopRow}>
                  <View style={styles.monthNameGroup}>
                    <Text
                      style={[
                        styles.monthLabel,
                        { color: colors.foreground },
                      ]}>
                      {month.monthLabel}
                    </Text>
                    <ThemedText type="small" themeColor="secondary">
                      {month.rainMm} mm rain
                    </ThemedText>
                  </View>

                  <View style={[styles.badge, { backgroundColor: badgeBg }]}>
                    <Text style={[styles.badgeText, { color: badgeText }]}>
                      {statusLabel}
                    </Text>
                  </View>
                </View>

                <ThemedText type="small" themeColor="secondary">
                  {month.summaryNote}
                </ThemedText>
              </View>
            );
          })}
        </View>
      </ScrollView>

      <SmsShareModal
        visible={smsPreview !== null}
        strategyName={smsPreview?.strategyName ?? ''}
        message={smsPreview?.message ?? ''}
        onClose={() => setSmsPreview(null)}
      />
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
  sectionTitle: {
    fontFamily: roofiTypography.fontFamily.display,
    fontSize: 18,
    letterSpacing: -0.25,
  },
  card: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  planName: {
    flex: 1,
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 16,
    letterSpacing: -0.15,
  },
  badge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  badgeText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 11.5,
  },
  savingNote: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 12.5,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 2,
  },
  flexOne: { flex: 1 },
  monthRow: {
    gap: 4,
  },
  monthTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  monthNameGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  monthLabel: {
    fontFamily: roofiTypography.fontFamily.display,
    fontSize: 16,
    width: 38,
  },
});
