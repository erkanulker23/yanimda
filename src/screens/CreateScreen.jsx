import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Icon, PrimaryBtn, Cover } from '../components/ui';
import { INTERESTS } from '../data';

const DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, '0'));
const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const HOURS = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const MINS = ['00', '15', '30', '45'];

function today() {
  const d = new Date();
  return { day: String(d.getDate()).padStart(2, '0'), month: MONTHS[d.getMonth()], hour: String(d.getHours()).padStart(2, '0'), min: MINS[0] };
}

function formatEventDay(day, month) {
  const today = new Date();
  const months = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
  const monthIndex = months.indexOf(month);
  const d = new Date(today.getFullYear(), monthIndex < 0 ? today.getMonth() : monthIndex, parseInt(day));
  const diff = Math.round((d - new Date(today.getFullYear(), today.getMonth(), today.getDate())) / 86400000);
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
  const [min, setMin] = useState(init.min);
  const type = 'event';

  const steps = ['Kategori', 'Detaylar', 'Grup', 'Önizleme'];
  const canContinue = step !== 1 || (title.trim() && venue.trim());
  const eventDay = formatEventDay(day, month);
  const eventTime = `${hour}:${min}`;
  const publish = () => onPublish?.({ type, cat, title: title.trim(), venue: venue.trim(), note: note.trim(), max, gender, day: eventDay, time: eventTime, when: eventDay === 'Bugün' ? 'today' : eventDay === 'Yarın' ? 'tomorrow' : 'week' });

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <TouchableOpacity onPress={onClose} activeOpacity={0.8} style={{ width: 40, height: 40, borderRadius: 12, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="x" size={20} color={th.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ fontWeight: '700', fontSize: 18, color: th.text }}>Etkinlik oluştur</Text>
          <View style={{ flexDirection: 'row', gap: 4, marginTop: 4 }}>
            {steps.map((s, i) => (
              <View key={i} style={{ flex: 1, height: 3, borderRadius: 2, backgroundColor: i <= step ? th.primary : th.hairStrong }} />
            ))}
          </View>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ padding: 20, paddingBottom: 120 }}>
        {step === 0 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 6 }}>Ne tür bir etkinlik?</Text>
            <Text style={{ fontSize: 14.5, color: th.text2, marginBottom: 20 }}>Kategori seç, sana uygun insanlar bulsun.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {INTERESTS.map(it => (
                <TouchableOpacity key={it.id} onPress={() => setCat(it.id)} activeOpacity={0.8}
                  style={{ paddingVertical: 10, paddingHorizontal: 14, borderRadius: 16, backgroundColor: cat === it.id ? th.primarySoft : th.surface, borderWidth: 2, borderColor: cat === it.id ? th.primary : th.hair, flexDirection: 'row', alignItems: 'center', gap: 7 }}>
                  <Text style={{ fontSize: 18 }}>{it.emoji}</Text>
                  <Text style={{ fontSize: 13.5, fontWeight: '600', color: cat === it.id ? th.primaryText : th.text2 }}>{it.label.split(' ')[0]}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {step === 1 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 20 }}>Etkinlik detayları</Text>
            {[
              { label: 'Başlık', value: title, onChange: setTitle, placeholder: 'örn. Karaoke Gecesi — Kötü Söyleyene Ödül', multi: false },
              { label: 'Mekan / Adres', value: venue, onChange: setVenue, placeholder: 'örn. Arsen Lüpen, Beyoğlu', multi: false },
              { label: 'Gruba notun', value: note, onChange: setNote, placeholder: 'Nasıl bir akşam hayal ediyorsun? Katılacakları ne bekliyor?', multi: true },
            ].map(f => (
              <View key={f.label} style={{ marginBottom: 18 }}>
                <Text style={{ fontSize: 13.5, fontWeight: '600', color: th.text2, marginBottom: 8 }}>{f.label}</Text>
                <TextInput
                  value={f.value}
                  onChangeText={f.onChange}
                  placeholder={f.placeholder}
                  placeholderTextColor={th.text3}
                  multiline={f.multi}
                  style={{ backgroundColor: th.surfaceInput, borderRadius: 16, paddingHorizontal: 16, paddingVertical: f.multi ? 14 : 0, height: f.multi ? 100 : 56, fontSize: 15.5, color: th.text, borderWidth: 1.5, borderColor: th.hair, textAlignVertical: f.multi ? 'top' : 'center' }}
                />
              </View>
            ))}
            <Text style={{ fontSize: 13.5, fontWeight: '600', color: th.text2, marginBottom: 8 }}>Tarih</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
                {DAYS.map(d => (
                  <TouchableOpacity key={d} onPress={() => setDay(d)} activeOpacity={0.8}
                    style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: day === d ? th.primary : th.surface2 }}>
                    <Text style={{ fontWeight: '700', color: day === d ? '#fff' : th.text2 }}>{d}</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
              {MONTHS.map(m => (
                <TouchableOpacity key={m} onPress={() => setMonth(m)} activeOpacity={0.8}
                  style={{ paddingHorizontal: 11, paddingVertical: 9, borderRadius: 12, backgroundColor: month === m ? th.primary : th.surface2 }}>
                  <Text style={{ fontWeight: '700', fontSize: 12.5, color: month === m ? '#fff' : th.text2 }}>{m}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ fontSize: 13.5, fontWeight: '600', color: th.text2, marginBottom: 8 }}>Saat</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 18 }}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 7 }}>
                {HOURS.map(h => (
                  <TouchableOpacity key={h} onPress={() => setHour(h)} activeOpacity={0.8}
                    style={{ paddingHorizontal: 14, paddingVertical: 10, borderRadius: 12, backgroundColor: hour === h ? th.primary : th.surface2 }}>
                    <Text style={{ fontWeight: '700', color: hour === h ? '#fff' : th.text2 }}>{h}:00</Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 20 }}>Grup ayarları</Text>
            <Text style={{ fontSize: 13.5, fontWeight: '600', color: th.text2, marginBottom: 10 }}>Maksimum kişi sayısı</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
              {[2, 3, 4, 5, 6, 8].map(n => (
                <TouchableOpacity key={n} onPress={() => setMax(n)} activeOpacity={0.8}
                  style={{ width: 52, height: 52, borderRadius: 14, backgroundColor: max === n ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontWeight: '700', fontSize: 18, color: max === n ? '#fff' : th.text }}>{n}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={{ fontSize: 13.5, fontWeight: '600', color: th.text2, marginBottom: 10 }}>Cinsiyet tercihi</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 24 }}>
              {['Karma', 'Sadece Kadın', 'Sadece Erkek'].map(g => (
                <TouchableOpacity key={g} onPress={() => setGender(g)} activeOpacity={0.8}
                  style={{ flex: 1, height: 44, borderRadius: 12, backgroundColor: gender === g ? th.primary : th.surface2, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontWeight: '600', fontSize: 13, color: gender === g ? '#fff' : th.text2 }}>{g}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {step === 3 && (
          <View>
            <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, marginBottom: 20 }}>Önizleme</Text>
            <View style={{ borderRadius: 22, overflow: 'hidden', backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair }}>
              <Cover emoji={INTERESTS.find(i => i.id === cat)?.emoji || '🎉'} tint={INTERESTS.find(i => i.id === cat)?.tint} height={200} label="etkinlik görseli" />
              <View style={{ padding: 16 }}>
                <Text style={{ fontWeight: '700', fontSize: 20, color: th.text, lineHeight: 25, marginBottom: 6 }}>{title || 'Etkinlik başlığı'}</Text>
                <Text style={{ fontSize: 14, color: th.text2, lineHeight: 20 }}>{note || 'Etkinlik açıklaması...'}</Text>
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 14 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="pinDot" size={13} color={th.primary} />
                    <Text style={{ fontSize: 13, color: th.text2, fontWeight: '600' }}>{venue || 'Mekan'}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="calendar" size={13} color={th.text2} />
                    <Text style={{ fontSize: 13, color: th.text2, fontWeight: '600' }}>{eventDay} · {eventTime}</Text>
                  </View>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
                    <Icon name="users" size={13} color={th.text2} />
                    <Text style={{ fontSize: 13, color: th.text2, fontWeight: '600' }}>Max {max} kişi · {gender}</Text>
                  </View>
                </View>
              </View>
            </View>
          </View>
        )}
      </ScrollView>

      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, paddingHorizontal: 20, paddingBottom: insets.bottom + 16, paddingTop: 12, backgroundColor: th.bg, borderTopWidth: 1, borderTopColor: th.hair, flexDirection: 'row', gap: 12 }}>
        {step > 0 && (
          <TouchableOpacity onPress={() => setStep(s => s - 1)} activeOpacity={0.8}
            style={{ width: 52, height: 54, borderRadius: 16, backgroundColor: th.surface2, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="arrowL" size={22} color={th.text} />
          </TouchableOpacity>
        )}
        <View style={{ flex: 1 }}>
          {step < 3 ? (
            <PrimaryBtn disabled={!canContinue} onPress={() => setStep(s => s + 1)} icon="chevR">Devam et</PrimaryBtn>
          ) : (
            <PrimaryBtn onPress={publish} icon="sparkle">Yayınla</PrimaryBtn>
          )}
        </View>
      </View>
    </View>
  );
}
