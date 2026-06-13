import React, { useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Animated, Image, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { StatusBar } from 'expo-status-bar';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as TurkeyLocations from 'turkey-neighbourhoods';
import * as Location from 'expo-location';
import { ThemeContext } from './src/ThemeContext';
import { makeTheme } from './src/theme';
import DiscoverScreen from './src/screens/DiscoverScreen';
import CreateScreen from './src/screens/CreateScreen';
import EventDetailScreen from './src/screens/EventDetailScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import NotificationsScreen from './src/screens/NotificationsScreen';
import LandingPage from './src/screens/LandingPage';
import OnboardingScreen from './src/screens/OnboardingScreen';
import MatchScreen from './src/screens/MatchScreen';
import { ChatsList, DMChat, GroupChat } from './src/screens/ChatsScreen';
import { Avatar, Cover, Icon, PrimaryBtn, Stars, StoryRing, Tag, VerifiedDot } from './src/components/ui';
import { CAT, EVENTS, INTERESTS, ME, NOTIFS, ROOMS, STORIES, TRIPS, USERS } from './src/data';
import { api } from './src/services/api';
import { onAuthStateChanged } from './src/services/auth';
import { I18nProvider, LANGUAGES, useI18n } from './src/i18n';

const DEFAULT_LOCATION = null;
const DEFAULT_CAT_ID = INTERESTS[0]?.id || 'konser';

function normalizeUser(user = {}, fallback = ME) {
  return {
    ...fallback,
    ...user,
    name: user.name || fallback.name,
    seed: Number.isFinite(user.seed) ? user.seed : fallback.seed,
    rating: Number.isFinite(user.rating) ? user.rating : fallback.rating,
    events: Number.isFinite(user.events) ? user.events : fallback.events,
    verified: Boolean(user.verified ?? fallback.verified),
  };
}

function normalizeEvent(event = {}) {
  const cat = CAT[event.cat] ? event.cat : DEFAULT_CAT_ID;
  const joined = Array.isArray(event.joined) ? event.joined.map(user => normalizeUser(user)) : [];
  const max = Number.isFinite(event.max) && event.max > 0 ? event.max : Math.max(2, joined.length + 1);
  return {
    ...event,
    id: String(event.id || `remote-${event.title || Date.now()}`),
    cat,
    title: event.title || CAT[cat]?.label || 'Etkinlik',
    venue: event.venue || event.area || '',
    area: event.area || '',
    day: event.day || 'Bugün',
    time: event.time || '20:00',
    when: event.when || 'today',
    dist: event.dist || '0 km',
    host: normalizeUser(event.host),
    max,
    joined,
    wantCount: Number.isFinite(event.wantCount) ? event.wantCount : 0,
    note: event.note || '',
    gender: event.gender || 'Karma',
    age: event.age || 'Fark etmez',
    ticket: Boolean(event.ticket),
  };
}

function normalizeRoom(room = {}) {
  const cat = CAT[room.cat] ? room.cat : DEFAULT_CAT_ID;
  const speakers = Array.isArray(room.speakers) ? room.speakers.map((speaker = {}) => ({
    ...speaker,
    user: normalizeUser(speaker.user),
    talking: Boolean(speaker.talking),
    host: Boolean(speaker.host),
  })) : [];
  return {
    ...room,
    id: String(room.id || `room-${room.title || Date.now()}`),
    cat,
    live: Boolean(room.live),
    title: room.title || 'Sesli Oda',
    topic: room.topic || '',
    listeners: Number.isFinite(room.listeners) ? room.listeners : 0,
    scheduled: room.scheduled || '',
    speakers,
    aud: Array.isArray(room.aud) ? room.aud.map(user => normalizeUser(user)) : [],
  };
}

function normalizeStory(story = {}, index = 0) {
  const cat = CAT[story.cat] ? story.cat : DEFAULT_CAT_ID;
  return {
    ...story,
    key: String(story.key || story.id || `story-${index}`),
    user: normalizeUser(story.user),
    cat,
    seen: Boolean(story.seen),
    caption: story.caption || '',
    t: story.t || 'Şimdi',
  };
}

function TabButton({ tab, active, onPress, badge }) {
  const th = React.useContext(ThemeContext);
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8} style={{ width: 60, alignItems: 'center', gap: 3 }}>
      <View style={{ position: 'relative' }}>
        <Icon name={tab.icon} size={22} color={active ? th.primary : th.text3} />
        {badge > 0 && (
          <View style={{ position: 'absolute', top: -4, right: -6, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: '#E5484D', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 }}>
            <Text style={{ color: '#fff', fontSize: 9, fontWeight: '900' }}>{badge > 9 ? '9+' : badge}</Text>
          </View>
        )}
      </View>
      <Text style={{ fontSize: 10.5, fontWeight: '700', color: active ? th.primaryText : th.text3 }}>{tab.label}</Text>
    </TouchableOpacity>
  );
}

function TabBar({ route, onRoute, onCreate, unreadNotifs }) {
  const th = React.useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const tabs = [
    { id: 'discover', label: t('tabs.discover'), icon: 'compass' },
    { id: 'match', label: 'Eşleş', icon: 'heart' },
    { id: 'notifications', label: 'Bildirim', icon: 'bell' },
    { id: 'profile', label: t('tabs.profile'), icon: 'user' },
  ];

  return (
    <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: 8, paddingTop: 10, paddingBottom: insets.bottom + 8, backgroundColor: th.surface, borderTopWidth: 1, borderTopColor: th.hair, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      {tabs.slice(0, 2).map(tab => <TabButton key={tab.id} tab={tab} active={route === tab.id} onPress={() => onRoute(tab.id)} />)}
      <TouchableOpacity onPress={onCreate} activeOpacity={0.85} style={{ width: 56, height: 56, marginTop: -28, borderRadius: 20, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center', shadowColor: th.primary, shadowOpacity: 0.25, shadowRadius: 12 }}>
        <Icon name="plus" size={26} color="#fff" stroke={2.6} />
      </TouchableOpacity>
      {tabs.slice(2).map(tab => <TabButton key={tab.id} tab={tab} active={route === tab.id} onPress={() => onRoute(tab.id)} badge={tab.id === 'notifications' ? unreadNotifs : 0} />)}
    </View>
  );
}

function Sheet({ visible, title, onClose, children }) {
  const th = React.useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: insets.top + 10 }}>
        <View style={{ paddingHorizontal: 18, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity onPress={onClose} activeOpacity={0.8} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="x" size={20} color={th.text} />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 20, fontWeight: '800', color: th.text }}>{title}</Text>
        </View>
        {children}
      </View>
    </Modal>
  );
}

function Empty({ icon, text }) {
  const th = React.useContext(ThemeContext);
  return (
    <View style={{ alignItems: 'center', padding: 38 }}>
      <Icon name={icon} size={34} color={th.text3} />
      <Text style={{ marginTop: 10, color: th.text3, fontWeight: '700', textAlign: 'center' }}>{text}</Text>
    </View>
  );
}

