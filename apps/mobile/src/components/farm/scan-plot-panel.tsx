import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import { Camera, ImagePlus } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Button, Field, Label } from '@/components/ui';
import {
  brandPalette,
  CardShadow,
  roofiRadii,
  roofiSpacing,
  roofiTypography,
} from '@/constants/theme';
import { usePilotState } from '@/hooks/use-pilot-state';
import { toast } from '@/lib/toast';
import {
  classifyPlotImageUri,
  type PlotVisionPrediction,
} from '@/lib/vision-classifier';
import { useTheme } from '@/theme/useTheme';

const SEASON_NAME_OPTIONS = [
  { id: 'Major', label: 'Major' },
  { id: 'Minor', label: 'Minor' },
  { id: 'Dry', label: 'Dry' },
] as const;

const COVER_OPTIONS = [
  { id: 'Intact', label: 'Good cover' },
  { id: 'Partial', label: 'Partial' },
  { id: 'Bare', label: 'Bare soil' },
] as const;

const WATER_STRESS_OPTIONS = [
  { id: 'None', label: 'No stress' },
  { id: 'Mild', label: 'Mild wilt' },
  { id: 'Severe', label: 'Severe dry' },
] as const;

const YIELD_SIGNAL_OPTIONS = [
  { id: 'Strong', label: 'Good yield' },
  { id: 'Average', label: 'Normal' },
  { id: 'Stressed', label: 'Low yield' },
] as const;

