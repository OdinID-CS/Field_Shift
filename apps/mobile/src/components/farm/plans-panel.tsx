import Slider from '@react-native-community/slider';
import { Layers, ShieldCheck, Sprout } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { CropSequenceStrip } from '@/components/crop-sequence-strip';
import { ThreeZoneGaugeBar } from '@/components/design-system';
import { PressableScale } from '@/components/pressable-scale';
import { SmsShareModal } from '@/components/sms-share-modal';
import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui';
import {
  PRIORITY_PRESETS,
  SCORING_CRITERIA,
} from '@/constants/pilot-data';
import {
  brandPalette,
  CardShadow,
  roofiRadii,
  roofiSpacing,
  roofiTypography,
} from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { usePilotState } from '@/hooks/use-pilot-state';
import { useTheme } from '@/hooks/use-theme';
import {
  fetchRemoteStressTest,
  type RemoteStressTestResult,
} from '@/lib/decision-api';
import { baseScores, rankProbabilities } from '@/lib/scoring';
import {
  buildSmsSummaryCard,
  estimateNitrogenOffsetSummary,
} from '@/lib/sms-export';
import {
  applyClimateStressToStrategies,
  CLIMATE_STRESS_SCENARIOS,
  computeMinimaxRegretRankings,
  type ClimateStressId,
} from '@/lib/stress';
import { toast } from '@/lib/toast';

const PRESET_OPTIONS = PRIORITY_PRESETS.map((p) => ({
  id: p.id,
  label: p.label
    .replace(' & Erosion', '')
    .replace(' Focus', '')
    .replace('-First', ''),
}));

const STRESS_LABELS: Record<ClimateStressId, string> = {
  baseline: 'Normal',
  moderate_drought: 'Dry spell',
  severe_heat_drought: 'Severe dry',
  intense_rainfall: 'Heavy rain',
};

