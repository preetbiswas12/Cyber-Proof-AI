import React, { useEffect, useState } from 'react';
import { View, ScrollView, RefreshControl, StyleSheet, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { apiClient } from '../services/api';
import { SensorService } from '../services/sensor';
import { useAppStore } from '../store/index';
import { LocationCard } from '../components/LocationCard';
import { LoadingSpinner, ErrorAlert, EmptyState } from '../components/Common';
import { colors, spacing } from '../utils/theme';
import { Button } from '../components/Button';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [refreshing, setRefreshing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const {
    locations,
    setLocations,
    isLoading,
    setIsLoading,
    setUserLocation,
    userLocation,
  } = useAppStore();

  useFocusEffect(
    React.useCallback(() => {
      loadLocations();
      startLocationTracking();
    }, [])
  );

  const loadLocations = async () => {
    try {
      setIsLoading(true);
      setLocalError(null);
      const response = await apiClient.getLocations(0);
      if (response.success && response.data?.locations) {
        setLocations(response.data.locations);
      } else {
        setLocalError('Failed to load locations');
      }
    } catch (error) {
      console.error('Error loading locations:', error);
      setLocalError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const startLocationTracking = async () => {
    try {
      const granted = await SensorService.requestLocationPermissions();
      if (granted) {
        const location = await SensorService.getCurrentLocation();
        if (location) {
          setUserLocation(location);
        }
      }
    } catch (error) {
      console.warn('Location permission denied:', error);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    try {
      await loadLocations();
    } finally {
      setRefreshing(false);
    }
  };

  if (isLoading && locations.length === 0) {
    return <LoadingSpinner message="Loading infrastructure locations..." />;
  }

  return (
    <View style={styles.container}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        style={styles.scrollView}
      >
        <View style={styles.header}>
          <Text style={styles.headerTitle}>🛡️ Civic Proof AI</Text>
          <Text style={styles.headerSubtitle}>Verify Infrastructure Reality</Text>
          {userLocation && (
            <Text style={styles.locationInfo}>
              📍 {userLocation.latitude.toFixed(4)}, {userLocation.longitude.toFixed(4)}
            </Text>
          )}
        </View>

        {localError && (
          <ErrorAlert
            message={localError}
            onDismiss={() => setLocalError(null)}
          />
        )}

        {locations.length === 0 ? (
          <EmptyState
            icon="🏗️"
            title="No Locations Found"
            message="Start by adding a location to track infrastructure"
          />
        ) : (
          <View style={styles.cardContainer}>
            {locations.map((location) => (
              <LocationCard
                key={location.id}
                location={location}
                onPress={() =>
                  navigation.navigate('LocationDetail', {
                    locationId: location.id,
                  })
                }
              />
            ))}
          </View>
        )}
      </ScrollView>

      <View style={styles.fabContainer}>
        <Button
          title="+ Add Location"
          onPress={() => navigation.navigate('NewLocation')}
          size="lg"
        />
      </View>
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
  header: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.xl,
    paddingTop: spacing.xl + 20,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.white,
    marginBottom: spacing.sm,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  locationInfo: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.7)',
    marginTop: spacing.sm,
    fontFamily: 'monospace',
  },
  cardContainer: {
    padding: spacing.lg,
  },
  fabContainer: {
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderTopWidth: 1,
    borderTopColor: colors.light,
  },
});