function SearchSheet({ visible, onClose, events, trips, rooms, onOpenEvent, onOpenTrip, onOpenRoom, onOpenProfile }) {
  const th = React.useContext(ThemeContext);
  const { t } = useI18n();
  const [q, setQ] = useState('');
  const query = q.trim().toLocaleLowerCase('tr-TR');
  const match = text => String(text || '').toLocaleLowerCase('tr-TR').includes(query);
  const results = query.length < 2 ? [] : [
    ...events.filter(e => match(e.title) || match(e.venue) || match(e.area) || match(CAT[e.cat]?.label)).map(item => ({ type: 'event', item })),
    ...trips.filter(t => match(t.title) || match(t.to) || match(t.area)).map(item => ({ type: 'trip', item })),
    ...rooms.filter(r => match(r.title) || match(r.topic)).map(item => ({ type: 'room', item })),
    ...USERS.filter(u => match(u.name) || match(u.bio)).map(item => ({ type: 'user', item })),
  ].slice(0, 20);

  const open = (result) => {
    onClose();
    if (result.type === 'event') onOpenEvent(result.item);
    if (result.type === 'trip') onOpenTrip(result.item);
    if (result.type === 'room') onOpenRoom(result.item);
    if (result.type === 'user') onOpenProfile(result.item);
  };

  return (
    <Sheet visible={visible} title={t('search.title')} onClose={onClose}>
      <View style={{ paddingHorizontal: 18 }}>
        <View style={{ height: 52, borderRadius: 16, backgroundColor: th.surfaceInput, borderWidth: 1, borderColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, marginBottom: 14 }}>
          <Icon name="search" size={19} color={th.text3} />
          <TextInput value={q} onChangeText={setQ} autoFocus placeholder={t('search.placeholder')} placeholderTextColor={th.text3} style={{ flex: 1, color: th.text, fontSize: 15.5 }} />
        </View>
      </View>
      <ScrollView contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 40 }} keyboardShouldPersistTaps="handled">
        {query.length < 2 ? <Empty icon="search" text={t('search.minChars')} /> : results.length === 0 ? <Empty icon="search" text={t('search.empty')} /> : results.map((r, i) => (
          <TouchableOpacity key={`${r.type}-${r.item.id || r.item.key || i}`} onPress={() => open(r)} activeOpacity={0.85} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderRadius: 16, backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, marginBottom: 8 }}>
            {r.type === 'user' ? <Avatar name={r.item.name} seed={r.item.seed} size={44} /> : <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 23 }}>{CAT[r.item.cat]?.emoji || '🔎'}</Text></View>}
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', color: th.text, fontSize: 15 }}>{r.item.title || r.item.name}</Text>
              <Text style={{ color: th.text2, fontSize: 12.5, marginTop: 2 }}>{r.type === 'event' ? `${r.item.venue} · ${r.item.area}` : r.type === 'room' ? `${t('search.room')} · ${r.item.listeners || 0} ${t('search.listener')}` : r.type === 'trip' ? `${r.item.from} → ${r.item.to}` : t('tabs.profile')}</Text>
            </View>
            <Icon name="chevR" size={17} color={th.text3} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </Sheet>
  );
}

function PillGrid({ items, label, active, keyOf, onPress }) {
  const th = React.useContext(ThemeContext);
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
      {items.map(item => {
        const key = keyOf(item);
        const selected = key === active;
        return (
          <TouchableOpacity key={key} onPress={() => onPress(item)} activeOpacity={0.8} style={{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: 999, backgroundColor: selected ? th.primary : th.surface, borderWidth: 1, borderColor: selected ? th.primary : th.hair }}>
            <Text style={{ fontSize: 13, fontWeight: '700', color: selected ? '#fff' : th.text2 }}>{label(item)}</Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function LocationSheet({ visible, value, onClose, onSave }) {
  const { t } = useI18n();
  const cities = useMemo(() => TurkeyLocations.getCities?.() || [], []);
  const initialCity = cities.find(c => c.name === value.city) || cities.find(c => c.name === 'İstanbul') || cities[0];
  const [city, setCity] = useState(initialCity);
  const [district, setDistrict] = useState(value.district);
  const districts = useMemo(() => city?.code ? TurkeyLocations.getDistrictsByCityCode?.(city.code) || [] : [], [city]);
  const activeDistrict = districts.includes(district) ? district : districts[0];
  const neighborhoods = useMemo(() => city?.code && activeDistrict ? TurkeyLocations.getNeighbourhoodsByCityCodeAndDistrict?.(city.code, activeDistrict) || [] : [], [city, activeDistrict]);
  const [neighborhood, setNeighborhood] = useState(value.neighborhood);
  const activeNeighborhood = neighborhoods.includes(neighborhood) ? neighborhood : neighborhoods[0];

  const pickCity = (next) => {
    setCity(next);
    const nextDistricts = TurkeyLocations.getDistrictsByCityCode?.(next.code) || [];
    const nextDistrict = nextDistricts[0];
    setDistrict(nextDistrict);
    const nextNeighborhoods = TurkeyLocations.getNeighbourhoodsByCityCodeAndDistrict?.(next.code, nextDistrict) || [];
    setNeighborhood(nextNeighborhoods[0]);
  };

  return (
    <Sheet visible={visible} title={t('location.title')} onClose={onClose}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <LocationSection title={t('location.city')}>
          <PillGrid items={cities} label={c => c.name} active={city?.code} keyOf={c => c.code} onPress={pickCity} />
        </LocationSection>
        <LocationSection title={t('location.district')}>
          <PillGrid items={districts} label={d => d} active={activeDistrict} keyOf={d => d} onPress={setDistrict} />
        </LocationSection>
        <LocationSection title={t('location.neighborhood')}>
          <PillGrid items={neighborhoods} label={n => n} active={activeNeighborhood} keyOf={n => n} onPress={setNeighborhood} />
        </LocationSection>
      </ScrollView>
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: 18 }}>
        <PrimaryBtn icon="pin" onPress={() => { onSave({ city: city.name, district: activeDistrict, neighborhood: activeNeighborhood }); onClose(); }}>{t('location.use')}</PrimaryBtn>
      </View>
    </Sheet>
  );
}

function LocationSection({ title, children }) {
  const th = React.useContext(ThemeContext);
  return (
    <View style={{ marginBottom: 18 }}>
      <Text style={{ color: th.text2, fontWeight: '700', marginBottom: 8 }}>{title}</Text>
      {children}
    </View>
  );
}

function StoryViewer({ story, visible, onClose, onOpenProfile }) {
  const scale = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const [liked, setLiked] = useState(false);
  if (!story) return null;

  const like = () => {
    setLiked(true);
    scale.setValue(0.5);
    opacity.setValue(1);
    Animated.parallel([
      Animated.spring(scale, { toValue: 1.35, friction: 4, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 850, delay: 350, useNativeDriver: true }),
    ]).start();
  };

  return (
    <Modal visible={visible} animationType="fade" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: '#090807' }}>
        <Cover emoji={CAT[story.cat].emoji} tint={CAT[story.cat].tint} height="100%" label={null} style={{ flex: 1 }}>
          {/* Full-screen like tap — rendered first so header stays on top */}
          <TouchableOpacity onPress={like} activeOpacity={0.95} style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 24, textAlign: 'center', paddingHorizontal: 28, textShadowColor: 'rgba(0,0,0,0.28)', textShadowRadius: 12 }}>{story.caption}</Text>
            <Animated.View pointerEvents="none" style={{ position: 'absolute', transform: [{ scale }], opacity }}>
              <Icon name="heart" size={112} color="#fff" fill="#fff" />
            </Animated.View>
          </TouchableOpacity>
          {/* Header — rendered after so it's on top of the tap area */}
          <View style={{ position: 'absolute', top: 54, left: 18, right: 18, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            <StoryRing size={48} color={CAT[story.cat].tint}><Avatar name={story.user.name} seed={story.user.seed} size={38} /></StoryRing>
            <TouchableOpacity onPress={() => onOpenProfile(story.user)} activeOpacity={0.85} style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>{story.user.name}</Text>
                {story.user.verified && <VerifiedDot size={14} />}
              </View>
              <Text style={{ color: 'rgba(255,255,255,0.68)', fontSize: 12 }}>{story.t}</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onClose} activeOpacity={0.8} style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: 'rgba(0,0,0,0.35)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="x" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          {/* Bottom actions — also on top */}
          <View style={{ position: 'absolute', left: 18, right: 18, bottom: 42, flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <TouchableOpacity onPress={like} activeOpacity={0.8} style={{ width: 48, height: 48, borderRadius: 16, backgroundColor: 'rgba(0,0,0,0.38)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="heart" size={25} color={liked ? '#FF4D67' : '#fff'} fill={liked ? '#FF4D67' : 'none'} />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => onOpenProfile(story.user)} activeOpacity={0.85} style={{ flex: 1, height: 48, borderRadius: 16, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '800' }}>Profile Git</Text>
            </TouchableOpacity>
          </View>
        </Cover>
      </View>
    </Modal>
  );
}

function RoomComposer({ visible, onClose, onCreate }) {
  const th = React.useContext(ThemeContext);
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [cat, setCat] = useState('konser');
  return (
    <Sheet visible={visible} title={t('room.createTitle')} onClose={onClose}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 120 }}>
        <Text style={{ fontSize: 14, fontWeight: '700', color: th.text2, marginBottom: 8 }}>{t('room.titleLabel')}</Text>
        <TextInput value={title} onChangeText={setTitle} placeholder={t('room.placeholder')} placeholderTextColor={th.text3} style={{ height: 54, borderRadius: 16, backgroundColor: th.surfaceInput, color: th.text, paddingHorizontal: 16, borderWidth: 1, borderColor: th.hair, marginBottom: 18 }} />
        <Text style={{ fontSize: 14, fontWeight: '700', color: th.text2, marginBottom: 8 }}>{t('room.category')}</Text>
        <PillGrid items={INTERESTS} label={i => `${i.emoji} ${i.label.split(' ')[0]}`} active={cat} keyOf={i => i.id} onPress={i => setCat(i.id)} />
      </ScrollView>
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: 18 }}>
        <PrimaryBtn disabled={!title.trim()} icon="mic" onPress={() => { onCreate({ title: title.trim(), cat }); setTitle(''); onClose(); }}>{t('room.create')}</PrimaryBtn>
      </View>
    </Sheet>
  );
}