export function PlansPanel({
  showPriorityEditor = false,
  onTogglePriorityEditor,
}: {
  showPriorityEditor?: boolean;
  onTogglePriorityEditor?: () => void;
}) {
  const theme = useTheme();
  const isDark = theme.background === '#111214';
  const { session } = useAuth();
  const isOfficer =
    session?.role === 'extension_officer' || session?.role === 'agronomist';
  const {
    selectedCell,
    weights,
    setExactWeightAt,
    applyPreset,
    strategies,
    logFarmerDecision,
  } = usePilotState();

  const [activePresetId, setActivePresetId] = useState<string>(
    PRIORITY_PRESETS[0].id,
  );
  const [stressId, setStressId] = useState<ClimateStressId>('baseline');
  const [viewMode, setViewMode] = useState<'cards' | 'matrix'>('cards');
  const [localShowWeights, setLocalShowWeights] = useState(false);
  const [expandedCode, setExpandedCode] = useState<string | null>(null);
  const [smsPreview, setSmsPreview] = useState<{
    strategyName: string;
    message: string;
  } | null>(null);
  const [remoteResult, setRemoteResult] =
    useState<RemoteStressTestResult | null>(null);

  const weightsVisible = onTogglePriorityEditor
    ? showPriorityEditor
    : localShowWeights;

  useEffect(() => {
    let active = true;
    void fetchRemoteStressTest({
      strategies,
      weights: [...weights],
      stressId,
      runs: 2000,
      seed: 42,
    }).then((result) => {
      if (active) {
        setRemoteResult(result);
      }
    });
    return () => {
      active = false;
    };
  }, [strategies, weights, stressId]);

  const baselineMatrix = strategies.map((s) => [...s.criterionScores]);
  const localBaselineScores = baseScores(baselineMatrix, [...weights]);
  const localScoreMatrix = applyClimateStressToStrategies(strategies, stressId);
  const localComputedScores = baseScores(localScoreMatrix, [...weights]);
  const localStability = rankProbabilities(localScoreMatrix, [...weights], {
    runs: 2000,
    seed: 42,
  });
  const localMinimax = computeMinimaxRegretRankings(
    strategies,
    [...weights],
    baseScores,
  );

  const baselineScores =
    remoteResult && remoteResult.baselineBaseScores.length === strategies.length
      ? remoteResult.baselineBaseScores
      : localBaselineScores;
  const scoreMatrix =
    remoteResult && remoteResult.stressedMatrix.length === strategies.length
      ? remoteResult.stressedMatrix
      : localScoreMatrix;
  const computedScores =
    remoteResult && remoteResult.baseScores.length === strategies.length
      ? remoteResult.baseScores
      : localComputedScores;
  const stability =
    remoteResult &&
    remoteResult.probabilityFirst.length === strategies.length &&
    remoteResult.meanRank.length === strategies.length
      ? {
          probabilityFirst: remoteResult.probabilityFirst,
          meanRank: remoteResult.meanRank,
        }
      : localStability;
  const minimax = remoteResult ? remoteResult.minimax : localMinimax;

  const activeScenario =
    CLIMATE_STRESS_SCENARIOS.find((item) => item.id === stressId) ??
    CLIMATE_STRESS_SCENARIOS[0];

  const weightSum = weights.reduce((acc, w) => acc + w, 0);
  const rankedIndices = strategies
    .map((_, idx) => idx)
    .sort((a, b) => computedScores[b] - computedScores[a]);

  const handleSelectPreset = (id: string) => {
    const preset = PRIORITY_PRESETS.find((p) => p.id === id);
    if (preset) {
      setActivePresetId(id);
      applyPreset(preset.weights);
    }
  };

  const handleShareSms = (sIdx: number) => {
    const strategy = strategies[sIdx];
    const scorePct = Math.round(computedScores[sIdx] * 100);
    const probPct = Math.round(stability.probabilityFirst[sIdx] * 100);
    const deltaPct = Math.round(
      (computedScores[sIdx] - baselineScores[sIdx]) * 100,
    );
    const message = buildSmsSummaryCard({
      cellId: selectedCell.cellId,
      strategy,
      baseScorePct: scorePct,
      winProbPct: probPct,
      scenarioLabel: activeScenario.shortLabel,
      stressDeltaPct: stressId === 'baseline' ? undefined : deltaPct,
    });
    setSmsPreview({ strategyName: strategy.name, message });
  };

  const handleLogDecision = async (
    strategyCode: string,
    strategyName: string,
  ) => {
    const baseScoreMap: Record<string, number> = {};
    const rankProbMap: Record<string, number> = {};
    strategies.forEach((s, idx) => {
      baseScoreMap[s.code] = Number(computedScores[idx].toFixed(4));
      rankProbMap[s.code] = Number(stability.probabilityFirst[idx].toFixed(4));
    });
    const res = await logFarmerDecision({
      selectedStrategyCode: strategyCode,
      computedBaseScores: baseScoreMap,
      rankProbabilities: rankProbMap,
      reasoningNotes: `Selected under ${activeScenario.shortLabel} preset`,
    });
    if (res.status === 'submitted') {
      toast.success('Plan saved', strategyName);
    } else {
      toast.warning('Saved offline', 'Will sync when online.');
    }
  };

  return (
    <View style={styles.root}>
      {/* Compact Lightweight Filter Card */}
      <View
        style={[
          styles.filterCard,
          !isDark && CardShadow,
          { backgroundColor: theme.surface },
        ]}>
        <View style={styles.filterGroup}>
          <View style={styles.labelRow}>
            <Text style={[styles.filterLabel, { color: theme.secondary }]}>
              FOCUS
            </Text>
            {isOfficer ? (
              <View style={styles.officerUtilityRow}>
                <PressableScale
                  accessibilityRole="button"
                  pressedScale={0.95}
                  onPress={() =>
                    setViewMode((m) => (m === 'cards' ? 'matrix' : 'cards'))
                  }
                  style={[
                    styles.utilityPill,
                    {
                      backgroundColor:
                        viewMode === 'matrix'
                          ? theme.personal.surface
                          : theme.surfaceSubtle,
                    },
                  ]}>
                  <Text
                    style={[
                      styles.utilityPillText,
                      {
                        color:
                          viewMode === 'matrix'
                            ? theme.personal.ink
                            : theme.secondary,
                      },
                    ]}>
                    {viewMode === 'matrix' ? 'Cards' : 'Matrix'}
                  </Text>
                </PressableScale>
                {!onTogglePriorityEditor ? (
                  <PressableScale
                    accessibilityRole="button"
                    pressedScale={0.95}
                    onPress={() => setLocalShowWeights((v) => !v)}
                    style={[
                      styles.utilityPill,
                      {
                        backgroundColor: weightsVisible
                          ? theme.personal.surface
                          : theme.surfaceSubtle,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.utilityPillText,
                        {
                          color: weightsVisible
                            ? theme.personal.ink
                            : theme.secondary,
                        },
                      ]}>
                      {weightsVisible ? 'Done' : 'Weights'}
                    </Text>
                  </PressableScale>
                ) : null}
              </View>
            ) : null}
          </View>

          <View style={styles.chipsRow}>
            {PRESET_OPTIONS.map((opt) => {
              const active = activePresetId === opt.id;
              return (
                <PressableScale
                  key={opt.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  pressedScale={0.96}
                  onPress={() => handleSelectPreset(opt.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? brandPalette.electricBlue
                        : theme.surfaceSubtle,
                    },
                  ]}>
                  <Text
                    style={{
                      color: active ? '#FFFFFF' : theme.secondary,
                      fontFamily: active
                        ? roofiTypography.fontFamily.bodyBold
                        : roofiTypography.fontFamily.body,
                      fontSize: 12,
                    }}>
                    {opt.label}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </View>

        <View style={styles.filterGroup}>
          <Text style={[styles.filterLabel, { color: theme.secondary }]}>
            WEATHER
          </Text>
          <View style={styles.chipsRow}>
            {CLIMATE_STRESS_SCENARIOS.map((sc) => {
              const active = stressId === sc.id;
              const isSevere = sc.id !== 'baseline';
              return (
                <PressableScale
                  key={sc.id}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  pressedScale={0.96}
                  onPress={() => setStressId(sc.id)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: active
                        ? isSevere
                          ? theme.gold.surface
                          : theme.personal.surface
                        : theme.surfaceSubtle,
                    },
                  ]}>
                  <Text
                    style={{
                      color: active
                        ? isSevere
                          ? theme.gold.ink
                          : theme.personal.ink
                        : theme.secondary,
                      fontFamily: active
                        ? roofiTypography.fontFamily.bodyBold
                        : roofiTypography.fontFamily.body,
                      fontSize: 12,
                    }}>
                    {STRESS_LABELS[sc.id]}
                  </Text>
                </PressableScale>
              );
            })}
          </View>
        </View>
      </View>

      {isOfficer && weightsVisible && (
        <View
          style={[
            styles.editorCard,
            !isDark && CardShadow,
            { backgroundColor: theme.surface },
          ]}>
          <ThemedText type="sectionTitle">Custom Priority Weights</ThemedText>
          {SCORING_CRITERIA.map((criterion, idx) => {
            const sharePct = Math.round((weights[idx] / weightSum) * 100);
            return (
              <View key={criterion} style={styles.sliderBlock}>
                <View style={styles.weightRow}>
                  <ThemedText type="smallBold">{criterion}</ThemedText>
                  <ThemedText
                    type="code"
                    style={{ color: theme.personal.ink }}>
                    {sharePct}% share ({weights[idx].toFixed(2)})
                  </ThemedText>
                </View>
                <Slider
                  minimumValue={0.05}
                  maximumValue={1}
                  step={0.05}
                  value={weights[idx]}
                  onValueChange={(val) => setExactWeightAt(idx, val)}
                  minimumTrackTintColor={theme.primary}
                  maximumTrackTintColor={theme.border}
                  thumbTintColor={theme.primary}
                />
              </View>
            );
          })}
        </View>
      )}

      {viewMode === 'matrix' && (
        <View
          style={[
            styles.strategyCard,
            !isDark && CardShadow,
            { backgroundColor: theme.surface },
          ]}>
          <ThemedText type="sectionTitle">
            Strategy &amp; Regret Matrix ({STRESS_LABELS[stressId]})
          </ThemedText>
          <View
            style={[
              styles.matrixHeader,
              { borderBottomColor: theme.border },
            ]}>
            <ThemedText
              type="code"
              themeColor="mutedText"
              style={styles.matrixColName}>
              STRATEGY
            </ThemedText>
            <ThemedText
              type="code"
              themeColor="mutedText"
              style={styles.matrixColStat}>
              FIT
            </ThemedText>
            <ThemedText
              type="code"
              themeColor="mutedText"
              style={styles.matrixColStat}>
              WIN%
            </ThemedText>
            <ThemedText
              type="code"
              themeColor="mutedText"
              style={styles.matrixColStat}>
              REGRET
            </ThemedText>
          </View>
          {rankedIndices.map((sIdx) => {
            const s = strategies[sIdx];
            const isSafe = minimax.lowestRegretCode === s.code;
            const regret = minimax.rowsByCode[s.code];
            return (
              <View
                key={`mtx-${s.code}`}
                style={[
                  styles.matrixRow,
                  { borderBottomColor: theme.border },
                ]}>
                <View style={styles.matrixColName}>
                  <ThemedText type="smallBold" numberOfLines={1}>
                    {s.name}
                  </ThemedText>
                  {isSafe && (
                    <ThemedText
                      type="code"
                      style={{ color: theme.sage.ink }}>
                      Lowest-Regret Pick
                    </ThemedText>
                  )}
                </View>
                <ThemedText type="code" style={styles.matrixColStat}>
                  {Math.round(computedScores[sIdx] * 100)}
                </ThemedText>
                <ThemedText type="code" style={styles.matrixColStat}>
                  {Math.round(stability.probabilityFirst[sIdx] * 100)}%
                </ThemedText>
                <ThemedText
                  type="code"
                  style={[
                    styles.matrixColStat,
                    { color: isSafe ? theme.sage.ink : theme.warning },
                  ]}>
                  {regret ? `${Math.round(regret.maxRegret * 100)}%` : '—'}
                </ThemedText>
              </View>
            );
          })}
        </View>
      )}

      {viewMode === 'cards' &&
        rankedIndices.map((sIdx, rankPos) => {
          const strategy = strategies[sIdx];
          const scorePct = Math.round(computedScores[sIdx] * 100);
          const deltaPct = Math.round(
            (computedScores[sIdx] - baselineScores[sIdx]) * 100,
          );
          const probPct = Math.round(
            stability.probabilityFirst[sIdx] * 100,
          );
          const isExpanded = expandedCode === strategy.code;
          const isLowestRegret = minimax.lowestRegretCode === strategy.code;
          const regretRow = minimax.rowsByCode[strategy.code];
          const nOffset = estimateNitrogenOffsetSummary(strategy);

          return (
            <View
              key={strategy.code}
              style={[
                styles.strategyCard,
                !isDark && CardShadow,
                { backgroundColor: theme.surface },
              ]}>
              <CropSequenceStrip
                sequence={strategy.sequence}
                isBaseline={strategy.isBaseline}
              />

              <View style={styles.cardMetaRow}>
                <View style={styles.flexOne}>
                  <ThemedText type="sectionTitle">{strategy.name}</ThemedText>
                  {strategy.isBaseline ? (
                    <ThemedText type="small" themeColor="mutedText">
                      Current baseline
                    </ThemedText>
                  ) : null}
                </View>

                <View style={styles.statusRight}>
                  <View style={styles.onlineRow}>
                    <View
                      style={[
                        styles.onlineDot,
                        {
                          backgroundColor:
                            rankPos === 0 ? theme.primary : theme.warning,
                        },
                      ]}
                    />
                    <ThemedText type="smallBold">
                      #{rankPos + 1} · {probPct}% fit
                    </ThemedText>
                  </View>
                  {isOfficer || stressId !== 'baseline' ? (
                    <ThemedText type="small" themeColor="mutedText">
                      {isOfficer
                        ? `Mean rank ${stability.meanRank[sIdx].toFixed(2)}`
                        : ''}
                      {stressId !== 'baseline'
                        ? `${isOfficer ? ' · ' : ''}${deltaPct >= 0 ? `+${deltaPct}` : deltaPct}% vs base`
                        : ''}
                    </ThemedText>
                  ) : null}
                </View>
              </View>

              {(isLowestRegret ||
                nOffset.ureaBagsSavedPerHa > 0 ||
                nOffset.bareDaysAvoided > 0) && (
                <View style={styles.highlightChipsRow}>
                  {isLowestRegret && (
                    <View
                      style={[
                        styles.regretBadge,
                        { backgroundColor: theme.sage.surface },
                      ]}>
                      <ShieldCheck size={13} color={theme.sage.ink} />
                      <ThemedText
                        type="code"
                        style={{ color: theme.sage.ink }}>
                        {isOfficer
                          ? `Lowest-Regret${regretRow ? ` (${(regretRow.maxRegret * 100).toFixed(0)}%)` : ''}`
                          : 'Safest in Hard Weather'}
                      </ThemedText>
                    </View>
                  )}
                  {nOffset.ureaBagsSavedPerHa > 0 && (
                    <View
                      style={[
                        styles.regretBadge,
                        { backgroundColor: theme.surfaceSubtle },
                      ]}>
                      <Sprout size={13} color={theme.sage.edge} />
                      <ThemedText type="code" themeColor="secondary">
                        Saves {nOffset.ureaBagsSavedPerHa} urea bags/ha
                      </ThemedText>
                    </View>
                  )}
                  {nOffset.bareDaysAvoided > 0 && (
                    <View
                      style={[
                        styles.regretBadge,
                        { backgroundColor: theme.personal.surface },
                      ]}>
                      <Layers size={13} color={theme.primary} />
                      <ThemedText
                        type="code"
                        style={{ color: theme.personal.ink }}>
                        {nOffset.bareDaysAvoided} fewer bare days
                      </ThemedText>
                    </View>
                  )}
                </View>
              )}

              <ThreeZoneGaugeBar
                label="Weighted priority fit"
                scorePercent={scorePct}
                zoneLabels={['Low fit', 'Optimal', 'Robust']}
              />

              <View style={styles.actionRow}>
                <View style={styles.flexOne}>
                  <Button
                    title="Share SMS / Twi"
                    onPress={() => handleShareSms(sIdx)}
                    secondary
                  />
                </View>
                <View style={styles.flexOne}>
                  <Button
                    title="Save Plan"
                    onPress={() =>
                      void handleLogDecision(strategy.code, strategy.name)
                    }
                  />
                </View>
              </View>

              <PressableScale
                accessibilityRole="button"
                pressedScale={0.98}
                onPress={() =>
                  setExpandedCode(isExpanded ? null : strategy.code)
                }
                style={[
                  styles.expandToggle,
                  { backgroundColor: theme.surfaceSubtle },
                ]}>
                <ThemedText type="smallBold" themeColor="secondary">
                  {isExpanded ? 'Hide details' : 'Details'}
                </ThemedText>
              </PressableScale>

              {isExpanded && (
                <View style={styles.expandedBody}>
                  {isOfficer ? (
                    <View style={styles.criteriaChips}>
                      {SCORING_CRITERIA.map((criterion, cIdx) => (
                        <View
                          key={criterion}
                          style={[
                            styles.criterionChip,
                            { backgroundColor: theme.surfaceSubtle },
                          ]}>
                          <ThemedText type="code" themeColor="secondary">
                            {criterion.split(' ')[0]}:{' '}
                            {scoreMatrix[sIdx][cIdx].toFixed(2)}
                          </ThemedText>
                        </View>
                      ))}
                    </View>
                  ) : null}

                  <ThemedText type="smallBold">Expected benefits</ThemedText>
                  {strategy.expectedBenefits.map((benefit) => (
                    <ThemedText
                      key={benefit}
                      type="small"
                      themeColor="secondary">
                      • {benefit}
                    </ThemedText>
                  ))}

                  <ThemedText type="smallBold">Local checks</ThemedText>
                  {strategy.risksNeedingReview.map((risk) => (
                    <ThemedText
                      key={risk}
                      type="small"
                      themeColor="secondary">
                      • {risk}
                    </ThemedText>
                  ))}
                  {isOfficer
                    ? strategy.informationGaps.map((gap) => (
                        <ThemedText
                          key={gap}
                          type="small"
                          themeColor="secondary">
                          • Gap: {gap}
                        </ThemedText>
                      ))
                    : null}
                </View>
              )}
            </View>
          );
        })}

      <SmsShareModal
        visible={smsPreview !== null}
        strategyName={smsPreview?.strategyName ?? ''}
        message={smsPreview?.message ?? ''}
        onClose={() => setSmsPreview(null)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: roofiSpacing[4],
  },
  filterCard: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[4],
    gap: 12,
  },
  filterGroup: {
    gap: 7,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  filterLabel: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 10.5,
    letterSpacing: 0.7,
  },
  officerUtilityRow: {
    flexDirection: 'row',
    gap: 6,
  },
  utilityPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  utilityPillText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 11,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  chip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  editorCard: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 12,
  },
  weightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: roofiSpacing[2],
  },
  sliderBlock: {
    gap: 2,
  },
  matrixHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 6,
    borderBottomWidth: 1,
  },
  matrixRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  matrixColName: {
    flex: 1,
    paddingRight: 8,
  },
  matrixColStat: {
    width: 52,
    textAlign: 'right',
  },
  strategyCard: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 12,
  },
  cardMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: roofiSpacing[2],
  },
  flexOne: { flex: 1 },
  statusRight: {
    alignItems: 'flex-end',
    gap: 2,
  },
  onlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  onlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  expandToggle: {
    minHeight: 42,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  expandedBody: {
    gap: 6,
    paddingTop: 4,
  },
  criteriaChips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 4,
  },
  criterionChip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: roofiRadii.pill,
  },
  highlightChipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  regretBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: roofiRadii.pill,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
