export const INTERESTS = [
  { id: 'tiyatro',  emoji: '🎭', label: 'Tiyatro & Sahne', tint: '#C86BFF' },
  { id: 'konser',   emoji: '🎵', label: 'Konser & Müzik',  tint: '#FF6B35' },
  { id: 'sergi',    emoji: '🎨', label: 'Sergi & Sanat',   tint: '#FF5E7E' },
  { id: 'kamp',     emoji: '🏕️', label: 'Kamp & Doğa',     tint: '#37A05A' },
  { id: 'sinema',   emoji: '🎬', label: 'Sinema',          tint: '#5B7CFF' },
  { id: 'yemek',    emoji: '🍽️', label: 'Yemek & Kafe',    tint: '#F3A93C' },
  { id: 'spor',     emoji: '🏃', label: 'Spor & Fitness',  tint: '#2A9D8F' },
  { id: 'kitap',    emoji: '📚', label: 'Kitap & Kültür',  tint: '#9B6BFF' },
  { id: 'oyun',     emoji: '🎮', label: 'Oyun & Teknoloji',tint: '#5BB8FF' },
  { id: 'gezi',     emoji: '🌍', label: 'Gezi & Keşif',    tint: '#FF9248' },
  { id: 'eglence',  emoji: '🎉', label: 'Eğlence & Gece',  tint: '#FF4D8D' },
  { id: 'atolye',   emoji: '🧶', label: 'Atölye & Workshop',tint: '#19A4A0' },
  { id: 'tatil',    emoji: '🏖️', label: 'Tatil & Kaçamak', tint: '#F0A93C' },
];

export const CAT = Object.fromEntries(INTERESTS.map(i => [i.id, i]));

export const U = {
  zeynep: { name: 'Zeynep K.', seed: 0, age: 27, rating: 4.8, events: 23, verified: true, id: true, bio: 'Sahne sanatları tutkunu. Perde arkasını da seyirciyi de severim.' },
  mert:   { name: 'Mert A.',   seed: 2, age: 31, rating: 4.6, events: 15, verified: true, id: false, bio: 'Yeni taşındım, şehri keşfetmeye açığım.' },
  elif:   { name: 'Elif S.',   seed: 4, age: 24, rating: 4.9, events: 41, verified: true, id: true, bio: 'Konser bağımlısı. Önde olmayı severim.' },
  can:    { name: 'Can D.',    seed: 5, age: 29, rating: 4.3, events: 8,  verified: true, id: false, bio: '' },
  irem:   { name: 'İrem T.',   seed: 4, age: 26, rating: 5.0, events: 33, verified: true, id: true, bio: 'Müze kartım hep yanımda 🎨' },
  burak:  { name: 'Burak Y.',  seed: 6, age: 33, rating: 4.5, events: 19, verified: true, id: false, bio: 'Hafta sonu doğada olmadan duramam.' },
  selin:  { name: 'Selin Ö.',  seed: 1, age: 28, rating: 4.7, events: 27, verified: true, id: true, bio: '' },
};

export const USERS = Object.entries(U).map(([key, user]) => ({ key, ...user }));

