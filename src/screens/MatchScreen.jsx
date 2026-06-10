import React, { useRef, useState } from 'react';
import { Animated, Dimensions, PanResponder, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Avatar, Icon, Stars, VerifiedDot } from '../components/ui';
import { CAT, USERS } from '../data';

const { width: SW, height: SH } = Dimensions.get('window');
const PEOPLE = Object.values(USERS).filter(Boolean);

function SwipeCard({ user, onLike, onPass, onViewProfile, isTop, stackIndex, cardHeight }) {
  const th = useTheme();
  const pan = useRef(new Animated.ValueXY()).current;
  const likeOpacity = pan.x.interpolate({ inputRange: [20, 80], outputRange: [0, 1], extrapolate: 'clamp' });
  const passOpacity = pan.x.interpolate({ inputRange: [-80, -20], outputRange: [1, 0], extrapolate: 'clamp' });
  const rotate = pan.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-12deg', '0deg', '12deg'], extrapolate: 'clamp' });

  const SCALE = 1 - stackIndex * 0.04;
  const OFFSET_Y = stackIndex * 12;

  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => isTop,
    onMoveShouldSetPanResponder: () => isTop,
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) > 90) {
        const dir = dx > 0 ? 1 : -1;
        Animated.spring(pan, { toValue: { x: dir * SW * 1.5, y: dir * 60 }, useNativeDriver: false }).start(() => {
          dir > 0 ? onLike(user) : onPass(user);
        });
      } else {
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();
      }
    },
  });

  const shared = user.interests?.slice(0, 3) || [];

  return (
    <Animated.View
      {...responder.panHandlers}
      style={{
        position: 'absolute',
        width: '100%',
        height: cardHeight,
        top: OFFSET_Y,
        transform: isTop
          ? [{ translateX: pan.x }, { translateY: pan.y }, { rotate }]
          : [{ scale: SCALE }],
        zIndex: 10 - stackIndex,
      }}
    >
      <View style={{ flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: `${th.primary}18` }}>
        {/* full-screen avatar */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: `${th.primary}18` }}>
          <Avatar name={user.name} seed={user.seed} size={SH * 0.22} />
          {user.verified && (
            <View style={{ position: 'absolute', top: 18, right: 18, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 12, padding: 7 }}>
              <VerifiedDot size={18} />
            </View>
          )}
        </View>

        {/* bottom gradient overlay with info */}
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.72)']}
          style={{ position: 'absolute', bottom: 0, left: 0, right: 0, padding: 22, paddingBottom: 28 }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 10 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontWeight: '800', fontSize: 28, color: '#fff', letterSpacing: -0.5, marginBottom: 2 }}>
                {user.name.split(' ')[0]}, {user.age}
              </Text>
              <Stars value={user.rating} size={13} color="#fff" />
            </View>
            <TouchableOpacity onPress={() => onViewProfile(user)} activeOpacity={0.8}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="user" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
          {user.bio ? (
            <Text style={{ fontSize: 14, color: 'rgba(255,255,255,0.82)', lineHeight: 20, marginBottom: 10 }} numberOfLines={2}>
              {user.bio}
            </Text>
          ) : null}
          <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap' }}>
            {shared.map(id => {
              const cat = CAT[id];
              if (!cat) return null;
              return (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}>
                  <Text style={{ fontSize: 12 }}>{cat.emoji}</Text>
                  <Text style={{ fontSize: 11.5, fontWeight: '600', color: '#fff' }}>{cat.label.split(' ')[0]}</Text>
                </View>
              );
            })}
          </View>
        </LinearGradient>

        {/* EVET / GEÇTİM overlays */}
        <Animated.View style={{ position: 'absolute', top: 48, left: 22, opacity: likeOpacity, transform: [{ rotate: '-20deg' }] }}>
          <View style={{ borderWidth: 3.5, borderColor: '#22C55E', borderRadius: 10, paddingVertical: 5, paddingHorizontal: 16 }}>
            <Text style={{ color: '#22C55E', fontWeight: '900', fontSize: 28, letterSpacing: 1 }}>EVET ❤️</Text>
          </View>
        </Animated.View>
        <Animated.View style={{ position: 'absolute', top: 48, right: 22, opacity: passOpacity, transform: [{ rotate: '20deg' }] }}>
          <View style={{ borderWidth: 3.5, borderColor: '#E5484D', borderRadius: 10, paddingVertical: 5, paddingHorizontal: 16 }}>
            <Text style={{ color: '#E5484D', fontWeight: '900', fontSize: 28, letterSpacing: 1 }}>GEÇTİM 💨</Text>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

