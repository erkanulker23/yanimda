import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle } from 'react-native-svg';
import { useTheme } from '../ThemeContext';
import Icon from './Icon';
import Avatar from './Avatar';

export function Stars({ value = 0, size = 13, showNum = false }) {
  const th = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
      <View style={{ flexDirection: 'row', gap: 1.5 }}>
        {[0, 1, 2, 3, 4].map(i => (
          <Icon key={i} name="star" size={size} color={i < Math.round(value) ? th.gold : th.hairStrong} />
        ))}
      </View>
      {showNum && <Text style={{ fontSize: size, fontWeight: '700', color: th.text }}>{value.toFixed(1)}</Text>}
    </View>
  );
}

export function Tag({ children, emoji, tone = 'soft', size = 'sm' }) {
  const th = useTheme();
  const pad = size === 'sm' ? { paddingVertical: 5, paddingHorizontal: 10 } : { paddingVertical: 7, paddingHorizontal: 13 };
  const fs = size === 'sm' ? 12.5 : 14;
  const bg = tone === 'solid' ? th.primary : th.surface2;
  const col = tone === 'solid' ? th.onPrimary : th.text2;
  return (
    <View style={[{ flexDirection: 'row', alignItems: 'center', gap: 5, borderRadius: 999 }, pad, { backgroundColor: bg }]}>
      {emoji ? <Text style={{ fontSize: fs + 1 }}>{emoji}</Text> : null}
      <Text style={{ fontSize: fs, fontWeight: '600', color: col }}>{children}</Text>
    </View>
  );
}

export function VerifiedDot({ size = 16 }) {
  const th = useTheme();
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="check" size={size * 0.62} color="#fff" stroke={3.2} />
    </View>
  );
}

export function PrimaryBtn({ children, onPress, icon, disabled, style }) {
  const th = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.8}
      style={[{
        height: 54, borderRadius: 16,
        backgroundColor: disabled ? th.hairStrong : th.primary,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9,
      }, style]}
    >
      {icon && <Icon name={icon} size={20} color={disabled ? th.text3 : th.onPrimary} stroke={2.4} />}
      <Text style={{ color: disabled ? th.text3 : th.onPrimary, fontWeight: '600', fontSize: 16.5 }}>{children}</Text>
    </TouchableOpacity>
  );
}

export function GhostBtn({ children, onPress, icon, active, style }) {
  const th = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      style={[{
        height: 54, borderRadius: 16, paddingHorizontal: 18,
        backgroundColor: active ? th.primarySoft : th.surface2,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
      }, style]}
    >
      {icon && <Icon name={icon} size={20} color={active ? th.primaryText : th.text} />}
      <Text style={{ color: active ? th.primaryText : th.text, fontWeight: '600', fontSize: 16 }}>{children}</Text>
    </TouchableOpacity>
  );
}

export function Cover({ emoji, tint, height = 150, label, radius = 0, children, style }) {
  const th = useTheme();
  const base = tint || '#FF6B35';
  const colors = th.dark ? [`${base}38`, `${base}1a`] : [`${base}30`, `${base}14`];
  const emojiSize = typeof height === 'number' ? height * 0.34 : 120;
  return (
    <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={[{ height, borderRadius: radius, alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative' }, style]}
    >
      <Text style={{ fontSize: emojiSize }}>{emoji}</Text>
      {label && <Text style={{ position: 'absolute', bottom: 8, left: 10, fontSize: 10, color: th.dark ? 'rgba(255,255,255,0.45)' : 'rgba(42,38,34,0.4)', letterSpacing: 0.3 }}>{label}</Text>}
      {children}
    </LinearGradient>
  );
}

export function StoryRing({ children, size = 64, active = true, color }) {
  const th = useTheme();
  if (active) {
    return (
      <LinearGradient colors={[color || th.primary, '#FF5E7E', color || th.primary]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        style={{ width: size, height: size, borderRadius: size / 2, padding: 3, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
      >
        <View style={{ flex: 1, width: '100%', borderRadius: size / 2, padding: 2.5, backgroundColor: th.bg, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ flex: 1, width: '100%', borderRadius: size / 2, overflow: 'hidden' }}>
            {children}
          </View>
        </View>
      </LinearGradient>
    );
  }
  return (
    <View style={{ width: size, height: size, borderRadius: size / 2, padding: 3, backgroundColor: th.hairStrong, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <View style={{ flex: 1, width: '100%', borderRadius: size / 2, padding: 2.5, backgroundColor: th.bg, alignItems: 'center', justifyContent: 'center' }}>
        <View style={{ flex: 1, width: '100%', borderRadius: size / 2, overflow: 'hidden' }}>
          {children}
        </View>
      </View>
    </View>
  );
}

export function ScreenScroll({ children, bottomPad = 96, topPad = 0, style }) {
  return (
    <ScrollView
      style={[{ flex: 1 }, style]}
      contentContainerStyle={{ paddingBottom: bottomPad, paddingTop: topPad }}
      showsVerticalScrollIndicator={false}
    >
      {children}
    </ScrollView>
  );
}

export function CompatRing({ value, size = 38, stroke = 4 }) {
  const th = useTheme();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const off = c * (1 - value / 100);
  const col = value >= 85 ? th.success : value >= 70 ? th.primary : th.gold;
  return (
    <View style={{ width: size, height: size, position: 'relative', flexShrink: 0, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute', transform: [{ rotate: '-90deg' }] }}>
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={th.hairStrong} strokeWidth={stroke} />
        <Circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={col} strokeWidth={stroke}
          strokeDasharray={`${c}`} strokeDashoffset={off} strokeLinecap="round" />
      </Svg>
      <Text style={{ fontSize: size * 0.3, fontWeight: '700', color: col }}>{value}</Text>
    </View>
  );
}

export function Logo({ size = 44, color }) {
  const th = useTheme();
  const c = color || th.primary;
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
      <Text style={{ fontWeight: '800', fontSize: size, color: c, letterSpacing: -1.2, lineHeight: size * 1.1 }}>yanımda</Text>
      <View style={{ width: size * 0.16, height: size * 0.16, borderRadius: 999, backgroundColor: c, marginLeft: 2, marginBottom: 4 }} />
    </View>
  );
}

export { Avatar, Icon };
