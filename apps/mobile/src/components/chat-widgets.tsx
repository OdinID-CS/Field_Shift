import React, { useMemo, useState } from 'react';
import { Share, Text, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import {
  ASHANTI_PILOT_CELLS,
  PRIORITY_PRESETS,
  SEASONAL_VULNERABILITY_CALENDAR,
  type RotationStrategySpec,
} from '@/constants/pilot-data';
import {
  brandPalette,
  CardShadow,
  roofiRadii,
  roofiTypography,
} from '@/constants/theme';
import {
  computeCompareRows,
  type ChatWidget,
  type RankedCompareRow,
} from '@/lib/chat-actions';
import type { PriorityWeightsTuple } from '@/lib/chat-api';
import {
  CLIMATE_STRESS_SCENARIOS,
  type ClimateStressId,
} from '@/lib/stress';
import { useTheme } from '@/theme/useTheme';

const AREA_OPTIONS = [0.5, 1, 2, 5];

const STRESS_SHORT_LABELS: Record<ClimateStressId, string> = {
  baseline: 'Normal',
  moderate_drought: 'Dry spell',
  severe_heat_drought: 'Severe drought',
  intense_rainfall: 'Heavy rain',
};

const PRESET_SHORT_LABELS: Record<string, string> = {
  balanced: 'Balanced',
  water: 'Save water',
  soil: 'Soil cover',
  income: 'Income',
};

interface ChatWidgetRendererProps {
  widget: ChatWidget;
  strategies: RotationStrategySpec[];
  isOfficer: boolean;
  onChooseStrategy: (params: {
    strategy: RotationStrategySpec;
    weights: PriorityWeightsTuple;
    stressId: ClimateStressId;
    baseScores: Record<string, number>;
    rankProbabilities: Record<string, number>;
  }) => void;
  onSelectZone: (cellId: string) => void;
  onSelectArea: (areaHa: number) => void;
  onRunPrompt: (prompt: string) => void;
  onOpenCalendar: () => void;
  onOpenSmsShare: (strategyCode?: string) => void;
}

export function ChatWidgetRenderer({
  widget,
  strategies,
  isOfficer,
  onChooseStrategy,
  onSelectZone,
  onSelectArea,
  onRunPrompt,
  onOpenCalendar,
  onOpenSmsShare,
}: ChatWidgetRendererProps) {
  switch (widget.type) {
    case 'compare':
      return (
        <ChatCompareWidget
          widget={widget}
          strategies={strategies}
          isOfficer={isOfficer}
          onChooseStrategy={onChooseStrategy}
        />
      );
    case 'calendar':
      return (
        <ChatCalendarWidget
          widget={widget}
          onCompare={() => onRunPrompt('Compare options')}
        />
      );
    case 'zone_picker':
      return (
        <ChatZonePickerWidget
          widget={widget}
          onSelectZone={onSelectZone}
          onSelectArea={onSelectArea}
          onRunRecommendation={() => onRunPrompt('Best rotation')}
        />
      );
    case 'sms_share':
      return <ChatSmsShareWidget widget={widget} />;
    case 'decision_saved':
      return (
        <ChatDecisionSavedWidget
          widget={widget}
          onOpenCalendar={onOpenCalendar}
          onOpenSmsShare={() => onOpenSmsShare(widget.strategyCode)}
        />
      );
    default:
      return null;
  }
}

function ChatCompareWidget({
  widget,
  strategies,
  onChooseStrategy,
}: {
  widget: Extract<ChatWidget, { type: 'compare' }>;
  strategies: RotationStrategySpec[];
  isOfficer: boolean;
  onChooseStrategy: ChatWidgetRendererProps['onChooseStrategy'];
}) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const [weights, setWeights] = useState<PriorityWeightsTuple>(widget.weights);
  const [stressId, setStressId] = useState<ClimateStressId>(widget.stressId);
  const [chosenCode, setChosenCode] = useState<string | undefined>(
    widget.selectedStrategyCode,
  );

  const activePresetId = useMemo(() => {
    const match = PRIORITY_PRESETS.find((p) =>
      p.weights.every((w, i) => Math.abs(w - weights[i]) < 0.02),
    );
    return match?.id ?? 'balanced';
  }, [weights]);

  const { rows, baseScoreMap, rankProbMap } = useMemo(
    () => computeCompareRows(strategies, weights, stressId),
    [strategies, weights, stressId],
  );

  const visibleRows: RankedCompareRow[] = rows.slice(0, 4);

  return (
    <View
      style={{
        padding: 16,
        borderRadius: roofiRadii['2xl'],
        borderCurve: 'continuous',
        backgroundColor: colors.surface,
        ...(!isDark ? CardShadow : {}),
        gap: 12,
      }}>
      <Text
        style={{
          color: colors.electricBlue.ink,
          fontFamily: roofiTypography.fontFamily.bodyBold,
          fontSize: 11,
          textTransform: 'uppercase',
          letterSpacing: 0.7,
        }}>
        Compare Crop Plans
      </Text>

      {/* Priority Focus */}
      <View style={{ gap: 6 }}>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 11,
          }}>
          Your focus
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {PRIORITY_PRESETS.map((preset) => {
            const active = activePresetId === preset.id;
            return (
              <PressableScale
                key={preset.id}
                pressedScale={0.96}
                onPress={() =>
                  setWeights([...preset.weights] as PriorityWeightsTuple)
                }
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 7,
                  borderRadius: 12,
                  borderCurve: 'continuous',
                  backgroundColor: active
                    ? brandPalette.electricBlue
                    : colors.surfaceSubtle,
                }}>
                <Text
                  style={{
                    color: active ? '#FFFFFF' : colors.text,
                    fontFamily: active
                      ? roofiTypography.fontFamily.bodyBold
                      : roofiTypography.fontFamily.body,
                    fontSize: 11.5,
                  }}>
                  {PRESET_SHORT_LABELS[preset.id] ?? preset.label}
                </Text>
              </PressableScale>
            );
          })}
        </View>
      </View>

      {/* Weather Condition */}
      <View style={{ gap: 6 }}>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 11,
          }}>
          Weather
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {CLIMATE_STRESS_SCENARIOS.map((sc) => {
            const active = stressId === sc.id;
            return (
              <PressableScale
                key={sc.id}
                pressedScale={0.96}
                onPress={() => setStressId(sc.id)}
                style={{
                  paddingHorizontal: 11,
                  paddingVertical: 7,
                  borderRadius: 12,
                  borderCurve: 'continuous',
                  backgroundColor: active
                    ? isDark
                      ? '#FFFFFF'
                      : brandPalette.chineseBlack
                    : colors.surfaceSubtle,
                }}>
                <Text
                  style={{
                    color: active
                      ? isDark
                        ? brandPalette.chineseBlack
                        : '#FFFFFF'
                      : colors.text,
                    fontFamily: active
                      ? roofiTypography.fontFamily.bodyBold
                      : roofiTypography.fontFamily.body,
                    fontSize: 11.5,
                  }}>
                  {STRESS_SHORT_LABELS[sc.id]}
                </Text>
              </PressableScale>
            );
          })}
        </View>
      </View>

      {/* Ranked Options */}
      <View style={{ gap: 8 }}>
        {visibleRows.map((row, idx) => {
          const isChosen = chosenCode === row.strategy.code;
          const winPct = Math.round(row.winProb * 100);
          return (
            <View
              key={row.strategy.code}
              style={{
                padding: 12,
                borderRadius: 16,
                borderCurve: 'continuous',
                backgroundColor: isChosen
                  ? colors.electricGreen.surface
                  : idx === 0
                    ? colors.electricBlue.surface
                    : colors.surfaceSubtle,
                gap: 4,
              }}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                }}>
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    color: colors.text,
                    fontFamily: roofiTypography.fontFamily.displayMedium,
                    fontSize: 14,
                  }}>
                  #{idx + 1} {row.strategy.name}
                </Text>
                <Text
                  style={{
                    color:
                      idx === 0 || isChosen
                        ? colors.electricGreen.ink
                        : colors.textMuted,
                    fontFamily: roofiTypography.fontFamily.bodyBold,
                    fontSize: 11.5,
                  }}>
                  {winPct}% fit
                </Text>
              </View>

              <Text
                numberOfLines={1}
                style={{
                  color: colors.textMuted,
                  fontFamily: roofiTypography.fontFamily.body,
                  fontSize: 11.5,
                }}>
                {row.strategy.sequence}
              </Text>

              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginTop: 6,
                  gap: 8,
                }}>
                <Text
                  style={{
                    color:
                      row.ureaKgSavedPerHa > 0
                        ? colors.electricBlue.ink
                        : colors.textMuted,
                    fontFamily:
                      row.ureaKgSavedPerHa > 0
                        ? roofiTypography.fontFamily.bodyBold
                        : roofiTypography.fontFamily.body,
                    fontSize: 11.5,
                  }}>
                  {row.ureaKgSavedPerHa > 0
                    ? `Saves ~${row.ureaKgSavedPerHa} kg/ha urea`
                    : 'Standard fertilizer'}
                </Text>

                <PressableScale
                  pressedScale={0.95}
                  onPress={() => {
                    setChosenCode(row.strategy.code);
                    onChooseStrategy({
                      strategy: row.strategy,
                      weights,
                      stressId,
                      baseScores: baseScoreMap,
                      rankProbabilities: rankProbMap,
                    });
                  }}
                  style={{
                    paddingHorizontal: 13,
                    paddingVertical: 7,
                    borderRadius: 12,
                    borderCurve: 'continuous',
                    backgroundColor: isChosen
                      ? brandPalette.electricGreen
                      : isDark
                        ? '#FFFFFF'
                        : brandPalette.chineseBlack,
                  }}>
                  <Text
                    style={{
                      color: isChosen
                        ? brandPalette.chineseBlack
                        : isDark
                          ? brandPalette.chineseBlack
                          : '#FFFFFF',
                      fontFamily: roofiTypography.fontFamily.bodyBold,
                      fontSize: 11.5,
                    }}>
                    {isChosen ? 'Chosen' : 'Choose'}
                  </Text>
                </PressableScale>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

