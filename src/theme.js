export function makeTheme({ dark = false, primary = '#FF6B35' } = {}) {
  if (dark) {
    return {
      dark: true, primary,
      primarySoft: 'rgba(255,107,53,0.16)',
      primaryText: '#FF8A5C',
      bg: '#15120E',
      surface: '#211C16',
      surface2: '#2B251D',
      surfaceInput: '#2B251D',
      text: '#F6F1E9',
      text2: '#A89F92',
      text3: '#776F63',
      hair: 'rgba(255,255,255,0.08)',
      hairStrong: 'rgba(255,255,255,0.14)',
      success: '#5BC77E',
      successSoft: 'rgba(91,199,126,0.16)',
      gold: '#F5B73D',
      onPrimary: '#fff',
      mapBg: '#1d1a14',
      mapInk: 'rgba(255,255,255,0.07)',
    };
  }
  return {
    dark: false, primary,
    primarySoft: 'rgba(255,107,53,0.12)',
    primaryText: primary,
    bg: '#FAF7F2',
    surface: '#FFFFFF',
    surface2: '#F4F0E9',
    surfaceInput: '#F2EEE7',
    text: '#2A2622',
    text2: '#8C857B',
    text3: '#B7B0A5',
    hair: 'rgba(42,38,34,0.07)',
    hairStrong: 'rgba(42,38,34,0.12)',
    success: '#34A05A',
    successSoft: 'rgba(52,160,90,0.12)',
    gold: '#F3A93C',
    onPrimary: '#fff',
    mapBg: '#EAE6DC',
    mapInk: 'rgba(42,38,34,0.06)',
  };
}

export const AV_GRADS = [
  ['#FF8A5C', '#FF5E7E'], ['#FFB048', '#FF6B35'], ['#7C83FF', '#9B6BFF'],
  ['#34C7A0', '#2A9D8F'], ['#FF7AA8', '#C86BFF'], ['#5BB8FF', '#5B7CFF'],
  ['#FFC24B', '#FF9248'], ['#6FD08C', '#37A05A'],
];
