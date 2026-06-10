import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, TextInput, KeyboardAvoidingView, Platform, Linking } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar, VerifiedDot } from '../components/ui';
import { ME, CAT } from '../data';
import { useI18n } from '../i18n';

// ── Profile Edit Modal ──────────────────────────────────────────────
function ProfileEditModal({ profile, onClose, onSave }) {
  const th = useTheme();
  const [name, setName] = useState(profile.name);
  const [day, setDay] = useState(profile.birthDay || '');
  const [month, setMonth] = useState(profile.birthMonth || '');
  const [year, setYear] = useState(profile.birthYear || '');
  const [city, setCity] = useState(profile.city);
  const [area, setArea] = useState(profile.area);
  const [bio, setBio] = useState(profile.bio || '');
  const [instagram, setInstagram] = useState(profile.instagram || '');
  const [twitter, setTwitter] = useState(profile.twitter || '');
  const [tiktok, setTiktok] = useState(profile.tiktok || '');

  const inp = {
    backgroundColor: th.surfaceInput, borderRadius: 14, paddingHorizontal: 16,
    height: 52, borderWidth: 1.5, borderColor: th.hair, fontSize: 15,
    color: th.text, marginBottom: 12,
  };
  const label = { fontSize: 13, fontWeight: '700', color: th.text2, marginBottom: 6 };
  const section = { fontSize: 12, fontWeight: '700', color: th.text3, letterSpacing: 0.5, marginBottom: 10, marginTop: 8 };

  const calcAge = () => {
    const y = parseInt(year), m = parseInt(month), d = parseInt(day);
    if (!y || !m || !d) return profile.age;
    const now = new Date();
    let age = now.getFullYear() - y;
    if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) age--;
    return Math.max(1, Math.min(120, age));
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} activeOpacity={1} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ backgroundColor: th.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '90%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingBottom: 0 }}>
              <Text style={{ fontSize: 18, fontWeight: '800', color: th.text }}>Profili Düzenle</Text>
              <TouchableOpacity onPress={onClose} activeOpacity={0.8}
                style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="x" size={18} color={th.text2} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={label}>Ad Soyad</Text>
              <TextInput value={name} onChangeText={setName} placeholderTextColor={th.text3} style={inp} />

              <Text style={label}>Doğum Tarihi</Text>
              <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
                <TextInput value={day} onChangeText={setDay} placeholder="Gün" keyboardType="numeric" maxLength={2}
                  placeholderTextColor={th.text3} style={[inp, { flex: 1, marginBottom: 0 }]} />
                <TextInput value={month} onChangeText={setMonth} placeholder="Ay" keyboardType="numeric" maxLength={2}
                  placeholderTextColor={th.text3} style={[inp, { flex: 1, marginBottom: 0 }]} />
                <TextInput value={year} onChangeText={setYear} placeholder="Yıl" keyboardType="numeric" maxLength={4}
                  placeholderTextColor={th.text3} style={[inp, { flex: 2, marginBottom: 0 }]} />
              </View>

              <Text style={label}>Şehir</Text>
              <TextInput value={city} onChangeText={setCity} placeholderTextColor={th.text3} style={inp} />

              <Text style={label}>Semt</Text>
              <TextInput value={area} onChangeText={setArea} placeholderTextColor={th.text3} style={inp} />

              <Text style={label}>Hakkında</Text>
              <TextInput value={bio} onChangeText={setBio} multiline numberOfLines={3} placeholderTextColor={th.text3}
                style={[inp, { height: 88, paddingTop: 14, textAlignVertical: 'top' }]} />

              <Text style={section}>SOSYAL MEDYA</Text>
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 52, backgroundColor: th.surfaceInput, borderRadius: 14, borderWidth: 1.5, borderColor: th.hair, paddingHorizontal: 16, marginBottom: 10 }}>
                <Text style={{ fontSize: 14, marginRight: 8 }}>📸</Text>
                <TextInput value={instagram} onChangeText={setInstagram} placeholder="Instagram kullanıcı adı"
                  placeholderTextColor={th.text3} style={{ flex: 1, fontSize: 15, color: th.text }} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 52, backgroundColor: th.surfaceInput, borderRadius: 14, borderWidth: 1.5, borderColor: th.hair, paddingHorizontal: 16, marginBottom: 10 }}>
                <Text style={{ fontSize: 14, marginRight: 8 }}>𝕏</Text>
                <TextInput value={twitter} onChangeText={setTwitter} placeholder="X (Twitter) kullanıcı adı"
                  placeholderTextColor={th.text3} style={{ flex: 1, fontSize: 15, color: th.text }} />
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', height: 52, backgroundColor: th.surfaceInput, borderRadius: 14, borderWidth: 1.5, borderColor: th.hair, paddingHorizontal: 16, marginBottom: 12 }}>
                <Text style={{ fontSize: 14, marginRight: 8 }}>🎵</Text>
                <TextInput value={tiktok} onChangeText={setTiktok} placeholder="TikTok kullanıcı adı"
                  placeholderTextColor={th.text3} style={{ flex: 1, fontSize: 15, color: th.text }} />
              </View>

              <TouchableOpacity onPress={() => onSave({ name, age: calcAge(), birthDay: day, birthMonth: month, birthYear: year, city, area, bio, instagram, twitter, tiktok })}
                activeOpacity={0.85}
                style={{ height: 54, borderRadius: 16, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8, marginTop: 8 }}>
                <Icon name="check" size={20} color="#fff" />
                <Text style={{ color: '#fff', fontWeight: '800', fontSize: 16 }}>Kaydet</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ── Post Composer ───────────────────────────────────────────────────
