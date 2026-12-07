export const GATE_PRESETS = {
  haram: [
    { name: 'King Fahd Gate (Pintu 79)', area: 'Sisi Barat — Menara Jam / Zamzam Tower' },
    { name: 'King Abdul Aziz Gate (Pintu 1)', area: 'Sisi Selatan — Arah Ajyad & Clock Tower' },
    { name: 'Umrah Gate (Pintu 62)', area: 'Sisi Barat Laut — Arah Jabal Omar' },
    { name: 'Al-Fatah Gate (Pintu 45)', area: 'Sisi Utara — Arah Gaza / Syib Amir' },
    { name: 'Marwah Gate / Bab Al-Salam', area: 'Sisi Timur — Dekat Bukit Marwah & Safa' },
    { name: 'King Abdullah Expansion', area: 'Perluasan Utara — Pelataran Luas' },
  ],
  nabawiByGender: {
    pria: [
      { name: 'Babussalam (Gate 1)', area: 'Arah Makam Nabi ﷺ (Jemaah Pria)' },
      { name: 'Gate 37 (Area Raudhah Pria)', area: 'Akses Raudhah sesuai jadwal Nusuk' },
      { name: 'King Fahd Gate (Gate 21)', area: 'Sisi Utara — Area Tengah' },
      { name: 'Gate 338 / 326 (Markaziyah)', area: 'Area Hotel Utara & Barat Nabawi' },
      { name: 'Gate 310 (Sisi Selatan)', area: 'Sisi Selatan — Dekat Quba Walkway' },
    ],
    wanita: [
      { name: 'Utsman bin Affan (Gate 25)', area: 'Akses Utama Area Sholat & Raudhah Wanita' },
      { name: 'Gate 37 (Area Raudhah Wanita)', area: 'Akses Raudhah sesuai jadwal Nusuk' },
      { name: 'Gate 29 / Gate 17 (Area Wanita)', area: 'Area Sholat Wanita Sisi Timur & Utara' },
      { name: 'Gate 338 / 326 (Markaziyah)', area: 'Area Hotel Utara & Barat Nabawi' },
      { name: 'Gate 310 (Sisi Selatan)', area: 'Sisi Selatan — Dekat Quba Walkway' },
    ],
  },
};

export function getGatePresets(mosque, gender = 'pria') {
  if (mosque === 'Masjid Nabawi') {
    return GATE_PRESETS.nabawiByGender[gender === 'wanita' ? 'wanita' : 'pria'];
  }
  return GATE_PRESETS.haram;
}

export function getArabicPhrases(gender = 'pria') {
  const isWanita = gender === 'wanita';
  const base = [
    {
      id: 'p1',
      idText: 'Permisi, di mana pintu masuk / keluar?',
      arabic: 'لَوْ سَمَحْتَ، أَيْنَ الْبَوَّابَةُ؟',
      latin: 'Law samaḥta, ainal-bawwābah?',
    },
    ...(isWanita
      ? [
          {
            id: 'p-musalla',
            idText: 'Di mana area sholat khusus wanita?',
            arabic: 'أَيْنَ مُصَلَّى النِّسَاءِ؟',
            latin: 'Aina muṣallan-nisā’?',
          },
        ]
      : [
          {
            id: 'p-barber',
            idText: 'Di mana tempat cukur rambut (Tahallul)?',
            arabic: 'أَيْنَ الْحَلَّاقُ؟',
            latin: 'Ainal-ḥallāq?',
          },
        ]),
    {
      id: 'p2',
      idText: isWanita ? 'Di mana toilet / tempat wudhu wanita?' : 'Di mana toilet / tempat wudhu?',
      arabic: isWanita
        ? 'أَيْنَ دَوْرَةُ الْمِيَاهِ لِلنِّسَاءِ؟'
        : 'أَيْنَ دَوْرَةُ الْمِيَاهِ / مَكَانُ الْوُضُوءِ؟',
      latin: isWanita
        ? 'Aina dauratul-miyāh lin-nisā’?'
        : 'Aina dauratul-miyāh / makānul-wuḍū’?',
    },
    {
      id: 'p3',
      idText: 'Tolong antar saya ke hotel ini',
      arabic: 'مِنْ فَضْلِكَ، أَوْصِلْنِي إِلَىٰ هَٰذَا الْفُنْدُقِ',
      latin: 'Min faḍlika, auṣilnī ilā hāżal-funduq',
    },
    {
      id: 'p4',
      idText: 'Berapa harganya? Bisa kurang?',
      arabic: 'بِكَمْ هَٰذَا؟ هَلْ يُمْكِنُ التَّخْفِيضُ؟',
      latin: 'Bikam hāżā? Hal yumkinut-takhfīḍ?',
    },
    {
      id: 'p5',
      idText: 'Di mana apotek / klinik terdekat?',
      arabic: 'أَيْنَ أَقْرَبُ صَيْدَلِيَّةٍ / مُسْتَشْفَىٰ؟',
      latin: 'Aina aqrabu ṣaidaliyyah / mustasyfā?',
    },
    {
      id: 'p6',
      idText: 'Terima kasih banyak, semoga Allah membalas kebaikan Anda',
      arabic: 'شُكْرًا جَزِيلًا، جَزَاكَ اللَّهُ خَيْرًا',
      latin: 'Syukran jazīlan, jazākallāhu khairan',
    },
  ];
  return base;
}
