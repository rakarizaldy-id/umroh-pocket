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

  if (isWanita) {
    return [
      {
        id: 'w-lost',
        idText: 'Saya jemaah umroh (wanita) Indonesia, saya tersesat',
        arabic: 'أَنَا مُعْتَمِرَةٌ إِنْدُونِيسِيَّةٌ، أَنَا تَائِهَةٌ',
        latin: 'Anā mu‘tamiratun indūnīsiyyatun, anā tā’ihah',
      },
      {
        id: 'w-gate',
        idText: 'Permisi (ke petugas wanita), di mana pintu keluar?',
        arabic: 'لَوْ سَمَحْتِ، أَيْنَ الْبَوَّابَةُ؟',
        latin: 'Law samaḥti, ainal-bawwābah?',
      },
      {
        id: 'w-musalla',
        idText: 'Di mana area sholat khusus wanita?',
        arabic: 'أَيْنَ مُصَلَّى النِّسَاءِ؟',
        latin: 'Aina muṣallan-nisā’?',
      },
      {
        id: 'w-toilet',
        idText: 'Di mana toilet / tempat wudhu wanita?',
        arabic: 'أَيْنَ دَوْرَةُ الْمِيَاهِ لِلنِّسَاءِ؟',
        latin: 'Aina dauratul-miyāh lin-nisā’?',
      },
      {
        id: 'w-help',
        idText: 'Tolong bantu saya (ke petugas wanita)',
        arabic: 'مِنْ فَضْلِكِ، سَاعِدِينِي',
        latin: 'Min faḍliki, sā‘idīnī',
      },
      {
        id: 'w-taxi',
        idText: 'Tolong antar saya ke hotel ini (ke sopir taksi pria)',
        arabic: 'مِنْ فَضْلِكَ، أَوْصِلْنِي إِلَىٰ هَٰذَا الْفُنْدُقِ',
        latin: 'Min faḍlika, auṣilnī ilā hāżal-funduq',
      },
      {
        id: 'w-sick',
        idText: 'Saya (wanita) kurang sehat, butuh dokter wanita',
        arabic: 'أَنَا مَرِيضَةٌ، أَحْتَاجُ إِلَىٰ طَبِيبَةٍ',
        latin: 'Anā marīḍatun, aḥtāju ilā ṭabībah',
      },
      {
        id: 'w-price',
        idText: 'Berapa harganya? Bisa kurang?',
        arabic: 'بِكَمْ هَٰذَا؟ هَلْ يُمْكِنُ التَّخْفِيضُ؟',
        latin: 'Bikam hāżā? Hal yumkinut-takhfīḍ?',
      },
      {
        id: 'w-thanks',
        idText: 'Terima kasih banyak (ke petugas/sesama wanita)',
        arabic: 'شُكْرًا جَزِيلًا، جَزَاكِ اللَّهُ خَيْرًا',
        latin: 'Syukran jazīlan, jazākillāhu khairan',
      },
    ];
  }

  return [
    {
      id: 'p-lost',
      idText: 'Saya jemaah umroh (pria) Indonesia, saya tersesat',
      arabic: 'أَنَا مُعْتَمِرٌ إِنْدُونِيسِيٌّ، أَنَا تَائِهٌ',
      latin: 'Anā mu‘tamirun indūnīsiyyun, anā tā’ih',
    },
    {
      id: 'p-gate',
      idText: 'Permisi (ke petugas pria), di mana pintu keluar?',
      arabic: 'لَوْ سَمَحْتَ، أَيْنَ الْبَوَّابَةُ؟',
      latin: 'Law samaḥta, ainal-bawwābah?',
    },
    {
      id: 'p-barber',
      idText: 'Di mana tempat cukur rambut (Tahallul)?',
      arabic: 'أَيْنَ الْحَلَّاقُ؟',
      latin: 'Ainal-ḥallāq?',
    },
    {
      id: 'p-toilet',
      idText: 'Di mana toilet / tempat wudhu pria?',
      arabic: 'أَيْنَ دَوْرَةُ الْمِيَاهِ لِلرِّجَالِ؟',
      latin: 'Aina dauratul-miyāh lir-rijāl?',
    },
    {
      id: 'p-help',
      idText: 'Tolong bantu saya (ke petugas pria)',
      arabic: 'مِنْ فَضْلِكَ، سَاعِدْنِي',
      latin: 'Min faḍlika, sā‘idnī',
    },
    {
      id: 'p-taxi',
      idText: 'Tolong antar saya ke hotel ini (ke sopir taksi)',
      arabic: 'مِنْ فَضْلِكَ، أَوْصِلْنِي إِلَىٰ هَٰذَا الْفُنْدُقِ',
      latin: 'Min faḍlika, auṣilnī ilā hāżal-funduq',
    },
    {
      id: 'p-sick',
      idText: 'Saya (pria) kurang sehat, butuh dokter',
      arabic: 'أَنَا مَرِيضٌ، أَحْتَاجُ إِلَىٰ طَبِيبٍ',
      latin: 'Anā marīḍun, aḥtāju ilā ṭabīb',
    },
    {
      id: 'p-price',
      idText: 'Berapa harganya? Bisa kurang?',
      arabic: 'بِكَمْ هَٰذَا؟ هَلْ يُمْكِنُ التَّخْفِيضُ؟',
      latin: 'Bikam hāżā? Hal yumkinut-takhfīḍ?',
    },
    {
      id: 'p-thanks',
      idText: 'Terima kasih banyak (ke petugas/sesama pria)',
      arabic: 'شُكْرًا جَزِيلًا، جَزَاكَ اللَّهُ خَيْرًا',
      latin: 'Syukran jazīlan, jazākallāhu khairan',
    },
  ];
}
