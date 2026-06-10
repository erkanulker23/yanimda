import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AV_GRADS } from '../theme';

export default function Avatar({ name = '?', size = 44, seed = 0, ring, style }) {
  const g = AV_GRADS[seed % AV_GRADS.length];
  const initials = name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  return (
    <LinearGradient
      colors={g}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[
        { width: size, height: size, borderRadius: size / 2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
        ring && { borderWidth: 2.5, borderColor: ring },
        style,
      ]}
    >
      <Text style={{ color: '#fff', fontWeight: '700', fontSize: size * 0.36, letterSpacing: 0.2 }}>
        {initials}
      </Text>
    </LinearGradient>
  );
}
