import React from 'react';
import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from 'react-native';
import { colors, spacing, fontSize, borderRadius, shadows } from '../utils/theme';

interface ButtonProps {
  onPress: () => void;
  title: string;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
}

export const Button: React.FC<ButtonProps> = ({
  onPress,
  title,
  variant = 'primary',
  size = 'md',
  disabled = false,
  loading = false,
  style,
}) => {
  const variantStyles =
    {
      primary: styles.primaryButton,
      secondary: styles.secondaryButton,
      outline: styles.outlineButton,
      danger: styles.dangerButton,
    }[variant] || styles.primaryButton;

  const sizeStyle =
    {
      sm: styles.buttonSm,
      md: styles.buttonMd,
      lg: styles.buttonLg,
    }[size] || styles.buttonMd;

  const textSizeStyle =
    {
      sm: styles.textSm,
      md: styles.textMd,
      lg: styles.textLg,
    }[size] || styles.textMd;

  return (
    <TouchableOpacity
      style={[variantStyles, sizeStyle, disabled && styles.disabled, style]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.7}
    >
      <Text style={[styles.buttonText, textSizeStyle]}>
        {loading ? '...' : title}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  secondaryButton: {
    backgroundColor: colors.light,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.gray,
  },
  outlineButton: {
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: borderRadius.lg,
  },
  dangerButton: {
    backgroundColor: colors.danger,
    borderRadius: borderRadius.lg,
    ...shadows.md,
  },
  buttonSm: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  buttonMd: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
  },
  buttonLg: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.lg,
  },
  buttonText: {
    textAlign: 'center',
    fontWeight: '600',
    color: colors.white,
  },
  textSm: {
    fontSize: fontSize.sm,
  },
  textMd: {
    fontSize: fontSize.base,
  },
  textLg: {
    fontSize: fontSize.lg,
  },
  disabled: {
    opacity: 0.5,
  },
});