export const EVENTS = [
  { id: 'e1', cat: 'tiyatro', title: 'Bir Delinin Hatıra Defteri', venue: 'Moda Sahnesi', area: 'Kadıköy', day: 'Bugün', time: '20:30', when: 'today', dist: '1.2 km', host: U.zeynep, max: 3, joined: [U.zeynep, U.mert], wantCount: 4, note: 'İlk kez tek kişilik oyun izleyeceğim, yorumlamak için biri olsa süper olur. Sonrası kahve?', gender: 'Karma', age: '24–34', ticket: true },
  { id: 'e2', cat: 'konser', title: 'Gaye Su Akyol — Akustik', venue: 'Zorlu PSM', area: 'Beşiktaş', day: 'Bugün', time: '21:00', when: 'today', dist: '3.4 km', host: U.elif, max: 4, joined: [U.elif, U.can, U.selin], wantCount: 7, note: 'Biletim var, 2 kişilik daha grup arıyorum. Önde, ayakta takılırız.', gender: 'Karma', age: '20–30', ticket: true },
  { id: 'e3', cat: 'sergi', title: 'Modern Sanatın Yüzü', venue: 'İstanbul Modern', area: 'Beyoğlu', day: 'Yarın', time: '14:00', when: 'week', dist: '4.1 km', host: U.irem, max: 2, joined: [U.irem], wantCount: 2, note: 'Sergiyi yavaş yavaş gezip üzerine konuşmayı seven biriyle gitmek isterim.', gender: 'Sadece Kadın', age: 'Fark etmez', ticket: false },
  { id: 'e4', cat: 'kamp', title: 'Riva Sahili Gün Batımı Yürüyüşü', venue: 'Riva Köyü', area: 'Beykoz', day: 'Cumartesi', time: '16:30', when: 'week', dist: '18 km', host: U.burak, max: 5, joined: [U.burak, U.mert], wantCount: 3, note: 'Sahil boyu 5 km rahat tempo, sonra köy kahvaltısı. Araçla gidebiliriz.', gender: 'Karma', age: 'Fark etmez', ticket: false },
  { id: 'e5', cat: 'yemek', title: 'Kadıköy Çarşı Lezzet Turu', venue: 'Kadıköy Çarşı', area: 'Kadıköy', day: 'Pazar', time: '12:00', when: 'week', dist: '1.5 km', host: U.selin, max: 4, joined: [U.selin, U.can], wantCount: 5, note: 'Klasik durakları gezeceğiz: balık ekmek, kokoreç, dondurma. Aç gelin!', gender: 'Karma', age: '24–34', ticket: false },
  { id: 'e6', cat: 'sinema', title: 'Festival Kapanış Filmi', venue: 'Atlas 1948', area: 'Beyoğlu', day: '12 Haz', time: '19:15', when: 'month', dist: '4.0 km', host: U.mert, max: 3, joined: [U.mert], wantCount: 1, note: 'Tarihi salonda bağımsız bir film. Sonrası İstiklal\'de bir şeyler içeriz.', gender: 'Karma', age: '20–30', ticket: true },
  { id: 'e7', cat: 'eglence', title: 'Karaoke Gecesi — Kötü Söyleyene Ödül', venue: 'Arsen Lüpen', area: 'Beyoğlu', day: 'Bugün', time: '22:00', when: 'today', dist: '4.2 km', host: U.can, max: 5, joined: [U.can, U.selin], wantCount: 9, note: 'Sesimiz güzel olmak zorunda değil, niyetimiz eğlenmek 🎤 Gelen herkese bir shot bizden.', gender: 'Karma', age: '20–30', ticket: false, mood: 'hareketli' },
  { id: 'e8', cat: 'atolye', title: 'Seramik Atölyesi — İlk Çömleğin', venue: 'Çukurcuma Atölye', area: 'Beyoğlu', day: 'Cumartesi', time: '15:00', when: 'week', dist: '4.6 km', host: U.irem, max: 6, joined: [U.irem, U.zeynep], wantCount: 4, note: 'Hiç deneyimin olmasına gerek yok. 2 saatte kendi kupanı yaparsın, biz fırınlayıp gönderiyoruz.', gender: 'Karma', age: 'Fark etmez', ticket: true, mood: 'sakin' },
  { id: 'e9', cat: 'tatil', title: 'Şile Günübirlik Deniz Kaçamağı', venue: 'Şile Sahili', area: 'Şile', day: 'Pazar', time: '09:00', when: 'week', dist: '70 km', host: U.burak, max: 5, joined: [U.burak, U.mert, U.selin], wantCount: 6, note: 'Sabah erken çıkıp akşam döneriz. Deniz, kumsal, taze balık. Araçla ortak gideriz.', gender: 'Karma', age: '24–34', ticket: false, mood: 'sakin' },
  { id: 'e10', cat: 'eglence', title: 'Boğaz\'da Gün Batımı Tekne Partisi', venue: 'Karaköy İskele', area: 'Karaköy', day: 'Bugün', time: '18:30', when: 'today', dist: '5.0 km', host: U.elif, max: 5, joined: [U.elif], wantCount: 11, note: 'Müzik, manzara, serin esinti. 2 saatlik tur, herkes kendi içeceğini getiriyor.', gender: 'Karma', age: '20–30', ticket: true, mood: 'hareketli' },
];

