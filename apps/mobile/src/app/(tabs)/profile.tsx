import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBarHeader } from '@/components/design-system';
import { PlannerIcon } from '@/components/icons';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import {
  BottomTabInset,
  brandPalette,
  CardShadow,
  MaxContentWidth,
  roofiRadii,
  roofiSpacing,
  roofiTypography,
} from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { usePilotState } from '@/hooks/use-pilot-state';
import { toast } from '@/lib/toast';
import { useTheme } from '@/theme/useTheme';

const ROLE_LABELS: Record<string, string> = {
  farmer: 'Farmer',
  extension_officer: 'Extension Officer',
  agronomist: 'Agronomist',
};

export default function ProfileScreen() {
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const { session, signOut } = useAuth();
  const {
    cells,
    selectedCell,
    selectCell,
    farmAreaHa,
    setFarmAreaHa,
    lastSyncedAt,
    queuedLogsCount,
    isConnected,
    isSyncing,
    refreshLivePilotData,
  } = usePilotState();

  const roleLabel = session
    ? (ROLE_LABELS[session.role] ?? session.role)
    : 'Guest';

  const handleSync = async () => {
    await refreshLivePilotData();
    if (!isConnected) {
      toast.warning(
        'Offline',
        queuedLogsCount > 0 ? `${queuedLogsCount} saved on phone` : undefined,
      );
    } else {
      toast.success('Synced', 'Data is up to date.');
    }
  };

  return (
    <SafeAreaView
      edges={['top']}
      style={[styles.safe, { backgroundColor: colors.background }]}>
      <TopBarHeader title="Profile" />

      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}>
        {/* Account Card */}
        <View
          style={[
            styles.card,
            !isDark && CardShadow,
            { backgroundColor: colors.surface },
          ]}>
          <View style={styles.rowBetween}>
            <View style={styles.accountLeft}>
              <View
                style={[
                  styles.avatarSquircle,
                  { backgroundColor: colors.electricBlue.surface },
                ]}>
                <PlannerIcon
                  name="profile"
                  size={21}
                  color={colors.electricBlue.ink}
                  strokeWidth={2.1}
                />
              </View>
              <View style={styles.flexOne}>
                <Text
                  numberOfLines={1}
                  style={[styles.displayName, { color: colors.foreground }]}>
                  {session?.displayName ?? 'Ashanti Farmer'}
                </Text>
                <ThemedText type="small" themeColor="secondary">
                  {session?.phone ?? 'Offline Demo'}
                </ThemedText>
              </View>
            </View>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: colors.electricGreen.surface },
              ]}>
              <Text
                style={[
                  styles.statusBadgeText,
                  { color: colors.electricGreen.ink },
                ]}>
                {roleLabel}
              </Text>
            </View>
          </View>
        </View>

        {/* Active Farm Area & Cell */}
        <View
          style={[
            styles.card,
            !isDark && CardShadow,
            { backgroundColor: colors.surface },
          ]}>
          <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
            Farm Location
          </Text>
          <View style={styles.cellChipsWrap}>
            {cells.map((cell) => {
              const active = cell.cellId === selectedCell.cellId;
              return (
                <PressableScale
                  key={cell.cellId}
                  accessibilityRole="button"
                  accessibilityState={{ selected: active }}
                  pressedScale={0.96}
                  onPress={() => selectCell(cell.cellId)}
                  style={[
                    styles.cellChip,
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
                      fontSize: 12.5,
                    }}>
                    {cell.zoneName}
                  </Text>
                </PressableScale>
              );
            })}
          </View>

          <View style={[styles.divider, { backgroundColor: colors.divider }]} />

          <View style={styles.rowBetween}>
            <View style={styles.flexOne}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Farm Size
              </Text>
              <Text style={[styles.areaValue, { color: colors.electricBlue.ink }]}>
                {farmAreaHa.toFixed(1)} ha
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
                  style={[styles.stepperSymbol, { color: colors.foreground }]}>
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
        </View>

        {/* Data Sync */}
        <View
          style={[
            styles.card,
            !isDark && CardShadow,
            { backgroundColor: colors.surface },
          ]}>
          <View style={styles.rowBetween}>
            <View style={styles.flexOne}>
              <Text style={[styles.sectionTitle, { color: colors.foreground }]}>
                Data Sync
              </Text>
              {lastSyncedAt ? (
                <ThemedText type="small" themeColor="mutedText">
                  Last synced: {lastSyncedAt}
                </ThemedText>
              ) : null}
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: isConnected
                    ? colors.electricGreen.surface
                    : colors.electricYellow.surface,
                },
              ]}>
              <Text
                style={[
                  styles.statusBadgeText,
                  {
                    color: isConnected
                      ? colors.electricGreen.ink
                      : colors.electricYellow.ink,
                  },
                ]}>
                {isConnected
                  ? queuedLogsCount > 0
                    ? `${queuedLogsCount} pending`
                    : 'Online'
                  : 'Offline'}
              </Text>
            </View>
          </View>

          <PressableScale
            accessibilityRole="button"
            disabled={isSyncing}
            pressedScale={0.97}
            onPress={() => void handleSync()}
            style={[
              styles.actionBtn,
              {
                backgroundColor: isSyncing
                  ? colors.surfaceSubtle
                  : brandPalette.electricBlue,
              },
            ]}>
            <PlannerIcon
              name="repeat"
              size={16}
              color={isSyncing ? colors.mutedText : '#FFFFFF'}
              strokeWidth={2.1}
            />
            <Text
              style={[
                styles.actionBtnText,
                { color: isSyncing ? colors.mutedText : '#FFFFFF' },
              ]}>
              {isSyncing ? 'Syncing...' : 'Sync Farm Data'}
            </Text>
          </PressableScale>
        </View>

        {/* Sign Out */}
        <PressableScale
          accessibilityRole="button"
          pressedScale={0.97}
          onPress={() => void signOut()}
          style={[
            styles.signOutBtn,
            { backgroundColor: colors.errorSurface },
          ]}>
          <Text style={[styles.signOutText, { color: colors.error }]}>
            Sign Out
          </Text>
        </PressableScale>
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
  card: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: 14,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  accountLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatarSquircle: {
    width: 46,
    height: 46,
    borderRadius: 15,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  flexOne: { flex: 1, gap: 2 },
  displayName: {
    fontFamily: roofiTypography.fontFamily.display,
    fontSize: 18,
    letterSpacing: -0.25,
  },
  sectionTitle: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 15,
    letterSpacing: -0.15,
  },
  areaValue: {
    fontFamily: roofiTypography.fontFamily.display,
    fontSize: 20,
    letterSpacing: -0.3,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
    borderCurve: 'continuous',
  },
  statusBadgeText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 11.5,
  },
  cellChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  cellChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderCurve: 'continuous',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    width: '100%',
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
  actionBtn: {
    height: 48,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  actionBtnText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 14,
    letterSpacing: -0.1,
  },
  signOutBtn: {
    height: 48,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
  },
  signOutText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 14,
  },
});
