import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar, VerifiedDot, ScreenScroll } from '../components/ui';
import { EVENTS, DMS, CHAT, CAT, U } from '../data';
import { api } from '../services/api';

function DMList({ onOpen }) {
  const th = useTheme();
  return (
    <View style={{ paddingHorizontal: 14 }}>
      {DMS.map(d => (
        <TouchableOpacity key={d.key} onPress={() => onOpen(d)} activeOpacity={0.85}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 13, borderRadius: 18, marginBottom: 4 }}>
          <View style={{ position: 'relative' }}>
            <Avatar name={d.user.name} seed={d.user.seed} size={54} />
            {d.online && <View style={{ position: 'absolute', bottom: 0, right: 0, width: 14, height: 14, borderRadius: 7, backgroundColor: '#34A05A', borderWidth: 2, borderColor: th.bg }} />}
          </View>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 3 }}>
              <Text style={{ fontWeight: '700', fontSize: 15.5, color: th.text }}>{d.user.name}</Text>
              <Text style={{ fontSize: 12, color: th.text3, fontWeight: '600' }}>{d.t}</Text>
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 13.5, color: th.text2, fontWeight: d.unread > 0 ? '600' : '400' }} numberOfLines={1}>{d.preview}</Text>
              {d.unread > 0 && (
                <View style={{ minWidth: 20, height: 20, paddingHorizontal: 6, borderRadius: 10, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{d.unread}</Text>
                </View>
              )}
            </View>
          </View>
        </TouchableOpacity>
      ))}
    </View>
  );
}

