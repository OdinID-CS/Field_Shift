import type { ReactNode } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type TextInputProps,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PressableScale } from '@/components/pressable-scale';
import {
  BottomTabInset,
  brandPalette,
  CardShadow,
  MaxContentWidth,
  roofiRadii,
  roofiSpacing,
  roofiTypography,
} from '@/constants/theme';
import { usePilotState } from '@/hooks/use-pilot-state';
import { useTheme } from '@/theme/useTheme';

export function Screen({
  children,
  scroll = false,
  style,
}: {
  children: ReactNode;
  scroll?: boolean;
  style?: ViewStyle;
}) {
  const { colors } = useTheme();
  const { isConnected } = usePilotState();
  const isOffline = !isConnected;
  const content = scroll ? (
    <ScrollView
      contentContainerStyle={[styles.scroll, style]}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      showsHorizontalScrollIndicator={false}>
      {children}
    </ScrollView>
  ) : (
    <View style={[styles.content, style]}>{children}</View>
  );
  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={['top', 'left', 'right']}>
      {isOffline ? (
        <View
          accessibilityRole="alert"
          style={{
            paddingHorizontal: 16,
            paddingVertical: 9,
            backgroundColor: colors.muted,
          }}>
          <Text
            style={{
              color: colors.foreground,
              fontFamily: roofiTypography.fontFamily.body,
              fontSize: 13,
              fontWeight: '500',
              textAlign: 'center',
            }}>
            Offline mode — viewing cached Ashanti EO telemetry
          </Text>
        </View>
      ) : null}
      {content}
    </SafeAreaView>
  );
}

export function Heading({
  title,
  subtitle,
  fontFamily,
  color,
}: {
  title: string;
  subtitle?: string;
  fontFamily?: string;
  color?: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.heading}>
      <Text
        style={[
          styles.title,
          { color: color ?? colors.foreground },
          fontFamily ? { fontFamily } : null,
        ]}>
        {title}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, { color: colors.secondary }]}>
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function Field({
  label,
  style,
  ...props
}: TextInputProps & { label: string }) {
  const { colors } = useTheme();
  return (
    <View style={styles.field}>
      {label ? (
        <Text style={[styles.label, { color: colors.secondary }]}>{label}</Text>
      ) : null}
      <TextInput
        placeholderTextColor={colors.mutedText}
        selectionColor={colors.primary}
        style={[
          styles.input,
          {
            color: colors.foreground,
            backgroundColor: colors.surfaceSubtle,
          },
          style,
        ]}
        accessibilityLabel={label}
        {...props}
      />
    </View>
  );
}

export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  busy = false,
  networkRequired = false,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  busy?: boolean;
  networkRequired?: boolean;
}) {
  const { colors, scheme } = useTheme();
  const { isConnected } = usePilotState();
  const offline = networkRequired && !isConnected;
  const unavailable = disabled || busy || offline;
  const isDark = scheme === 'dark';

  const bgColor = unavailable
    ? colors.surfaceSubtle
    : secondary
      ? isDark
        ? colors.surfaceSubtle
        : brandPalette.chineseBlack
      : colors.primary;

  const fgColor = unavailable
    ? colors.mutedText
    : secondary
      ? '#FFFFFF'
      : colors.onPrimary;

  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityState={{ disabled: unavailable }}
      onPress={onPress}
      disabled={unavailable}
      pressedScale={0.97}
      style={[
        styles.button,
        {
          backgroundColor: bgColor,
        },
      ]}>
      {busy ? (
        <ActivityIndicator color={fgColor} />
      ) : (
        <Text style={[styles.buttonText, { color: fgColor }]}>{title}</Text>
      )}
    </PressableScale>
  );
}

export function QuietButton({
  title,
  onPress,
  accessibilityLabel,
}: {
  title: string;
  onPress: () => void;
  accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [
        styles.quietButton,
        { opacity: pressed ? 0.65 : 1 },
      ]}>
      <Text style={[styles.quietText, { color: colors.accent }]}>{title}</Text>
    </Pressable>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: ViewStyle;
}) {
  const { colors, scheme } = useTheme();
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
        },
        scheme !== 'dark' && CardShadow,
        style,
      ]}>
      {children}
    </View>
  );
}

export function Body({
  children,
  style,
  numberOfLines,
}: {
  children: ReactNode;
  style?: TextStyle;
  numberOfLines?: number;
}) {
  const { colors } = useTheme();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={[styles.body, { color: colors.secondary }, style]}>
      {children}
    </Text>
  );
}

export function Label({
  children,
  style,
}: {
  children: ReactNode;
  style?: TextStyle;
}) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.label, { color: colors.secondary }, style]}>
      {children}
    </Text>
  );
}

export function Tag({
  children,
  tone = 'cyan',
}: {
  children: ReactNode;
  tone?: 'pink' | 'gold' | 'sage' | 'cyan';
}) {
  const { colors } = useTheme();
  const palette = colors[tone];
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 999,
        backgroundColor: palette.tint,
      }}>
      <Text
        style={{
          color: palette.ink,
          fontFamily: roofiTypography.fontFamily.body,
          fontSize: 11,
          fontWeight: '500',
        }}>
        {children}
      </Text>
    </View>
  );
}

export function ErrorBanner({ children }: { children: ReactNode }) {
  const { colors } = useTheme();
  return (
    <View
      accessibilityRole="alert"
      style={[styles.error, { backgroundColor: colors.errorSurface }]}>
      <Text
        style={{
          color: colors.error,
          fontFamily: roofiTypography.fontFamily.body,
        }}>
        {children}
      </Text>
    </View>
  );
}

export const rowStyles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: roofiSpacing[3],
  },
});

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: roofiSpacing[5],
    gap: roofiSpacing[4],
  },
  scroll: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: roofiSpacing[5],
    gap: roofiSpacing[4],
    flexGrow: 1,
    paddingBottom: BottomTabInset + roofiSpacing[4],
  },
  heading: { gap: roofiSpacing[1], marginBottom: roofiSpacing[2] },
  title: {
    fontFamily: roofiTypography.fontFamily.display,
    fontSize: roofiTypography.fontSize.screenTitle,
    lineHeight: roofiTypography.lineHeight.screenTitle,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontFamily: roofiTypography.fontFamily.body,
    fontSize: roofiTypography.fontSize.body,
    lineHeight: 20,
  },
  field: { gap: 7 },
  label: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 11,
    letterSpacing: 0.7,
    textTransform: 'uppercase',
  },
  input: {
    minHeight: 48,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    paddingHorizontal: roofiSpacing[4],
    paddingVertical: 12,
    fontFamily: roofiTypography.fontFamily.body,
    fontSize: roofiTypography.fontSize.body,
  },
  button: {
    height: 48,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: roofiSpacing[5],
  },
  buttonText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: 14,
    letterSpacing: -0.1,
  },
  quietButton: {
    minHeight: 44,
    justifyContent: 'center',
    alignSelf: 'flex-start',
  },
  quietText: {
    fontFamily: roofiTypography.fontFamily.bodyBold,
    fontSize: roofiTypography.fontSize.body,
  },
  card: {
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    padding: roofiSpacing[5],
    gap: roofiSpacing[3],
  },
  body: {
    fontFamily: roofiTypography.fontFamily.body,
    fontSize: roofiTypography.fontSize.body,
    lineHeight: roofiTypography.lineHeight.body,
  },
  error: { padding: roofiSpacing[3], borderRadius: roofiRadii.xl },
});
