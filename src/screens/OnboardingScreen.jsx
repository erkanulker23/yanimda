import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Logo, PrimaryBtn, VerifiedDot, Icon } from '../components/ui';
import { INTERESTS } from '../data';
import * as ImagePicker from 'expo-image-picker';
import {
  signInWithGoogle,
  signInWithApple,
  sendPhoneOTP,
  confirmPhoneOTP,
} from '../services/auth';

const { width } = Dimensions.get('window');

const COUNTRIES = [
  { flag: '🇹🇷', name: 'Türkiye', code: '+90' },
  { flag: '🇩🇪', name: 'Almanya', code: '+49' },
  { flag: '🇳🇱', name: 'Hollanda', code: '+31' },
  { flag: '🇦🇹', name: 'Avusturya', code: '+43' },
  { flag: '🇧🇪', name: 'Belçika', code: '+32' },
  { flag: '🇫🇷', name: 'Fransa', code: '+33' },
  { flag: '🇬🇧', name: 'İngiltere', code: '+44' },
  { flag: '🇺🇸', name: 'ABD', code: '+1' },
  { flag: '🇦🇪', name: 'BAE', code: '+971' },
  { flag: '🇸🇦', name: 'S. Arabistan', code: '+966' },
];

function ProgressDots({ step, total }) {
  const th = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: 7, alignItems: 'center' }}>
      {Array.from({ length: total }).map((_, i) => (
        <View
          key={i}
          style={{
            height: 6,
            borderRadius: 999,
            width: i === step ? 24 : 6,
            backgroundColor: i <= step ? th.primary : th.hairStrong,
          }}
        />
      ))}
    </View>
  );
}

function StepHeader({ title, sub, onBack, step }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={{ paddingTop: insets.top + 16, paddingHorizontal: 24 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 26 }}>
        <TouchableOpacity
          onPress={onBack}
          activeOpacity={0.8}
          style={{
            width: 40, height: 40, borderRadius: 12,
            backgroundColor: th.surface2,
            alignItems: 'center', justifyContent: 'center',
          }}>
          <Icon name="arrowL" size={20} color={th.text} />
        </TouchableOpacity>
        <ProgressDots step={step - 1} total={3} />
      </View>
      <Text style={{ fontWeight: '700', fontSize: 27, color: th.text, letterSpacing: -0.5, lineHeight: 32, marginBottom: 9 }}>
        {title}
      </Text>
      {sub ? (
        <Text style={{ fontSize: 15.5, color: th.text2, lineHeight: 22 }}>{sub}</Text>
      ) : null}
    </View>
  );
}

