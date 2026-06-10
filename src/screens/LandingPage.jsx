import React from 'react';
import { Linking, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { ThemeContext } from '../ThemeContext';
import { Icon, Logo } from '../components/ui';
import { LANGUAGES, useI18n } from '../i18n';

export default function LandingPage() {
  const th = React.useContext(ThemeContext);
  const { language, setLanguage, t } = useI18n();
  const openMail = () => Linking.openURL('mailto:merhaba@yanimda.app?subject=Yanımda erken erişim');

  const button = (label, { icon, primary = false, dark = false, onPress } = {}) => (
    (() => {
      const mutedButton = dark ? 'rgba(255,255,255,0.1)' : th.surface;
      const mutedBorder = dark ? 'rgba(255,255,255,0.18)' : th.hairStrong;
      const lightText = primary || dark;
      return (
        <TouchableOpacity
          onPress={onPress}
          activeOpacity={0.86}
          style={{
            minHeight: 50,
            paddingHorizontal: 22,
            borderRadius: 999,
            backgroundColor: primary ? th.primary : mutedButton,
            borderWidth: 1,
            borderColor: primary ? th.primary : mutedBorder,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
          }}
        >
          {icon ? <Icon name={icon} size={18} color={lightText ? '#fff' : th.text} /> : null}
          <Text style={{ color: lightText ? '#fff' : th.text, fontWeight: '800', fontSize: 15 }}>{label}</Text>
        </TouchableOpacity>
      );
    })()
  );

  const bubble = (text, align = 'flex-start', color = '#fff') => (
    <View style={{ alignSelf: align, backgroundColor: color, borderRadius: 22, paddingVertical: 12, paddingHorizontal: 16, maxWidth: 300, marginBottom: 12, shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 14 }}>
      <Text style={{ color: th.text, fontSize: 15.5, lineHeight: 22, fontWeight: '700' }}>{text}</Text>
    </View>
  );

  const section = (eyebrow, title, text, icon, reverse = false) => (
    <View style={{ flexDirection: reverse ? 'row-reverse' : 'row', flexWrap: 'wrap', alignItems: 'center', gap: 42, marginBottom: 82 }}>
      <View style={{ flex: 1, minWidth: 300 }}>
        <Text style={{ color: th.primaryText, fontSize: 13, fontWeight: '900', letterSpacing: 1.1, textTransform: 'uppercase', marginBottom: 10 }}>{eyebrow}</Text>
        <Text style={{ color: th.text, fontSize: 40, lineHeight: 46, fontWeight: '900', letterSpacing: -1.2 }}>{title}</Text>
        <Text style={{ color: th.text2, fontSize: 17, lineHeight: 27, marginTop: 14 }}>{text}</Text>
      </View>
      <View style={{ flex: 1, minWidth: 280, borderRadius: 34, backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, padding: 28, minHeight: 250, justifyContent: 'center' }}>
        <View style={{ width: 72, height: 72, borderRadius: 26, backgroundColor: th.primarySoft, alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
          <Icon name={icon} size={34} color={th.primaryText} />
        </View>
        {bubble(text.split('.')[0] || title, 'flex-start', th.surface2)}
        {bubble(title, 'flex-end', '#fff')}
      </View>
    </View>
  );

  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#FBF3E8' }} contentContainerStyle={{ paddingBottom: 0 }}>
      <View style={{ maxWidth: 1180, width: '100%', alignSelf: 'center', paddingHorizontal: 24, paddingTop: 22 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 18 }}>
          <Logo size={34} />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'flex-end', alignItems: 'center' }}>
            {LANGUAGES.map(item => (
              <TouchableOpacity
                key={item.code}
                onPress={() => setLanguage(item.code)}
                activeOpacity={0.85}
                style={{ height: 40, paddingHorizontal: 13, borderRadius: 999, backgroundColor: item.code === language ? th.text : 'transparent', borderWidth: 1, borderColor: item.code === language ? th.text : th.hairStrong, alignItems: 'center', justifyContent: 'center' }}
              >
                <Text style={{ color: item.code === language ? '#fff' : th.text2, fontSize: 13, fontWeight: '900' }}>{item.code.toUpperCase()}</Text>
              </TouchableOpacity>
            ))}
            {button(t('landing.earlyAccess'), { icon: 'send', primary: true, onPress: openMail })}
          </View>
        </View>

        <LinearGradient colors={['#FFE8D8', '#FFF7EF']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 34, padding: 28, minHeight: 620, overflow: 'hidden', marginBottom: 88 }}>
          <View style={{ position: 'absolute', top: -120, right: -90, width: 340, height: 340, borderRadius: 170, backgroundColor: 'rgba(255,107,53,0.18)' }} />
          <View style={{ position: 'absolute', bottom: -140, left: -90, width: 320, height: 320, borderRadius: 160, backgroundColor: 'rgba(255,94,126,0.12)' }} />

          <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 44 }}>
            <View style={{ flex: 1, minWidth: 320, maxWidth: 610 }}>
              <Text style={{ color: th.primaryText, fontSize: 14, fontWeight: '900', letterSpacing: 1.1, textTransform: 'uppercase' }}>{t('landing.badge')}</Text>
              <Text style={{ color: th.text, fontSize: 64, lineHeight: 68, fontWeight: '900', letterSpacing: -2.6, marginTop: 20 }}>{t('landing.heroTitle')}</Text>
              <Text style={{ color: th.text2, fontSize: 20, lineHeight: 31, marginTop: 20 }}>{t('landing.heroText')}</Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 30 }}>
                {button(t('landing.requestAccess'), { icon: 'sparkle', primary: true, onPress: openMail })}
                {button(t('landing.openApp'), { icon: 'compass', onPress: () => Linking.openURL('/') })}
              </View>
            </View>

            <View style={{ flex: 1, minWidth: 300 }}>
              {bubble('Bu akşam tiyatroya giden var mı? 🎭', 'flex-start', '#fff')}
              {bubble('Ben Kadıköy tarafındayım, grup kurabiliriz.', 'flex-end', '#DCF8C6')}
              {bubble('Harika, güvenlik merkezinden profilleri de kontrol ederiz.', 'flex-start', '#fff')}
              <View style={{ alignSelf: 'center', marginTop: 18, borderRadius: 26, backgroundColor: th.text, padding: 22, width: 280 }}>
                <Text style={{ color: '#fff', fontSize: 13, fontWeight: '900', letterSpacing: 1, textTransform: 'uppercase' }}>Yanımda</Text>
                <Text style={{ color: '#fff', fontSize: 28, lineHeight: 33, fontWeight: '900', marginTop: 10 }}>Etkinliğe yalnız gitme.</Text>
                <Text style={{ color: 'rgba(255,255,255,0.72)', fontSize: 14.5, lineHeight: 22, marginTop: 10 }}>Yakındaki planları keşfet, küçük gruplarla buluş.</Text>
              </View>
            </View>
          </View>
        </LinearGradient>

        {section(t('landing.productEyebrow'), t('landing.productTitle'), t('landing.productText'), 'compass')}
        {section(t('safety.title'), t('safety.heading'), t('safety.body'), 'shield', true)}
        {section(t('tabs.chats'), t('landing.ctaTitle'), t('landing.ctaText'), 'chat')}
      </View>

      <View style={{ backgroundColor: '#17120E', marginTop: 12 }}>
        <View style={{ maxWidth: 1180, width: '100%', alignSelf: 'center', paddingHorizontal: 24, paddingVertical: 44 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 28, justifyContent: 'space-between' }}>
            <View style={{ minWidth: 220 }}>
              <Logo size={34} color="#fff" />
              <View style={{ marginTop: 22 }}>
                {button(t('landing.contact'), { icon: 'send', dark: true, onPress: openMail })}
              </View>
            </View>
            {[
              ['Ürün', t('landing.openApp'), t('landing.exploreFeatures'), t('safety.title')],
              ['Kaynaklar', 'Gizlilik', 'Koşullar', 'Topluluk Kuralları'],
              ['Platformlar', 'iOS', 'Android', 'Web'],
            ].map(group => (
              <View key={group[0]} style={{ minWidth: 160, gap: 10 }}>
                <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, fontWeight: '900', textTransform: 'uppercase', letterSpacing: 1 }}>{group[0]}</Text>
                {group.slice(1).map(item => (
                  <Text key={item} style={{ color: '#fff', fontSize: 15, fontWeight: '700' }}>{item}</Text>
                ))}
              </View>
            ))}
          </View>
          <Text style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12.5, marginTop: 36 }}>2026 © Yanımda</Text>
        </View>
      </View>
    </ScrollView>
  );
}
