import * as Location from 'expo-location';
import { Accelerometer, Gyroscope, Magnetometer } from 'expo-sensors';
import { Signal } from '../types/index';

export class SensorService {
  static async requestLocationPermissions() {
    const foreground = await Location.requestForegroundPermissionsAsync();
    return foreground.granted;
  }

  static async getCurrentLocation() {
    try {
      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      return {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        accuracy: location.coords.accuracy,
      };
    } catch (error) {
      console.error('Error getting location:', error);
      return null;
    }
  }

  static async watchLocationUpdates(
    onUpdate: (location: { latitude: number; longitude: number; accuracy: number }) => void
  ) {
    return Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.Balanced,
        timeInterval: 10000, // 10 seconds
        distanceInterval: 50, // 50 meters
      },
      (location) => {
        onUpdate({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy || 0,
        });
      }
    );
  }

  static getAccelerometerListener(
    onUpdate: (data: { x: number; y: number; z: number }) => void
  ) {
    return Accelerometer.addListener(onUpdate);
  }

  static getGyroscopeListener(onUpdate: (data: { x: number; y: number; z: number }) => void) {
    return Gyroscope.addListener(onUpdate);
  }

  static getMagnetometerListener(
    onUpdate: (data: { x: number; y: number; z: number }) => void
  ) {
    return Magnetometer.addListener(onUpdate);
  }

  static calculateMovement(acceleration: { x: number; y: number; z: number }) {
    return Math.sqrt(acceleration.x ** 2 + acceleration.y ** 2 + acceleration.z ** 2);
  }

  static calculateConfidence(movement: number, accuracy: number): number {
    // Movement-based confidence: 0-1, higher movement = higher confidence of activity
    const movementConfidence = Math.min(movement / 3, 1); // Normalize to 0-1
    // Accuracy-based confidence: lower accuracy = less confidence
    const accuracyConfidence = Math.max(1 - accuracy / 100, 0); // Normalize accuracy
    // Average the two
    return (movementConfidence + accuracyConfidence) / 2;
  }
}
