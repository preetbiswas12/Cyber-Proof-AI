import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  Switch,
  Alert,
} from 'react-native';
import { apiClient } from '../services/api';
import { SensorService } from '../services/sensor';
import { useAppStore } from '../store/index';
import { LoadingSpinner, ErrorAlert } from '../components/Common';
import { Button } from '../components/Button';
import { colors, spacing, fontSize, borderRadius } from '../utils/theme';

export const SensorScreen: React.FC = () => {
  const [isMonitoring, setIsMonitoring] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<number | null>(null);
  const [signals, setSignals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { locations, userLocation, addSignal } = useAppStore();

  useEffect(() => {
    return () => {
      stopMonitoring();
    };
  }, []);

  const startMonitoring = async () => {
    if (!selectedLocation) {
      Alert.alert('Error', 'Please select a location first');
      return;
    }

    try {
      setIsMonitoring(true);
      setError(null);
      setSignals([]);

      // Start accelerometer monitoring
      const accelerometerListener = SensorService.getAccelerometerListener((data) => {
        const movement = SensorService.calculateMovement(data);
        const location = userLocation || { latitude: 0, longitude: 0, accuracy: 0 };
        const confidence = SensorService.calculateConfidence(movement, location.accuracy || 0);

        const signal = {
          deviceType: 'android_expo',
          signalType: 'vibration',
          payload: {
            x: data.x.toFixed(2),
            y: data.y.toFixed(2),
            z: data.z.toFixed(2),
            movement: movement.toFixed(2),
          },
          confidence: parseFloat(confidence.toFixed(2)),
          locationId: selectedLocation,
          latitude: location.latitude,
          longitude: location.longitude,
        };

        setSignals((prev) => [signal, ...prev.slice(0, 9)]);
      });

      // Monitor for 30 seconds
      setTimeout(() => {
        stopMonitoring();
        submitSignals();
      }, 30000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to start monitoring');
      setIsMonitoring(false);
    }
  };

  const stopMonitoring = () => {
    setIsMonitoring(false);
  };

  const submitSignals = async () => {
    if (signals.length === 0) {
      Alert.alert('No Data', 'No signals were captured');
      return;
    }

    try {
      setLoading(true);
      const response = await apiClient.submitSignalsBulk(signals);
      if (response.success) {
        Alert.alert('Success', `Submitted ${signals.length} signals`);
        signals.forEach((signal) => addSignal(signal));
        setSignals([]);
      } else {
        setError('Failed to submit signals');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit signals');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Submitting sensor data..." />;
  }

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>📊 Real-Time Sensor Monitoring</Text>
          <Text style={styles.description}>
            Monitor your device sensors to verify infrastructure claims with physical evidence.
          </Text>
        </View>

        {error && (
          <ErrorAlert message={error} onDismiss={() => setError(null)} />
        )}

        <View style={styles.section}>
          <Text style={styles.label}>Select Location</Text>
          {locations.length === 0 ? (
            <Text style={styles.emptyText}>No locations available</Text>
          ) : (
            locations.map((location) => (
              <View
                key={location.id}
                style={[
                  styles.locationOption,
                  selectedLocation === location.id && styles.locationOptionSelected,
                ]}
              >
                <Button
                  title={`${location.name} (${location.type})`}
                  onPress={() => setSelectedLocation(location.id)}
                  variant={selectedLocation === location.id ? 'primary' : 'secondary'}
                  size="sm"
                  style={{ width: '100%' }}
                />
              </View>
            ))
          )}
        </View>

        <View style={styles.section}>
          <View style={styles.monitoringHeader}>
            <Text style={styles.label}>Monitoring Status</Text>
            <Switch
              value={isMonitoring}
              onValueChange={(value) => (value ? startMonitoring() : stopMonitoring())}
              disabled={!selectedLocation}
            />
          </View>
          {isMonitoring && (
            <Text style={styles.monitoringText}>🔴 Recording sensors... (30 seconds)</Text>
          )}
        </View>

        {signals.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.label}>Captured Signals ({signals.length})</Text>
            {signals.map((signal, index) => (
              <View key={index} style={styles.signalItem}>
                <Text style={styles.signalType}>{signal.signalType}</Text>
                <Text style={styles.signalData}>
                  Movement: {signal.payload.movement} m/s²
                </Text>
                <Text style={styles.signalConfidence}>
                  Confidence: {(signal.confidence * 100).toFixed(0)}%
                </Text>
              </View>
            ))}
            <Button
              title="Submit Signals"
              onPress={submitSignals}
              variant="primary"
              size="lg"
              style={styles.submitButton}
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.light,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    backgroundColor: colors.white,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.light,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: '700',
    color: colors.dark,
    marginBottom: spacing.md,
  },
  description: {
    fontSize: fontSize.sm,
    color: colors.gray,
    lineHeight: 20,
  },
  label: {
    fontSize: fontSize.base,
    fontWeight: '600',
    color: colors.dark,
    marginBottom: spacing.md,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.gray,
    fontStyle: 'italic',
  },
  locationOption: {
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
    overflow: 'hidden',
  },
  locationOptionSelected: {
    backgroundColor: colors.light,
  },
  monitoringHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  monitoringText: {
    fontSize: fontSize.sm,
    color: colors.danger,
    fontWeight: '600',
    marginTop: spacing.md,
  },
  signalItem: {
    backgroundColor: colors.light,
    borderLeftWidth: 3,
    borderLeftColor: colors.primary,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderRadius: borderRadius.md,
  },
  signalType: {
    fontSize: fontSize.sm,
    fontWeight: '600',
    color: colors.dark,
    textTransform: 'capitalize',
    marginBottom: 2,
  },
  signalData: {
    fontSize: fontSize.xs,
    color: colors.gray,
    marginBottom: 2,
  },
  signalConfidence: {
    fontSize: fontSize.xs,
    color: colors.success,
    fontWeight: '600',
  },
  submitButton: {
    marginTop: spacing.lg,
  },
});
