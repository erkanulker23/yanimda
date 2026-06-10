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
    if (type === 'match') return { name: 'check', color: th.success };
    if (type === 'full') return { name: 'users', color: th.primary };
    if (type === 'remind') return { name: 'bell', color: th.gold };
    if (type === 'rate') return { name: 'star', color: th.gold };
    return { name: 'bell', color: th.text2 };
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 10 }}>
        <Text style={{ fontWeight: '700', fontSize: 24, color: th.text, letterSpacing: -0.5 }}>Bildirimler</Text>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 14, paddingBottom: 100 }}>
        {NOTIFS.map(n => {
          const ic = iconFor(n.type);
          return (
            <TouchableOpacity key={n.id} activeOpacity={0.85}
              onPress={() => n.type === 'rate' && n.user ? onRate(n.user, { title: n.target }) : n.user ? onOpenProfile(n.user) : null}
              style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10, padding: 11, borderRadius: 16, backgroundColor: n.unread ? th.surface : 'transparent', borderWidth: n.unread ? 1 : 0, borderColor: th.hair, marginBottom: 4 }}>

              {/* avatar with type badge */}
              <View style={{ position: 'relative', marginTop: 1 }}>
                {n.user ? <Avatar name={n.user.name} seed={n.user.seed} size={40} /> : (
                  <View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name={ic.name} size={19} color={ic.color} />
                  </View>
                )}
                <View style={{ position: 'absolute', bottom: -2, right: -2, width: 16, height: 16, borderRadius: 8, backgroundColor: ic.color, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: n.unread ? th.surface : th.bg }}>
                  <Icon name={ic.name} size={8} color="#fff" stroke={3} />
                </View>
              </View>

              {/* text content */}
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 2 }}>
                  <Text style={{ fontWeight: '600', fontSize: 13.5, color: th.text, flex: 1, lineHeight: 19 }} numberOfLines={2}>
                    {n.user ? <Text style={{ fontWeight: '700' }}>{n.user.name} </Text> : null}
                    <Text style={{ color: th.text2, fontWeight: '400' }}>{n.text}</Text>
                  </Text>
                  {n.unread && <View style={{ width: 7, height: 7, borderRadius: 4, backgroundColor: th.primary, marginTop: 5, marginLeft: 6, flexShrink: 0 }} />}
                </View>
                {n.target ? (
                  <Text style={{ fontSize: 12, color: th.primaryText, fontWeight: '600', marginBottom: 2 }} numberOfLines={1}>{n.target}</Text>
                ) : null}
                <Text style={{ fontSize: 11.5, color: th.text3 }}>{n.time}</Text>

                {/* action buttons — compact inline */}
                {n.action && n.type === 'request' && (
                  <View style={{ flexDirection: 'row', gap: 7, marginTop: 8 }}>
                    <TouchableOpacity activeOpacity={0.8}
                      style={{ height: 32, paddingHorizontal: 14, borderRadius: 9, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12.5 }}>Kabul et</Text>
                    </TouchableOpacity>
                    <TouchableOpacity activeOpacity={0.8}
                      style={{ height: 32, paddingHorizontal: 14, borderRadius: 9, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ color: th.text2, fontWeight: '700', fontSize: 12.5 }}>Reddet</Text>
                    </TouchableOpacity>
                  </View>
                )}
                {n.action && n.type === 'rate' && (
                  <TouchableOpacity activeOpacity={0.8}
                    style={{ marginTop: 8, height: 32, paddingHorizontal: 14, borderRadius: 9, backgroundColor: `${th.gold}20`, alignItems: 'center', justifyContent: 'center', alignSelf: 'flex-start', flexDirection: 'row', gap: 5 }}>
                    <Icon name="star" size={13} color={th.gold} />
                    <Text style={{ color: th.gold, fontWeight: '700', fontSize: 12.5 }}>Değerlendir</Text>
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