export function ChatsList({ onOpenChat, onOpenDM }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [seg, setSeg] = useState('groups');
  const rows = [
    { ev: EVENTS[1], last: 'Selin: Sarı montla olacağım 🧥', t: '18:51', unread: 2, active: true },
    { ev: EVENTS[0], last: 'Sen: 20:30 gibi oradayım 👍', t: 'Dün', unread: 0, active: true },
    { ev: EVENTS[4], last: 'Anı kapsülü açıldı — fotoğraf ekle 📸', t: '2 gün', unread: 1, capsule: true, past: true },
  ];
  const dmUnread = DMS.reduce((n, d) => n + (d.unread > 0 ? 1 : 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 20, paddingBottom: 12 }}>
        <Text style={{ fontWeight: '700', fontSize: 27, color: th.text, letterSpacing: -0.5, marginBottom: 14 }}>Sohbetler</Text>
        <View style={{ flexDirection: 'row', backgroundColor: th.surface2, borderRadius: 13, padding: 4, gap: 2 }}>
          {[{ id: 'groups', label: 'Gruplar' }, { id: 'dm', label: 'Mesajlar', badge: dmUnread }].map(s => (
            <TouchableOpacity key={s.id} onPress={() => setSeg(s.id)} activeOpacity={0.8}
              style={{ flex: 1, height: 40, borderRadius: 10, backgroundColor: seg === s.id ? th.surface : 'transparent', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7 }}>
              <Text style={{ fontWeight: '600', fontSize: 14.5, color: seg === s.id ? th.text : th.text2 }}>{s.label}</Text>
              {s.badge > 0 && <View style={{ minWidth: 18, height: 18, paddingHorizontal: 5, borderRadius: 9, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{s.badge}</Text>
              </View>}
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {seg === 'dm' ? <DMList onOpen={onOpenDM} /> : (
          <View style={{ paddingHorizontal: 14 }}>
            {rows.map((r, i) => {
              const cat = CAT[r.ev.cat];
              return (
                <TouchableOpacity key={i} onPress={() => onOpenChat(r.ev)} activeOpacity={0.85}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 13, padding: 13, borderRadius: 18, backgroundColor: r.unread ? th.surface : 'transparent', borderWidth: 1, borderColor: r.unread ? th.hair : 'transparent', marginBottom: 4 }}>
                  <View style={{ position: 'relative' }}>
                    <View style={{ width: 56, height: 56, borderRadius: 17, backgroundColor: `${cat.tint}1f`, alignItems: 'center', justifyContent: 'center' }}>
                      <Text style={{ fontSize: 27 }}>{cat.emoji}</Text>
                    </View>
                    {r.active && <View style={{ position: 'absolute', bottom: -2, right: -2, width: 16, height: 16, borderRadius: 8, backgroundColor: '#34A05A', borderWidth: 2.5, borderColor: th.bg }} />}
                  </View>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                      <Text style={{ fontWeight: '700', fontSize: 15.5, color: th.text, flex: 1 }} numberOfLines={1}>{r.ev.title}</Text>
                      <Text style={{ fontSize: 12, color: th.text3, fontWeight: '600' }}>{r.t}</Text>
                    </View>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                      <Text style={{ fontSize: 13.5, color: r.capsule ? th.primaryText : th.text2, fontWeight: r.unread ? '600' : '400', flex: 1 }} numberOfLines={1}>{r.last}</Text>
                      {r.unread > 0 && <View style={{ minWidth: 20, height: 20, paddingHorizontal: 6, borderRadius: 10, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                        <Text style={{ color: '#fff', fontSize: 12, fontWeight: '700' }}>{r.unread}</Text>
                      </View>}
                    </View>
                  </View>
                </TouchableOpacity>
              );
            })}
          </View>
        )}
      </ScrollView>
    </View>
  );
}

export function GroupChat({ ev, onBack, onSafety }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState(CHAT.messages);
  const [listener, setListener] = useState(false);
  const [msg, setMsg] = useState('');
  const speakers = { elif: U.elif, can: U.can, selin: U.selin };
  const sendMessage = () => {
    const text = msg.trim();
    if (!text) return;
    setMessages(prev => [...prev, { id: `local-${Date.now()}`, who: 'me', text, t: 'Şimdi' }]);
    api.sendMessage({ type: 'group', eventId: ev.id, text }).catch(() => {});
    setMsg('');
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: th.surface, borderBottomWidth: 1, borderBottomColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 11 }}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.8} style={{ width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrowL" size={22} color={th.text} />
        </TouchableOpacity>
        <View style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: `${CAT[ev.cat].tint}1f`, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 21 }}>{CAT[ev.cat].emoji}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 15.5, color: th.text }} numberOfLines={1}>{ev.title}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={{ width: 7, height: 7, borderRadius: 3.5, backgroundColor: th.success }} />
            <Text style={{ fontSize: 12, color: th.text2 }}>{ev.joined.length + 1} kişi · {ev.day} {ev.time}</Text>
          </View>
        </View>
        <TouchableOpacity onPress={onSafety} activeOpacity={0.8} style={{ width: 38, height: 38, borderRadius: 11, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="shield" size={19} color={th.text2} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: listener ? 86 : 78 }}>
        <View style={{ backgroundColor: `${th.primary}14`, borderWidth: 1.5, borderColor: `${th.primary}33`, borderRadius: 18, padding: 15, marginBottom: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 9 }}>
            <Icon name="camera" size={18} color={th.primary} />
            <Text style={{ fontWeight: '700', fontSize: 15, color: th.text }}>Anı kapsülü</Text>
            <View style={{ marginLeft: 'auto', flexDirection: 'row', alignItems: 'center', gap: 4 }}>
              <Icon name="lock" size={11} color={th.text3} />
              <Text style={{ fontSize: 11, fontWeight: '700', color: th.text3 }}>Gruba özel</Text>
            </View>
          </View>
          <Text style={{ fontSize: 13, color: th.text2, marginBottom: 12, lineHeight: 18 }}>Etkinlik sonrası fotoğraflarınızı buraya ekleyin.</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity activeOpacity={0.8} style={{ width: 56, height: 56, borderRadius: 12, backgroundColor: th.surface, borderWidth: 2, borderColor: `${th.primary}55`, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="plus" size={22} color={th.primary} />
            </TouchableOpacity>
          </View>
        </View>

        {messages.map(m => {
          const mine = m.who === 'me';
          const u = speakers[m.who];
          if (m.kind === 'location') {
            return (
              <View key={m.id} style={{ alignItems: 'flex-start', marginBottom: 12 }}>
                <View style={{ maxWidth: '78%', borderRadius: 18, overflow: 'hidden', backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair }}>
                  <View style={{ height: 92, backgroundColor: th.mapBg, alignItems: 'center', justifyContent: 'center' }}>
                    <Icon name="pin" size={28} color={th.primary} />
                  </View>
                  <View style={{ padding: 10 }}>
                    <Text style={{ fontSize: 14, fontWeight: '700', color: th.text }}>{m.place}</Text>
                    <Text style={{ fontSize: 12.5, color: th.text2, marginTop: 2 }}>📍 Buluşma noktası · {m.area}</Text>
                  </View>
                </View>
              </View>
            );
          }
          return (
            <View key={m.id} style={{ flexDirection: mine ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8, marginBottom: 12 }}>
              {!mine && u && <Avatar name={u.name} seed={u.seed} size={30} />}
              <View style={{ maxWidth: '74%' }}>
                {!mine && u && <Text style={{ fontSize: 12, fontWeight: '700', color: th.text2, marginBottom: 3, marginLeft: 4 }}>{u.name.split(' ')[0]}</Text>}
                <View style={{ padding: 11, paddingHorizontal: 14, borderRadius: mine ? 18 : 18, borderBottomRightRadius: mine ? 5 : 18, borderBottomLeftRadius: mine ? 18 : 5, backgroundColor: mine ? th.primary : th.surface, borderWidth: mine ? 0 : 1, borderColor: th.hair }}>
                  <Text style={{ fontSize: 14.5, lineHeight: 20, color: mine ? '#fff' : th.text }}>{m.text}</Text>
                </View>
                <Text style={{ fontSize: 10.5, color: th.text3, marginTop: 3, textAlign: mine ? 'right' : 'left', marginLeft: mine ? 0 : 4 }}>{m.t}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      {listener ? (
        <View style={{ padding: 12, paddingHorizontal: 16, paddingBottom: insets.bottom + 12, backgroundColor: th.surface, borderTopWidth: 1, borderTopColor: th.hair }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 11, backgroundColor: th.surface2, borderRadius: 16, padding: 12 }}>
            <Icon name="eye" size={20} color={th.text2} />
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 14, fontWeight: '700', color: th.text }}>Dinleyici modundasın</Text>
              <Text style={{ fontSize: 12, color: th.text2 }}>Sohbeti okuyorsun, henüz yazmıyorsun.</Text>
            </View>
            <TouchableOpacity onPress={() => setListener(false)} activeOpacity={0.8}
              style={{ height: 38, paddingHorizontal: 14, borderRadius: 11, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 13.5 }}>Sohbete katıl</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={{ padding: 10, paddingHorizontal: 14, paddingBottom: insets.bottom + 10, backgroundColor: th.surface, borderTopWidth: 1, borderTopColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 9 }}>
            <TouchableOpacity activeOpacity={0.8} style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="plus" size={22} color={th.text2} />
            </TouchableOpacity>
            <View style={{ flex: 1, height: 44, borderRadius: 14, backgroundColor: th.surface2, justifyContent: 'center', paddingHorizontal: 16 }}>
              <TextInput value={msg} onChangeText={setMsg} placeholder="Mesaj yaz…" placeholderTextColor={th.text3} style={{ fontSize: 15, color: th.text }} />
            </View>
            <TouchableOpacity onPress={sendMessage} disabled={!msg.trim()} activeOpacity={0.8} style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: msg.trim() ? th.primary : th.hairStrong, alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="send" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}
    </View>
  );
}

export function DMChat({ thread, onBack, onOpenProfile }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState(thread.messages);
  const [msg, setMsg] = useState('');
  const scrollRef = useRef(null);

  useEffect(() => {
    const timer = setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
    return () => clearTimeout(timer);
  }, []);

  const sendMessage = () => {
    const text = msg.trim();
    if (!text) return;
    setMessages(prev => [...prev, { me: true, text, t: 'Şimdi' }]);
    api.sendMessage({ type: 'dm', threadId: thread.key, to: thread.user.name, text }).catch(() => {});
    setMsg('');
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: th.surface, borderBottomWidth: 1, borderBottomColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 11 }}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.8} style={{ width: 38, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="arrowL" size={22} color={th.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => onOpenProfile(thread.user)} activeOpacity={0.85} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, flex: 1 }}>
          <View style={{ position: 'relative' }}>
            <Avatar name={thread.user.name} seed={thread.user.seed} size={42} />
            {thread.online && <View style={{ position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: '#34A05A', borderWidth: 2, borderColor: th.surface }} />}
          </View>
          <View>
            <Text style={{ fontWeight: '700', fontSize: 16, color: th.text }}>{thread.user.name}</Text>
            <Text style={{ fontSize: 12, color: thread.online ? th.success : th.text3 }}>{thread.online ? 'Çevrimiçi' : 'Çevrimdışı'}</Text>
          </View>
        </TouchableOpacity>
      </View>

      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 80 }}>
        {messages.map((m, i) => (
          <View key={i} style={{ flexDirection: m.me ? 'row-reverse' : 'row', marginBottom: 10 }}>
            <View style={{ maxWidth: '74%', padding: 11, paddingHorizontal: 14, borderRadius: 18, borderBottomRightRadius: m.me ? 5 : 18, borderBottomLeftRadius: m.me ? 18 : 5, backgroundColor: m.me ? th.primary : th.surface, borderWidth: m.me ? 0 : 1, borderColor: th.hair }}>
              <Text style={{ fontSize: 14.5, lineHeight: 20, color: m.me ? '#fff' : th.text }}>{m.text}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={{ padding: 10, paddingHorizontal: 14, paddingBottom: insets.bottom + 10, backgroundColor: th.surface, borderTopWidth: 1, borderTopColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 9 }}>
          <View style={{ flex: 1, height: 44, borderRadius: 14, backgroundColor: th.surface2, justifyContent: 'center', paddingHorizontal: 16 }}>
            <TextInput value={msg} onChangeText={setMsg} placeholder="Mesaj yaz…" placeholderTextColor={th.text3} style={{ fontSize: 15, color: th.text }} />
          </View>
          <TouchableOpacity onPress={sendMessage} disabled={!msg.trim()} activeOpacity={0.8} style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: msg.trim() ? th.primary : th.hairStrong, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="send" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