function ChipGroup<T extends string>({
  label,
  options,
  selectedId,
  onSelect,
}: {
  label: string;
  options: readonly { id: T; label: string }[];
  selectedId: T;
  onSelect: (id: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={styles.group}>
      <Label>{label}</Label>
      <View style={styles.chipsRow}>
        {options.map((opt) => {
          const active = opt.id === selectedId;
          return (
            <PressableScale
              key={opt.id}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              pressedScale={0.96}
              onPress={() => onSelect(opt.id)}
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
                  fontSize: 12.5,
                }}>
                {opt.label}
              </Text>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

export function ScanPlotPanel() {
  const theme = useTheme();
  const isDark = theme.background === '#111214';
  const { logFieldOutcome } = usePilotState();

  const [seasonName, setSeasonName] = useState<'Major' | 'Minor' | 'Dry'>(
    'Major',
  );
  const [soilCover, setSoilCover] = useState<'Intact' | 'Partial' | 'Bare'>(
    'Intact',
  );
  const [waterStress, setWaterStress] = useState<'None' | 'Mild' | 'Severe'>(
    'None',
  );
  const [yieldSignal, setYieldSignal] = useState<
    'Strong' | 'Average' | 'Stressed'
  >('Average');
  const [outcomeNotes, setOutcomeNotes] = useState('');
  const [scanUri, setScanUri] = useState<string | null>(null);
  const [scanPrediction, setScanPrediction] =
    useState<PlotVisionPrediction | null>(null);
  const [isScanningPlot, setIsScanningPlot] = useState(false);

  const handleScanPlot = async (source: 'camera' | 'library') => {
    setIsScanningPlot(true);
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          toast.warning('Camera permission needed');
          return;
        }
      }
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({
              mediaTypes: ['images'],
              quality: 0.5,
            })
          : await ImagePicker.launchImageLibraryAsync({
              mediaTypes: ['images'],
              quality: 0.5,
            });

      if (result.canceled || !result.assets[0]?.uri) {
        return;
      }

      const uri = result.assets[0].uri;
      setScanUri(uri);
      const prediction = await classifyPlotImageUri(uri);
      if (prediction) {
        setScanPrediction(prediction);
        setSoilCover(prediction.soilCover);
        setWaterStress(prediction.waterStressHint);
      }
    } finally {
      setIsScanningPlot(false);
    }
  };

  const handleSubmitOutcome = async () => {
    const trimmed = outcomeNotes.trim();
    const summaryText = trimmed
      ? `${yieldSignal} outcome — ${trimmed}`
      : `${yieldSignal} outcome (${seasonName} season, ${soilCover.toLowerCase()} cover, ${waterStress.toLowerCase()} water stress)`;
    const res = await logFieldOutcome({
      seasonYear: 2026,
      seasonName,
      outcomeSummary: summaryText,
      soilCoverObserved: soilCover,
      waterStressObserved: waterStress,
      pestOrDiseaseNotes: null,
    });
    setOutcomeNotes('');
    setScanUri(null);
    setScanPrediction(null);
    if (res.status === 'submitted') {
      toast.success('Report submitted', 'Saved to field log.');
    } else {
      toast.warning('Saved offline', 'Will sync when online.');
    }
  };

  return (
    <View
      style={[
        styles.card,
        !isDark && CardShadow,
        { backgroundColor: theme.surface },
      ]}>
      <Label>GROUND COVER SCAN (OFFLINE)</Label>

      <View style={styles.visionScanRow}>
        <PressableScale
          onPress={() => void handleScanPlot('camera')}
          disabled={isScanningPlot}
          pressedScale={0.96}
          style={[
            styles.visionScanBtn,
            {
              backgroundColor: theme.personal.surface,
              opacity: isScanningPlot ? 0.6 : 1,
            },
          ]}>
          <Camera size={16} color={theme.personal.ink} />
          <ThemedText type="smallBold" style={{ color: theme.personal.ink }}>
            {isScanningPlot ? 'Scanning…' : 'Camera'}
          </ThemedText>
        </PressableScale>
        <PressableScale
          onPress={() => void handleScanPlot('library')}
          disabled={isScanningPlot}
          pressedScale={0.96}
          style={[
            styles.visionScanBtn,
            {
              backgroundColor: theme.surfaceSubtle,
              opacity: isScanningPlot ? 0.6 : 1,
            },
          ]}>
          <ImagePlus size={16} color={theme.foreground} />
          <ThemedText type="smallBold">Photo</ThemedText>
        </PressableScale>
      </View>

      {scanUri && scanPrediction && (
        <View
          style={[
            styles.visionResultCard,
            { backgroundColor: theme.surfaceSubtle },
          ]}>
          <Image
            source={{ uri: scanUri }}
            style={styles.visionThumb}
            contentFit="cover"
          />
          <View style={styles.visionResultText}>
            <ThemedText type="smallBold">
              {scanPrediction.soilCover} cover (
              {Math.round(scanPrediction.confidence * 100)}%)
            </ThemedText>
            <ThemedText type="code" style={{ color: theme.secondary }}>
              Canopy {scanPrediction.canopyPct}% · Mulch{' '}
              {scanPrediction.mulchPct}% · Bare {scanPrediction.barePct}%
            </ThemedText>
          </View>
        </View>
      )}

      <ChipGroup
        label="SEASON"
        options={SEASON_NAME_OPTIONS}
        selectedId={seasonName}
        onSelect={setSeasonName}
      />

      <ChipGroup
        label="SOIL COVER"
        options={COVER_OPTIONS}
        selectedId={soilCover}
        onSelect={setSoilCover}
      />

      <ChipGroup
        label="WATER STRESS"
        options={WATER_STRESS_OPTIONS}
        selectedId={waterStress}
        onSelect={setWaterStress}
      />

      <ChipGroup
        label="CROP YIELD"
        options={YIELD_SIGNAL_OPTIONS}
        selectedId={yieldSignal}
        onSelect={setYieldSignal}
      />

      <Field
        label="Notes"
        value={outcomeNotes}
        onChangeText={setOutcomeNotes}
        placeholder="Optional field notes..."
        multiline
        style={styles.outcomeInput}
      />

      <Button title="Save Check" onPress={() => void handleSubmitOutcome()} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 14,
  },
  group: {
    gap: 7,
  },
  chipsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  visionScanRow: {
    flexDirection: 'row',
    gap: 8,
  },
  visionScanBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 46,
    paddingHorizontal: 12,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  visionResultCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderCurve: 'continuous',
  },
  visionThumb: {
    width: 48,
    height: 48,
    borderRadius: roofiRadii.sm,
  },
  visionResultText: {
    flex: 1,
    gap: 2,
  },
  outcomeInput: {
    minHeight: 74,
    textAlignVertical: 'top',
  },
});