export default function MatchScreen({ onOpenProfile }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [deck, setDeck] = useState([...PEOPLE]);
  const [matches, setMatches] = useState([]);

  const handleLike = (user) => {
    setMatches(prev => [user, ...prev]);
    setDeck(prev => prev.filter(u => u !== user));
  };

  const handlePass = (user) => {
    setDeck(prev => prev.filter(u => u !== user));
  };

  const reset = () => { setDeck([...PEOPLE]); setMatches([]); };

  // Tab bar is ~74px tall (paddingTop 10 + button 56 + paddingBottom 8) + insets.bottom
  const TAB_BAR_H = 74 + insets.bottom;
  const BTN_AREA = 88; // action buttons row height
  const BTN_BOTTOM = TAB_BAR_H + 12; // buttons float above the tab bar
  const CARD_H = SH - insets.top - TAB_BAR_H - BTN_AREA - 12;

  return (
    <View style={{ flex: 1, backgroundColor: '#0a0a0a' }}>
      {deck.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40, backgroundColor: th.bg }}>
          <Text style={{ fontSize: 52, marginBottom: 18 }}>✨</Text>
          <Text style={{ fontWeight: '800', fontSize: 22, color: th.text, textAlign: 'center', marginBottom: 10 }}>Tüm profilleri gördün!</Text>
          <Text style={{ fontSize: 15.5, color: th.text2, textAlign: 'center', marginBottom: 28, lineHeight: 23 }}>
            {matches.length} kişiyle eşleştin.{'\n'}Onlara mesaj gönderebilirsin.
          </Text>
          {matches.length > 0 && (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 4, marginBottom: 24 }}>
              {matches.map((u, i) => (
                <TouchableOpacity key={i} onPress={() => onOpenProfile?.(u)} activeOpacity={0.85} style={{ alignItems: 'center', gap: 6 }}>
                  <Avatar name={u.name} seed={u.seed} size={52} />
                  <Text style={{ fontSize: 12, fontWeight: '600', color: th.text2 }}>{u.name.split(' ')[0]}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          )}
          <TouchableOpacity onPress={reset} activeOpacity={0.85}
            style={{ height: 54, paddingHorizontal: 36, borderRadius: 18, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Yeniden başla</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={{ flex: 1 }}>
          {/* Card stack — fills almost full screen */}
          <View style={{ position: 'absolute', top: insets.top + 4, left: 12, right: 12, height: CARD_H }}>
            {deck.slice(0, 3).map((user, i) => (
              <SwipeCard
                key={user.key || user.name}
                user={user}
                onLike={handleLike}
                onPass={handlePass}
                onViewProfile={u => onOpenProfile?.(u)}
                isTop={i === 0}
                stackIndex={i}
                cardHeight={CARD_H - (i * 12)}
              />
            ))}
          </View>

          {/* Header overlay — floating on top of card */}
          <View style={{ position: 'absolute', top: 0, left: 0, right: 0, paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <Text style={{ fontWeight: '800', fontSize: 26, color: '#fff', letterSpacing: -1, textShadowColor: 'rgba(0,0,0,0.4)', textShadowRadius: 8 }}>Eşleş</Text>
            {matches.length > 0 && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: 'rgba(229,72,77,0.85)', borderRadius: 999, paddingVertical: 5, paddingHorizontal: 11 }}>
                <Icon name="heart" size={13} color="#fff" fill="#fff" />
                <Text style={{ fontWeight: '700', fontSize: 13, color: '#fff' }}>{matches.length}</Text>
              </View>
            )}
          </View>

          {/* Action buttons — float above tab bar */}
          <View style={{ position: 'absolute', bottom: BTN_BOTTOM, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 22 }}>
            <TouchableOpacity onPress={() => deck[0] && handlePass(deck[0])} activeOpacity={0.8}
              style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1.5, borderColor: '#E5484D', alignItems: 'center', justifyContent: 'center', shadowColor: '#E5484D', shadowOpacity: 0.25, shadowRadius: 12, elevation: 6 }}>
              <Icon name="x" size={26} color="#E5484D" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deck[0] && handleLike(deck[0])} activeOpacity={0.8}
              style={{ width: 72, height: 72, borderRadius: 36, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center', shadowColor: '#22C55E', shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 }}>
              <Icon name="heart" size={30} color="#fff" fill="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deck[0] && onOpenProfile?.(deck[0])} activeOpacity={0.8}
              style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(255,255,255,0.92)', borderWidth: 1.5, borderColor: th.primary, alignItems: 'center', justifyContent: 'center', shadowColor: th.primary, shadowOpacity: 0.25, shadowRadius: 12, elevation: 6 }}>
              <Icon name="user" size={24} color={th.primary} />
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}
