import React from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar } from '../components/ui';
import { NOTIFS } from '../data';

export default function NotificationsScreen({ onOpenProfile, onRate }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();

  const iconFor = (type) => {
    if (type === 'request') return { name: 'user', color: th.primary };
    if (type === 'match')   return { name: 'check', color: th.success };
    if (type === 'rate')    return { name: 'star', color: th.gold };
    return { name: 'bell', color: th.text3 };
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 12 }}>
        <Text style={{ fontWeight: '700', fontSize: 24, color: th.text, letterSpacing: -0.5 }}>Bildirimler</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
        {NOTIFS.map(n => {
          const ic = iconFor(n.type);
          return (
            <TouchableOpacity key={n.id} activeOpacity={0.85}
              onPress={() => n.type === 'rate' && n.user ? onRate?.(n.user, { title: n.target }) : n.user ? onOpenProfile?.(n.user) : null}
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: th.hair }}>

              <View style={{ position: 'relative' }}>
                {n.user
                  ? <Avatar name={n.user.name} seed={n.user.seed} size={42} />
                  : <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={ic.name} size={18} color={ic.color} />
                    </View>}
                {n.unread && (
                  <View style={{ position: 'absolute', top: 0, right: 0, width: 10, height: 10, borderRadius: 5, backgroundColor: th.primary, borderWidth: 2, borderColor: th.bg }} />
                )}
              </View>

              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 14, color: th.text, lineHeight: 20, marginBottom: 2 }}>
                  {n.user && <Text style={{ fontWeight: '700' }}>{n.user.name} </Text>}
                  <Text style={{ color: th.text2 }}>{n.text}</Text>
                </Text>
                {n.target && <Text style={{ fontSize: 12.5, color: th.primaryText, fontWeight: '600', marginBottom: 2 }}>{n.target}</Text>}
                <Text style={{ fontSize: 12, color: th.text3 }}>{n.time}</Text>

                {n.action && n.type === 'request' && (
                  <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
                    <TouchableOpacity activeOpacity={0.8}
                      style={{ height: 32, paddingHorizontal: 16, borderRadius: 8, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13 }}>Kabul et</Text>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.8}
                      style={{ height: 32, paddingHorizontal: 16, borderRadius: 8, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: th.text2, fontWeight: '600', fontSize: 13 }}>Reddet</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {n.action && n.type === 'rate' && (
                  <TouchableOpacity activeOpacity={0.8}
                    style={{ marginTop: 8, alignSelf: 'flex-start', height: 32, paddingHorizontal: 14, borderRadius: 8, backgroundColor: th.surface2, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="star" size={13} color={th.gold} />
                    <Text style={{ color: th.gold, fontWeight: '700', fontSize: 13 }}>Değerlendir</Text>
                  </TouchableOpacity>
                )}
              </View>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
}
