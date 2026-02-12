import React from 'react';
import { View, Text, StyleSheet, ScrollView, RefreshControl } from 'react-native';
import { Location, Claim } from '../types/index';
import { colors, spacing, fontSize, borderRadius, shadows } from '../utils/theme';

interface LocationCardProps {
  location: Location;
  claim?: Claim;
  onPress: () => void;
  onRefresh?: () => Promise<void>;
}

export const LocationCard: React.FC<LocationCardProps> = ({
  location,
  claim,
  onPress,
  onRefresh,
}) => {
  const [refreshing, setRefreshing] = React.useState(false);

  const handleRefresh = async () => {
    if (!onRefresh) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return colors.success;
      case 'broken':
        return colors.danger;
      case 'repaired':
        return colors.info;
      default:
        return colors.warning;
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'water_pump':
        return '💧';
      case 'school':
        return '🏫';
      case 'healthcare':
        return '🏥';
      default:
        return '📍';
    }
  };

  return (
    <View style={[styles.card, shadows.md]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{getTypeIcon(location.type)}</Text>
        <View style={styles.headerText}>
          <Text style={styles.title}>{location.name}</Text>
          <Text style={styles.subtitle}>{location.type}</Text>
        </View>
      </View>

      {location.address && <Text style={styles.address}>{location.address}</Text>}

      {claim && (
        <View style={[styles.claimContainer, { borderLeftColor: getStatusColor(claim.status) }]}>
          <View style={styles.claimHeader}>
            <Text style={styles.claimTitle}>{claim.title}</Text>
            <View
              style={[
                styles.statusBadge,
                { backgroundColor: getStatusColor(claim.status) },
              ]}
            >
              <Text style={styles.statusText}>{claim.status}</Text>
            </View>
          </View>
          {claim.description && (
            <Text style={styles.claimDescription} numberOfLines={2}>
              {claim.description}
            </Text>
          )}
          <View style={styles.severityContainer}>
            <Text style={styles.label}>Severity:</Text>
            <View style={styles.severityBar}>
              <View
                style={[
                  styles.severityFill,
                  {
                    width: `${(claim.severity / 5) * 100}%`,
                    backgroundColor: getStatusColor(claim.status),
                  },
                ]}
              />
            </View>
            <Text style={styles.severityValue}>{claim.severity}/5</Text>
          </View>
        </View>
      )}

      <View style={styles.coordinates}>
        <Text style={styles.coordinateText}>
          📍 {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  icon: {
    fontSize: 32,
    marginRight: spacing.md,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.gray,
  },
  address: {
    fontSize: fontSize.sm,
    color: colors.gray,
    marginBottom: spacing.md,
  },
  claimContainer: {
    backgroundColor: colors.light,
    borderLeftWidth: 4,
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginVertical: spacing.md,
  },
  claimHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  claimTitle: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.dark,
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm / 2,
    borderRadius: borderRadius.full,
  },
  statusText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: colors.white,
    textTransform: 'capitalize',
  },
  claimDescription: {
    fontSize: fontSize.sm,
    color: colors.dark,
    marginBottom: spacing.md,
  },
  severityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.dark,
  },
  severityBar: {
    flex: 1,
    height: 6,
    backgroundColor: colors.light,
    borderRadius: borderRadius.full,
    overflow: 'hidden',
  },
  severityFill: {
    height: '100%',
  },
  severityValue: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.dark,
    minWidth: 30,
  },
  coordinates: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.light,
  },
  coordinateText: {
    fontSize: fontSize.xs,
    color: colors.gray,
    fontFamily: 'monospace',
  },
});