function CountryPickerModal({ visible, onClose, onSelect }) {
  const th = useTheme();
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={{ backgroundColor: th.bg, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingBottom: 40 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 20 }}>
            <Text style={{ fontSize: 18, fontWeight: '800', color: th.text }}>Ülke Seç</Text>
            <TouchableOpacity onPress={onClose}>
              <Icon name="x" size={22} color={th.text2} />
            </TouchableOpacity>
          </View>
          {COUNTRIES.map(c => (
            <TouchableOpacity
              key={c.code}
              onPress={() => { onSelect(c); onClose(); }}
              activeOpacity={0.85}
              style={{
                flexDirection: 'row', alignItems: 'center', gap: 14,
                paddingHorizontal: 20, paddingVertical: 14,
                borderBottomWidth: 1, borderBottomColor: th.hair,
              }}>
              <Text style={{ fontSize: 26 }}>{c.flag}</Text>
              <Text style={{ flex: 1, fontSize: 16, color: th.text, fontWeight: '600' }}>{c.name}</Text>
              <Text style={{ fontSize: 16, color: th.text2, fontWeight: '700' }}>{c.code}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
}

function SocialButton({ icon, label, onPress, loading, style }) {
  const th = useTheme();
  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.82}
      disabled={loading}
      style={[{
        height: 56, borderRadius: 16, borderWidth: 1.5,
        borderColor: th.hair, backgroundColor: th.surface,
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10,
      }, style]}>
      {loading
        ? <ActivityIndicator color={th.text2} />
        : (
          <>
            <Text style={{ fontSize: 22 }}>{icon}</Text>
            <Text style={{ fontSize: 16, fontWeight: '700', color: th.text }}>{label}</Text>
          </>
        )}
    </TouchableOpacity>
  );
}

export default function OnboardingScreen({ onDone }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState(0);
  const [authLoading, setAuthLoading] = useState(null); // 'google' | 'apple' | null
  const [authError, setAuthError] = useState('');

  // Phone auth state
  const [country, setCountry] = useState(COUNTRIES[0]);
  const [showCountry, setShowCountry] = useState(false);
  const [phone, setPhone] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const otpRefs = [
    useRef(null), useRef(null), useRef(null),
    useRef(null), useRef(null), useRef(null),
  ];

  // Step 2 — interests
  const [picked, setPicked] = useState(['konser', 'sergi']);
  const togglePick = (id) =>
    setPicked(p => (p.includes(id) ? p.filter(x => x !== id) : [...p, id]));

  // Step 3 — profile
  const [name, setName] = useState('');
  const [city, setCity] = useState('İstanbul');
  const [area, setArea] = useState('Kadıköy');
  const [bio, setBio] = useState('');
  const [photoUri, setPhotoUri] = useState(null);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    setAuthLoading('google');
    try {
      await signInWithGoogle();
      setStep(2);
    } catch (e) {
      if (e.code !== 'SIGN_IN_CANCELLED') {
        setAuthError('Google ile giriş başarısız. Tekrar dene.');
      }
    } finally {
      setAuthLoading(null);
    }
  };

  const handleAppleSignIn = async () => {
    setAuthError('');
    setAuthLoading('apple');
    try {
      await signInWithApple();
      setStep(2);
    } catch (e) {
      if (e.code !== 'ERR_REQUEST_CANCELED') {
        setAuthError('Apple ile giriş başarısız. Tekrar dene.');
      }
    } finally {
      setAuthLoading(null);
    }
  };

  const handleSendOTP = async () => {
    setAuthError('');
    setOtpLoading(true);
    try {
      const fullPhone = `${country.code}${phone.replace(/\D/g, '')}`;
      const conf = await sendPhoneOTP(fullPhone);
      setConfirmation(conf);
      setOtpSent(true);
    } catch (e) {
      setAuthError('SMS gönderilemedi — Firebase henüz kurulmadı.');
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    const code = otp.join('');
    if (code.length < 6 || !confirmation) return;
    setOtpLoading(true);
    setAuthError('');
    try {
      await confirmPhoneOTP(confirmation, code);
      setStep(2);
    } catch (e) {
      setAuthError('Kod yanlış veya süresi dolmuş. Tekrar dene.');
      setOtp(['', '', '', '', '', '']);
      otpRefs[0].current?.focus();
    } finally {
      setOtpLoading(false);
    }
  };

  const handleOtpChange = (val, idx) => {
    const digit = val.replace(/\D/g, '').slice(-1);
    const next = [...otp];
    next[idx] = digit;
    setOtp(next);
    if (digit && idx < 5) {
      otpRefs[idx + 1].current?.focus();
    }
    if (next.every(d => d) && idx === 5) {
      setTimeout(() => handleVerifyOTP(), 200);
    }
  };

  const handleOtpKeyPress = (e, idx) => {
    if (e.nativeEvent.key === 'Backspace' && !otp[idx] && idx > 0) {
      otpRefs[idx - 1].current?.focus();
    }
  };

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') return;
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
    });
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  };

  // ── Welcome ────────────────────────────────────────────────────────
  if (step === 0) {
    const heroRows = [
      [{ e: '🎭', l: 'Tiyatro' }, { e: '🎵', l: 'Konser' }, { e: '🖼️', l: 'Sergi' }],
      [{ e: '⛺', l: 'Kamp' }, { e: '🎬', l: 'Sinema' }, { e: '🏃', l: 'Spor' }],
      [{ e: '🍕', l: 'Yemek' }, { e: '🎨', l: 'Atölye' }, { e: '📚', l: 'Kitap' }],
    ];
    return (
      <View style={{ flex: 1, backgroundColor: th.bg }}>
        {/* Hero mosaic */}
        <LinearGradient
          colors={['#FF6B35', '#FF9A6C', '#FFD4B8']}
          style={{ paddingTop: insets.top + 28, paddingBottom: 32, gap: 12 }}
        >
          {heroRows.map((row, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'center', gap: 10, marginLeft: i === 1 ? 24 : i === 2 ? -16 : 0 }}>
              {row.map(({ e, l }) => (
                <View key={l} style={{
                  flexDirection: 'row', alignItems: 'center', gap: 6,
                  backgroundColor: 'rgba(255,255,255,0.22)',
                  borderWidth: 1, borderColor: 'rgba(255,255,255,0.38)',
                  paddingHorizontal: 14, paddingVertical: 10, borderRadius: 999,
                }}>
                  <Text style={{ fontSize: 17 }}>{e}</Text>
                  <Text style={{ color: '#fff', fontWeight: '600', fontSize: 14 }}>{l}</Text>
                </View>
              ))}
            </View>
          ))}
        </LinearGradient>

        <View style={{ paddingHorizontal: 24, paddingTop: 28 }}>
          <Logo size={44} />
          <Text style={{ fontWeight: '700', fontSize: 32, color: th.text, marginTop: 18, letterSpacing: -0.8, lineHeight: 40 }}>
            Yalnız gitme.{'\n'}Yanında{' '}
            <Text style={{ color: th.primary }}>biri</Text>
            {' '}olsun.
          </Text>
          <Text style={{ fontSize: 16, lineHeight: 24, color: th.text2, marginTop: 12 }}>
            Aynı gün müsait, aynı ilgiyi paylaşan insanlarla buluş.
          </Text>
        </View>

        <View style={{ paddingHorizontal: 24, paddingBottom: insets.bottom + 28, gap: 12 }}>
          {authError ? (
            <View style={{ backgroundColor: 'rgba(229,72,77,0.1)', borderRadius: 12, padding: 12, marginBottom: 4 }}>
              <Text style={{ color: '#E5484D', fontSize: 14, fontWeight: '600', textAlign: 'center' }}>{authError}</Text>
            </View>
          ) : null}

          <SocialButton
            icon="🇬"
            label="Google ile devam et"
            onPress={handleGoogleSignIn}
            loading={authLoading === 'google'}
          />

          {Platform.OS === 'ios' && (
            <TouchableOpacity onPress={handleAppleSignIn} activeOpacity={0.82} disabled={authLoading === 'apple'}
              style={{ height: 56, borderRadius: 16, backgroundColor: '#000', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 }}>
              {authLoading === 'apple'
                ? <ActivityIndicator color="#fff" />
                : <><Text style={{ fontSize: 20 }}>🍎</Text><Text style={{ fontSize: 16, fontWeight: '700', color: '#fff' }}>Apple ile devam et</Text></>}
            </TouchableOpacity>
          )}

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 2 }}>
            <View style={{ flex: 1, height: 1, backgroundColor: th.hair }} />
            <Text style={{ color: th.text3, fontSize: 13, fontWeight: '600' }}>veya</Text>
            <View style={{ flex: 1, height: 1, backgroundColor: th.hair }} />
          </View>

          <PrimaryBtn icon="user" onPress={() => setStep(1)}>
            Telefon numaranla devam et
          </PrimaryBtn>

        </View>
      </View>
    );
  }

  // ── Phone + OTP ────────────────────────────────────────────────────
  if (step === 1) {
    const phoneValid = phone.replace(/\D/g, '').length >= 7;
    return (
      <View style={{ flex: 1, backgroundColor: th.bg }}>
        <CountryPickerModal
          visible={showCountry}
          onClose={() => setShowCountry(false)}
          onSelect={setCountry}
        />
        <StepHeader
          title="Numaranı doğrulayalım"
          sub="Güvenlik için telefon doğrulaması zorunlu. Numaran profilinde gösterilmez."
          onBack={() => { setStep(0); setOtpSent(false); setConfirmation(null); setOtp(['', '', '', '', '', '']); setAuthError(''); }}
          step={1}
        />
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}>
          <ScrollView
            contentContainerStyle={{ padding: 24, paddingTop: 30 }}
            keyboardShouldPersistTaps="handled">

            {authError ? (
              <View style={{ marginBottom: 16 }}>
                <View style={{ backgroundColor: 'rgba(229,72,77,0.1)', borderRadius: 12, padding: 12, marginBottom: 8 }}>
                  <Text style={{ color: '#E5484D', fontSize: 14, fontWeight: '600', textAlign: 'center' }}>{authError}</Text>
                </View>
                <TouchableOpacity onPress={() => setStep(2)} activeOpacity={0.8}
                  style={{ height: 44, borderRadius: 12, borderWidth: 1, borderColor: th.hair, alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 14, color: th.text2 }}>Test için Firebase'i atla →</Text>
                </TouchableOpacity>
              </View>
            ) : null}

            <Text style={{ fontSize: 13.5, fontWeight: '700', color: th.text2, marginBottom: 8 }}>
              Telefon numarası
            </Text>
            <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
              <TouchableOpacity
                onPress={() => setShowCountry(true)}
                activeOpacity={0.85}
                style={{
                  flexDirection: 'row', alignItems: 'center', gap: 6,
                  backgroundColor: th.surfaceInput, borderRadius: 14,
                  paddingHorizontal: 14, height: 56,
                  borderWidth: 1.5, borderColor: th.hair,
                }}>
                <Text style={{ fontSize: 22 }}>{country.flag}</Text>
                <Text style={{ fontSize: 15, fontWeight: '700', color: th.text }}>{country.code}</Text>
                <Icon name="chevD" size={14} color={th.text3} />
              </TouchableOpacity>
              <View style={{
                flex: 1, backgroundColor: th.surfaceInput, borderRadius: 14,
                paddingHorizontal: 16, height: 56, justifyContent: 'center',
                borderWidth: 1.5, borderColor: th.hair,
              }}>
                <TextInput
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="5XX XXX XX XX"
                  placeholderTextColor={th.text3}
                  keyboardType="phone-pad"
                  style={{ fontSize: 16, color: th.text, fontWeight: '600' }}
                  autoFocus
                  editable={!otpSent}
                />
              </View>
            </View>

            {!otpSent ? (
              <PrimaryBtn
                icon="send"
                onPress={handleSendOTP}
                disabled={!phoneValid || otpLoading}>
                {otpLoading ? 'Gönderiliyor…' : 'Doğrulama kodu gönder'}
              </PrimaryBtn>
            ) : (
              <View>
                <Text style={{ fontSize: 13.5, fontWeight: '700', color: th.text2, marginBottom: 12 }}>
                  {country.code} {phone} numarasına gönderilen 6 haneli kod
                </Text>
                <View style={{ flexDirection: 'row', gap: 8, marginBottom: 20 }}>
                  {otp.map((d, i) => (
                    <TextInput
                      key={i}
                      ref={otpRefs[i]}
                      value={d}
                      onChangeText={val => handleOtpChange(val, i)}
                      onKeyPress={e => handleOtpKeyPress(e, i)}
                      keyboardType="number-pad"
                      maxLength={1}
                      selectTextOnFocus
                      editable={!otpLoading}
                      style={{
                        flex: 1, height: 64, borderRadius: 16,
                        textAlign: 'center', fontSize: 26, fontWeight: '800',
                        color: th.text, backgroundColor: th.surfaceInput,
                        borderWidth: 2, borderColor: d ? th.primary : th.hair,
                      }}
                    />
                  ))}
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6, marginBottom: 22 }}>
                  <Text style={{ fontSize: 13.5, color: th.text3 }}>Kodu almadın mı?</Text>
                  <TouchableOpacity
                    onPress={() => {
                      setOtp(['', '', '', '', '', '']);
                      setOtpSent(false);
                      setConfirmation(null);
                      setAuthError('');
                    }}
                    activeOpacity={0.8}>
                    <Text style={{ fontSize: 13.5, color: th.primary, fontWeight: '700' }}>Tekrar gönder</Text>
                  </TouchableOpacity>
                </View>
                <PrimaryBtn
                  icon="check"
                  onPress={handleVerifyOTP}
                  disabled={!otp.every(d => d) || otpLoading}>
                  {otpLoading ? 'Doğrulanıyor…' : 'Doğrula ve devam et'}
                </PrimaryBtn>
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    );
  }

  // ── Interests ──────────────────────────────────────────────────────
  if (step === 2) {
    return (
      <View style={{ flex: 1, backgroundColor: th.bg }}>
        <StepHeader
          title="Neleri seversin?"
          sub="En az 3 ilgi alanı seç. Sana en uygun grupları bunlara göre göstereceğiz."
          onBack={() => setStep(1)}
          step={2}
        />
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 22, paddingBottom: 120 }}
          showsVerticalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 11 }}>
            {INTERESTS.map(it => {
              const on = picked.includes(it.id);
              return (
                <TouchableOpacity
                  key={it.id}
                  onPress={() => togglePick(it.id)}
                  activeOpacity={0.8}
                  style={{
                    width: (width - 48 - 11) / 2,
                    padding: 16, borderRadius: 18,
                    backgroundColor: on ? th.primarySoft : th.surface,
                    borderWidth: 2, borderColor: on ? th.primary : th.hair,
                    minHeight: 92, justifyContent: 'space-between',
                  }}>
                  <Text style={{ fontSize: 30 }}>{it.emoji}</Text>
                  <Text style={{ fontSize: 14.5, fontWeight: '700', color: on ? th.primaryText : th.text, lineHeight: 18 }}>
                    {it.label}
                  </Text>
                  {on && (
                    <View style={{ position: 'absolute', top: 12, right: 12 }}>
                      <VerifiedDot size={20} />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
        <View style={{
          paddingHorizontal: 24, paddingBottom: insets.bottom + 16,
          paddingTop: 12, backgroundColor: th.bg,
          borderTopWidth: 1, borderTopColor: th.hair,
        }}>
          <PrimaryBtn disabled={picked.length < 3} onPress={() => setStep(3)}>
            {picked.length < 3
              ? `${3 - picked.length} seçim daha gerekli`
              : `Devam et · ${picked.length} seçildi`}
          </PrimaryBtn>
        </View>
      </View>
    );
  }

  // ── Profile Setup ──────────────────────────────────────────────────
  const inp = {
    backgroundColor: th.surfaceInput, borderRadius: 14,
    paddingHorizontal: 16, height: 54,
    borderWidth: 1.5, borderColor: th.hair,
    fontSize: 16, color: th.text, fontWeight: '600', marginBottom: 16,
  };

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      <StepHeader
        title="Kendini tanıt"
        sub="Kısa bir tanıtım güven oluşturur — herkes seni daha rahat gruba alır."
        onBack={() => setStep(2)}
        step={3}
      />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingTop: 24, paddingBottom: 120 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>

          <View style={{ alignItems: 'center', marginBottom: 28 }}>
            <TouchableOpacity onPress={pickPhoto} activeOpacity={0.8}>
              <View style={{
                width: 104, height: 104, borderRadius: 52,
                backgroundColor: photoUri ? 'transparent' : th.surface2,
                borderWidth: 2, borderColor: th.hairStrong,
                borderStyle: photoUri ? 'solid' : 'dashed',
                alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
              }}>
                <Icon name="camera" size={34} color={th.text3} />
              </View>
              <View style={{
                position: 'absolute', bottom: 2, right: 2,
                width: 34, height: 34, borderRadius: 17,
                backgroundColor: th.primary,
                alignItems: 'center', justifyContent: 'center',
                borderWidth: 3, borderColor: th.bg,
              }}>
                <Icon name="plus" size={18} color="#fff" stroke={2.6} />
              </View>
            </TouchableOpacity>
            <Text style={{ fontSize: 12.5, color: th.text3, marginTop: 10 }}>
              Fotoğraf ekle (isteğe bağlı)
            </Text>
          </View>

          <Text style={{ fontSize: 13.5, fontWeight: '700', color: th.text2, marginBottom: 8 }}>Adın</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Adın ve soyadın"
            placeholderTextColor={th.text3}
            style={inp}
          />

          <Text style={{ fontSize: 13.5, fontWeight: '700', color: th.text2, marginBottom: 8 }}>Şehir</Text>
          <TextInput
            value={city}
            onChangeText={setCity}
            placeholder="İstanbul"
            placeholderTextColor={th.text3}
            style={inp}
          />

          <Text style={{ fontSize: 13.5, fontWeight: '700', color: th.text2, marginBottom: 8 }}>Semt</Text>
          <TextInput
            value={area}
            onChangeText={setArea}
            placeholder="Kadıköy, Beşiktaş…"
            placeholderTextColor={th.text3}
            style={inp}
          />

          <Text style={{ fontSize: 13.5, fontWeight: '700', color: th.text2, marginBottom: 8 }}>
            Kendini tanıt{' '}
            <Text style={{ color: th.text3, fontWeight: '500' }}>(maks. 150)</Text>
          </Text>
          <TextInput
            value={bio}
            onChangeText={t => setBio(t.slice(0, 150))}
            placeholder="Konser bağımlısı, hafta sonları kaçamak sevenler için buradayım…"
            placeholderTextColor={th.text3}
            multiline
            numberOfLines={3}
            style={[inp, { height: 100, paddingTop: 14, textAlignVertical: 'top' }]}
          />
          <Text style={{ fontSize: 12, color: th.text3, marginTop: -10, marginBottom: 16 }}>
            {bio.length} / 150
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
      <View style={{
        paddingHorizontal: 24, paddingBottom: insets.bottom + 16,
        paddingTop: 12, backgroundColor: th.bg,
        borderTopWidth: 1, borderTopColor: th.hair,
      }}>
        <PrimaryBtn icon="sparkle" disabled={!name.trim()} onPress={onDone}>
          Yanımda'ya başla
        </PrimaryBtn>
      </View>
    </View>
  );
}
