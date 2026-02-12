import React, { useEffect, useState } from 'react';
import { View, StyleSheet, ScrollView, Text, ActivityIndicator } from 'react-native';
import { RouteProp } from '@react-navigation/native';
import { apiClient } from '../services/api';
import { Button } from '../components/Button';
import { colors, spacing, fontSize, borderRadius, shadows } from '../utils/theme';
import { Audit } from '../types/index';

type DetailScreenRouteProp = RouteProp<any, 'LocationDetail'>;

export const LocationDetailScreen: React.FC<{
  route: DetailScreenRouteProp;
  navigation: any;
}> = ({ route, navigation }) => {
  const { locationId } = route.params;
  const [location, setLocation] = useState<any>(null);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    loadLocationData();
  }, [locationId]);

  const loadLocationData = async () => {
    try {
      setLoading(true);
      const [locationRes, auditsRes] = await Promise.all([
        apiClient.getLocation(locationId),
        apiClient.getAudits(locationId),
      ]);

      if (locationRes.success && locationRes.data) {
        setLocation(locationRes.data);
      }
      if (auditsRes.success && auditsRes.data?.audits) {
        setAudits(auditsRes.data.audits);
      }
    } catch (error) {
      console.error('Error loading location data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    try {
      setAnalyzing(true);
      const claim = location.claims?.[0];
      const response = await apiClient.analyzeLocation(locationId, claim?.id);

      if (response.success) {
        setAudits([response.data.audit, ...audits]);
      }
    } catch (error) {
      console.error('Error analyzing:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!location) {
    return (
      <View style={[styles.container, { justifyContent: 'center' }]}>
        <Text style={styles.errorText}>Location not found</Text>
      </View>
    );
  }

  const claim = location.claims?.[0];

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.header, shadows.md]}>
        <Text style={styles.headerTitle}>{location.name}</Text>
        <Text style={styles.headerSubtitle}>{location.type}</Text>
        {location.address && <Text style={styles.address}>{location.address}</Text>}
      </View>

      {claim && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Current Claim</Text>
          <View style={[styles.claimCard, shadows.sm]}>
            <Text style={styles.claimTitle}>{claim.title}</Text>
            <Text style={styles.claimDescription}>{claim.description}</Text>
            <View style={styles.claimFooter}>
              <Text
                style={[
                  styles.claimStatus,
                  {
                    color:
                      claim.status === 'broken'
                        ? colors.danger
                        : claim.status === 'verified'
                        ? colors.success
                        : colors.warning,
                  },
                ]}
              >
                {claim.status.toUpperCase()}
              </Text>
              <Text style={styles.claimSeverity}>Severity: {claim.severity}/5</Text>
            </View>
          </View>
        </View>
      )}

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>AI Analysis</Text>
          <Button
            title={analyzing ? '...' : 'Analyze Now'}
            onPress={handleAnalyze}
            disabled={analyzing}
            size="sm"
          />
        </View>

        {audits.length > 0 ? (
          audits.map((audit) => (
            <View key={audit.id} style={[styles.auditCard, shadows.sm]}>
              <Text style={styles.auditConfidence}>
                Confidence: {audit.confidence.toFixed(1)}%
              </Text>
              <Text style={styles.auditReasoning}>{audit.reasoning}</Text>
              <Text style={styles.auditDate}>
                {new Date(audit.createdAt).toLocaleDateString()}
              </Text>
            </View>
          ))
        ) : (
          <Text style={styles.emptyText}>No analyses yet. Click "Analyze Now" to start.</Text>
        )}
      </View>

      <View style={styles.buttonContainer}>
        <Button
          title="View Signals"
          onPress={() =>
            navigation.navigate('Signals', {
              locationId,
            })
          }
          variant="secondary"
          size="lg"
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  header: {
    backgroundColor: colors.primary,
    padding: spacing.lg,
    paddingTop: 20,
  },
  headerTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '700',
    color: colors.white,
    marginBottom: spacing.sm,
  },
  headerSubtitle: {
    fontSize: fontSize.base,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: spacing.sm,
  },
  address: {
    fontSize: fontSize.sm,
    color: 'rgba(255,255,255,0.7)',
  },
  section: {
    padding: spacing.lg,
  },
  sectionTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  claimCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
  },
  claimTitle: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: spacing.sm,
  },
  claimDescription: {
    fontSize: fontSize.base,
    color: colors.gray,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  claimFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.light,
  },
  claimStatus: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  claimSeverity: {
    fontSize: fontSize.sm,
    color: colors.gray,
  },
  auditCard: {
    backgroundColor: colors.white,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
  },
  auditConfidence: {
    fontSize: fontSize.lg,
    fontWeight: '700',
    color: colors.success,
    marginBottom: spacing.sm,
  },
  auditReasoning: {
    fontSize: fontSize.base,
    color: colors.dark,
    lineHeight: 20,
    marginBottom: spacing.md,
  },
  auditDate: {
    fontSize: fontSize.xs,
    color: colors.gray,
  },
  buttonContainer: {
    padding: spacing.lg,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.gray,
    textAlign: 'center',
    padding: spacing.lg,
    fontStyle: 'italic',
  },
  errorText: {
    fontSize: fontSize.base,
    color: colors.danger,
    textAlign: 'center',
  },
});