export const ME = { name: 'Sen', seed: 1, age: 26, rating: 4.7, events: 12, verified: true, id: false, city: 'İstanbul', area: 'Kadıköy', bio: 'Yeni şehir, yeni insanlar. Konser ve sergi benim olayım.', interests: ['konser', 'sergi', 'tiyatro', 'yemek', 'gezi'], plus: false };

export const NOTIFS = [
  { id: 'n1', type: 'request', user: U.mert, text: 'etkinliğine katılmak istiyor', target: 'Bir Delinin Hatıra Defteri', time: '2 dk', unread: true, action: true },
  { id: 'n2', type: 'match',   user: U.elif, text: 'seni gruba kabul etti', target: 'Gaye Su Akyol — Akustik', time: '40 dk', unread: true },
  { id: 'n3', type: 'full',    text: 'Grubun tamamlandı 🎉', target: 'Kadıköy Lezzet Turu', time: '3 sa', unread: false },
  { id: 'n4', type: 'remind',  text: 'Yarın 14:00 serginiz var, hazır mısın?', target: 'Modern Sanatın Yüzü', time: '5 sa', unread: false },
  { id: 'n5', type: 'rate',    user: U.burak, text: 'etkinliğini değerlendirmeyi unutma', target: 'Riva Yürüyüşü', time: 'Dün', unread: false, action: true },
];

export const CHAT = {
  event: EVENTS[1],
  messages: [
    { id: 'm1', who: 'elif', text: 'Selam! Hoş geldiniz 🎵 Grubumuz tamamlandı sayılır.', t: '18:40' },
    { id: 'm2', who: 'can', text: 'Merhaba! Çok heyecanlıyım, ilk Gaye Su konserim.', t: '18:42' },
    { id: 'm3', who: 'elif', text: 'Buluşma noktası olarak Zorlu girişini önereyim mi?', t: '18:43' },
    { id: 'm4', who: 'elif', kind: 'location', place: 'Zorlu PSM — Ana Giriş', area: 'Beşiktaş', t: '18:43' },
    { id: 'm5', who: 'me', text: 'Benim için uygun, 20:30 gibi orada olurum 👍', t: '18:45' },
    { id: 'm6', who: 'selin', text: 'Ben de geliyorum! Sarı montla olacağım, kolay bulun diye 🧥', t: '18:51' },
  ],
};

export const ROOMS = [
  { id: 'r1', cat: 'konser', live: true, title: 'Bu akşam Gaye Su\'ya kim gidiyor?', topic: 'Konser öncesi buluşma planı', listeners: 48, speakers: [{ user: U.elif, host: true, talking: true }, { user: U.can, talking: false }, { user: U.selin, talking: false, muted: true }], aud: [U.mert, U.zeynep, U.irem, U.burak] },
  { id: 'r2', cat: 'gezi', live: true, title: 'Hafta sonu Marmaris Kafilesi 🚗', topic: 'Yol arkadaşı ve bütçe konuşuyoruz', listeners: 31, speakers: [{ user: U.burak, host: true, talking: false }, { user: U.mert, talking: true }], aud: [U.selin, U.can, U.elif] },
  { id: 'r3', cat: 'kitap', live: true, title: 'Geç saat kitap kulübü', topic: 'Bu ay: Tutunamayanlar', listeners: 19, speakers: [{ user: U.irem, host: true, talking: true }, { user: U.zeynep, talking: false }], aud: [U.mert] },
  { id: 'r4', cat: 'sergi', live: false, title: 'Pazar sabahı müze turu', topic: 'Yarın 11:00 · planlı', listeners: 0, scheduled: 'Yarın 11:00', speakers: [{ user: U.irem, host: true }], aud: [] },
];

