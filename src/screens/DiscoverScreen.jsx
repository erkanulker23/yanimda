import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar, Tag } from '../components/ui';
import { EVENTS, CAT } from '../data';

function EventCard({ ev, onOpen }) {
  const th = useTheme();
  const cat = CAT[ev.cat];
  const spots = ev.max - ev.joined.length;

  return (
    <TouchableOpacity onPress={onOpen} activeOpacity={0.85}
      style={{ flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: th.hair }}>
      <View style={{ width: 56, height: 56, borderRadius: 16, backgroundColor: `${cat.tint}22`, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 26 }}>{cat.emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontWeight: '700', fontSize: 15.5, color: th.text, marginBottom: 4 }} numberOfLines={1}>{ev.title}</Text>
        <Text style={{ fontSize: 13, color: th.text3 }}>{ev.day} · {ev.time} · {ev.area}</Text>
      </View>
      <View style={{ alignItems: 'flex-end', gap: 6 }}>
        <View style={{ backgroundColor: spots <= 1 ? '#FEE2E2' : th.surface2, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 8 }}>
          <Text style={{ fontSize: 12, fontWeight: '700', color: spots <= 1 ? '#E5484D' : th.text3 }}>
            {spots > 0 ? `${spots} yer` : 'Dolu'}
          </Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

export default function DiscoverScreen({
  events = EVENTS,
  location,
  onOpenEvent,
  onOpenSearch,
}) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('today');

  const tabs = [{ id: 'today', label: 'Bugün' }, { id: 'week', label: 'Bu hafta' }, { id: 'month', label: 'Bu ay' }];
  const list = events.filter(e => tab === 'today' ? e.when === 'today' : tab === 'week' ? e.when !== 'month' : true);
  const locationLabel = [location?.district, location?.neighborhood].filter(Boolean).join(' · ') || 'Kadıköy';

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <View>
            <Text style={{ fontWeight: '800', fontSize: 26, color: th.primary, letterSpacing: -1 }}>yanımda.</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 }}>
              <Icon name="pinDot" size={11} color={th.text3} />
              <Text style={{ fontSize: 13, color: th.text3 }}>{locationLabel}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={onOpenSearch} activeOpacity={0.8}
            style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="search" size={18} color={th.text2} />
          </TouchableOpacity>
        </View>

        {/* Time tabs */}
        <View style={{ flexDirection: 'row', backgroundColor: th.surface2, borderRadius: 12, padding: 3 }}>
          {tabs.map(t => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)} activeOpacity={0.8}
              style={{ flex: 1, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === t.id ? th.bg : 'transparent' }}>
              <Text style={{ fontWeight: '600', fontSize: 14, color: tab === t.id ? th.text : th.text3 }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Event list */}
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
        {list.length === 0 ? (
          <View style={{ alignItems: 'center', paddingTop: 64 }}>
            <Text style={{ fontSize: 32, marginBottom: 12 }}>🔍</Text>
            <Text style={{ fontSize: 15, color: th.text3, textAlign: 'center' }}>Bu zaman diliminde etkinlik yok.</Text>
          </View>
        ) : (
          list.map(e => <EventCard key={e.id} ev={e} onOpen={() => onOpenEvent?.(e)} />)
        )}
      </ScrollView>
    </View>
  );
}
