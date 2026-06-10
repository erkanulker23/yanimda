import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { MapView, Marker } from '../components/NativeMap';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar, Tag, VerifiedDot, Cover } from '../components/ui';
import { EVENTS, TRIPS, ROOMS, CAT, INTERESTS } from '../data';

const AREA_COORDS = {
  'Kadıköy':  { latitude: 40.9907, longitude: 29.0278 },
  'Beşiktaş': { latitude: 41.0428, longitude: 29.0048 },
  'Beyoğlu':  { latitude: 41.0316, longitude: 28.9770 },
  'Beykoz':   { latitude: 41.1313, longitude: 29.0990 },
  'Karaköy':  { latitude: 41.0233, longitude: 28.9761 },
  'Şile':     { latitude: 41.1755, longitude: 29.6122 },
  'Üsküdar':  { latitude: 41.0255, longitude: 29.0140 },
  'Bakırköy': { latitude: 40.9800, longitude: 28.8730 },
  'Sarıyer':  { latitude: 41.1668, longitude: 29.0542 },
};

// Clean event card — no Instagram action bar, focused on the event
function EventCard({ ev, onOpen, onOpenProfile }) {
  const th = useTheme();
  const cat = CAT[ev.cat];
  const spots = ev.max - ev.joined.length;

  return (
    <TouchableOpacity onPress={onOpen} activeOpacity={0.88}
      style={{ borderRadius: 20, overflow: 'hidden', backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, marginBottom: 14 }}>
      {/* top row: category + host + spots */}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, paddingBottom: 0 }}>
        <Tag emoji={cat.emoji} size="sm">{cat.label.split(' ')[0]}</Tag>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 }}>
          <Text style={{ fontSize: 13, color: th.text2, fontWeight: '500' }} numberOfLines={1}>
            {ev.host.name}
          </Text>
          {ev.host.verified && <VerifiedDot size={12} />}
        </View>
        <View style={{ backgroundColor: spots <= 1 ? '#FEE2E2' : th.surface2, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 9 }}>
          <Text style={{ fontSize: 11.5, fontWeight: '700', color: spots <= 1 ? '#E5484D' : th.text3 }}>
            {spots > 0 ? `${spots} yer` : 'Dolu'}
          </Text>
        </View>
      </View>

      {/* photo */}
      <View style={{ position: 'relative', marginTop: 10 }}>
        <Cover emoji={cat.emoji} tint={cat.tint} height={200} label="" />
        <View style={{ position: 'absolute', bottom: 10, left: 12 }}>
          <View style={{ backgroundColor: 'rgba(0,0,0,0.52)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10, flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Icon name="calendar" size={11} color="#fff" />
            <Text style={{ color: '#fff', fontSize: 11.5, fontWeight: '700' }}>{ev.day} · {ev.time}</Text>
          </View>
        </View>
        {ev.ticket && (
          <View style={{ position: 'absolute', bottom: 10, right: 12, backgroundColor: 'rgba(0,0,0,0.52)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 9 }}>
            <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>Biletli</Text>
          </View>
        )}
      </View>

      {/* info */}
      <View style={{ padding: 13, paddingTop: 12 }}>
        <Text style={{ fontWeight: '700', fontSize: 16.5, color: th.text, lineHeight: 22, letterSpacing: -0.3, marginBottom: 7 }}>{ev.title}</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, flex: 1 }}>
            <Icon name="pinDot" size={12} color={th.primary} />
            <Text style={{ fontSize: 12.5, color: th.text3, fontWeight: '500' }}>{ev.venue} · {ev.area}</Text>
            <Text style={{ fontSize: 12.5, color: th.text3 }}>·</Text>
            {ev.joined.slice(0, 3).map((u, i) => (
              <View key={i} style={{ marginLeft: i ? -5 : 2, borderRadius: 10, borderWidth: 2, borderColor: th.surface }}>
                <Avatar name={u.name} seed={u.seed} size={18} />
              </View>
            ))}
            <Text style={{ fontSize: 12.5, color: th.primaryText, fontWeight: '700', marginLeft: 2 }}>{ev.wantCount}</Text>
          </View>
          <TouchableOpacity onPress={onOpen} activeOpacity={0.8}
            style={{ backgroundColor: th.surface2, borderRadius: 10, paddingVertical: 7, paddingHorizontal: 13 }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: th.text }}>Katıl</Text>
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
}

