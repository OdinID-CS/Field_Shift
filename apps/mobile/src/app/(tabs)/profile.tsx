import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TopBarHeader } from '@/components/design-system';
import { PlannerIcon } from '@/components/icons';
import { PressableScale } from '@/components/pressable-scale';
import { ThemedText } from '@/components/themed-text';
import { Collapsible } from '@/components/ui/collapsible';
import { GLOSSARY_ITEMS } from '@/constants/pilot-data';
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
  const router = useRouter();
  const { colors, scheme } = useTheme();
  const isDark = scheme === 'dark';
  const { session, signOut } = useAuth();
  const canUseOfficerTools =
    session?.role === 'extension_officer' || session?.role === 'agronomist';

  const {
    lastSyncedAt,
    queuedLogsCount,
    isConnected,
    isSyncing,
    officerMode,
    setOfficerMode,
    refreshLivePilotData,
  } = usePilotState();

  const handleSync = async () => {
    await refreshLivePilotData();
    if (!isConnected) {
      toast.warning(
        'Offline',
        queuedLogsCount > 0 ? `${queuedLogsCount} saved on phone` : undefined,
      );
    } else if (queuedLogsCount > 0) {
      toast.info('Syncing', `Uploading ${queuedLogsCount} item(s)...`);
    } else {
      toast.success('Synced', 'Data is up to date.');
    }
  };

  const roleLabel = session
    ? (ROLE_LABELS[session.role] ?? session.role)
    : 'Guest';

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
              <ThemedText type="small" themeColor="mutedText">
                {isSyncing
                  ? 'Syncing...'
                  : lastSyncedAt
                    ? `Last synced: ${lastSyncedAt}`
                    : 'Keep your farm logs and updates up to date'}
              </ThemedText>
            </View>
            <View
              style={[
                styles.statusBadge,
                {
                  backgroundColor: !isConnected
                    ? colors.errorSurface
                    : queuedLogsCount > 0
                      ? colors.electricYellow.surface
                      : colors.electricGreen.surface,
                },
              ]}>
              <Text
                style={[
                  styles.statusBadgeText,
                  {
                    color: !isConnected
                      ? colors.error
                      : queuedLogsCount > 0
                        ? colors.electricYellow.ink
                        : colors.electricGreen.ink,
                  },
                ]}>
                {isConnected
                  ? queuedLogsCount > 0
                    ? `${queuedLogsCount} pending`
                    : 'Synced'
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
              styles.syncBtn,
              {
                backgroundColor: isSyncing
                  ? colors.surfaceSubtle
                  : colors.primary,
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
                styles.syncBtnText,
                { color: isSyncing ? colors.mutedText : '#FFFFFF' },
              ]}>
              {isSyncing
                ? 'Syncing...'
                : queuedLogsCount > 0
                  ? `Sync Now (${queuedLogsCount} pending)`
                  : 'Sync Farm Data'}
            </Text>
          </PressableScale>
        </View>

        {/* Officer Tools Toggle (hidden from Farmers) */}
        {canUseOfficerTools ? (
          <View
            style={[
              styles.card,
              !isDark && CardShadow,
              { backgroundColor: colors.surface },
            ]}>
            <View style={styles.rowBetween}>
              <View style={styles.flexOne}>
                <Text
                  style={[styles.sectionTitle, { color: colors.foreground }]}>
                  Officer &amp; Science Tools
                </Text>
                <ThemedText type="small" themeColor="mutedText">
                  Charts, MCDA weights, Scale Honesty &amp; Passports
                </ThemedText>
              </View>
              <Switch
                value={officerMode}
                onValueChange={setOfficerMode}
                trackColor={{
                  false: colors.surfaceSubtle,
                  true: brandPalette.electricBlue,
                }}
                thumbColor="#FFFFFF"
              />
            </View>

            {officerMode ? (
              <View style={styles.officerExpanded}>
                <View style={styles.officerList}>
                  <PressableScale
                    accessibilityRole="button"
                    pressedScale={0.98}
                    onPress={() => router.push('/compare')}
                    style={[
                      styles.linkRow,
                      { backgroundColor: colors.surfaceSubtle },
                    ]}>
                    <PlannerIcon
                      name="compare"
                      size={17}
                      color={colors.electricBlue.ink}
                    />
                    <Text
                      style={[
                        styles.linkTitle,
                        styles.flexOne,
                        { color: colors.foreground },
                      ]}>
                      Strategy Matrix &amp; Weights
                    </Text>
                    <PlannerIcon
                      name="chevron"
                      size={15}
                      color={colors.textMuted}
                    />
                  </PressableScale>

                  <PressableScale
                    accessibilityRole="button"
                    pressedScale={0.98}
                    onPress={() => router.push('/calendar')}
                    style={[
                      styles.linkRow,
                      { backgroundColor: colors.surfaceSubtle },
                    ]}>
                    <PlannerIcon
                      name="calendar"
                      size={17}
                      color={colors.electricBlue.ink}
                    />
                    <Text
                      style={[
                        styles.linkTitle,
                        styles.flexOne,
                        { color: colors.foreground },
                      ]}>
                      36-Dekad &amp; Climate Charts
                    </Text>
                    <PlannerIcon
                      name="chevron"
                      size={15}
                      color={colors.textMuted}
                    />
                  </PressableScale>

                  <PressableScale
                    accessibilityRole="button"
                    pressedScale={0.98}
                    onPress={() => router.push('/scale-honesty')}
                    style={[
                      styles.linkRow,
                      { backgroundColor: colors.surfaceSubtle },
                    ]}>
                    <PlannerIcon
                      name="map"
                      size={17}
                      color={colors.electricBlue.ink}
                    />
                    <Text
                      style={[
                        styles.linkTitle,
                        styles.flexOne,
                        { color: colors.foreground },
                      ]}>
                      Scale Honesty Audit
                    </Text>
                    <PlannerIcon
                      name="chevron"
                      size={15}
                      color={colors.textMuted}
                    />
                  </PressableScale>

                  <PressableScale
                    accessibilityRole="button"
                    pressedScale={0.98}
                    onPress={() => router.push('/passport')}
                    style={[
                      styles.linkRow,
                      { backgroundColor: colors.surfaceSubtle },
                    ]}>
                    <PlannerIcon
                      name="document"
                      size={17}
                      color={colors.electricGreen.ink}
                    />
                    <Text
                      style={[
                        styles.linkTitle,
                        styles.flexOne,
                        { color: colors.foreground },
                      ]}>
                      Evidence Passports
                    </Text>
                    <PlannerIcon
                      name="chevron"
                      size={15}
                      color={colors.textMuted}
                    />
                  </PressableScale>
                </View>

                <View style={styles.glossaryList}>
                  {GLOSSARY_ITEMS.map((entry) => (
                    <Collapsible key={entry.term} title={entry.term}>
                      <View style={styles.glossaryBody}>
                        <ThemedText type="default">
                          {entry.plainMeaning}
                        </ThemedText>
                        <ThemedText type="small" themeColor="secondary">
                          Why it matters: {entry.whyItMatters}
                        </ThemedText>
                      </View>
                    </Collapsible>
                  ))}
                </View>
              </View>
            ) : null}
          </View>
        ) : null}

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
  officerExpanded: {
    gap: 12,
  },
  officerList: {
    gap: 8,
  },
  linkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderRadius: 14,
    borderCurve: 'continuous',
  },
  linkTitle: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 13.5,
  },
  glossaryList: {
    gap: 8,
  },
  glossaryBody: {
    gap: 6,
  },
  syncBtn: {
    height: 46,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  syncBtnText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 14,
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