function RoomDetail({ room, onBack }) {
  const th = React.useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const { t } = useI18n();
  const [joined, setJoined] = useState(false);
  const [muted, setMuted] = useState(true);
  const cat = CAT[room.cat];
  const pulse = React.useRef(new Animated.Value(1)).current;

  React.useEffect(() => {
    if (!room.live) return;
    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.18, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    );
    anim.start();
    return () => anim.stop();
  }, [pulse, room.live]);

  return (
    <View style={{ flex: 1, backgroundColor: '#0D0D1A' }}>
      {/* Gradient header */}
      <LinearGradient colors={['#1A1040', '#0D0D1A']} style={{ paddingTop: insets.top + 12, paddingHorizontal: 18, paddingBottom: 24 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <TouchableOpacity onPress={onBack} activeOpacity={0.8}
            style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="arrowL" size={20} color="#fff" />
          </TouchableOpacity>
          <Text style={{ flex: 1, fontSize: 17, fontWeight: '800', color: '#fff' }}>{t('room.title')}</Text>
          {room.live && (
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(229,72,77,0.25)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}>
              <Animated.View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: '#E5484D', transform: [{ scale: pulse }] }} />
              <Text style={{ color: '#E5484D', fontWeight: '800', fontSize: 13 }}>CANLI</Text>
            </View>
          )}
        </View>

        {/* Room info */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 }}>
          <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ fontSize: 24 }}>{cat.emoji}</Text>
          </View>
          <Text style={{ fontSize: 13, color: 'rgba(255,255,255,0.55)', fontWeight: '700' }}>{cat.label}</Text>
        </View>
        <Text style={{ fontSize: 26, fontWeight: '900', color: '#fff', lineHeight: 33, marginBottom: 10 }}>{room.title}</Text>
        {room.topic ? <Text style={{ fontSize: 14.5, color: 'rgba(255,255,255,0.65)', lineHeight: 22 }}>{room.topic}</Text> : null}

        {/* Listener count */}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 14 }}>
          <Icon name="users" size={16} color="rgba(255,255,255,0.55)" />
          <Text style={{ color: 'rgba(255,255,255,0.7)', fontWeight: '700', fontSize: 14 }}>
            {room.live ? `${room.listeners + (joined ? 1 : 0)} kişi dinliyor` : room.scheduled}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        <Text style={{ fontSize: 16, fontWeight: '800', color: 'rgba(255,255,255,0.7)', marginBottom: 18 }}>{t('room.speakers')}</Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 18 }}>
          {room.speakers.map((s, i) => (
            <View key={i} style={{ alignItems: 'center', gap: 8, width: 76 }}>
              <View style={{ position: 'relative' }}>
                <View style={{ borderRadius: 24, borderWidth: s.talking ? 2.5 : 1.5, borderColor: s.talking ? '#22C55E' : 'rgba(255,255,255,0.15)', padding: 3 }}>
                  <Avatar name={s.user.name} seed={s.user.seed} size={56} />
                </View>
                {s.talking && (
                  <View style={{ position: 'absolute', bottom: 0, right: 0, width: 20, height: 20, borderRadius: 10, backgroundColor: '#22C55E', borderWidth: 2, borderColor: '#0D0D1A', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="mic" size={10} color="#fff" />
                  </View>
                )}
              </View>
              <Text style={{ color: '#fff', fontWeight: '700', textAlign: 'center', fontSize: 12.5 }} numberOfLines={1}>{s.user.name.split(' ')[0]}</Text>
              {s.host && (
                <View style={{ backgroundColor: 'rgba(138,43,226,0.35)', borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2 }}>
                  <Text style={{ color: '#C084FC', fontSize: 10, fontWeight: '900' }}>HOST</Text>
                </View>
              )}
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Bottom controls */}
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, paddingBottom: insets.bottom + 16, paddingTop: 16, paddingHorizontal: 18, backgroundColor: 'rgba(13,13,26,0.95)', borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.08)', flexDirection: 'row', gap: 12 }}>
        {joined && (
          <TouchableOpacity onPress={() => setMuted(v => !v)} activeOpacity={0.8}
            style={{ width: 52, height: 52, borderRadius: 16, backgroundColor: muted ? 'rgba(229,72,77,0.2)' : 'rgba(34,197,94,0.2)', alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: muted ? '#E5484D' : '#22C55E' }}>
            <Icon name="mic" size={22} color={muted ? '#E5484D' : '#22C55E'} />
          </TouchableOpacity>
        )}
        <TouchableOpacity onPress={() => setJoined(true)} disabled={joined} activeOpacity={0.85}
          style={{ flex: 1, height: 52, borderRadius: 16, backgroundColor: joined ? 'rgba(255,255,255,0.08)' : '#7C3AED', alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8 }}>
          <Icon name="volume" size={20} color={joined ? 'rgba(255,255,255,0.5)' : '#fff'} />
          <Text style={{ color: joined ? 'rgba(255,255,255,0.5)' : '#fff', fontWeight: '800', fontSize: 15 }}>
            {joined ? t('room.listening') : t('room.join')}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function TripDetail({ trip, onBack, onOpenProfile }) {
  const th = React.useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const [joined, setJoined] = useState(false);
  const cat = CAT[trip.cat];
  const need = Math.max(0, trip.min - trip.joined.length - (joined ? 1 : 0));
  return (
    <View style={{ flex: 1, backgroundColor: th.bg, paddingTop: insets.top + 10 }}>
      <View style={{ paddingHorizontal: 18 }}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.8} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrowL" size={20} color={th.text} />
        </TouchableOpacity>
      </View>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        <Tag emoji={cat.emoji}>{cat.label}</Tag>
        <Text style={{ fontSize: 28, fontWeight: '900', color: th.text, lineHeight: 34, marginTop: 14 }}>{trip.title}</Text>
        <Text style={{ fontSize: 15, color: th.text2, marginTop: 8 }}>{trip.from} → {trip.to} · {trip.dates}</Text>
        <View style={{ flexDirection: 'row', gap: 10, marginTop: 18 }}>
          {[{ label: 'Bütçe', value: trip.budget }, { label: 'Ulaşım', value: trip.transport }, { label: 'Kontenjan', value: `${trip.joined.length + (joined ? 1 : 0)}/${trip.max}` }].map(item => (
            <View key={item.label} style={{ flex: 1, padding: 12, borderRadius: 14, backgroundColor: th.surface2 }}>
              <Text style={{ color: th.text3, fontSize: 11, fontWeight: '700' }}>{item.label}</Text>
              <Text style={{ color: th.text, fontSize: 13, fontWeight: '800', marginTop: 3 }}>{item.value}</Text>
            </View>
          ))}
        </View>
        <Text style={{ color: th.text2, fontSize: 15, lineHeight: 23, marginTop: 18 }}>{trip.note}</Text>
        <Text style={{ color: need > 0 ? th.primaryText : th.success, fontWeight: '800', marginTop: 18 }}>{need > 0 ? `${need} kişi daha gerekli` : 'Kafile onay seviyesine ulaştı'}</Text>
      </ScrollView>
      <View style={{ position: 'absolute', left: 18, right: 18, bottom: insets.bottom + 14 }}>
        <PrimaryBtn icon={joined ? 'check' : 'map'} onPress={() => setJoined(true)} disabled={joined}>{joined ? 'Katılım isteği gönderildi' : 'Kafileye Katıl'}</PrimaryBtn>
      </View>
    </View>
  );
}

function PublicProfile({ user, onBack, onMessage, onSafety }) {
  const th = React.useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('posts');

  const MOCK_POSTS = [];
  const MOCK_EVENTS = [];

  const statBlock = (val, label) => (
    <View style={{ alignItems: 'center', flex: 1 }}>
      <Text style={{ fontSize: 22, fontWeight: '900', color: th.text }}>{val}</Text>
      <Text style={{ fontSize: 12, color: th.text3, fontWeight: '600', marginTop: 2 }}>{label}</Text>
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top + 6, paddingHorizontal: 18, flexDirection: 'row', alignItems: 'center', gap: 12, paddingBottom: 12 }}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.8} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrowL" size={20} color={th.text} />
        </TouchableOpacity>
        <Text style={{ flex: 1, fontSize: 18, fontWeight: '800', color: th.text }}>{user.name}</Text>
        <TouchableOpacity onPress={onSafety} activeOpacity={0.8} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="shield" size={19} color={th.text2} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Profile header */}
        <View style={{ paddingHorizontal: 20 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18, marginBottom: 16 }}>
            <Avatar name={user.name} seed={user.seed} size={84} />
            <View style={{ flex: 1, flexDirection: 'row' }}>
              {statBlock(user.events || 0, 'etkinlik')}
              {statBlock(user.rating ? user.rating.toFixed(1) : '—', 'puan')}
            </View>
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 4 }}>
            <Text style={{ fontSize: 16, fontWeight: '800', color: th.text }}>{user.name}</Text>
            {user.verified && <VerifiedDot size={16} />}
          </View>
          <Text style={{ fontSize: 13.5, color: th.text2, marginBottom: 4, fontWeight: '600' }}>
            {user.age} yaş · {user.city || 'İstanbul'} · {user.area || 'Kadıköy'}
          </Text>
          {user.bio ? (
            <Text style={{ color: th.text, fontSize: 14, lineHeight: 20, marginBottom: 12 }}>{user.bio}</Text>
          ) : null}
          {/* Interests */}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, marginBottom: 16 }}>
            {(user.interests || ['konser', 'sergi', 'tiyatro']).map(id => {
              const cat = CAT[id];
              if (!cat) return null;
              return (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: th.surface2, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}>
                  <Text style={{ fontSize: 13 }}>{cat.emoji}</Text>
                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: th.text2 }}>{cat.label.split(' ')[0]}</Text>
                </View>
              );
            })}
          </ScrollView>
          {/* CTA button */}
          <TouchableOpacity onPress={() => onMessage(user)} activeOpacity={0.85}
            style={{ height: 44, borderRadius: 14, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center', marginBottom: 18, flexDirection: 'row', gap: 8 }}>
            <Icon name="send" size={16} color="#fff" />
            <Text style={{ color: '#fff', fontWeight: '800', fontSize: 15 }}>Mesaj Gönder</Text>
          </TouchableOpacity>
          {/* Stars */}
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 18 }}>
            <Stars value={user.rating || 4.7} size={16} showNum />
            <Text style={{ color: th.text3, fontSize: 13 }}>· {user.events || 12} ortak etkinlik</Text>
          </View>
        </View>

        {/* Tab bar */}
        <View style={{ flexDirection: 'row', borderTopWidth: 1, borderTopColor: th.hair, marginBottom: 4 }}>
          {[{ id: 'posts', label: 'Gönderiler', icon: 'img' }, { id: 'events', label: 'Etkinlikler', icon: 'calendar' }].map(t => (
            <TouchableOpacity key={t.id} onPress={() => setTab(t.id)} activeOpacity={0.85}
              style={{ flex: 1, paddingVertical: 13, alignItems: 'center', borderBottomWidth: 2, borderBottomColor: tab === t.id ? th.primary : 'transparent' }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: tab === t.id ? th.primaryText : th.text3 }}>{t.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Posts tab */}
        {tab === 'posts' && (
          <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 12 }}>
            {MOCK_POSTS.map(p => (
              <View key={p.id} style={{ backgroundColor: th.surface, borderRadius: 18, padding: 16, borderWidth: 1, borderColor: th.hair }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <Avatar name={user.name} seed={user.seed} size={36} />
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: th.text }}>{user.name.split(' ')[0]}</Text>
                    <Text style={{ fontSize: 12, color: th.text3 }}>{p.t}</Text>
                  </View>
                </View>
                <Text style={{ fontSize: 15, color: th.text, lineHeight: 22 }}>{p.text}</Text>
                <View style={{ flexDirection: 'row', gap: 18, marginTop: 12, borderTopWidth: 1, borderTopColor: th.hair, paddingTop: 10 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="heart" size={16} color={th.text3} />
                    <Text style={{ fontSize: 13, color: th.text3, fontWeight: '600' }}>{p.likes}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="msg" size={16} color={th.text3} />
                    <Text style={{ fontSize: 13, color: th.text3, fontWeight: '600' }}>{p.comments}</Text>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Events tab */}
        {tab === 'events' && (
          <View style={{ paddingHorizontal: 16, paddingTop: 8, gap: 10 }}>
            {MOCK_EVENTS.map(e => (
              <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: th.surface, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: th.hair }}>
                <View style={{ width: 50, height: 50, borderRadius: 14, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 26 }}>{e.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 14.5, fontWeight: '700', color: th.text }}>{e.title}</Text>
                  <Text style={{ fontSize: 12.5, color: th.text3, marginTop: 3 }}>{e.venue} · {e.date}</Text>
                </View>
                <Icon name="chevR" size={16} color={th.text3} />
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const TEXT_COLORS = ['#FFFFFF', '#000000', '#FF3B5C', '#FFD700', '#00D084', '#4A90E2', '#FF6B35'];
const BG_GRADIENTS = [
  ['#833AB4', '#FD1D1D', '#FCB045'],
  ['#405DE6', '#5851DB', '#833AB4'],
  ['#FF6B35', '#F7931E'],
  ['#11998E', '#38EF7D'],
  ['#2193B0', '#6DD5ED'],
  ['#1A1A2E', '#16213E'],
];

function StoryComposer({ visible, onClose, onCreate }) {
  const th = React.useContext(ThemeContext);
  const insets = useSafeAreaInsets();
  const [imageUri, setImageUri] = useState(null);
  const [text, setText] = useState('');
  const [textColor, setTextColor] = useState('#FFFFFF');
  const [bgGradient, setBgGradient] = useState(BG_GRADIENTS[0]);
  const [cat, setCat] = useState('konser');
  const [editingText, setEditingText] = useState(false);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, aspect: [9, 16], quality: 0.85,
    });
    if (!result.canceled) setImageUri(result.assets[0].uri);
  };

  const handleClose = () => {
    setImageUri(null); setText(''); setEditingText(false);
    onClose();
  };

  const handlePublish = () => {
    onCreate({ caption: text.trim(), cat, imageUri, bgGradient });
    setImageUri(null); setText(''); setEditingText(false);
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
      <View style={{ flex: 1, backgroundColor: '#000' }}>
        {/* Canvas */}
        <View style={{ flex: 1, position: 'relative' }}>
          {imageUri ? (
            <View style={{ flex: 1 }}>
              <Image source={{ uri: imageUri }} style={{ flex: 1, resizeMode: 'cover' }} />
            </View>
          ) : (
            <LinearGradient colors={bgGradient} style={{ flex: 1 }} />
          )}

          {/* Overlay text */}
          {text.length > 0 && !editingText && (
            <TouchableOpacity onPress={() => setEditingText(true)}
              style={{ position: 'absolute', top: '40%', left: 20, right: 20, alignItems: 'center' }}>
              <View style={{ backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8 }}>
                <Text style={{ color: textColor, fontSize: 22, fontWeight: '700', textAlign: 'center', lineHeight: 30 }}>{text}</Text>
              </View>
            </TouchableOpacity>
          )}

          {editingText && (
            <View style={{ position: 'absolute', top: '35%', left: 16, right: 16 }}>
              <TextInput
                value={text}
                onChangeText={setText}
                multiline
                autoFocus
                placeholder="Bir şeyler yaz..."
                placeholderTextColor="rgba(255,255,255,0.55)"
                style={{ color: textColor, fontSize: 22, fontWeight: '700', textAlign: 'center', lineHeight: 30, backgroundColor: 'rgba(0,0,0,0.35)', borderRadius: 12, paddingHorizontal: 14, paddingVertical: 10 }}
                onBlur={() => setEditingText(false)}
              />
            </View>
          )}

          {/* Top controls */}
          <View style={{ position: 'absolute', top: insets.top + 10, left: 16, right: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <TouchableOpacity onPress={handleClose} activeOpacity={0.8}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="x" size={20} color="#fff" />
            </TouchableOpacity>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              <TouchableOpacity onPress={pickImage} activeOpacity={0.8}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="image" size={20} color="#fff" />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => setEditingText(true)} activeOpacity={0.8}
                style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(0,0,0,0.4)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="edit" size={20} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>

          {/* Bottom controls */}
          <View style={{ position: 'absolute', bottom: insets.bottom + 20, left: 0, right: 0 }}>
            {/* Text color picker */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, marginBottom: 12 }}>
              {TEXT_COLORS.map(c => (
                <TouchableOpacity key={c} onPress={() => setTextColor(c)} activeOpacity={0.85}
                  style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: c, borderWidth: textColor === c ? 3 : 1.5, borderColor: textColor === c ? '#fff' : 'rgba(255,255,255,0.4)' }} />
              ))}
            </ScrollView>

            {/* Background gradient picker (only when no image) */}
            {!imageUri && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 16, gap: 10, marginBottom: 14 }}>
                {BG_GRADIENTS.map((g, i) => (
                  <TouchableOpacity key={i} onPress={() => setBgGradient(g)} activeOpacity={0.85} style={{ borderRadius: 14, overflow: 'hidden', borderWidth: 2.5, borderColor: bgGradient === g ? '#fff' : 'transparent' }}>
                    <LinearGradient colors={g} style={{ width: 44, height: 44 }} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            )}

            {/* Category + publish */}
            <View style={{ paddingHorizontal: 16, flexDirection: 'row', gap: 10 }}>
              <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', borderRadius: 14, paddingHorizontal: 12, height: 52, justifyContent: 'center' }}>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
                  {INTERESTS.slice(0, 6).map(it => (
                    <TouchableOpacity key={it.id} onPress={() => setCat(it.id)} activeOpacity={0.85}
                      style={{ paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, backgroundColor: cat === it.id ? '#fff' : 'rgba(255,255,255,0.15)' }}>
                      <Text style={{ fontSize: 12.5, fontWeight: '700', color: cat === it.id ? '#000' : '#fff' }}>{it.emoji} {it.label.split(' ')[0]}</Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
              <TouchableOpacity onPress={handlePublish} activeOpacity={0.85}
                style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="send" size={22} color="#fff" />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function InfoSheet({ visible, title, body, icon = 'sparkle', onClose }) {
  const th = React.useContext(ThemeContext);
  return (
    <Sheet visible={visible} title={title} onClose={onClose}>
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 }}>
        <View style={{ width: 72, height: 72, borderRadius: 24, backgroundColor: th.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
          <Icon name={icon} size={34} color={th.primaryText} />
        </View>
        <Text style={{ color: th.text, fontSize: 22, fontWeight: '900', textAlign: 'center' }}>{title}</Text>
        <Text style={{ color: th.text2, fontSize: 15, lineHeight: 22, textAlign: 'center', marginTop: 10 }}>{body}</Text>
      </View>
    </Sheet>
  );
}

function SafetySheet({ visible, onClose, onSafetyAction }) {
  const th = React.useContext(ThemeContext);
  const { t } = useI18n();
  const [done, setDone] = useState(null);
  const action = (label, type) => {
    setDone(label);
    onSafetyAction(type).catch(() => {});
  };
  return (
    <Sheet visible={visible} title={t('safety.title')} onClose={onClose}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40 }}>
        <View style={{ borderRadius: 22, backgroundColor: th.primarySoft, padding: 18, marginBottom: 16 }}>
          <Icon name="shield" size={28} color={th.primaryText} />
          <Text style={{ color: th.text, fontWeight: '900', fontSize: 20, marginTop: 10 }}>{t('safety.heading')}</Text>
          <Text style={{ color: th.text2, fontSize: 14.5, lineHeight: 22, marginTop: 6 }}>
            {t('safety.body')}
          </Text>
        </View>
        {[
          { icon: 'flag', title: t('safety.report'), text: t('safety.reportText'), label: t('safety.reportDone'), type: 'report' },
          { icon: 'x', title: t('safety.block'), text: t('safety.blockText'), label: t('safety.blockDone'), type: 'block' },
          { icon: 'pin', title: t('safety.location'), text: t('safety.locationText'), label: t('safety.locationDone'), type: 'location' },
        ].map(item => (
          <TouchableOpacity key={item.title} onPress={() => action(item.label, item.type)} activeOpacity={0.85} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderRadius: 18, backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, marginBottom: 10 }}>
            <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name={item.icon} size={21} color={th.primaryText} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: th.text, fontSize: 15.5, fontWeight: '900' }}>{item.title}</Text>
              <Text style={{ color: th.text2, fontSize: 13, lineHeight: 18, marginTop: 2 }}>{item.text}</Text>
            </View>
          </TouchableOpacity>
        ))}
        {done ? (
          <View style={{ borderRadius: 16, backgroundColor: th.successSoft, padding: 14, marginTop: 4 }}>
            <Text style={{ color: th.success, fontWeight: '900' }}>{done}</Text>
            <Text style={{ color: th.text2, marginTop: 4 }}>{t('safety.backendNote')}</Text>
          </View>
        ) : null}
        <Text style={{ color: th.text3, fontSize: 12.5, lineHeight: 18, marginTop: 18 }}>
          {t('safety.storeNote')}
        </Text>
      </ScrollView>
    </Sheet>
  );
}

function LanguageSheet({ visible, onClose }) {
  const th = React.useContext(ThemeContext);
  const { language, setLanguage, t } = useI18n();
  return (
    <Sheet visible={visible} title={t('language.title')} onClose={onClose}>
      <View style={{ padding: 18 }}>
        <Text style={{ color: th.text2, fontSize: 15, lineHeight: 22, marginBottom: 16 }}>{t('language.subtitle')}</Text>
        {LANGUAGES.map(item => {
          const selected = item.code === language;
          return (
            <TouchableOpacity
              key={item.code}
              onPress={() => setLanguage(item.code)}
              activeOpacity={0.85}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 16, borderRadius: 18, backgroundColor: selected ? th.primarySoft : th.surface, borderWidth: 1, borderColor: selected ? th.primary : th.hair, marginBottom: 10 }}
            >
              <View style={{ width: 42, height: 42, borderRadius: 14, backgroundColor: selected ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: selected ? '#fff' : th.text, fontWeight: '900' }}>{item.code.toUpperCase()}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: th.text, fontSize: 16, fontWeight: '900' }}>{item.nativeLabel}</Text>
                {selected ? <Text style={{ color: th.primaryText, fontSize: 12.5, fontWeight: '800', marginTop: 2 }}>{t('language.current')}</Text> : null}
              </View>
              {selected ? <Icon name="check" size={20} color={th.primaryText} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </Sheet>
  );
}

const DELETE_REASONS = [
  { id: 'unused', label: 'Artık kullanmıyorum', emoji: '🙈' },
  { id: 'privacy', label: 'Gizlilik endişelerim var', emoji: '🔒' },
  { id: 'notgood', label: 'Beklentilerimi karşılamadı', emoji: '😕' },
  { id: 'technical', label: 'Teknik sorunlar yaşıyorum', emoji: '🔧' },
  { id: 'break', label: 'Bir mola vermek istiyorum', emoji: '☕️' },
  { id: 'other', label: 'Başka bir sebebim var', emoji: '💬' },
];

function AccountPrivacySheet({ visible, onClose, onRequestDeletion }) {
  const th = React.useContext(ThemeContext);
  const { t } = useI18n();
  const [step, setStep] = useState('main'); // 'main' | 'reason' | 'confirm' | 'done' | 'error'
  const [reason, setReason] = useState(null);

  const reset = () => { setStep('main'); setReason(null); };
  const handleClose = () => { reset(); onClose(); };

  return (
    <Sheet visible={visible} title={step === 'reason' ? 'Neden ayrılıyorsun?' : step === 'confirm' ? 'Hesabı sil' : t('account.title')} onClose={handleClose}>
      <ScrollView contentContainerStyle={{ padding: 18, paddingBottom: 40 }} showsVerticalScrollIndicator={false}>

        {step === 'main' && (
          <>
            <View style={{ borderRadius: 22, backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, padding: 18, marginBottom: 14 }}>
              <Icon name="shield" size={28} color={th.primaryText} />
              <Text style={{ color: th.text, fontSize: 20, fontWeight: '900', marginTop: 10 }}>{t('account.title')}</Text>
              <Text style={{ color: th.text2, fontSize: 14.5, lineHeight: 22, marginTop: 6 }}>{t('account.body')}</Text>
            </View>
            <TouchableOpacity onPress={() => setStep('reason')} activeOpacity={0.85}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 15, borderRadius: 18, backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair }}>
              <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(229,72,77,0.10)', alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="x" size={21} color="#E5484D" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: '#E5484D', fontSize: 15.5, fontWeight: '900' }}>{t('account.delete')}</Text>
                <Text style={{ color: th.text2, fontSize: 13, lineHeight: 18, marginTop: 2 }}>{t('account.deleteText')}</Text>
              </View>
              <Icon name="chevR" size={18} color={th.text3} />
            </TouchableOpacity>
          </>
        )}

        {step === 'reason' && (
          <>
            <Text style={{ fontSize: 15, color: th.text2, lineHeight: 22, marginBottom: 18 }}>
              Geri bildiriminiz uygulamayı geliştirmemize yardımcı olur.
            </Text>
            {DELETE_REASONS.map(r => (
              <TouchableOpacity key={r.id} onPress={() => setReason(r.id)} activeOpacity={0.85}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16, borderRadius: 18, backgroundColor: reason === r.id ? th.primarySoft : th.surface, borderWidth: 2, borderColor: reason === r.id ? th.primary : th.hair, marginBottom: 10 }}>
                <Text style={{ fontSize: 24 }}>{r.emoji}</Text>
                <Text style={{ flex: 1, fontSize: 15.5, fontWeight: reason === r.id ? '700' : '500', color: th.text }}>{r.label}</Text>
                {reason === r.id && <Icon name="check" size={18} color={th.primaryText} />}
              </TouchableOpacity>
            ))}
            <TouchableOpacity onPress={() => reason && setStep('confirm')} activeOpacity={0.85}
              style={{ height: 54, borderRadius: 16, backgroundColor: reason ? '#E5484D' : th.hairStrong, alignItems: 'center', justifyContent: 'center', marginTop: 6 }}>
              <Text style={{ color: reason ? '#fff' : th.text3, fontWeight: '700', fontSize: 16 }}>Devam et</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 'confirm' && (
          <>
            <View style={{ alignItems: 'center', padding: 24, marginBottom: 18 }}>
              <View style={{ width: 80, height: 80, borderRadius: 40, backgroundColor: 'rgba(229,72,77,0.10)', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <Icon name="x" size={38} color="#E5484D" />
              </View>
              <Text style={{ fontSize: 22, fontWeight: '900', color: th.text, textAlign: 'center', marginBottom: 8 }}>Hesabını silmek{'\n'}istediğinden emin misin?</Text>
              <Text style={{ fontSize: 14.5, color: th.text2, textAlign: 'center', lineHeight: 22 }}>
                Tüm verilerini, eşleşmelerini ve geçmişini kalıcı olarak sileceğiz.
              </Text>
            </View>
            <TouchableOpacity onPress={() => { onRequestDeletion().then(() => setStep('done')).catch(() => setStep('error')); }} activeOpacity={0.85}
              style={{ height: 54, borderRadius: 16, backgroundColor: '#E5484D', alignItems: 'center', justifyContent: 'center', marginBottom: 12 }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Evet, hesabımı sil</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setStep('main')} activeOpacity={0.85}
              style={{ height: 54, borderRadius: 16, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: th.text, fontWeight: '700', fontSize: 16 }}>Vazgeç</Text>
            </TouchableOpacity>
          </>
        )}

        {step === 'done' && (
          <View style={{ borderRadius: 20, backgroundColor: th.successSoft, padding: 22, alignItems: 'center', marginTop: 8 }}>
            <Text style={{ fontSize: 40, marginBottom: 10 }}>✅</Text>
            <Text style={{ color: th.success, fontWeight: '900', fontSize: 18, textAlign: 'center', marginBottom: 8 }}>Talep alındı</Text>
            <Text style={{ color: th.text2, fontSize: 14, textAlign: 'center', lineHeight: 22 }}>{t('account.deleteDone')}</Text>
          </View>
        )}
        {step === 'error' && (
          <View style={{ borderRadius: 20, backgroundColor: 'rgba(229,72,77,0.1)', padding: 22, alignItems: 'center', marginTop: 8 }}>
            <Text style={{ fontSize: 40, marginBottom: 10 }}>⚠️</Text>
            <Text style={{ color: '#E5484D', fontWeight: '900', fontSize: 18, textAlign: 'center', marginBottom: 8 }}>Bir hata oluştu</Text>
            <Text style={{ color: th.text2, fontSize: 14, textAlign: 'center', lineHeight: 22 }}>Lütfen daha sonra tekrar deneyin.</Text>
            <TouchableOpacity onPress={() => setStep('confirm')} style={{ marginTop: 14 }}>
              <Text style={{ color: th.primaryText, fontWeight: '700' }}>Tekrar Dene</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </Sheet>
  );
}

function AppShell() {
  const [booted, setBooted] = useState(null);
  const [route, setRoute] = useState('discover');
  const [events, setEvents] = useState(EVENTS);
  const [rooms, setRooms] = useState(ROOMS);
  const [stories, setStories] = useState(STORIES);
  const [posts, setPosts] = useState([]);
  const [location, setLocation] = useState(DEFAULT_LOCATION);
  const [locationLoading, setLocationLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [locationOpen, setLocationOpen] = useState(false);
  const [roomComposerOpen, setRoomComposerOpen] = useState(false);
  const [storyComposerOpen, setStoryComposerOpen] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const [visitorsOpen, setVisitorsOpen] = useState(false);
  const [safetyOpen, setSafetyOpen] = useState(false);
  const [languageOpen, setLanguageOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { t } = useI18n();
  const [activeEvent, setActiveEvent] = useState(null);
  const [activeTrip, setActiveTrip] = useState(null);
  const [activeUser, setActiveUser] = useState(null);
  const [activeRoom, setActiveRoom] = useState(null);
  const [activeStory, setActiveStory] = useState(null);
  const [activeChat, setActiveChat] = useState(null);
  const [activeDM, setActiveDM] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(async (user) => {
      if (!user) { setBooted(false); return; }
      if (user.isAnonymous) { setBooted(true); return; }
      try {
        const v = await AsyncStorage.getItem('onboarded');
        setBooted(!!v);
      } catch {
        setBooted(false);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    let alive = true;

    // Real GPS
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const { coords } = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
          const [place] = await Location.reverseGeocodeAsync(coords);
          if (alive && place) {
            setLocation({
              city: place.city || place.region || '',
              district: place.district || place.subregion || '',
              neighborhood: place.street || place.name || '',
            });
          }
        }
      } catch (_) {}
      finally { if (alive) setLocationLoading(false); }
    })();

    const hydrate = async () => {
      const [remoteEvents, remoteRooms, remoteStories] = await Promise.all([
        api.listEvents(),
        api.listRooms(),
        api.listStories(),
      ]);
      if (!alive) return;
      if (Array.isArray(remoteEvents)) setEvents(remoteEvents.map(normalizeEvent));
      if (Array.isArray(remoteRooms)) setRooms(remoteRooms.map(normalizeRoom));
      if (Array.isArray(remoteStories)) setStories(remoteStories.map((story, index) => normalizeStory(story, index)));
    };
    hydrate().catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const openProfile = (user) => {
    setActiveStory(null);
    setActiveUser(user);
  };

  const openDMForUser = (user) => {
    setActiveUser(null);
    setRoute('chats');
    setActiveDM({ key: `local-${user.name}`, user, t: 'Şimdi', unread: 0, online: true, preview: '', messages: [] });
  };

  const publishEvent = (payload) => {
    const [venue, area] = payload.venue.split(',').map(x => x.trim());
    const nextEvent = normalizeEvent({
      id: `local-${Date.now()}`,
      cat: payload.cat,
      title: payload.title,
      venue: venue || payload.venue,
      area: area || location?.district || '',
      day: 'Bugün',
      time: '20:00',
      when: 'today',
      dist: '0.4 km',
      host: ME,
      max: payload.max,
      joined: [ME],
      wantCount: 0,
      note: payload.note || 'Yeni oluşturulan etkinlik.',
      gender: payload.gender,
      age: 'Fark etmez',
      ticket: false,
    });
    setEvents(prev => [nextEvent, ...prev]);
    api.createEvent({ ...payload, location }).catch(() => {});
    setCreateOpen(false);
    setRoute('discover');
  };

  const createRoom = ({ title, cat }) => {
    const room = normalizeRoom({ id: `room-${Date.now()}`, cat, live: true, title, topic: `${location.district} çevresinde canlı sohbet`, listeners: 1, speakers: [{ user: ME, host: true, talking: true }], aud: [] });
    setRooms(prev => [room, ...prev]);
    api.createRoom({ title, cat, location }).catch(() => {});
    setActiveRoom(room);
  };

  const createPost = (post) => {
    setPosts(prev => [{ ...post, id: `p-${Date.now()}` }, ...prev]);
  };

  const createStory = ({ caption, cat }) => {
    const story = normalizeStory({ key: `story-${Date.now()}`, user: ME, cat, seen: false, caption, t: 'Şimdi' });
    setStories(prev => [story, ...prev]);
    api.createStory({ caption, cat, location }).catch(() => {});
  };

  const joinEvent = (ev) => {
    const joined = Array.isArray(ev.joined) ? ev.joined : [];
    if (joined.some(u => u.name === ME.name)) return;
    const updated = normalizeEvent({ ...ev, joined: [...joined, ME], wantCount: (ev.wantCount || 0) + 1 });
    setEvents(prev => prev.map(item => item.id === ev.id ? updated : item));
    setActiveEvent(updated);
    api.joinEvent(ev.id).catch(() => {
      setEvents(prev => prev.map(item => item.id === ev.id ? ev : item));
      setActiveEvent(ev);
    });
  };

  const handleSafetyAction = async (type) => {
    const targetUser = activeUser || activeDM?.user || activeChat?.host || activeEvent?.host || activeRoom?.speakers?.[0]?.user || null;
    const payload = {
      type,
      targetUserName: targetUser?.name,
      eventId: activeEvent?.id || activeChat?.id,
      roomId: activeRoom?.id,
      source: activeDM ? 'dm' : activeChat ? 'group_chat' : activeUser ? 'profile' : 'safety_center',
      createdAt: new Date().toISOString(),
    };

    if (type === 'report') {
      await api.reportUser(payload);
    } else if (type === 'block') {
      await api.blockUser(payload);
    } else {
      await api.markLocationSafety({ ...payload, location });
    }
  };

  const handleAccountDeletion = async () => {
    await api.requestAccountDeletion({
      userName: ME.name,
      requestedAt: new Date().toISOString(),
    });
  };

  let content;
  if (activeEvent) content = <EventDetailScreen ev={activeEvent} onBack={() => setActiveEvent(null)} onJoin={joinEvent} onOpenProfile={openProfile} />;
  else if (activeTrip) content = <TripDetail trip={activeTrip} onBack={() => setActiveTrip(null)} onOpenProfile={openProfile} />;
  else if (activeUser) content = <PublicProfile user={activeUser} onBack={() => setActiveUser(null)} onMessage={openDMForUser} onSafety={() => setSafetyOpen(true)} />;
  else if (activeRoom) content = <RoomDetail room={activeRoom} onBack={() => setActiveRoom(null)} />;
  else if (activeChat) content = <GroupChat ev={activeChat} onBack={() => setActiveChat(null)} onSafety={() => setSafetyOpen(true)} />;
  else if (activeDM) content = <DMChat thread={activeDM} onBack={() => setActiveDM(null)} onOpenProfile={openProfile} />;
  else if (route === 'match') content = <MatchScreen onOpenProfile={openProfile} />;
  else if (route === 'chats') content = <ChatsList onOpenChat={setActiveChat} onOpenDM={setActiveDM} />;
  else if (route === 'notifications') content = <NotificationsScreen onOpenProfile={openProfile} onRate={(user) => openProfile(user)} />;
  else if (route === 'profile') content = <ProfileScreen onOpenPlus={() => setPlusOpen(true)} onOpenVisitors={() => setVisitorsOpen(true)} onOpenLanguage={() => setLanguageOpen(true)} onOpenAccount={() => setAccountOpen(true)} onOpenStoryComposer={() => setStoryComposerOpen(true)} posts={posts} onCreatePost={createPost} />;
  else content = (
    <DiscoverScreen
      events={events}
      trips={TRIPS}
      rooms={rooms}
      stories={stories}
      location={location}
      onOpenEvent={setActiveEvent}
      onOpenTrip={setActiveTrip}
      onOpenRoom={setActiveRoom}
      onSeeRooms={() => setSearchOpen(true)}
      onCreateRoom={() => setRoomComposerOpen(true)}
      onOpenLocation={() => setLocationOpen(true)}
      onOpenSearch={() => setSearchOpen(true)}
      onCreateStory={() => setStoryComposerOpen(true)}
      onOpenStory={i => setActiveStory(stories[i])}
      onSuggest={() => setSearchOpen(true)}
      onOpenProfile={openProfile}
    />
  );

  if (booted === null) return null;
  if (!booted) {
    return <OnboardingScreen onDone={() => { AsyncStorage.setItem('onboarded', '1').catch(() => {}); setBooted(true); }} />;
  }

  const showingDetail = Boolean(activeEvent || activeTrip || activeUser || activeRoom || activeChat || activeDM);

  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="dark" />
      {content}
      {!showingDetail && <TabBar route={route} onRoute={setRoute} onCreate={() => setCreateOpen(true)} unreadNotifs={NOTIFS.filter(n => n.unread).length} />}
      <Modal visible={createOpen} animationType="slide" onRequestClose={() => setCreateOpen(false)}>
        <CreateScreen onClose={() => setCreateOpen(false)} onPublish={publishEvent} />
      </Modal>
      <SearchSheet visible={searchOpen} onClose={() => setSearchOpen(false)} events={events} trips={TRIPS} rooms={rooms} onOpenEvent={setActiveEvent} onOpenTrip={setActiveTrip} onOpenRoom={setActiveRoom} onOpenProfile={openProfile} />
      <LocationSheet visible={locationOpen} value={location || { city: '', district: '', neighborhood: '' }} onClose={() => setLocationOpen(false)} onSave={setLocation} />
      <RoomComposer visible={roomComposerOpen} onClose={() => setRoomComposerOpen(false)} onCreate={createRoom} />
      <StoryComposer visible={storyComposerOpen} onClose={() => setStoryComposerOpen(false)} onCreate={createStory} />
      <InfoSheet visible={plusOpen} title="Yanımda+" body={t('plus.body')} icon="sparkle" onClose={() => setPlusOpen(false)} />
      <InfoSheet visible={visitorsOpen} title={t('profile.visitors')} body={t('visitors.body')} icon="eye" onClose={() => setVisitorsOpen(false)} />
      <SafetySheet visible={safetyOpen} onClose={() => setSafetyOpen(false)} onSafetyAction={handleSafetyAction} />
      <LanguageSheet visible={languageOpen} onClose={() => setLanguageOpen(false)} />
      <AccountPrivacySheet visible={accountOpen} onClose={() => setAccountOpen(false)} onRequestDeletion={handleAccountDeletion} />
      <StoryViewer story={activeStory} visible={Boolean(activeStory)} onClose={() => setActiveStory(null)} onOpenProfile={openProfile} />
    </View>
  );
}

export default function App() {
  const theme = useMemo(() => makeTheme({ dark: false }), []);

  return (
    <SafeAreaProvider>
      <I18nProvider>
        <ThemeContext.Provider value={theme}>
          {Platform.OS === 'web' ? <LandingPage /> : <AppShell />}
        </ThemeContext.Provider>
      </I18nProvider>
    </SafeAreaProvider>
  );
}
