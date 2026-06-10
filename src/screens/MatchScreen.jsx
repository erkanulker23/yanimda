import React, { useRef, useState } from 'react';
import { Animated, Dimensions, PanResponder, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Avatar, Icon, Stars, VerifiedDot } from '../components/ui';
import { CAT, USERS } from '../data';

const { width: SW, height: SH } = Dimensions.get('window');
const PEOPLE = Object.values(USERS).filter(Boolean);

function SwipeCard({ user, onLike, onPass, onViewProfile, isTop, stackIndex }) {
  const th = useTheme();
  const pan = useRef(new Animated.ValueXY()).current;
  const likeOpacity = pan.x.interpolate({ inputRange: [20, 80], outputRange: [0, 1], extrapolate: 'clamp' });
  const passOpacity = pan.x.interpolate({ inputRange: [-80, -20], outputRange: [1, 0], extrapolate: 'clamp' });
  const rotate = pan.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-14deg', '0deg', '14deg'], extrapolate: 'clamp' });

  const SCALE = 1 - stackIndex * 0.05;
  const OFFSET_Y = stackIndex * 14;

  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => isTop,
    onMoveShouldSetPanResponder: () => isTop,
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) > 90) {
        const dir = dx > 0 ? 1 : -1;
        Animated.spring(pan, { toValue: { x: dir * SW * 1.5, y: dir * 80 }, useNativeDriver: false }).start(() => {
          dir > 0 ? onLike(user) : onPass(user);
        });
      } else {
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();
      }
    },
  });

  const shared = user.interests?.slice(0, 3) || ['konser', 'sergi'];

  return (
    <Animated.View
      {...responder.panHandlers}
      style={{
        position: 'absolute',
        width: '100%',
        top: OFFSET_Y,
        transform: isTop
          ? [{ translateX: pan.x }, { translateY: pan.y }, { rotate }]
          : [{ scale: SCALE }],
        zIndex: 10 - stackIndex,
      }}
    >
      <View style={{ borderRadius: 26, overflow: 'hidden', backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 24, elevation: 8 }}>
        {/* Full avatar section */}
        <View style={{ height: SH * 0.54, backgroundColor: `${th.primary}22`, alignItems: 'center', justifyContent: 'center' }}>
          <Avatar name={user.name} seed={user.seed} size={SH * 0.18} />
          {user.verified && (
            <View style={{ position: 'absolute', top: 16, right: 16, backgroundColor: 'rgba(255,255,255,0.92)', borderRadius: 12, padding: 7 }}>
              <VerifiedDot size={18} />
            </View>
          )}
        </View>

        {/* Like / Pass overlays */}
        <Animated.View style={{ position: 'absolute', top: 40, left: 22, opacity: likeOpacity, transform: [{ rotate: '-20deg' }] }}>
          <View style={{ borderWidth: 3.5, borderColor: '#22C55E', borderRadius: 10, paddingVertical: 5, paddingHorizontal: 16 }}>
            <Text style={{ color: '#22C55E', fontWeight: '900', fontSize: 28, letterSpacing: 1 }}>EVET ❤️</Text>
          </View>
        </Animated.View>
        <Animated.View style={{ position: 'absolute', top: 40, right: 22, opacity: passOpacity, transform: [{ rotate: '20deg' }] }}>
          <View style={{ borderWidth: 3.5, borderColor: '#E5484D', borderRadius: 10, paddingVertical: 5, paddingHorizontal: 16 }}>
            <Text style={{ color: '#E5484D', fontWeight: '900', fontSize: 28, letterSpacing: 1 }}>GEÇTİM 💨</Text>
          </View>
        </Animated.View>

        {/* Info section */}
        <View style={{ padding: 20, paddingBottom: 22 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
            <Text style={{ fontWeight: '800', fontSize: 24, color: th.text, letterSpacing: -0.5 }}>
              {user.name.split(' ')[0]}, {user.age}
            </Text>
            <Stars value={user.rating} size={14} />
          </View>
          <Text style={{ fontSize: 14, color: th.text2, lineHeight: 20, marginBottom: 12 }} numberOfLines={2}>
            {user.bio || 'Yanımda üyesi'}
          </Text>
          <View style={{ flexDirection: 'row', gap: 7, flexWrap: 'wrap' }}>
            {shared.map(id => {
              const cat = CAT[id];
              if (!cat) return null;
              return (
                <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: th.surface2, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 10 }}>
                  <Text style={{ fontSize: 13 }}>{cat.emoji}</Text>
                  <Text style={{ fontSize: 12.5, fontWeight: '600', color: th.text2 }}>{cat.label.split(' ')[0]}</Text>
                </View>
              );
            })}
          </View>
          <TouchableOpacity onPress={() => onViewProfile(user)} activeOpacity={0.8}
            style={{ marginTop: 14, flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: th.hair, paddingTop: 14 }}>
            <Icon name="user" size={15} color={th.text2} />
            <Text style={{ fontSize: 13.5, color: th.text2, fontWeight: '600' }}>Profili gör</Text>
            <Icon name="chevR" size={14} color={th.text3} />
          </TouchableOpacity>
        </View>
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

  const HEADER_H = insets.top + 56;
  const BTN_ROW_H = 88 + insets.bottom;
  const MATCHES_ROW_H = matches.length > 0 ? 72 : 0;
  const CARD_AREA_H = SH - HEADER_H - BTN_ROW_H - MATCHES_ROW_H - 16;

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top + 10, paddingHorizontal: 20, paddingBottom: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontWeight: '800', fontSize: 28, color: th.primary, letterSpacing: -1 }}>Eşleş</Text>
        {matches.length > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: 'rgba(229,72,77,0.10)', borderRadius: 999, paddingVertical: 6, paddingHorizontal: 12 }}>
            <Icon name="heart" size={15} color="#E5484D" fill="#E5484D" />
            <Text style={{ fontWeight: '700', fontSize: 14, color: '#E5484D' }}>{matches.length} eşleşme</Text>
          </View>
        )}
      </View>

      {deck.length === 0 ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: 40 }}>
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
        <>
          {/* Card stack area */}
          <View style={{ height: CARD_AREA_H, marginHorizontal: 16, position: 'relative' }}>
            {deck.slice(0, 3).map((user, i) => (
              <SwipeCard
                key={user.key || user.name}
                user={user}
                onLike={handleLike}
                onPass={handlePass}
                onViewProfile={u => onOpenProfile?.(u)}
                isTop={i === 0}
                stackIndex={i}
              />
            ))}
          </View>

          {/* Action buttons */}
          <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 20, paddingVertical: 14, paddingBottom: insets.bottom + 14 }}>
            <TouchableOpacity onPress={() => deck[0] && handlePass(deck[0])} activeOpacity={0.8}
              style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: th.surface, borderWidth: 1.5, borderColor: '#E5484D', alignItems: 'center', justifyContent: 'center', shadowColor: '#E5484D', shadowOpacity: 0.18, shadowRadius: 10, elevation: 4 }}>
              <Icon name="x" size={28} color="#E5484D" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deck[0] && handleLike(deck[0])} activeOpacity={0.8}
              style={{ width: 74, height: 74, borderRadius: 37, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center', shadowColor: '#22C55E', shadowOpacity: 0.35, shadowRadius: 14, elevation: 6 }}>
              <Icon name="heart" size={32} color="#fff" fill="#fff" />
            </TouchableOpacity>
            <TouchableOpacity onPress={() => deck[0] && onOpenProfile?.(deck[0])} activeOpacity={0.8}
              style={{ width: 64, height: 64, borderRadius: 32, backgroundColor: th.surface, borderWidth: 1.5, borderColor: th.primary, alignItems: 'center', justifyContent: 'center', shadowColor: th.primary, shadowOpacity: 0.18, shadowRadius: 10, elevation: 4 }}>
              <Icon name="user" size={26} color={th.primary} />
            </TouchableOpacity>
          </View>

          {/* Recent matches */}
          {matches.length > 0 && (
            <View style={{ marginHorizontal: 16, marginBottom: insets.bottom + 6, backgroundColor: th.surface, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: th.hair, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Icon name="heart" size={16} color="#E5484D" fill="#E5484D" />
              <Text style={{ fontWeight: '700', fontSize: 13.5, color: th.text, flex: 1 }} numberOfLines={1}>
                Son: {matches[0].name.split(' ')[0]}
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6 }}>
                {matches.slice(0, 6).map((u, i) => (
                  <TouchableOpacity key={i} onPress={() => onOpenProfile?.(u)} activeOpacity={0.85}
                    style={{ borderRadius: 16, borderWidth: 2, borderColor: th.surface }}>
                    <Avatar name={u.name} seed={u.seed} size={32} />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </>
      )}
    </View>
  );
}
