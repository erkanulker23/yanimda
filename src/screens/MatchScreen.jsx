import React, { useRef, useState } from 'react';
import { Animated, Dimensions, PanResponder, Text, TouchableOpacity, View, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../ThemeContext';
import { Avatar, Icon, Stars } from '../components/ui';
import { CAT, USERS } from '../data';

const { width: SW, height: SH } = Dimensions.get('window');
const PEOPLE = Object.values(USERS).filter(Boolean);

function SwipeCard({ user, onLike, onPass, isTop, stackIndex, cardHeight }) {
  const th = useTheme();
  const pan = useRef(new Animated.ValueXY()).current;

  const likeOpacity = pan.x.interpolate({ inputRange: [20, 80],   outputRange: [0, 1], extrapolate: 'clamp' });
  const passOpacity = pan.x.interpolate({ inputRange: [-80, -20], outputRange: [1, 0], extrapolate: 'clamp' });
  const rotate      = pan.x.interpolate({ inputRange: [-200, 0, 200], outputRange: ['-10deg', '0deg', '10deg'], extrapolate: 'clamp' });

  const responder = PanResponder.create({
    onStartShouldSetPanResponder: () => isTop,
    onMoveShouldSetPanResponder:  () => isTop,
    onPanResponderMove: Animated.event([null, { dx: pan.x, dy: pan.y }], { useNativeDriver: false }),
    onPanResponderRelease: (_, { dx }) => {
      if (Math.abs(dx) > 90) {
        const dir = dx > 0 ? 1 : -1;
        Animated.spring(pan, { toValue: { x: dir * SW * 1.5, y: dir * 60 }, useNativeDriver: false })
          .start(() => dir > 0 ? onLike(user) : onPass(user));
      } else {
        Animated.spring(pan, { toValue: { x: 0, y: 0 }, friction: 6, useNativeDriver: false }).start();
      }
    },
  });

  const scale   = 1 - stackIndex * 0.04;
  const offsetY = stackIndex * 12;
  const interests = (user.interests || []).slice(0, 3);

  return (
    <Animated.View
      {...responder.panHandlers}
      style={{
        position: 'absolute', width: '100%', height: cardHeight, top: offsetY,
        transform: isTop
          ? [{ translateX: pan.x }, { translateY: pan.y }, { rotate }]
          : [{ scale }],
        zIndex: 10 - stackIndex,
      }}
    >
      <View style={{ flex: 1, borderRadius: 24, overflow: 'hidden', backgroundColor: th.surface, borderWidth: 1, borderColor: th.hair }}>
        {/* Avatar area */}
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: `${th.primary}0f` }}>
          <Avatar name={user.name} seed={user.seed} size={SH * 0.2} />
        </View>

        {/* Info footer */}
        <View style={{ padding: 20, paddingTop: 16 }}>
          <Text style={{ fontWeight: '700', fontSize: 24, color: th.text, letterSpacing: -0.5, marginBottom: 4 }}>
            {user.name.split(' ')[0]}, {user.age}
          </Text>
          <Stars value={user.rating} size={13} />
          {user.bio ? (
            <Text style={{ fontSize: 13.5, color: th.text2, lineHeight: 19, marginTop: 8 }} numberOfLines={2}>{user.bio}</Text>
          ) : null}
          {interests.length > 0 && (
            <View style={{ flexDirection: 'row', gap: 6, flexWrap: 'wrap', marginTop: 10 }}>
              {interests.map(id => {
                const cat = CAT[id];
                if (!cat) return null;
                return (
                  <View key={id} style={{ flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: th.surface2, borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 }}>
                    <Text style={{ fontSize: 12 }}>{cat.emoji}</Text>
                    <Text style={{ fontSize: 12, color: th.text2 }}>{cat.label.split(' ')[0]}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Swipe overlays */}
        <Animated.View style={{ position: 'absolute', top: 40, left: 20, opacity: likeOpacity, transform: [{ rotate: '-18deg' }] }}>
          <View style={{ borderWidth: 3, borderColor: '#22C55E', borderRadius: 8, paddingVertical: 4, paddingHorizontal: 14 }}>
            <Text style={{ color: '#22C55E', fontWeight: '900', fontSize: 26 }}>EVET</Text>
          </View>
        </Animated.View>
        <Animated.View style={{ position: 'absolute', top: 40, right: 20, opacity: passOpacity, transform: [{ rotate: '18deg' }] }}>
          <View style={{ borderWidth: 3, borderColor: '#E5484D', borderRadius: 8, paddingVertical: 4, paddingHorizontal: 14 }}>
            <Text style={{ color: '#E5484D', fontWeight: '900', fontSize: 26 }}>GEÇ</Text>
          </View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

export default function MatchScreen({ onOpenProfile }) {
  const th = useTheme();
  const insets = useSafeAreaInsets();
  const [deck, setDeck]       = useState([...PEOPLE]);
  const [matches, setMatches] = useState([]);

  const TAB_H   = 74 + insets.bottom;
  const BTN_H   = 88;
  const CARD_H  = SH - insets.top - TAB_H - BTN_H - 12;

  const handleLike = (user) => { setMatches(p => [user, ...p]); setDeck(p => p.filter(u => u !== user)); };
  const handlePass = (user) => { setDeck(p => p.filter(u => u !== user)); };
  const reset = () => { setDeck([...PEOPLE]); setMatches([]); };

  if (deck.length === 0) {
    return (
      <View style={{ flex: 1, backgroundColor: th.bg, alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>✨</Text>
        <Text style={{ fontWeight: '700', fontSize: 22, color: th.text, textAlign: 'center', marginBottom: 8 }}>Tüm profilleri gördün!</Text>
        <Text style={{ fontSize: 15, color: th.text3, textAlign: 'center', marginBottom: 28, lineHeight: 22 }}>
          {matches.length} kişiyle eşleştin.
        </Text>
        {matches.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 12, paddingHorizontal: 4, marginBottom: 24 }}>
            {matches.map((u, i) => (
              <TouchableOpacity key={i} onPress={() => onOpenProfile?.(u)} activeOpacity={0.85} style={{ alignItems: 'center', gap: 6 }}>
                <Avatar name={u.name} seed={u.seed} size={52} />
                <Text style={{ fontSize: 12, color: th.text3 }}>{u.name.split(' ')[0]}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        )}
        <TouchableOpacity onPress={reset} activeOpacity={0.85}
          style={{ height: 52, paddingHorizontal: 36, borderRadius: 16, backgroundColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Text style={{ color: '#fff', fontWeight: '700', fontSize: 16 }}>Yeniden başla</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: th.bg }}>
      {/* Header */}
      <View style={{ paddingTop: insets.top + 12, paddingHorizontal: 20, paddingBottom: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <Text style={{ fontWeight: '700', fontSize: 24, color: th.text, letterSpacing: -0.5 }}>Eşleş</Text>
        {matches.length > 0 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: th.primarySoft, borderRadius: 999, paddingVertical: 5, paddingHorizontal: 12 }}>
            <Icon name="heart" size={13} color={th.primary} fill={th.primary} />
            <Text style={{ fontWeight: '700', fontSize: 13, color: th.primaryText }}>{matches.length}</Text>
          </View>
        )}
      </View>

      {/* Card stack */}
      <View style={{ position: 'absolute', top: insets.top + 56, left: 16, right: 16, height: CARD_H }}>
        {deck.slice(0, 3).map((user, i) => (
          <SwipeCard
            key={user.key || user.name}
            user={user}
            onLike={handleLike}
            onPass={handlePass}
            isTop={i === 0}
            stackIndex={i}
            cardHeight={CARD_H - i * 12}
          />
        ))}
      </View>

      {/* Action buttons */}
      <View style={{ position: 'absolute', bottom: TAB_H + 12, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 24 }}>
        <TouchableOpacity onPress={() => deck[0] && handlePass(deck[0])} activeOpacity={0.8}
          style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: th.bg, borderWidth: 1.5, borderColor: '#E5484D', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="x" size={24} color="#E5484D" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deck[0] && handleLike(deck[0])} activeOpacity={0.8}
          style={{ width: 68, height: 68, borderRadius: 34, backgroundColor: '#22C55E', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="heart" size={28} color="#fff" fill="#fff" />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => deck[0] && onOpenProfile?.(deck[0])} activeOpacity={0.8}
          style={{ width: 58, height: 58, borderRadius: 29, backgroundColor: th.bg, borderWidth: 1.5, borderColor: th.primary, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="user" size={22} color={th.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
