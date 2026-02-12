import React from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator } from 'react-native';
import { colors, spacing, fontSize, borderRadius, shadows } from '../utils/theme';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('Error caught:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <View style={styles.container}>
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Oops! Something went wrong</Text>
            <Text style={styles.errorMessage}>{this.state.error?.message}</Text>
            <Text style={styles.errorStack} numberOfLines={3}>
              {this.state.error?.stack}
            </Text>
          </View>
        </View>
      );
    }

    return this.props.children;
  }
}

export const LoadingSpinner: React.FC<{ message?: string }> = ({ message }) => (
  <View style={styles.container}>
    <ActivityIndicator size="large" color={colors.primary} />
    {message && <Text style={styles.loadingMessage}>{message}</Text>}
  </View>
);

export const ErrorAlert: React.FC<{ message: string; onDismiss: () => void }> = ({
  message,
  onDismiss,
}) => (
  <View style={[styles.errorAlert, shadows.md]}>
    <Text style={styles.errorAlertText}>{message}</Text>
  </View>
);

export const EmptyState: React.FC<{ icon: string; title: string; message: string }> = ({
  icon,
  title,
  message,
}) => (
  <View style={styles.emptyContainer}>
    <Text style={styles.emptyIcon}>{icon}</Text>
    <Text style={styles.emptyTitle}>{title}</Text>
    <Text style={styles.emptyMessage}>{message}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.light,
  },
  errorCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    margin: spacing.lg,
    borderLeftWidth: 4,
    borderLeftColor: colors.danger,
    ...shadows.md,
  },
  errorTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.danger,
    marginBottom: spacing.md,
  },
  errorMessage: {
    fontSize: fontSize.base,
    color: colors.dark,
    marginBottom: spacing.md,
  },
  errorStack: {
    fontSize: fontSize.xs,
    color: colors.gray,
    fontFamily: 'monospace',
  },
  loadingMessage: {
    fontSize: fontSize.base,
    color: colors.gray,
    marginTop: spacing.lg,
  },
  errorAlert: {
    backgroundColor: colors.danger,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    margin: spacing.md,
  },
  errorAlertText: {
    color: colors.white,
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: spacing.lg,
  },
  emptyTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  emptyMessage: {
    fontSize: fontSize.base,
    color: colors.gray,
    textAlign: 'center',
  },
});
