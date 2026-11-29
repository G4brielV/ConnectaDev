import React from 'react';
import {
  ActivityIndicator,
  Pressable,
  PressableProps,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { chunky, colors, fonts, radius } from '@/shared/config/theme';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'soft' | 'danger';
export type ButtonSize = 'md' | 'sm';

export interface ButtonProps extends Omit<PressableProps, 'style'> {
  title: string;
  loading?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  /** Ícone Feather exibido antes do título */
  leftIcon?: keyof typeof Feather.glyphMap;
  /** Ícone Feather exibido após o título */
  rightIcon?: keyof typeof Feather.glyphMap;
  style?: StyleProp<ViewStyle>;
}

const LIGHT_VARIANTS: ReadonlyArray<ButtonVariant> = ['outline', 'soft'];

export function Button({
  title,
  loading = false,
  variant = 'primary',
  size = 'md',
  fullWidth = true,
  leftIcon,
  rightIcon,
  disabled,
  style,
  accessibilityRole = 'button',
  ...props
}: ButtonProps) {
  const isButtonDisabled = Boolean(disabled || loading);
  const isLight = LIGHT_VARIANTS.includes(variant);
  const textColor = isLight ? colors.primary : colors.textOnPrimary;
  const iconSize = size === 'sm' ? 16 : 18;

  return (
    <Pressable
      accessibilityRole={accessibilityRole}
      accessibilityState={{ disabled: isButtonDisabled, busy: loading }}
      disabled={isButtonDisabled}
      style={({ pressed }) => [
        styles.button,
        size === 'sm' ? styles.sizeSm : styles.sizeMd,
        fullWidth && styles.fullWidth,
        styles[variant],
        !isButtonDisabled && pressed && (isLight ? styles.lightPressed : styles.solidPressed),
        isButtonDisabled && styles.disabled,
        style,
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <>
          {leftIcon ? <Feather name={leftIcon} size={iconSize} color={textColor} /> : null}
          <Text
            style={[
              styles.text,
              size === 'sm' ? styles.textSm : styles.textMd,
              { color: textColor },
            ]}
          >
            {title}
          </Text>
          {rightIcon ? <Feather name={rightIcon} size={iconSize} color={textColor} /> : null}
        </>
      )}
    </Pressable>
  );
}

// Padrão unificado de botões do ConnectaDev: raio 12px e base tátil nas ações sólidas.
const styles = StyleSheet.create({
  button: {
    borderRadius: radius.button,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
  },
  fullWidth: {
    width: '100%',
  },
  sizeMd: {
    minHeight: 48,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  sizeSm: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  primary: {
    backgroundColor: colors.primary,
    borderBottomWidth: chunky.ctaDepth,
    borderBottomColor: colors.primaryDeepest,
  },
  secondary: {
    backgroundColor: colors.secondary,
    borderBottomWidth: chunky.ctaDepth,
    borderBottomColor: colors.dark,
  },
  danger: {
    backgroundColor: colors.danger,
    borderBottomWidth: chunky.ctaDepth,
    borderBottomColor: colors.dangerDeep,
  },
  outline: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.primary,
  },
  soft: {
    backgroundColor: colors.creamSoft,
    borderWidth: 1,
    borderColor: colors.light,
  },
  solidPressed: {
    borderBottomWidth: chunky.pressedDepth,
    transform: [{ translateY: 2 }],
  },
  lightPressed: {
    backgroundColor: colors.light,
  },
  disabled: {
    opacity: 0.55,
  },
  text: {
    fontFamily: fonts.sans.bold,
  },
  textMd: {
    fontSize: 15,
  },
  textSm: {
    fontSize: 14,
  },
});