function TripCard({ trip, onOpen }) {
  const th = useTheme();
  const cat = CAT[trip.cat];
  const pct = Math.min(100, Math.round(trip.joined.length / trip.min * 100));
  const need = Math.max(0, trip.min - trip.joined.length);
  return (
    <TouchableOpacity onPress={onOpen} activeOpacity={0.85}
      style={{ borderRadius: 20, overflow: 'hidden', backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, marginBottom: 14 }}>
      <View style={{ height: 4, backgroundColor: cat.tint }} />
      <View style={{ padding: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <Icon name="map" size={14} color={th.primaryText} />
            <Text style={{ fontSize: 12, fontWeight: '800', color: th.primaryText, letterSpacing: 0.3 }}>KAFİLE</Text>
          </View>
          <Text style={{ fontSize: 12, fontWeight: '600', color: th.text3 }}>{trip.dates}</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 12 }}>
          <Text style={{ fontSize: 30 }}>{cat.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={{ fontWeight: '700', fontSize: 17, color: th.text, lineHeight: 21, letterSpacing: -0.3 }}>{trip.title}</Text>
            <Text style={{ fontSize: 13, color: th.text2, fontWeight: '500', marginTop: 2 }}>
              {trip.from} → {trip.to} · {trip.nights} gece · {trip.budget}
            </Text>
          </View>
        </View>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
          <Text style={{ fontSize: 12.5, fontWeight: '600', color: th.text2 }}>
            {trip.joined.length}/{trip.min} kişi · {need > 0 ? `${need} kişi daha` : 'Onaylandı 🎉'}
          </Text>
          <Text style={{ fontSize: 11.5, color: th.text3 }}>{trip.deadline}</Text>
        </View>
        <View style={{ height: 6, borderRadius: 999, backgroundColor: th.surface2, overflow: 'hidden' }}>
          <View style={{ width: `${pct}%`, height: '100%', borderRadius: 999, backgroundColor: need > 0 ? th.primary : th.success }} />
        </View>
      </View>
    </TouchableOpacity>
  );
}

function CatChip({ emoji, label, active, onPress }) {
  const th = useTheme();
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}
      style={{ flexShrink: 0, height: 36, paddingHorizontal: 13, borderRadius: 999, backgroundColor: active ? th.text : th.surface2, borderWidth: 1, borderColor: active ? th.text : th.hair, flexDirection: 'row', alignItems: 'center', gap: 5, marginRight: 7 }}>
      {emoji ? <Text style={{ fontSize: 14 }}>{emoji}</Text> : null}
      <Text style={{ fontSize: 13, fontWeight: '600', color: active ? th.bg : th.text2 }}>{label}</Text>
    </TouchableOpacity>
  );
}

function EventMap({ events, location, onOpenEvent, cat }) {
  const th = useTheme();
  const defaultRegion = {
    latitude: location?.lat ?? 41.013,
    longitude: location?.lon ?? 28.979,
    latitudeDelta: 0.22,
    longitudeDelta: 0.22,
  };
  const filtered = cat === 'all' ? events : events.filter(e => e.cat === cat);
  return (
    <MapView style={{ flex: 1 }} initialRegion={defaultRegion} showsUserLocation showsMyLocationButton={false}>
      {filtered.map((ev, idx) => {
        const coord = AREA_COORDS[ev.area];
        if (!coord) return null;
        const evCat = CAT[ev.cat];
        const seed = idx * 17;
        const jitter = {
          latitude: coord.latitude + ((seed % 7) - 3) * 0.0008,
          longitude: coord.longitude + ((seed % 5) - 2) * 0.0008,
        };
        return (
          <Marker key={ev.id} coordinate={jitter}>
            <TouchableOpacity onPress={() => onOpenEvent?.(ev)} activeOpacity={0.85}
              style={{ backgroundColor: th.bg, borderRadius: 16, paddingHorizontal: 9, paddingVertical: 6, borderWidth: 2, borderColor: th.primary, flexDirection: 'row', gap: 4, alignItems: 'center' }}>
              <Text style={{ fontSize: 14 }}>{evCat?.emoji}</Text>
              <Text style={{ fontSize: 12, fontWeight: '700', color: th.text }} numberOfLines={1}>{ev.title.split(' ').slice(0, 3).join(' ')}</Text>
            </TouchableOpacity>
          </Marker>
        );
      })}
    </MapView>
  );
}

