import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { LoginForm } from '@/features/auth';
import { Button } from '@/shared/ui/Button/Button';
import { Logo } from '@/shared/ui/Logo';
import { colors, fonts, radius, shadow } from '@/shared/config/theme';
import type { RootStackParamList } from '@/app/navigation/RootNavigator';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;
type LoginRouteProp = RouteProp<RootStackParamList, 'Login'>;

export function LoginPage() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<LoginRouteProp>();
  const initialEmail = route.params?.initialEmail;
  const successMessage = route.params?.successMessage;

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContainer}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <View style={styles.brandWrap}>
                <Logo size={38} showWordmark />
              </View>
              <Text style={styles.title}>Seu portal para o ecossistema tech</Text>
              <Text style={styles.subtitle}>
                Acelere sua trajetória profissional com oportunidades reais em Pernambuco.
              </Text>
            </View>

            <View style={styles.card}>
              {successMessage ? (
                <View style={styles.successBanner}>
                  <Feather name="check-circle" size={16} color={colors.success} />
                  <Text style={styles.successBannerText}>{successMessage}</Text>
                </View>
              ) : null}

              <LoginForm
                initialEmail={initialEmail}
                onForgotPassword={() => navigation.navigate('RecoveryPassword')}
              />
            </View>

            <View style={styles.footer}>
              <View style={styles.dividerRow}>
                <View style={styles.dividerLine} />
                <Text style={styles.dividerText}>Ainda não faz parte?</Text>
                <View style={styles.dividerLine} />
              </View>

              <Button
                title="Criar conta gratuita"
                variant="soft"
                onPress={() => navigation.navigate('Register')}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  keyboardContainer: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 20,
    paddingVertical: 24,
  },
  content: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  header: {
    alignItems: 'center',
    paddingHorizontal: 8,
    marginBottom: 28,
  },
  brandWrap: {
    marginBottom: 20,
  },
  title: {
    fontFamily: fonts.sans.bold,
    fontSize: 24,
    lineHeight: 30,
    letterSpacing: -0.5,
    color: colors.textPrimary,
    textAlign: 'center',
    maxWidth: 300,
    marginBottom: 8,
  },
  subtitle: {
    fontFamily: fonts.sans.regular,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
    maxWidth: 300,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.light,
    padding: 20,
    ...shadow.card,
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E8F3EE',
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 16,
  },
  successBannerText: {
    flex: 1,
    fontFamily: fonts.sans.medium,
    fontSize: 13,
    color: colors.success,
  },
  footer: {
    marginTop: 24,
    gap: 14,
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.light,
  },
  dividerText: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.textMuted,
  },
});
