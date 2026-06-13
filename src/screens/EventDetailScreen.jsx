import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar, Stars, VerifiedDot, PrimaryBtn } from '../components/ui';
import { CAT } from '../data';

export default function EventDetailScreen({ ev, onBack, onJoin, onOpenProfile }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const cat = CAT[ev.cat];
  const spots = ev.max - ev.joined.length;
  const [joined, setJoined] = useState(false);

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        {/* Hero */}
        <View style={{ height: 200, backgroundColor: `${cat.tint}22`, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 72 }}>{cat.emoji}</Text>
          <TouchableOpacity onPress={onBack} activeOpacity={0.8}
            style={{ position: 'absolute', top: insets.top + 12, left: 16, width: 38, height: 38, borderRadius: 19, backgroundColor: th.bg, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="arrowL" size={20} color={th.text} />
          </TouchableOpacity>
        </View>

        <View style={{ padding: 20 }}>
          {/* Title + meta */}
          <Text style={{ fontWeight: '700', fontSize: 24, color: th.text, letterSpacing: -0.5, lineHeight: 30, marginBottom: 10 }}>{ev.title}</Text>
          <View style={{ gap: 8, marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="calendar" size={14} color={th.text3} />
              <Text style={{ fontSize: 14, color: th.text2 }}>{ev.day} · {ev.time}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="pinDot" size={14} color={th.text3} />
              <Text style={{ fontSize: 14, color: th.text2 }}>{ev.venue} · {ev.area}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Icon name="users" size={14} color={th.text3} />
              <Text style={{ fontSize: 14, color: th.text2 }}>{ev.joined.length}/{ev.max} kişi · {ev.gender}</Text>
              {spots <= 2 && spots > 0 && (
                <View style={{ backgroundColor: '#FEE2E2', borderRadius: 999, paddingVertical: 2, paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 12, fontWeight: '700', color: '#E5484D' }}>{spots} yer kaldı</Text>
                </View>
              )}
            </View>
          </View>

          {/* Organizer note */}
          {ev.note ? (
            <View style={{ backgroundColor: th.surface2, borderRadius: 14, padding: 16, marginBottom: 20 }}>
              <Text style={{ fontSize: 14, color: th.text2, lineHeight: 22 }}>{ev.note}</Text>
            </View>
          ) : null}

          {/* Host */}
          <TouchableOpacity onPress={() => onOpenProfile?.(ev.host)} activeOpacity={0.85}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: th.hair, marginBottom: 20 }}>
            <Avatar name={ev.host.name} seed={ev.host.seed} size={46} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontWeight: '700', fontSize: 15, color: th.text }}>{ev.host.name}</Text>
                {ev.host.verified && <VerifiedDot size={14} />}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 }}>
                <Stars value={ev.host.rating} size={11} />
                <Text style={{ fontSize: 12, color: th.text3 }}>{ev.host.events} etkinlik</Text>
              </View>
            </View>
            <Icon name="chevR" size={16} color={th.text3} />
          </TouchableOpacity>

          {/* Attendees */}
          <Text style={{ fontWeight: '700', fontSize: 15, color: th.text, marginBottom: 12 }}>Katılanlar</Text>
          <View style={{ flexDirection: 'row', gap: 12 }}>
            {ev.joined.map((u, i) => (
              <TouchableOpacity key={i} onPress={() => onOpenProfile?.(u)} activeOpacity={0.85} style={{ alignItems: 'center', gap: 5 }}>
                <Avatar name={u.name} seed={u.seed} size={44} />
                <Text style={{ fontSize: 11.5, color: th.text3 }}>{u.name.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: insets.bottom + 16, paddingTop: 12, backgroundColor: th.bg, borderTopWidth: 1, borderTopColor: th.hair }}>
        <PrimaryBtn onPress={() => { setJoined(true); onJoin?.(ev); }} disabled={spots <= 0 || joined}>
          {joined ? 'İstek gönderildi' : spots <= 0 ? 'Grup dolu' : 'Katılmak istiyorum'}
        </PrimaryBtn>
      </View>
    </View>
  );
}