export const TRIPS = [
  { id: 't1', cat: 'gezi', title: 'Marmaris 3 Gün Kamp & Koy Turu', from: 'İstanbul', to: 'Marmaris', area: 'Muğla', dates: '21–23 Haziran', nights: 2, host: U.burak, min: 4, max: 6, joined: [U.burak, U.mert, U.selin], wantCount: 5, budget: '2.500–3.500₺', transport: 'Ortak araç', dist: '—', note: 'Gizli koylarda yüzme, akşam kamp ateşi. Minimum 4 kişi dolmazsa otomatik iptal — kimse mağdur olmaz.', deadline: '18 Haziran\'a kadar', gender: 'Karma', age: '24–34' },
  { id: 't2', cat: 'kamp', title: 'Kazdağları Doğa Yürüyüşü', from: 'İstanbul', to: 'Kazdağları', area: 'Balıkesir', dates: '28–29 Haziran', nights: 1, host: U.irem, min: 5, max: 8, joined: [U.irem, U.zeynep], wantCount: 2, budget: '1.200–1.800₺', transport: 'Tur otobüsü', dist: '—', note: 'Rehberli zirve yürüyüşü, oksijen deposu. Çadır opsiyonel, pansiyon da var.', deadline: '24 Haziran\'a kadar', gender: 'Karma', age: 'Fark etmez' },
];

export const STORIES = [
  { key: 'elif',  user: U.elif,  cat: 'konser', seen: false, caption: 'Bu akşam buradayız! 🎶 Gelen var mı?', t: '12 dk' },
  { key: 'irem',  user: U.irem,  cat: 'sergi',  seen: false, caption: 'İstanbul Modern bugün bambaşka ✨', t: '40 dk' },
  { key: 'selin', user: U.selin, cat: 'yemek',  seen: false, caption: 'Kadıköy lezzet turu başladı 🍽️', t: '1 sa' },
  { key: 'burak', user: U.burak, cat: 'kamp',   seen: true,  caption: 'Riva yolundayız, hava muhteşem 🏕️', t: '3 sa' },
  { key: 'mert',  user: U.mert,  cat: 'sinema', seen: true,  caption: 'Festival filmi birazdan, son bilet!', t: '5 sa' },
];

export const DMS = [
  { key: 'elif', user: U.elif, t: '14:20', unread: 2, online: false, preview: 'Süper, o zaman girişte buluşalım 👍', messages: [{ me: false, text: 'Selam! Profilini gördüm, sen de mi Gaye Su konserine gidiyorsun?', t: '14:02' }, { me: true, text: 'Evet! Tek başıma çekiniyordum açıkçası 😅', t: '14:10' }, { me: false, text: 'Bizim grup 1 kişilik daha yer açtı, katılsana', t: '14:12' }, { me: true, text: 'Çok isterim! Saat kaçta buluşuyorsunuz?', t: '14:18' }, { me: false, text: 'Süper, o zaman girişte buluşalım 👍', t: '14:20' }] },
  { key: 'mert', user: U.mert, t: 'Dün', unread: 0, online: false, preview: 'Sen: Riva yürüyüşü için varım 🙌', messages: [{ me: false, text: 'Hafta sonu Riva yürüyüşüne ne dersin?', t: 'Dün' }, { me: true, text: 'Riva yürüyüşü için varım 🙌', t: 'Dün' }] },
  { key: 'irem', user: U.irem, t: '2 gün', unread: 0, online: false, preview: 'Müze kartını yenilemeyi unutma 😄', messages: [{ me: true, text: 'Sergi gerçekten çok iyiydi, teşekkürler önerin için!', t: '2 gün' }, { me: false, text: 'Müze kartını yenilemeyi unutma 😄', t: '2 gün' }] },
];

export const CHECKINS = [
  { user: U.elif, place: 'Zorlu PSM', until: '23:00', cat: 'konser' },
  { user: U.selin, place: 'Moda Sahili', until: '20:00', cat: 'gezi' },
  { user: U.can, place: 'Kadıköy Çarşı', until: '21:30', cat: 'yemek' },
];
