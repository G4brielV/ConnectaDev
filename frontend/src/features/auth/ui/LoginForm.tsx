import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { useAuth } from '@/entities/session';
import { Input } from '@/shared/ui/Input/Input';
import { Button } from '@/shared/ui/Button/Button';
import { colors, fonts, radius } from '@/shared/config/theme';
import { AuthError } from '../api/authService';
import {
  AUTH_INPUT_LIMITS,
  validateEmail,
  validateLoginPassword,
} from '../model/validation';

export interface LoginFormProps {
  initialEmail?: string;
  onForgotPassword?: () => void;
}

export function LoginForm({ initialEmail, onForgotPassword }: LoginFormProps = {}) {
  const { login } = useAuth();

  const [email, setEmail] = useState(initialEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  React.useEffect(() => {
    if (initialEmail) {
      setEmail(initialEmail);
    }
  }, [initialEmail]);

  // Erros de validação de campo
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});
  // Erro geral retornado pela API (ex: 401)
  const [apiError, setApiError] = useState<string | null>(null);

  // TT-52: Validação de campos (incluindo limites máximos)
  const validateForm = (): boolean => {
    const newErrors: { email?: string; password?: string } = {};

    const emailError = validateEmail(email, 'Informe o seu e-mail');
    if (emailError) {
      newErrors.email = emailError;
    }

    const passwordError = validateLoginPassword(password);
    if (passwordError) {
      newErrors.password = passwordError;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = async () => {
    setApiError(null);

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({ email: email.trim(), password });
    } catch (error) {
      // TT-54: Tratar erro 401 com mensagem amigável
      if (error instanceof AuthError) {
        setApiError(error.message);
      } else {
        setApiError('Não foi possível conectar. Tente novamente mais tarde.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.formContainer}>
      {apiError && (
        <View style={styles.errorBanner}>
          <Feather name="alert-circle" size={16} color={colors.danger} />
          <Text style={styles.errorBannerText}>{apiError}</Text>
        </View>
      )}

      <Input
        label="E-mail"
        leftIcon="at-sign"
        placeholder="estudante@exemplo.com"
        value={email}
        maxLength={AUTH_INPUT_LIMITS.EMAIL_MAX_LENGTH}
        onChangeText={(text) => {
          setEmail(text);
          if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
          if (apiError) setApiError(null);
        }}
        keyboardType="email-address"
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="email"
        textContentType="emailAddress"
        returnKeyType="next"
        error={errors.email}
      />

      <Input
        label="Senha"
        leftIcon="lock"
        placeholder="••••••••"
        value={password}
        maxLength={AUTH_INPUT_LIMITS.PASSWORD_MAX_LENGTH}
        onChangeText={(text) => {
          setPassword(text);
          if (errors.password) setErrors((prev) => ({ ...prev, password: undefined }));
          if (apiError) setApiError(null);
        }}
        secureTextEntry={!showPassword}
        autoCapitalize="none"
        autoComplete="password"
        textContentType="password"
        returnKeyType="done"
        onSubmitEditing={handleLogin}
        error={errors.password}
        labelAccessory={
          onForgotPassword ? (
            <Pressable
              onPress={onForgotPassword}
              hitSlop={8}
              accessibilityRole="link"
              accessibilityLabel="Esqueceu a senha? Recuperar acesso"
            >
              <Text style={styles.forgotLink}>Esqueceu a senha?</Text>
            </Pressable>
          ) : undefined
        }
        rightAccessory={
          <Pressable
            onPress={() => setShowPassword((v) => !v)}
            hitSlop={8}
            style={styles.toggleButton}
            accessibilityRole="button"
            accessibilityLabel={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
          >
            <Feather name={showPassword ? 'eye-off' : 'eye'} size={20} color={colors.textMuted} />
          </Pressable>
        }
      />

      <Button
        title="Entrar na conta"
        rightIcon="arrow-right"
        onPress={handleLogin}
        loading={isSubmitting}
        style={styles.submitButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  formContainer: {
    width: '100%',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#FDF3F2',
    borderWidth: 1,
    borderColor: colors.danger,
    borderRadius: radius.md,
    padding: 12,
    marginBottom: 16,
  },
  errorBannerText: {
    flex: 1,
    color: colors.danger,
    fontFamily: fonts.sans.medium,
    fontSize: 13,
  },
  forgotLink: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 12,
    color: colors.primary,
  },
  toggleButton: {
    padding: 4,
  },
  submitButton: {
    marginTop: 4,
  },
});
