import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ThemedText } from '@/components/themed-text';
import { Button, Field, Heading, Label } from '@/components/ui';
import {
  CardShadow,
  MaxContentWidth,
  roofiRadii,
  roofiSpacing,
} from '@/constants/theme';
import { useAuth } from '@/hooks/use-auth';
import { useTheme } from '@/hooks/use-theme';
import { DEMO_ACCOUNTS } from '@/lib/auth';

export default function LoginScreen() {
  const theme = useTheme();
  const { signIn } = useAuth();
  const [phone, setPhone] = useState('0512345601');
  const [pin, setPin] = useState('1111');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSignIn = async () => {
    setError(null);
    setSubmitting(true);
    try {
      const res = await signIn(phone, pin);
      if (!res.ok) {
        setError(res.error);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          <View style={styles.brandHeader}>
            <Heading title="Field Shift" />
            <ThemedText type="small" style={{ color: theme.secondary }}>
              Sign in with your phone number and PIN.
            </ThemedText>
          </View>

          <View
            style={[
              styles.card,
              CardShadow,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}>
            <Field
              label="Phone number"
              value={phone}
              onChangeText={(text) => {
                setPhone(text);
                setError(null);
              }}
              keyboardType="phone-pad"
              placeholder="0512345601"
              autoCapitalize="none"
            />

            <Field
              label="4-digit PIN"
              value={pin}
              onChangeText={(text) => {
                setPin(text.replace(/\D/g, '').slice(0, 4));
                setError(null);
              }}
              keyboardType="number-pad"
              maxLength={4}
              secureTextEntry
              placeholder="••••"
            />

            {error && (
              <View
                style={[
                  styles.errorBox,
                  {
                    backgroundColor: theme.warningSurface,
                    borderColor: theme.warning,
                  },
                ]}>
                <ThemedText type="small" style={{ color: theme.warning }}>
                  {error}
                </ThemedText>
              </View>
            )}

            <Button
              title={submitting ? 'Signing in…' : 'Sign In'}
              onPress={() => void handleSignIn()}
              disabled={submitting}
            />
          </View>

          <View
            style={[
              styles.card,
              {
                backgroundColor: theme.surfaceSubtle,
                borderColor: theme.border,
              },
            ]}>
            <Label>DEMO ACCOUNTS</Label>
            <View style={styles.demoList}>
              {DEMO_ACCOUNTS.map((acct) => {
                const isSelected =
                  phone === acct.phone && pin === acct.pin;
                return (
                  <Pressable
                    key={acct.id}
                    onPress={() => {
                      setPhone(acct.phone);
                      setPin(acct.pin);
                      setError(null);
                    }}
                    style={({ pressed }) => [
                      styles.demoChip,
                      {
                        backgroundColor: isSelected
                          ? theme.personal.surface
                          : theme.surface,
                        borderColor: isSelected
                          ? theme.personal.edge
                          : theme.border,
                        opacity: pressed ? 0.78 : 1,
                      },
                    ]}>
                    <View style={styles.demoChipMain}>
                      <ThemedText
                        type="smallBold"
                        style={{
                          color: isSelected
                            ? theme.personal.ink
                            : theme.foreground,
                        }}>
                        {acct.role === 'farmer'
                          ? 'Farmer'
                          : acct.role === 'extension_officer'
                            ? 'Extension Officer'
                            : 'Agronomist'}{' '}
                        · {acct.displayName}
                      </ThemedText>
                      <ThemedText
                        type="code"
                        style={{ color: theme.secondary }}>
                        {acct.phone} · PIN {acct.pin}
                      </ThemedText>
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    padding: roofiSpacing[5],
    gap: roofiSpacing[5],
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  brandHeader: {
    gap: 6,
  },
  card: {
    padding: roofiSpacing[5],
    borderRadius: roofiRadii['2xl'],
    borderCurve: 'continuous',
    gap: 14,
  },
  errorBox: {
    padding: 10,
    borderRadius: roofiRadii.md,
    borderWidth: 1,
  },
  demoList: {
    gap: 8,
  },
  demoChip: {
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: roofiRadii.lg,
    borderCurve: 'continuous',
    borderWidth: 1,
  },
  demoChipMain: {
    gap: 2,
  },
});