function ChatCalendarWidget({
  widget,
  onCompare,
}: {
  widget: Extract<ChatWidget, { type: 'calendar' }>;
  onCompare: () => void;
}) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const [filter, setFilter] = useState<'planting' | 'bare' | 'all'>(
    widget.focus ?? 'planting',
  );

  const windows = useMemo(() => {
    if (filter === 'bare') {
      return SEASONAL_VULNERABILITY_CALENDAR.filter((w) => w.bareFieldRisk);
    }
    if (filter === 'planting') {
      return SEASONAL_VULNERABILITY_CALENDAR.filter((w) =>
        ['mar', 'apr', 'jul', 'aug', 'sep'].includes(w.id),
      );
    }
    return SEASONAL_VULNERABILITY_CALENDAR.slice(0, 6);
  }, [filter]);

  return (
    <View
      style={{
        padding: 16,
        borderRadius: roofiRadii['2xl'],
        borderCurve: 'continuous',
        backgroundColor: colors.surface,
        ...(!isDark ? CardShadow : {}),
        gap: 12,
      }}>
      <Text
        style={{
          color: colors.electricBlue.ink,
          fontFamily: roofiTypography.fontFamily.bodyBold,
          fontSize: 11,
          textTransform: 'uppercase',
          letterSpacing: 0.7,
        }}>
        Planting Windows · {widget.zoneName.split(' ')[0]}
      </Text>

      <View style={{ flexDirection: 'row', gap: 6 }}>
        {[
          { id: 'planting', label: 'Best planting' },
          { id: 'bare', label: 'Bare risk' },
          { id: 'all', label: 'Jan–Jun' },
        ].map((item) => {
          const active = filter === item.id;
          return (
            <PressableScale
              key={item.id}
              pressedScale={0.96}
              onPress={() =>
                setFilter(item.id as 'planting' | 'bare' | 'all')
              }
              style={{
                paddingHorizontal: 11,
                paddingVertical: 7,
                borderRadius: 12,
                borderCurve: 'continuous',
                backgroundColor: active
                  ? brandPalette.electricBlue
                  : colors.surfaceSubtle,
              }}>
              <Text
                style={{
                  color: active ? '#FFFFFF' : colors.text,
                  fontFamily: active
                    ? roofiTypography.fontFamily.bodyBold
                    : roofiTypography.fontFamily.body,
                  fontSize: 11.5,
                }}>
                {item.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>

      <View style={{ gap: 8 }}>
        {windows.map((w) => (
          <View
            key={w.id}
            style={{
              padding: 11,
              borderRadius: 14,
              borderCurve: 'continuous',
              backgroundColor: colors.surfaceSubtle,
              gap: 3,
            }}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}>
              <Text
                style={{
                  color: colors.text,
                  fontFamily: roofiTypography.fontFamily.bodyBold,
                  fontSize: 12.5,
                }}>
                {w.monthLabel} · {w.seasonLabel}
              </Text>
              <Text
                style={{
                  color:
                    w.rainReliability === 'High'
                      ? colors.electricGreen.ink
                      : w.rainReliability === 'Moderate'
                        ? colors.electricBlue.ink
                        : colors.textMuted,
                  fontFamily: roofiTypography.fontFamily.bodyBold,
                  fontSize: 11,
                }}>
                {w.rainMm} mm
              </Text>
            </View>
            <Text
              style={{
                color: colors.textMuted,
                fontFamily: roofiTypography.fontFamily.body,
                fontSize: 11.5,
                lineHeight: 16,
              }}>
              {w.summaryNote}
            </Text>
          </View>
        ))}
      </View>

      <PressableScale
        pressedScale={0.97}
        onPress={onCompare}
        style={{
          height: 42,
          borderRadius: 14,
          borderCurve: 'continuous',
          backgroundColor: isDark ? '#FFFFFF' : brandPalette.chineseBlack,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text
          style={{
            color: isDark ? brandPalette.chineseBlack : '#FFFFFF',
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 12.5,
          }}>
          Compare crop plans
        </Text>
      </PressableScale>
    </View>
  );
}

function ChatZonePickerWidget({
  widget,
  onSelectZone,
  onSelectArea,
  onRunRecommendation,
}: {
  widget: Extract<ChatWidget, { type: 'zone_picker' }>;
  onSelectZone: (cellId: string) => void;
  onSelectArea: (areaHa: number) => void;
  onRunRecommendation: () => void;
}) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const [selectedCellId, setSelectedCellId] = useState(widget.currentCellId);
  const [selectedArea, setSelectedArea] = useState(widget.currentAreaHa);

  return (
    <View
      style={{
        padding: 16,
        borderRadius: roofiRadii['2xl'],
        borderCurve: 'continuous',
        backgroundColor: colors.surface,
        ...(!isDark ? CardShadow : {}),
        gap: 12,
      }}>
      <Text
        style={{
          color: colors.electricBlue.ink,
          fontFamily: roofiTypography.fontFamily.bodyBold,
          fontSize: 11,
          textTransform: 'uppercase',
          letterSpacing: 0.7,
        }}>
        Plot & Farm Size
      </Text>

      <View style={{ gap: 6 }}>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 11,
          }}>
          Zone
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {ASHANTI_PILOT_CELLS.map((cell) => {
            const active = selectedCellId === cell.cellId;
            return (
              <PressableScale
                key={cell.cellId}
                pressedScale={0.96}
                onPress={() => {
                  setSelectedCellId(cell.cellId);
                  onSelectZone(cell.cellId);
                }}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 12,
                  borderCurve: 'continuous',
                  backgroundColor: active
                    ? brandPalette.electricBlue
                    : colors.surfaceSubtle,
                }}>
                <Text
                  style={{
                    color: active ? '#FFFFFF' : colors.text,
                    fontFamily: active
                      ? roofiTypography.fontFamily.bodyBold
                      : roofiTypography.fontFamily.body,
                    fontSize: 12,
                  }}>
                  {cell.zoneName.split(' ')[0]}
                </Text>
              </PressableScale>
            );
          })}
        </View>
      </View>

      <View style={{ gap: 6 }}>
        <Text
          style={{
            color: colors.textMuted,
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 11,
          }}>
          Farm size
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
          {AREA_OPTIONS.map((ha) => {
            const active = Math.abs(selectedArea - ha) < 0.05;
            return (
              <PressableScale
                key={ha}
                pressedScale={0.96}
                onPress={() => {
                  setSelectedArea(ha);
                  onSelectArea(ha);
                }}
                style={{
                  paddingHorizontal: 13,
                  paddingVertical: 7,
                  borderRadius: 12,
                  borderCurve: 'continuous',
                  backgroundColor: active
                    ? isDark
                      ? '#FFFFFF'
                      : brandPalette.chineseBlack
                    : colors.surfaceSubtle,
                }}>
                <Text
                  style={{
                    color: active
                      ? isDark
                        ? brandPalette.chineseBlack
                        : '#FFFFFF'
                      : colors.text,
                    fontFamily: active
                      ? roofiTypography.fontFamily.bodyBold
                      : roofiTypography.fontFamily.body,
                    fontSize: 12,
                  }}>
                  {ha} ha
                </Text>
              </PressableScale>
            );
          })}
        </View>
      </View>

      <PressableScale
        pressedScale={0.97}
        onPress={onRunRecommendation}
        style={{
          height: 44,
          borderRadius: 14,
          borderCurve: 'continuous',
          backgroundColor: brandPalette.electricBlue,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text
          style={{
            color: '#FFFFFF',
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 13,
          }}>
          Get best rotation
        </Text>
      </PressableScale>
    </View>
  );
}

function ChatSmsShareWidget({
  widget,
}: {
  widget: Extract<ChatWidget, { type: 'sms_share' }>;
}) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';

  const handleShare = async () => {
    try {
      await Share.share({
        message: widget.message,
      });
    } catch {
      // User dismissed share sheet
    }
  };

  return (
    <View
      style={{
        padding: 16,
        borderRadius: roofiRadii['2xl'],
        borderCurve: 'continuous',
        backgroundColor: colors.surface,
        ...(!isDark ? CardShadow : {}),
        gap: 10,
      }}>
      <Text
        style={{
          color: colors.electricBlue.ink,
          fontFamily: roofiTypography.fontFamily.bodyBold,
          fontSize: 11,
          textTransform: 'uppercase',
          letterSpacing: 0.7,
        }}>
        SMS / WhatsApp Summary
      </Text>
      <Text
        style={{
          color: colors.text,
          fontFamily: roofiTypography.fontFamily.body,
          fontSize: 12.5,
          lineHeight: 18,
          padding: 12,
          borderRadius: 14,
          borderCurve: 'continuous',
          backgroundColor: colors.surfaceSubtle,
        }}>
        {widget.message}
      </Text>
      <PressableScale
        pressedScale={0.97}
        onPress={() => void handleShare()}
        style={{
          height: 42,
          borderRadius: 14,
          borderCurve: 'continuous',
          backgroundColor: isDark ? '#FFFFFF' : brandPalette.chineseBlack,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Text
          style={{
            color: isDark ? brandPalette.chineseBlack : '#FFFFFF',
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 12.5,
          }}>
          Share SMS / WhatsApp
        </Text>
      </PressableScale>
    </View>
  );
}

function ChatDecisionSavedWidget({
  widget,
  onOpenCalendar,
  onOpenSmsShare,
}: {
  widget: Extract<ChatWidget, { type: 'decision_saved' }>;
  onOpenCalendar: () => void;
  onOpenSmsShare: () => void;
}) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';

  return (
    <View
      style={{
        padding: 16,
        borderRadius: roofiRadii['2xl'],
        borderCurve: 'continuous',
        backgroundColor: colors.surface,
        ...(!isDark ? CardShadow : {}),
        gap: 10,
      }}>
      <View
        style={{
          alignSelf: 'flex-start',
          paddingHorizontal: 10,
          paddingVertical: 4,
          borderRadius: 10,
          borderCurve: 'continuous',
          backgroundColor: colors.electricGreen.surface,
        }}>
        <Text
          style={{
            color: colors.electricGreen.ink,
            fontFamily: roofiTypography.fontFamily.bodyBold,
            fontSize: 10.5,
            textTransform: 'uppercase',
            letterSpacing: 0.6,
          }}>
          {widget.status === 'synced' ? 'Plan Saved' : 'Saved Offline'}
        </Text>
      </View>
      <Text
        style={{
          color: colors.text,
          fontFamily: roofiTypography.fontFamily.display,
          fontSize: 15.5,
        }}>
        {widget.strategyName}
      </Text>
      <Text
        style={{
          color: colors.textMuted,
          fontFamily: roofiTypography.fontFamily.body,
          fontSize: 12.5,
        }}>
        {widget.detail}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 2 }}>
        <PressableScale
          pressedScale={0.97}
          onPress={onOpenCalendar}
          style={{
            flex: 1,
            height: 40,
            borderRadius: 14,
            borderCurve: 'continuous',
            backgroundColor: colors.surfaceSubtle,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text
            style={{
              color: colors.text,
              fontFamily: roofiTypography.fontFamily.bodyBold,
              fontSize: 12,
            }}>
            Planting dates
          </Text>
        </PressableScale>
        <PressableScale
          pressedScale={0.97}
          onPress={onOpenSmsShare}
          style={{
            flex: 1,
            height: 40,
            borderRadius: 14,
            borderCurve: 'continuous',
            backgroundColor: isDark ? '#FFFFFF' : brandPalette.chineseBlack,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <Text
            style={{
              color: isDark ? brandPalette.chineseBlack : '#FFFFFF',
              fontFamily: roofiTypography.fontFamily.bodyBold,
              fontSize: 12,
            }}>
            Share SMS
          </Text>
        </PressableScale>
      </View>
    </View>
  );
}
