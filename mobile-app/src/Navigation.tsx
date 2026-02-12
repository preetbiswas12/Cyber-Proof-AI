import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { View, Text } from 'react-native';
import { HomeScreen } from './screens/HomeScreen';
import { SensorScreen } from './screens/SensorScreen';
import { LocationDetailScreen } from './screens/LocationDetailScreen';
import { ErrorBoundary } from './components/Common';
import { colors, fontSize } from './utils/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const HomeStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: colors.primary,
      },
      headerTintColor: colors.white,
      headerTitleStyle: {
        fontWeight: '700',
        fontSize: fontSize.lg,
      },
    }}
  >
    <Stack.Screen
      name="HomeList"
      component={HomeScreen}
      options={{ headerShown: false }}
    />
    <Stack.Screen
      name="LocationDetail"
      component={LocationDetailScreen}
      options={{ title: 'Location Details' }}
    />
  </Stack.Navigator>
);

const SensorStack = () => (
  <Stack.Navigator
    screenOptions={{
      headerStyle: {
        backgroundColor: colors.primary,
      },
      headerTintColor: colors.white,
      headerTitleStyle: {
        fontWeight: '700',
      },
    }}
  >
    <Stack.Screen
      name="SensorList"
      component={SensorScreen}
      options={{ title: 'Sensor Monitoring' }}
    />
  </Stack.Navigator>
);

const Navigation = () => {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.gray,
          tabBarStyle: {
            borderTopColor: colors.light,
            backgroundColor: colors.white,
          },
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeStack}
          options={{
            tabBarLabel: 'Locations',
            tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>📍</Text>,
          }}
        />
        <Tab.Screen
          name="Sensor"
          component={SensorStack}
          options={{
            tabBarLabel: 'Sensors',
            tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>📊</Text>,
          }}
        />
        <Tab.Screen
          name="About"
          component={() => (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
              <Text style={{ fontSize: fontSize.lg, fontWeight: '700' }}>Civic Proof AI</Text>
              <Text style={{ color: colors.gray, marginTop: 10 }}>v1.0.0</Text>
            </View>
          )}
          options={{
            tabBarLabel: 'About',
            tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 20 }}>ℹ️</Text>,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
};

export const RootNavigator = () => (
  <ErrorBoundary>
    <Navigation />
  </ErrorBoundary>
);
