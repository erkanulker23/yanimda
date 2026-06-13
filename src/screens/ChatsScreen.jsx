import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar } from '../components/ui';
import { EVENTS, DMS, CHAT, CAT, U } from '../data';
import { api } from '../services/api';

export function ChatsList({ onOpenChat, onOpenDM }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [seg, setSeg] = useState('groups');

  const rows = [
    { ev: EVENTS[1], last: 'Selin: Sarı montla olacağım 🧥', t: '18:51', unread: 2 },
    { ev: EVENTS[0], last: 'Sen: 20:30 gibi oradayım 👍',    t: 'Dün',   unread: 0 },
    { ev: EVENTS[4], last: 'Anı kapsülü açıldı 📸',           t: '2 gün', unread: 1 },
  ];

  const dmUnread = DMS.reduce((n, d) => n + (d.unread > 0 ? 1 : 0), 0);

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 12 }}>
        <Text style={{ fontWeight: '700', fontSize: 24, color: th.text, letterSpacing: -0.5, marginBottom: 14 }}>Sohbetler</Text>
        <View style={{ flexDirection: 'row', backgroundColor: th.surface2, borderRadius: 12, padding: 3 }}>
          {[{ id: 'groups', label: 'Gruplar' }, { id: 'dm', label: 'Mesajlar', badge: dmUnread }].map(s => (
            <TouchableOpacity key={s.id} onPress={() => setSeg(s.id)} activeOpacity={0.8}
              style={{ flex: 1, height: 36, borderRadius: 10, backgroundColor: seg === s.id ? th.bg : 'transparent', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Text style={{ fontWeight: '600', fontSize: 14, color: seg === s.id ? th.text : th.text3 }}>{s.label}</Text>
              {s.badge > 0 && (
                <View style={{ width: 18, height: 18, borderRadius: 9, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{s.badge}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}>
        {seg === 'dm' ? (
          DMS.map(d => (
            <TouchableOpacity key={d.key} onPress={() => onOpenDM(d)} activeOpacity={0.85}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: th.hair }}>
              <View style={{ position: 'relative' }}>
                <Avatar name={d.user.name} seed={d.user.seed} size={48} />
                {d.online && <View style={{ position: 'absolute', bottom: 0, right: 0, width: 12, height: 12, borderRadius: 6, backgroundColor: '#34A05A', borderWidth: 2, borderColor: th.bg }} />}
              </View>
              <View style={{ flex: 1 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
                  <Text style={{ fontWeight: '700', fontSize: 15, color: th.text }}>{d.user.name}</Text>
                  <Text style={{ fontSize: 12, color: th.text3 }}>{d.t}</Text>
                </View>
                <Text style={{ fontSize: 13.5, color: th.text2 }} numberOfLines={1}>{d.preview}</Text>
              </View>
              {d.unread > 0 && (
                <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{d.unread}</Text>
                </View>
              )}
            </TouchableOpacity>
          ))
        ) : (
          rows.map((r, i) => {
            const cat = CAT[r.ev.cat];
            return (
              <TouchableOpacity key={i} onPress={() => onOpenChat(r.ev)} activeOpacity={0.85}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: th.hair }}>
                <View style={{ width: 48, height: 48, borderRadius: 14, backgroundColor: `${cat.tint}22`, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 22 }}>{cat.emoji}</Text>
                </View>
                <View style={{ flex: 1 }}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 3 }}>
                    <Text style={{ fontWeight: '700', fontSize: 15, color: th.text, flex: 1 }} numberOfLines={1}>{r.ev.title}</Text>
                    <Text style={{ fontSize: 12, color: th.text3 }}>{r.t}</Text>
                  </View>
                  <Text style={{ fontSize: 13.5, color: th.text2 }} numberOfLines={1}>{r.last}</Text>
                </View>
                {r.unread > 0 && (
                  <View style={{ width: 20, height: 20, borderRadius: 10, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                    <Text style={{ color: '#fff', fontSize: 11, fontWeight: '700' }}>{r.unread}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

export function GroupChat({ ev, onBack, onSafety }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState(CHAT.messages);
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
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.8}>
          <Icon name="arrowL" size={22} color={th.text} />
        </TouchableOpacity>
        <View style={{ width: 38, height: 38, borderRadius: 12, backgroundColor: `${CAT[ev.cat].tint}22`, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ fontSize: 18 }}>{CAT[ev.cat].emoji}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 15, color: th.text }} numberOfLines={1}>{ev.title}</Text>
          <Text style={{ fontSize: 12, color: th.text3 }}>{ev.day} · {ev.time}</Text>
        </View>
        <TouchableOpacity onPress={onSafety} activeOpacity={0.8}>
          <Icon name="shield" size={20} color={th.text3} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 80 }}>
        {messages.map(m => {
          const mine = m.who === 'me';
          const u = speakers[m.who];
          return (
            <View key={m.id} style={{ flexDirection: mine ? 'row-reverse' : 'row', alignItems: 'flex-end', gap: 8, marginBottom: 10 }}>
              {!mine && u && <Avatar name={u.name} seed={u.seed} size={28} />}
              <View style={{ maxWidth: '74%' }}>
                {!mine && u && <Text style={{ fontSize: 11.5, fontWeight: '700', color: th.text3, marginBottom: 3, marginLeft: 4 }}>{u.name.split(' ')[0]}</Text>}
                <View style={{ padding: 10, paddingHorizontal: 14, borderRadius: 18, borderBottomRightRadius: mine ? 4 : 18, borderBottomLeftRadius: mine ? 18 : 4, backgroundColor: mine ? th.primary : th.surface, borderWidth: mine ? 0 : 1, borderColor: th.hair }}>
                  <Text style={{ fontSize: 14.5, lineHeight: 20, color: mine ? '#fff' : th.text }}>{m.text}</Text>
                </View>
                <Text style={{ fontSize: 10.5, color: th.text3, marginTop: 3, textAlign: mine ? 'right' : 'left', marginLeft: mine ? 0 : 4 }}>{m.t}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, paddingBottom: insets.bottom + 10, borderTopWidth: 1, borderTopColor: th.hair }}>
          <View style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: th.surface2, justifyContent: 'center', paddingHorizontal: 16 }}>
            <TextInput value={msg} onChangeText={setMsg} placeholder="Mesaj yaz…" placeholderTextColor={th.text3} style={{ fontSize: 15, color: th.text }} />
          </View>
          <TouchableOpacity onPress={sendMessage} disabled={!msg.trim()} activeOpacity={0.8}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: msg.trim() ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="send" size={18} color={msg.trim() ? '#fff' : th.text3} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

export function DMChat({ thread, onBack }) {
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
      <View style={{ paddingTop: insets.top + 8, paddingHorizontal: 16, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <TouchableOpacity onPress={onBack} activeOpacity={0.8}>
          <Icon name="arrowL" size={22} color={th.text} />
        </TouchableOpacity>
        <View style={{ position: 'relative' }}>
          <Avatar name={thread.user.name} seed={thread.user.seed} size={40} />
          {thread.online && <View style={{ position: 'absolute', bottom: 0, right: 0, width: 11, height: 11, borderRadius: 6, backgroundColor: '#34A05A', borderWidth: 2, borderColor: th.bg }} />}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 15, color: th.text }}>{thread.user.name}</Text>
          <Text style={{ fontSize: 12, color: thread.online ? '#34A05A' : th.text3 }}>{thread.online ? 'Çevrimiçi' : 'Çevrimdışı'}</Text>
        </View>
      </View>

      <ScrollView ref={scrollRef} showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 16, paddingBottom: 80 }}>
        {messages.map((m, i) => (
          <View key={i} style={{ flexDirection: m.me ? 'row-reverse' : 'row', marginBottom: 8 }}>
            <View style={{ maxWidth: '74%', padding: 10, paddingHorizontal: 14, borderRadius: 18, borderBottomRightRadius: m.me ? 4 : 18, borderBottomLeftRadius: m.me ? 18 : 4, backgroundColor: m.me ? th.primary : th.surface, borderWidth: m.me ? 0 : 1, borderColor: th.hair }}>
              <Text style={{ fontSize: 14.5, lineHeight: 20, color: m.me ? '#fff' : th.text }}>{m.text}</Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 16, paddingVertical: 10, paddingBottom: insets.bottom + 10, borderTopWidth: 1, borderTopColor: th.hair }}>
          <View style={{ flex: 1, height: 44, borderRadius: 22, backgroundColor: th.surface2, justifyContent: 'center', paddingHorizontal: 16 }}>
            <TextInput value={msg} onChangeText={setMsg} placeholder="Mesaj yaz…" placeholderTextColor={th.text3} style={{ fontSize: 15, color: th.text }} />
          </View>
          <TouchableOpacity onPress={sendMessage} disabled={!msg.trim()} activeOpacity={0.8}
            style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: msg.trim() ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="send" size={18} color={msg.trim() ? '#fff' : th.text3} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
