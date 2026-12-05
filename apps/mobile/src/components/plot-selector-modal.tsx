import { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { AshantiMapPreview } from '@/components/ashanti-map-preview';
import { PlannerIcon } from '@/components/icons';
import { PressableScale } from '@/components/pressable-scale';
import {
  brandPalette,
  CardShadow,
  roofiRadii,
  roofiSpacing,
  roofiTypography,
} from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { usePilotState } from '@/hooks/use-pilot-state';
import { toast } from '@/lib/toast';
import { useTheme } from '@/theme/useTheme';

const AREA_PRESETS = [0.5, 1.0, 2.0, 5.0, 10.0];

/**
 * Compact header pill showing the active Ashanti zone and farm size (e.g. "Ejura-Kumasi · 2.0 ha").
 * Tapping opens the shared Plot & Farm Size selector sheet across Home, Farm, and Chat.
 */
export function PlotSelectorPill() {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const { selectedCell, farmAreaHa } = usePilotState();
  const [open, setOpen] = useState(false);

  const shortZone = selectedCell.zoneName.split(' ')[0];

  return (
    <>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel="Select farm plot and size"
        pressedScale={0.96}
        onPress={() => setOpen(true)}
        style={[
          styles.pill,
          !isDark && CardShadow,
          { backgroundColor: colors.surface },
        ]}>
        <PlannerIcon name="pin" size={13} color={brandPalette.electricBlue} />
        <Text
          numberOfLines={1}
          style={[styles.pillText, { color: colors.foreground }]}>
          {shortZone} · {farmAreaHa.toFixed(1)} ha
        </Text>
        <PlannerIcon name="chevron" size={12} color={colors.textMuted} />
      </PressableScale>

      <PlotSelectorModal visible={open} onClose={() => setOpen(false)} />
    </>
  );
}

/**
 * Unified Plot & Farm Size sheet backed by `usePilotState()`.
 */
export function PlotSelectorModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const { session } = useAuth();
  const isOfficer =
    session?.role === 'extension_officer' || session?.role === 'agronomist';

  const {
    cells,
    selectedCell,
    selectCell,
    farmAreaHa,
    setFarmAreaHa,
  } = usePilotState();

  const handleSelectCell = (cellId: string) => {
    selectCell(cellId);
    const target = cells.find((c) => c.cellId === cellId);
    if (target) {
      toast.info(`Plot: ${target.zoneName.split(' ')[0]}`);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={styles.modalWrap}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close plot selector"
          onPress={onClose}
          style={styles.backdrop}
        />

        <View
          style={[
            styles.sheet,
            { backgroundColor: colors.background },
          ]}>
          <View
            style={[styles.dragHandle, { backgroundColor: colors.border }]}
          />

          <View style={styles.sheetHeader}>
            <Text style={[styles.sheetTitle, { color: colors.foreground }]}>
              Farm Plot & Size
            </Text>
            <PressableScale
              accessibilityRole="button"
              accessibilityLabel="Close"
              pressedScale={0.94}
              onPress={onClose}
              style={[
                styles.closeBtn,
                { backgroundColor: colors.surfaceSubtle },
              ]}>
              <PlannerIcon name="close" size={16} color={colors.foreground} />
            </PressableScale>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.sheetScroll}>
            {/* Farm Size */}
            <View
              style={[
                styles.sectionCard,
                !isDark && CardShadow,
                { backgroundColor: colors.surface },
              ]}>
              <View style={styles.sizeTopRow}>
                <View style={styles.flexOne}>
                  <Text style={[styles.sectionLabel, { color: colors.secondary }]}>
                    FARM SIZE
                  </Text>
                  <Text
                    style={[
                      styles.sizeValue,
                      { color: colors.electricBlue.ink },
                    ]}>
                    {farmAreaHa.toFixed(1)} hectares
                  </Text>
                </View>

                <View style={styles.stepperRow}>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Decrease farm size"
                    pressedScale={0.93}
                    onPress={() => setFarmAreaHa(Math.max(0.5, farmAreaHa - 0.5))}
                    style={[
                      styles.stepperBtn,
                      { backgroundColor: colors.surfaceSubtle },
                    ]}>
                    <Text
                      style={[
                        styles.stepperSymbol,
                        { color: colors.foreground },
                      ]}>
                      −
                    </Text>
                  </PressableScale>
                  <PressableScale
                    accessibilityRole="button"
                    accessibilityLabel="Increase farm size"
                    pressedScale={0.93}
                    onPress={() => setFarmAreaHa(Math.min(50, farmAreaHa + 0.5))}
                    style={[
                      styles.stepperBtn,
                      { backgroundColor: brandPalette.electricBlue },
                    ]}>
                    <Text style={[styles.stepperSymbol, { color: '#FFFFFF' }]}>
                      +
                    </Text>
                  </PressableScale>
                </View>
              </View>

              <View style={styles.presetsWrap}>
                {AREA_PRESETS.map((ha) => {
                  const active = Math.abs(farmAreaHa - ha) < 0.05;
                  return (
                    <PressableScale
                      key={ha}
                      accessibilityRole="button"
                      accessibilityState={{ selected: active }}
                      pressedScale={0.95}
                      onPress={() => setFarmAreaHa(ha)}
                      style={[
                        styles.presetChip,
                        {
                          backgroundColor: active
                            ? brandPalette.electricBlue
                            : colors.surfaceSubtle,
                        },
                      ]}>
                      <Text
                        style={{
                          color: active ? '#FFFFFF' : colors.secondary,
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

            {/* Zone Picker */}
            <View
              style={[
                styles.sectionCard,
                !isDark && CardShadow,
                { backgroundColor: colors.surface },
              ]}>
              <Text style={[styles.sectionLabel, { color: colors.secondary }]}>
                ASHANTI ZONE
              </Text>
              <View style={styles.zoneList}>
                {cells.map((cell) => {
                  const selected = cell.cellId === selectedCell.cellId;
                  return (
                    <PressableScale
                      key={cell.cellId}
                      accessibilityRole="button"
                      accessibilityState={{ selected }}
                      pressedScale={0.98}
                      onPress={() => {
                        handleSelectCell(cell.cellId);
                        onClose();
                      }}
                      style={[
                        styles.zoneRow,
                        {
                          backgroundColor: selected
                            ? colors.electricBlue.surface
                            : colors.surfaceSubtle,
                        },
                      ]}>
                      <View style={styles.flexOne}>
                        <Text
                          numberOfLines={1}
                          style={{
                            color: selected
                              ? colors.electricBlue.ink
                              : colors.foreground,
                            fontFamily: selected
                              ? roofiTypography.fontFamily.bodyBold
                              : roofiTypography.fontFamily.body,
                            fontSize: 13.5,
                          }}>
                          {cell.zoneName}
                        </Text>
                        <Text
                          style={{
                            color: colors.secondary,
                            fontFamily: roofiTypography.fontFamily.body,
                            fontSize: 11.5,
                          }}>
                          {cell.soilTexture} · pH {cell.soilPh}
                        </Text>
                      </View>
                      {selected ? (
                        <View
                          style={[
                            styles.activeBadge,
                            { backgroundColor: brandPalette.electricBlue },
                          ]}>
                          <Text style={styles.activeBadgeText}>Active</Text>
                        </View>
                      ) : null}
                    </PressableScale>
                  );
                })}
              </View>
            </View>

            {isOfficer ? (
              <AshantiMapPreview
                cells={cells}
                selectedCellId={selectedCell.cellId}
                onSelectCell={(id) => {
                  handleSelectCell(id);
                  onClose();
                }}
              />
            ) : null}

            <PressableScale
              accessibilityRole="button"
              pressedScale={0.97}
              onPress={onClose}
              style={[
                styles.doneBtn,
                {
                  backgroundColor: isDark
                    ? '#FFFFFF'
                    : brandPalette.chineseBlack,
                },
              ]}>
              <Text
                style={{
                  color: isDark ? brandPalette.chineseBlack : '#FFFFFF',
                  fontFamily: roofiTypography.fontFamily.bodyBold,
                  fontSize: 14,
                }}>
                Done
              </Text>
            </PressableScale>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  pillText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 12.5,
    maxWidth: 170,
  },
  modalWrap: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(17, 18, 20, 0.45)',
  },
  sheet: {
    maxHeight: '86%',
    borderTopLeftRadius: roofiRadii.modal,
    borderTopRightRadius: roofiRadii.modal,
    borderCurve: 'continuous',
    paddingTop: 12,
    paddingHorizontal: roofiSpacing[5],
    paddingBottom: roofiSpacing[6],
    gap: 12,
  },
  dragHandle: {
    alignSelf: 'center',
    width: 42,
    height: 4,
    borderRadius: 4,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sheetTitle: {
    fontFamily: roofiTypography.fontFamily.display,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sheetScroll: {
    gap: 14,
    paddingBottom: 16,
  },
  sectionCard: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[4],
    gap: 12,
  },
  sizeTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  flexOne: { flex: 1, gap: 2 },
  sectionLabel: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 11,
    letterSpacing: 0.7,
  },
  sizeValue: {
    fontFamily: roofiTypography.fontFamily.display,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  stepperRow: {
    flexDirection: 'row',
    gap: 8,
  },
  stepperBtn: {
    width: 40,
    height: 40,
    borderRadius: 14,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepperSymbol: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 19,
    lineHeight: 22,
  },
  presetsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  presetChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  zoneList: {
    gap: 8,
  },
  zoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: 16,
    borderCurve: 'continuous',
    gap: 10,
  },
  activeBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  activeBadgeText: {
    color: '#FFFFFF',
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 11,
  },
  doneBtn: {
    height: 48,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
