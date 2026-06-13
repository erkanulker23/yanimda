import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Modal, TextInput, KeyboardAvoidingView, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, Avatar, VerifiedDot } from '../components/ui';
import { ME, CAT } from '../data';

function ProfileEditModal({ profile, onClose, onSave }) {
  const th = useTheme();
  const [name, setName] = useState(profile.name);
  const [city, setCity] = useState(profile.city);
  const [area, setArea] = useState(profile.area);
  const [bio, setBio] = useState(profile.bio || '');

  const inp = {
    backgroundColor: th.surfaceInput, borderRadius: 14, paddingHorizontal: 16,
    height: 52, borderWidth: 1, borderColor: th.hair, fontSize: 15,
    color: th.text, marginBottom: 14,
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ position: 'absolute', inset: 0 }} activeOpacity={1} onPress={onClose} />
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <View style={{ backgroundColor: th.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, maxHeight: '88%' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20, paddingBottom: 16 }}>
              <Text style={{ fontSize: 18, fontWeight: '700', color: th.text }}>Profili Düzenle</Text>
              <TouchableOpacity onPress={onClose} activeOpacity={0.8}>
                <Icon name="x" size={20} color={th.text2} />
              </TouchableOpacity>
            </View>
            <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 36 }} keyboardShouldPersistTaps="handled">
              <Text style={{ fontSize: 13, color: th.text3, marginBottom: 6 }}>Ad Soyad</Text>
              <TextInput value={name} onChangeText={setName} placeholderTextColor={th.text3} style={inp} />
              <Text style={{ fontSize: 13, color: th.text3, marginBottom: 6 }}>Şehir</Text>
              <TextInput value={city} onChangeText={setCity} placeholderTextColor={th.text3} style={inp} />
              <Text style={{ fontSize: 13, color: th.text3, marginBottom: 6 }}>Semt</Text>
              <TextInput value={area} onChangeText={setArea} placeholderTextColor={th.text3} style={inp} />
              <Text style={{ fontSize: 13, color: th.text3, marginBottom: 6 }}>Hakkında</Text>
              <TextInput value={bio} onChangeText={setBio} multiline numberOfLines={3} placeholderTextColor={th.text3}
                style={[inp, { height: 88, paddingTop: 14, textAlignVertical: 'top' }]} />
              <TouchableOpacity
                onPress={() => onSave({ name, city, area, bio })}
                activeOpacity={0.85}
                style={{ height: 52, borderRadius: 14, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center', marginTop: 4 }}>
                <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Kaydet</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

export default function ProfileScreen({ onOpenPlus, onOpenLanguage }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [editing, setEditing] = useState(false);
  const [profile, setProfile] = useState({
    name: ME.name, age: ME.age, city: ME.city, area: ME.area, bio: ME.bio,
  });

  useEffect(() => {
    AsyncStorage.getItem('userProfile').then(v => {
      if (v) setProfile(p => ({ ...p, ...JSON.parse(v) }));
    }).catch(() => {});
  }, []);

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {editing && (
        <ProfileEditModal
          profile={profile}
          onClose={() => setEditing(false)}
          onSave={updated => {
            setProfile(p => ({ ...p, ...updated }));
            AsyncStorage.setItem('userProfile', JSON.stringify({ ...profile, ...updated })).catch(() => {});
            setEditing(false);
          }}
        />
      )}

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        {/* Top bar */}
        <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, flexDirection: 'row', justifyContent: 'flex-end' }}>
          <TouchableOpacity onPress={onOpenLanguage} activeOpacity={0.8}>
            <Icon name="sliders" size={20} color={th.text3} />
          </TouchableOpacity>
        </View>

        {/* Avatar + info */}
        <View style={{ alignItems: 'center', paddingTop: 8, paddingBottom: 24, paddingHorizontal: 20 }}>
          <View style={{ position: 'relative', marginBottom: 14 }}>
            <Avatar name={profile.name} seed={ME.seed} size={88} />
            {ME.verified && (
              <View style={{ position: 'absolute', bottom: 0, right: 0, borderWidth: 3, borderColor: th.bg, borderRadius: 12 }}>
                <VerifiedDot size={22} />
              </View>
            )}
          </View>
          <Text style={{ fontWeight: '700', fontSize: 22, color: th.text, letterSpacing: -0.3 }}>{profile.name}</Text>
          <Text style={{ fontSize: 14, color: th.text3, marginTop: 4 }}>{profile.age} yaş · {profile.city}</Text>
          {profile.bio ? (
            <Text style={{ fontSize: 14, color: th.text2, textAlign: 'center', marginTop: 10, lineHeight: 20, maxWidth: 280 }}>
              {profile.bio}
            </Text>
          ) : null}

          {/* Stats */}
          <View style={{ flexDirection: 'row', gap: 24, marginTop: 20 }}>
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontWeight: '700', fontSize: 20, color: th.text }}>{ME.events}</Text>
              <Text style={{ fontSize: 12, color: th.text3, marginTop: 2 }}>Etkinlik</Text>
            </View>
            <View style={{ width: 1, backgroundColor: th.hair }} />
            <View style={{ alignItems: 'center' }}>
              <Text style={{ fontWeight: '700', fontSize: 20, color: th.text }}>{ME.rating?.toFixed(1)}</Text>
              <Text style={{ fontSize: 12, color: th.text3, marginTop: 2 }}>Puan</Text>
            </View>
          </View>

          {/* Actions */}
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 20, width: '100%' }}>
            <TouchableOpacity onPress={() => setEditing(true)} activeOpacity={0.8}
              style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontWeight: '600', fontSize: 14, color: th.text }}>Düzenle</Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={onOpenPlus} activeOpacity={0.85}
              style={{ flex: 1, height: 46, borderRadius: 14, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ fontWeight: '700', fontSize: 14, color: '#fff' }}>Yanımda+</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Interests */}
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ fontWeight: '700', fontSize: 15, color: th.text, marginBottom: 12 }}>İlgi alanları</Text>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {ME.interests.map(id => {
              const it = CAT[id];
              if (!it) return null;
              return (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: th.surface2, borderRadius: 999, paddingVertical: 7, paddingHorizontal: 12 }}>
                  <Text style={{ fontSize: 15 }}>{it.emoji}</Text>
                  <Text style={{ fontSize: 13, color: th.text2 }}>{it.label.split(' ')[0]}</Text>
                </View>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
