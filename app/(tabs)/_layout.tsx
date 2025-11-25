// app/(tabs)/_layout.tsx
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false, // Ocultamos el header default porque nuestras pantallas tienen el suyo
        tabBarActiveTintColor: '#4CAF50', // Verde al estar activo
        tabBarStyle: {
            paddingBottom: 5,
            height: 60,
        }
      }}>
      
      {/* TAB 1: TU HOME ACTUAL */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Inventario',
          tabBarIcon: ({ color }) => <Ionicons name="home" size={24} color={color} />,
        }}
      />

      {/* TAB 2: ADMINISTRAR (CREAR COSAS) */}
      <Tabs.Screen
        name="admin"
        options={{
          title: 'Crear',
          tabBarIcon: ({ color }) => <Ionicons name="add-circle" size={24} color={color} />,
        }}
      />

      {/* TAB 3: REPORTES */}
      <Tabs.Screen
        name="reportes"
        options={{
          title: 'Reportes',
          tabBarIcon: ({ color }) => <Ionicons name="bar-chart" size={24} color={color} />,
        }}
      />

      {/* Ocultamos archivos que no son tabs (como explore) */}
      <Tabs.Screen name="explore" options={{ href: null }} />
    </Tabs>
  );
}