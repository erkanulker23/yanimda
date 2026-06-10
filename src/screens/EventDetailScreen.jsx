import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar, Stars, Tag, VerifiedDot, Cover, CompatRing, PrimaryBtn, GhostBtn } from '../components/ui';
import { CAT } from '../data';

export default function EventDetailScreen({ ev, onBack, onJoin, onOpenProfile }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const cat = CAT[ev.cat];
  const spots = ev.max - ev.joined.length;
  const [joined, setJoined] = useState(false);

  const handleJoin = () => {
    setJoined(true);
    onJoin && onJoin(ev);
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 120 }}>
        <View style={{ position: 'relative' }}>
          <Cover emoji={cat.emoji} tint={cat.tint} height={260} label={`${cat.label.toLowerCase()} · görsel`} />
          <View style={{ position: 'absolute', top: insets.top + 12, left: 16 }}>
            <TouchableOpacity onPress={onBack} activeOpacity={0.8}
              style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="arrowL" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          <View style={{ position: 'absolute', bottom: 12, left: 12, flexDirection: 'row', gap: 7 }}>
            <View style={{ backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
              <Icon name="calendar" size={12} color="#fff" />
              <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{ev.day} · {ev.time}</Text>
            </View>
            {ev.ticket && (
              <View style={{ backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 11, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon name="ticket" size={12} color="#fff" />
                <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>Biletli</Text>
              </View>
            )}
          </View>
          <View style={{ position: 'absolute', bottom: 12, right: 12 }}>
            <View style={{ backgroundColor: spots <= 1 ? '#E5484D' : 'rgba(255,255,255,0.92)', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 10 }}>
              <Text style={{ color: spots <= 1 ? '#fff' : th.text, fontSize: 11.5, fontWeight: '700' }}>{spots > 0 ? `${spots} yer kaldı` : 'Dolu'}</Text>
            </View>
          </View>
        </View>

        <View style={{ padding: 20 }}>
          <Tag emoji={cat.emoji} size="sm">{cat.label}</Tag>
          <Text style={{ fontWeight: '700', fontSize: 26, color: th.text, letterSpacing: -0.5, lineHeight: 32, marginTop: 10, marginBottom: 8 }}>{ev.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Icon name="pinDot" size={15} color={th.primary} />
              <Text style={{ fontSize: 14, color: th.text2, fontWeight: '600' }}>{ev.venue} · {ev.area}</Text>
            </View>
            <Text style={{ fontSize: 14, color: th.text3 }}>·</Text>
            <Text style={{ fontSize: 14, color: th.text2, fontWeight: '600' }}>{ev.dist}</Text>
          </View>

          <TouchableOpacity onPress={() => onOpenProfile(ev.host)} activeOpacity={0.85}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: th.surface, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: th.hair, marginBottom: 20 }}>
            <Avatar name={ev.host.name} seed={ev.host.seed} size={50} />
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Text style={{ fontWeight: '700', fontSize: 16, color: th.text }}>{ev.host.name}</Text>
                {ev.host.verified && <VerifiedDot size={15} />}
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <Stars value={ev.host.rating} size={12} />
                <Text style={{ fontSize: 12, color: th.text2 }}>{ev.host.rating} · {ev.host.events} etkinlik</Text>
              </View>
              <Text style={{ fontSize: 13, color: th.text2, marginTop: 3 }} numberOfLines={1}>{ev.host.bio}</Text>
            </View>
            <Icon name="chevR" size={18} color={th.text3} />
          </TouchableOpacity>

          <View style={{ backgroundColor: th.surface2, borderRadius: 16, padding: 16, marginBottom: 20 }}>
            <Text style={{ fontWeight: '700', fontSize: 15, color: th.text, marginBottom: 8 }}>Organizatör notu</Text>
            <Text style={{ fontSize: 15, color: th.text2, lineHeight: 22 }}>{ev.note}</Text>
          </View>

          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
            {[
              { icon: 'users', label: 'Katılımcılar', value: `${ev.joined.length}/${ev.max}` },
              { icon: 'user', label: 'Cinsiyet', value: ev.gender },
              { icon: 'calendar', label: 'Yaş aralığı', value: ev.age },
            ].map(item => (
              <View key={item.label} style={{ flex: 1, backgroundColor: th.surface2, borderRadius: 14, padding: 12, alignItems: 'center' }}>
                <Icon name={item.icon} size={18} color={th.text2} />
                <Text style={{ fontSize: 11, color: th.text3, fontWeight: '600', marginTop: 4, marginBottom: 2 }}>{item.label}</Text>
                <Text style={{ fontSize: 13, color: th.text, fontWeight: '700', textAlign: 'center' }}>{item.value}</Text>
              </View>
            ))}
          </View>

          <Text style={{ fontWeight: '700', fontSize: 15, color: th.text, marginBottom: 12 }}>Katılanlar</Text>
          <View style={{ flexDirection: 'row', gap: 12, marginBottom: 20 }}>
            {ev.joined.map((u, i) => (
              <TouchableOpacity key={i} onPress={() => onOpenProfile(u)} activeOpacity={0.85} style={{ alignItems: 'center', gap: 6 }}>
                <Avatar name={u.name} seed={u.seed} size={48} />
                <Text style={{ fontSize: 12, fontWeight: '600', color: th.text2 }}>{u.name.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </ScrollView>

      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: insets.bottom + 16, paddingTop: 12, backgroundColor: th.bg, borderTopWidth: 1, borderTopColor: th.hair }}>
        <PrimaryBtn onPress={handleJoin} disabled={spots <= 0 || joined} icon={joined ? 'check' : 'user'}>
          {joined ? 'İstek gönderildi!' : spots <= 0 ? 'Grup dolu' : 'Katılmak istiyorum'}
        </PrimaryBtn>
      </View>
    </View>
  );
}