function PostComposerModal({ onClose, onPost, profile }) {
  const th = useTheme();
  const [text, setText] = useState('');
  const MAX = 280;

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} activeOpacity={1} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ backgroundColor: th.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 }}>
              <Avatar name={profile.name} seed={ME.seed} size={44} />
              <View style={{ flex: 1 }}>
                <Text style={{ fontWeight: '700', fontSize: 15, color: th.text }}>{profile.name}</Text>
                <Text style={{ fontSize: 12.5, color: th.text3 }}>Herkese görünür</Text>
              </View>
              <TouchableOpacity onPress={onClose} activeOpacity={0.8}
                style={{ width: 36, height: 36, borderRadius: 10, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                <Icon name="x" size={18} color={th.text2} />
              </TouchableOpacity>
            </View>
            <TextInput value={text} onChangeText={t => setText(t.slice(0, MAX))} multiline
              placeholder="Ne düşünüyorsun?" placeholderTextColor={th.text3} autoFocus
              style={{ minHeight: 100, fontSize: 17, color: th.text, lineHeight: 24, textAlignVertical: 'top', marginBottom: 16 }} />
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
              <Text style={{ fontSize: 13, color: text.length > MAX * 0.8 ? (text.length >= MAX ? '#E5484D' : th.gold) : th.text3, fontWeight: '600' }}>
                {MAX - text.length}
              </Text>
              <TouchableOpacity onPress={() => { if (text.trim()) { onPost(text.trim()); onClose(); } }}
                disabled={!text.trim()} activeOpacity={0.85}
                style={{ height: 44, paddingHorizontal: 24, borderRadius: 14, backgroundColor: text.trim() ? th.primary : th.hairStrong, alignItems: 'center', justifyContent: 'center' }}>
                <Text style={{ color: text.trim() ? '#fff' : th.text3, fontWeight: '700', fontSize: 15 }}>Paylaş</Text>
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ── Post Card ───────────────────────────────────────────────────────
function PostCard({ post, profile }) {
  const th = useTheme();
  const [liked, setLiked] = useState(false);

  return (
    <View style={{ borderRadius: 18, backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, padding: 16, marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
        <Avatar name={profile.name} seed={ME.seed} size={38} />
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 14.5, color: th.text }}>{profile.name}</Text>
          <Text style={{ fontSize: 12, color: th.text3 }}>{post.t}</Text>
        </View>
      </View>
      <Text style={{ fontSize: 15.5, color: th.text, lineHeight: 22, marginBottom: 12 }}>{post.text}</Text>
      <View style={{ flexDirection: 'row', gap: 20 }}>
        <TouchableOpacity onPress={() => setLiked(l => !l)} activeOpacity={0.8}
          style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Icon name="heart" size={18} color={liked ? '#E5484D' : th.text3} fill={liked ? '#E5484D' : 'none'} />
          <Text style={{ fontSize: 13, color: th.text3, fontWeight: '600' }}>{post.likes + (liked ? 1 : 0)}</Text>
        </TouchableOpacity>
        <TouchableOpacity activeOpacity={0.8} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Icon name="chat" size={18} color={th.text3} />
          <Text style={{ fontSize: 13, color: th.text3, fontWeight: '600' }}>0</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ── Settings Sheet ──────────────────────────────────────────────────
function SettingsSheet({ onClose, onOpenLanguage, onOpenAccount }) {
  const th = useTheme();
  const items = [
    { label: 'Dil', icon: 'sliders', onPress: onOpenLanguage },
    { label: 'Hesap Gizliliği', icon: 'shield', onPress: onOpenAccount },
  ];
  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} activeOpacity={1} onPress={onClose} />
        <View style={{ backgroundColor: th.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 8 }}>
          <Text style={{ fontWeight: '800', fontSize: 18, color: th.text, marginBottom: 4 }}>Ayarlar</Text>
          {items.map(it => (
            <TouchableOpacity key={it.label} onPress={() => { onClose(); it.onPress?.(); }} activeOpacity={0.8}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16, backgroundColor: th.surface2 }}>
              <Icon name={it.icon} size={18} color={th.text2} />
              <Text style={{ fontSize: 15, fontWeight: '600', color: th.text, flex: 1 }}>{it.label}</Text>
              <Icon name="chevronRight" size={16} color={th.text3} />
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
}

// ── Main Screen ─────────────────────────────────────────────────────
export default function ProfileScreen({ onOpenPlus, onOpenVisitors, onOpenLanguage, onOpenAccount, onOpenStoryComposer, posts = [], onCreatePost }) {
  const th = useTheme();
  const { t } = useI18n();
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState('posts');
  const [editing, setEditing] = useState(false);
  const [postComposerOpen, setPostComposerOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [profile, setProfile] = useState({
    name: ME.name, age: ME.age, city: ME.city, area: ME.area, bio: ME.bio,
    birthDay: '', birthMonth: '', birthYear: '',
    instagram: '', twitter: '', tiktok: '',
  });

  useEffect(() => {
    AsyncStorage.getItem('userProfile').then(v => {
      if (v) setProfile(p => ({ ...p, ...JSON.parse(v) }));
    }).catch(() => {});
  }, []);

  const tabs = [
    { id: 'posts', label: 'Yazılar' },
    { id: 'events', label: t('profile.tabs.events') },
    { id: 'trips', label: t('profile.tabs.trips') },
  ];

  const stats = [
    { label: t('profile.stats.events'), value: profile.events ?? ME.events },
    { label: t('profile.stats.rating'), value: (profile.rating ?? ME.rating).toFixed(1) },
  ];

  const openSocial = (handle, platform) => {
    if (!handle) return;
    const urls = {
      instagram: `https://instagram.com/${handle}`,
      twitter: `https://x.com/${handle}`,
      tiktok: `https://tiktok.com/@${handle}`,
    };
    Linking.openURL(urls[platform]).catch(() => {});
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {editing && (
        <ProfileEditModal
          profile={profile}
          onClose={() => setEditing(false)}
          onSave={updated => { setProfile(updated); AsyncStorage.setItem('userProfile', JSON.stringify(updated)).catch(() => {}); setEditing(false); }}
        />
      )}
      {postComposerOpen && (
        <PostComposerModal
          profile={profile}
          onClose={() => setPostComposerOpen(false)}
          onPost={text => onCreatePost?.({ id: `p-${Date.now()}`, text, t: 'Şimdi', likes: 0 })}
        />
      )}
      {settingsOpen && (
        <SettingsSheet
          onClose={() => setSettingsOpen(false)}
          onOpenLanguage={onOpenLanguage}
          onOpenAccount={onOpenAccount}
        />
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* header — clean, no gradient */}
        <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 20, paddingBottom: 20, alignItems: 'center' }}>
          {/* settings icon top-right */}
          <TouchableOpacity onPress={() => setSettingsOpen(true)} activeOpacity={0.8}
            style={{ position: 'absolute', top: insets.top + 14, right: 20, width: 38, height: 38, borderRadius: 12, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="sliders" size={18} color={th.text2} />
          </TouchableOpacity>

          {/* avatar */}
          <View style={{ position: 'relative', marginBottom: 12 }}>
            <Avatar name={profile.name} seed={ME.seed} size={84} />
            {ME.verified && (
              <View style={{ position: 'absolute', bottom: 0, right: 0, borderWidth: 3, borderColor: th.bg, borderRadius: 12 }}>
                <VerifiedDot size={22} />
              </View>
            )}
          </View>

          <Text style={{ fontWeight: '700', fontSize: 22, color: th.text, letterSpacing: -0.3 }}>{profile.name}</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
            <Text style={{ fontSize: 13, color: th.text3, fontWeight: '600' }}>{profile.age} yaş</Text>
            <Text style={{ fontSize: 13, color: th.hair }}>·</Text>
            <Icon name="pinDot" size={12} color={th.primary} />
            <Text style={{ fontSize: 13, color: th.text3, fontWeight: '600' }}>{profile.city}</Text>
          </View>
          {profile.bio ? (
            <Text style={{ fontSize: 14, color: th.text2, textAlign: 'center', marginTop: 8, lineHeight: 20, maxWidth: 280 }}>{profile.bio}</Text>
          ) : null}

          {/* social links */}
          {(profile.instagram || profile.twitter || profile.tiktok) ? (
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              {profile.instagram ? (
                <TouchableOpacity onPress={() => openSocial(profile.instagram, 'instagram')} activeOpacity={0.8}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: th.surface2, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}>
                  <Text style={{ fontSize: 12 }}>📸</Text>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: th.text2 }}>@{profile.instagram}</Text>
                </TouchableOpacity>
              ) : null}
              {profile.twitter ? (
                <TouchableOpacity onPress={() => openSocial(profile.twitter, 'twitter')} activeOpacity={0.8}
                  style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: th.surface2, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}>
                  <Text style={{ fontSize: 12 }}>𝕏</Text>
                  <Text style={{ fontSize: 12, fontWeight: '600', color: th.text2 }}>@{profile.twitter}</Text>
                </TouchableOpacity>
              ) : null}
            </View>
          ) : null}

          {/* stats */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 16, width: '100%' }}>
            {stats.map(s => (
              <View key={s.label} style={{ flex: 1, backgroundColor: th.surface, borderRadius: 14, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: th.hair }}>
                <Text style={{ fontWeight: '700', fontSize: 19, color: th.text }}>{s.value}</Text>
                <Text style={{ fontSize: 11.5, color: th.text2, fontWeight: '600', marginTop: 2 }}>{s.label}</Text>
              </View>
            ))}
          </View>

          {/* primary actions — just 2 buttons */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 14, width: '100%' }}>
            <TouchableOpacity onPress={() => setEditing(true)} activeOpacity={0.8}
              style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: th.surface2, borderWidth: 1, borderColor: th.hair, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Icon name="sliders" size={17} color={th.text2} />
              <Text style={{ color: th.text2, fontWeight: '700', fontSize: 14 }}>Düzenle</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onOpenPlus} activeOpacity={0.85}
              style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: th.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Icon name="sparkle" size={16} color="#fff" />
              <Text style={{ color: '#fff', fontWeight: '700', fontSize: 14 }}>Yanımda+</Text>
            </TouchableOpacity>
          </View>

          {/* secondary icon row */}
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, width: '100%' }}>
            <TouchableOpacity onPress={() => setPostComposerOpen(true)} activeOpacity={0.8}
              style={{ flex: 1, height: 40, borderRadius: 12, backgroundColor: th.surface2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Icon name="edit" size={15} color={th.text2} />
              <Text style={{ fontSize: 12.5, fontWeight: '600', color: th.text2 }}>Gönderi</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onOpenStoryComposer} activeOpacity={0.8}
              style={{ flex: 1, height: 40, borderRadius: 12, backgroundColor: th.surface2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Icon name="camera" size={15} color={th.text2} />
              <Text style={{ fontSize: 12.5, fontWeight: '600', color: th.text2 }}>Hikaye</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onOpenVisitors} activeOpacity={0.8}
              style={{ flex: 1, height: 40, borderRadius: 12, backgroundColor: th.surface2, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 5 }}>
              <Icon name="eye" size={15} color={th.text2} />
              <Text style={{ fontSize: 12.5, fontWeight: '600', color: th.text2 }}>Ziyaretçi</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* interests */}
        <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
          <Text style={{ fontWeight: '700', fontSize: 15, color: th.text, marginBottom: 10 }}>{t('profile.interests')}</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ME.interests.map(id => {
              const it = CAT[id];
              if (!it) return null;
              return (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: th.surface2, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12 }}>
                  <Text style={{ fontSize: 15 }}>{it.emoji}</Text>
                  <Text style={{ fontSize: 13, fontWeight: '600', color: th.text2 }}>{it.label.split(' ')[0]}</Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* tabs */}
        <View style={{ paddingHorizontal: 20 }}>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {tabs.map(tb => (
              <TouchableOpacity key={tb.id} onPress={() => setTab(tb.id)} activeOpacity={0.8}
                style={{ marginRight: 8, paddingVertical: 9, paddingHorizontal: 16, borderRadius: 12, backgroundColor: tab === tb.id ? th.primary : th.surface2 }}>
                <Text style={{ fontWeight: '600', fontSize: 14, color: tab === tb.id ? '#fff' : th.text2 }}>{tb.label}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {tab === 'posts' ? (
            posts.length > 0 ? (
              posts.map(p => <PostCard key={p.id} post={p} profile={profile} />)
            ) : (
              <View style={{ alignItems: 'center', padding: 40 }}>
                <Text style={{ fontSize: 36, marginBottom: 12 }}>✍️</Text>
                <Text style={{ fontSize: 15, fontWeight: '600', color: th.text3, textAlign: 'center' }}>
                  Henüz gönderi yok.{'\n'}İlk gönderini paylaş!
                </Text>
                <TouchableOpacity onPress={() => setPostComposerOpen(true)} activeOpacity={0.85}
                  style={{ marginTop: 16, height: 46, paddingHorizontal: 24, borderRadius: 14, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ color: '#fff', fontWeight: '700', fontSize: 15 }}>Gönderi Yaz</Text>
                </TouchableOpacity>
              </View>
            )
          ) : (
            <View style={{ alignItems: 'center', padding: 40 }}>
              <Text style={{ fontSize: 36, marginBottom: 12 }}>📅</Text>
              <Text style={{ fontSize: 15, fontWeight: '600', color: th.text3, textAlign: 'center' }}>{t('profile.empty')}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
