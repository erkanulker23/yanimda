import React from 'react';
import { View, Text } from 'react-native';

export function MapView({ style, children }) {
  return (
    <View style={[style, { alignItems: 'center', justifyContent: 'center', backgroundColor: '#e8edf0' }]}>
      <Text style={{ fontSize: 32, marginBottom: 8 }}>🗺️</Text>
      <Text style={{ color: '#666', fontSize: 13 }}>Harita yalnızca mobilde çalışır</Text>
      {children}
    </View>
  );
}

export function Marker() { return null; }
