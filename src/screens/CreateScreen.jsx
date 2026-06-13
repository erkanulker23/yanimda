import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, PrimaryBtn } from '../components/ui';
import { INTERESTS } from '../data';

const DAYS   = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const HOURS  = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));

function today() {
  const d = new Date();
  return { day: String(d.getDate()).padStart(2, '0'), month: MONTHS[d.getMonth()], hour: String(d.getHours()).padStart(2, '0') };
}

function formatDay(day, month) {
  const months = MONTHS;
  const mi = months.indexOf(month);
  const d = new Date(new Date().getFullYear(), mi < 0 ? new Date().getMonth() : mi, parseInt(day));
  const diff = Math.round((d - new Date(new Date().getFullYear(), new Date().getMonth(), new Date().getDate())) / 86400000);
  if (diff === 0) return 'Bugün';
  if (diff === 1) return 'Yarın';
  return `${day} ${month}`;
}

export default function CreateScreen({ onClose, onPublish }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [cat, setCat] = useState('konser');
  const [title, setTitle] = useState('');
  const [venue, setVenue] = useState('');
  const [note, setNote] = useState('');
  const [max, setMax] = useState(4);
  const [gender, setGender] = useState('Karma');
  const init = today();
  const [day, setDay] = useState(init.day);
  const [month, setMonth] = useState(init.month);
  const [hour, setHour] = useState(init.hour);

  const steps = ['Kategori', 'Detaylar', 'Grup', 'Önizleme'];
  const canNext = step !== 1 || (title.trim() && venue.trim());
  const eventDay = formatDay(day, month);

  const publish = () => onPublish?.({
    cat, title: title.trim(), venue: venue.trim(), note: note.trim(),
    max, gender, day: eventDay, time: `${hour}:00`,
    when: eventDay === 'Bugün' ? 'today' : eventDay === 'Yarın' ? 'tomorrow' : 'week',
  });

  const inp = {
    backgroundColor: th.surfaceInput, borderRadius: 14, paddingHorizontal: 16,
    borderWidth: 1, borderColor: th.hair, fontSize: 15.5, color: th.text, marginBottom: 18,
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <TouchableOpacity onPress={onClose} activeOpacity={0.8}>
          <Icon name="x" size={22} color={th.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 17, color: th.text }}>Etkinlik oluştur</Text>
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 6 }}>
            {steps.map((_, i) => (
              <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i <= step ? th.primary : th.surface2 }} />
            ))}
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        {/* Step 0: Category */}
        {step === 0 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 4 }}>Ne tür bir etkinlik?</Text>
            <Text style={{ fontSize: 14, color: th.text3, marginBottom: 20 }}>Kategori seç.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {INTERESTS.map(it => (
                <TouchableOpacity key={it.id} onPress={() => setCat(it.id)} activeOpacity={0.8}
                  style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 14, backgroundColor: cat === it.id ? th.primarySoft : th.surface2, borderWidth: 1.5, borderColor: cat === it.id ? th.primary : 'transparent', flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                  <Text style={{ fontSize: 18 }}>{it.emoji}</Text>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: cat === it.id ? th.primaryText : th.text2 }}>{it.label.split(' ')[0]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Step 1: Details */}
        {step === 1 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 20 }}>Detaylar</Text>
            <Text style={{ fontSize: 13, color: th.text3, marginBottom: 8 }}>Başlık</Text>
            <TextInput value={title} onChangeText={setTitle} placeholder="örn. Karaoke Gecesi"
              placeholderTextColor={th.text3} style={[inp, { height: 52 }]} />
            <Text style={{ fontSize: 13, color: th.text3, marginBottom: 8 }}>Mekan</Text>
            <TextInput value={venue} onChangeText={setVenue} placeholder="örn. Arsen Lüpen, Beyoğlu"
              placeholderTextColor={th.text3} style={[inp, { height: 52 }]} />
            <Text style={{ fontSize: 13, color: th.text3, marginBottom: 8 }}>Not (isteğe bağlı)</Text>
            <TextInput value={note} onChangeText={setNote} placeholder="Gruba kısa bir not…"
              placeholderTextColor={th.text3} multiline style={[inp, { height: 88, paddingTop: 14, textAlignVertical: 'top' }]} />

            <Text style={{ fontSize: 13, color: th.text3, marginBottom: 10 }}>Tarih</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, marginBottom: 18 }}>
              {DAYS.map(d => (
                <TouchableOpacity key={d} onPress={() => setDay(d)} activeOpacity={0.8}
                  style={{ width: 44, height: 44, borderRadius: 12, backgroundColor: day === d ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontWeight: '700', fontSize: 14, color: day === d ? '#fff' : th.text2 }}>{d}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 18 }}>
              {MONTHS.map(m => (
                <TouchableOpacity key={m} onPress={() => setMonth(m)} activeOpacity={0.8}
                  style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 10, backgroundColor: month === m ? th.primary : th.surface2 }}>
                  <Text style={{ fontWeight: '600', fontSize: 13, color: month === m ? '#fff' : th.text2 }}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ fontSize: 13, color: th.text3, marginBottom: 10 }}>Saat</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7, marginBottom: 18 }}>
              {HOURS.map(h => (
                <TouchableOpacity key={h} onPress={() => setHour(h)} activeOpacity={0.8}
                  style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: hour === h ? th.primary : th.surface2 }}>
                  <Text style={{ fontWeight: '700', fontSize: 14, color: hour === h ? '#fff' : th.text2 }}>{h}:00</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Step 2: Group settings */}
        {step === 2 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 20 }}>Grup ayarları</Text>
            <Text style={{ fontSize: 13, color: th.text3, marginBottom: 12 }}>Maksimum kişi</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 28 }}>
              {[2, 3, 4, 5, 6, 8].map(n => (
                <TouchableOpacity key={n} onPress={() => setMax(n)} activeOpacity={0.8}
                  style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: max === n ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontWeight: '700', fontSize: 18, color: max === n ? '#fff' : th.text }}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ fontSize: 13, color: th.text3, marginBottom: 12 }}>Cinsiyet tercihi</Text>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              {['Karma', 'Sadece Kadın', 'Sadece Erkek'].map(g => (
                <TouchableOpacity key={g} onPress={() => setGender(g)} activeOpacity={0.8}
                  style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: gender === g ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontWeight: '600', fontSize: 13, color: gender === g ? '#fff' : th.text2 }}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* Step 3: Preview */}
        {step === 3 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 20 }}>Önizleme</Text>
            <View style={{ backgroundColor: th.surface, borderRadius: 18, padding: 20, borderWidth: 1, borderColor: th.hair }}>
              <Text style={{ fontSize: 24, marginBottom: 10 }}>{INTERESTS.find(i => i.id === cat)?.emoji}</Text>
              <Text style={{ fontWeight: '700', fontSize: 19, color: th.text, marginBottom: 6 }}>{title || 'Başlık'}</Text>
              {note ? <Text style={{ fontSize: 14, color: th.text2, lineHeight: 20, marginBottom: 12 }}>{note}</Text> : null}
              <View style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="pinDot" size={13} color={th.text3} />
                  <Text style={{ fontSize: 13, color: th.text2 }}>{venue || 'Mekan'}</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="calendar" size={13} color={th.text3} />
                  <Text style={{ fontSize: 13, color: th.text2 }}>{eventDay} · {hour}:00</Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <Icon name="users" size={13} color={th.text3} />
                  <Text style={{ fontSize: 13, color: th.text2 }}>Max {max} kişi · {gender}</Text>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      {/* Bottom bar */}
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: insets.bottom + 16, paddingTop: 12, backgroundColor: th.bg, borderTopWidth: 1, borderTopColor: th.hair, flexDirection: 'row', gap: 12 }}>
        {step > 0 && (
          <TouchableOpacity onPress={() => setStep(s => s - 1)} activeOpacity={0.8}
            style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="arrowL" size={20} color={th.text} />
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          {step < 3
            ? <PrimaryBtn disabled={!canNext} onPress={() => setStep(s => s + 1)}>Devam et</PrimaryBtn>
            : <PrimaryBtn onPress={publish}>Yayınla</PrimaryBtn>}
        </View>
      </View>
    </View>
  );
}