export default function DiscoverScreen({
  events = EVENTS,
  trips = TRIPS,
  rooms = ROOMS,
  location,
  onOpenEvent,
  onOpenTrip,
  onOpenRoom,
  onSeeRooms,
  onCreateRoom,
  onOpenLocation,
  onOpenSearch,
  onCreateStory,
  onOpenStory,
  onSuggest,
  onOpenProfile,
}) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('today');
  const [cat, setCat] = useState('all');
  const [showMap, setShowMap] = useState(false);

  const tabs = [{ id: 'today', label: 'Bugün' }, { id: 'week', label: 'Bu hafta' }, { id: 'month', label: 'Bu ay' }];
  let list = events.filter(e => tab === 'today' ? e.when === 'today' : tab === 'week' ? e.when !== 'month' : true);
  if (cat !== 'all') list = list.filter(e => e.cat === cat);
  const showTrips = tab !== 'today' && (cat === 'all' || cat === 'gezi' || cat === 'kamp');
  const locationLabel = [location?.district, location?.neighborhood].filter(Boolean).join(' · ') || 'Kadıköy';
  const liveCount = rooms.filter(r => r.live).length;

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {/* compact header */}
      <View style={{ paddingTop: insets.top + 6, backgroundColor: th.bg }}>
        <View style={{ paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Text style={{ fontWeight: '800', fontSize: 24, color: th.primary, letterSpacing: -1 }}>yanımda·</Text>
            <TouchableOpacity onPress={onOpenLocation} activeOpacity={0.8}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <Icon name="pinDot" size={11} color={th.primary} />
              <Text style={{ fontSize: 12, color: th.text3, fontWeight: '500' }}>{locationLabel}</Text>
            </TouchableOpacity>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity onPress={() => setShowMap(v => !v)} activeOpacity={0.8}
              style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: showMap ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="map" size={18} color={showMap ? '#fff' : th.text2} />
            </TouchableOpacity>
            <TouchableOpacity onPress={onOpenSearch} activeOpacity={0.8}
              style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="search" size={18} color={th.text2} />
            </TouchableOpacity>
          </View>
        </View>

        {/* time tabs */}
        <View style={{ flexDirection: 'row', gap: 7, paddingHorizontal: 20, paddingBottom: 10 }}>
          {tabs.map(t => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)} activeOpacity={0.8}
              style={{ flex: 1, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: tab === t.id ? th.text : th.surface2 }}>
              <Text style={{ fontWeight: '600', fontSize: 14, color: tab === t.id ? th.bg : th.text2 }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {showMap ? (
        <EventMap events={EVENTS} location={location} onOpenEvent={onOpenEvent} cat={cat} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
          {/* compact action row */}
          <View style={{ flexDirection: 'row', gap: 10, paddingHorizontal: 20, paddingVertical: 8 }}>
            <TouchableOpacity onPress={onSuggest} activeOpacity={0.85} style={{ flex: 1 }}>
              <LinearGradient colors={[th.primary, '#FF5E7E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                style={{ height: 48, borderRadius: 16, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, gap: 8 }}>
                <Text style={{ fontSize: 18 }}>🧭</Text>
                <Text style={{ fontWeight: '700', fontSize: 14, color: '#fff' }}>Nereye gitsem?</Text>
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity onPress={onSeeRooms} activeOpacity={0.8}
              style={{ height: 48, paddingHorizontal: 14, borderRadius: 16, backgroundColor: th.surface2, borderWidth: 1, borderColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
              <Icon name="msg" size={17} color={th.primary} />
              <Text style={{ fontSize: 13, fontWeight: '700', color: th.text }}>Odalar</Text>
              <View style={{ backgroundColor: 'rgba(229,72,77,0.12)', borderRadius: 999, paddingVertical: 2, paddingHorizontal: 6 }}>
                <Text style={{ fontSize: 11, fontWeight: '700', color: '#E5484D' }}>{liveCount}</Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* category chips */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 10, paddingTop: 2 }}>
            <CatChip active={cat === 'all'} onPress={() => setCat('all')} label="Tümü" />
            {INTERESTS.map(it => <CatChip key={it.id} emoji={it.emoji} label={it.label.split(' ')[0]} active={cat === it.id} onPress={() => setCat(it.id)} />)}
          </ScrollView>

          {/* event list */}
          <View style={{ paddingHorizontal: 20 }}>
            {showTrips && trips.filter(t => cat === 'all' || t.cat === cat).map(t => <TripCard key={t.id} trip={t} onOpen={() => onOpenTrip(t)} />)}
            {list.map(e => <EventCard key={e.id} ev={e} onOpen={() => onOpenEvent(e)} onOpenProfile={onOpenProfile} />)}
            {list.length === 0 && !showTrips && (
              <View style={{ alignItems: 'center', padding: 48 }}>
                <Text style={{ fontSize: 36, marginBottom: 10 }}>🔍</Text>
                <Text style={{ fontSize: 15, fontWeight: '600', color: th.text3, textAlign: 'center' }}>
                  Bu filtrede etkinlik yok.{'\n'}İlk sen oluştur!
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      )}
    </View>
  );
}
