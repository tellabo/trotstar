const TROT_SINGERS = [
  { id: "lim-young-woong", name: "임영웅", query: "임영웅 가수", titleBadge: "미스터트롯 眞 · 영웅시대", cheerMessage: "건행하세요! 오늘도 영웅시대와 함께 별빛처럼 빛나는 하루! 💙", themeColor: "#1d4ed8", subColor: "#dbeafe", photos: [] },
  { id: "young-tak", name: "영탁", query: "영탁 가수", titleBadge: "미스터트롯 善 · 영탁이딱이야", cheerMessage: "찐이야~ 오늘 퍼즐 실력도 완전 찐이야! 👍", themeColor: "#b91c1c", subColor: "#fee2e2", photos: [] },
  { id: "lee-chan-won", name: "이찬원", query: "이찬원 가수", titleBadge: "미스터트롯 美 · 찬또배기", cheerMessage: "진또배기처럼 구수하고 기분 좋은 하루 보내세요! 🎶", themeColor: "#d97706", subColor: "#fef3c7", photos: [] },
  { id: "jeong-dong-won", name: "정동원", query: "정동원 가수", titleBadge: "트롯 왕자 · 우주총동원", cheerMessage: "색소폰 소리처럼 경쾌하고 신나는 하루 되세요! 🎷", themeColor: "#15803d", subColor: "#dcfce7", photos: [] },
  { id: "jang-min-ho", name: "장민호", query: "장민호 가수", titleBadge: "트롯 신사 · 민호특공대", cheerMessage: "트롯 신사처럼 멋지고 품격 있는 하루 보내세요! ✨", themeColor: "#4338ca", subColor: "#e0e7ff", photos: [] },
  { id: "kim-hee-jae", name: "김희재", query: "김희재 가수", titleBadge: "희랑별 · 퍼포먼스 트롯", cheerMessage: "희재처럼 활기차고 매력 넘치는 하루 되세요! 🌟", themeColor: "#c026d3", subColor: "#fae8ff", photos: [] },
  { id: "ahn-sung-hoon", name: "안성훈", query: "안성훈 트롯", titleBadge: "미스터트롯2 眞 · 후니애니", cheerMessage: "따뜻한 진심처럼 포근하고 행복한 하루 보내세요! 🧡", themeColor: "#ea580c", subColor: "#ffedd5", photos: [] },
  { id: "park-ji-hyun", name: "박지현", query: "박지현 트롯", titleBadge: "미스터트롯2 善 · 엔돌핀", cheerMessage: "활력 충전 만땅! 오늘도 웃음 가득한 하루 되세요! ⚡", themeColor: "#0284c7", subColor: "#e0f2fe", photos: [] },
  { id: "jin-hae-sung", name: "진해성", query: "진해성 트롯", titleBadge: "미스터트롯2 美 · 정통 트롯", cheerMessage: "정통 트롯의 깊은 맛처럼 든든한 하루 보내세요! 🎼", themeColor: "#374151", subColor: "#e5e7eb", photos: [] },
  { id: "kim-yong-bin", name: "김용빈", query: "김용빈 트롯", titleBadge: "미스터트롯3 眞 · 트롯 황태자", cheerMessage: "감성 가득한 트롯 선율처럼 행복한 하루 되세요! 👑", themeColor: "#7e22ce", subColor: "#f3e8ff", photos: [] },
  { id: "son-bin-ah", name: "손빈아", query: "손빈아 트롯", titleBadge: "미스터트롯3 善 · 사이다 보컬", cheerMessage: "속이 뻥 뚫리는 사이다처럼 상쾌한 하루 보내세요! 🎤", themeColor: "#0f766e", subColor: "#ccfbf1", photos: [] },
  { id: "cheon-rok-dam", name: "천록담", query: "천록담", titleBadge: "미스터트롯3 美 · 감성 소울트롯", cheerMessage: "깊은 울림이 있는 멋진 하루 되세요! 🎵", themeColor: "#9a3412", subColor: "#ffedd5", photos: [] },
  { id: "chun-gil", name: "춘길", query: "모세 가수", titleBadge: "미스터트롯3 · 깊은 울림", cheerMessage: "진한 감동처럼 오래 남는 행복한 하루 보내세요! 🍂", themeColor: "#78350f", subColor: "#fef3c7", photos: [] },
  { id: "choi-jae-myung", name: "최재명", query: "최재명 트롯", titleBadge: "미스터트롯3 · 감성 보컬", cheerMessage: "맑고 힘찬 노래처럼 기분 좋은 하루 되세요! 🌈", themeColor: "#0369a1", subColor: "#e0f2fe", photos: [] },
  { id: "nam-seung-min", name: "남승민", query: "남승민 트롯", titleBadge: "트롯 효자 · 승민이네", cheerMessage: "든든하고 따뜻한 미소처럼 평안한 하루 보내세요! 🌻", themeColor: "#65a30d", subColor: "#ecfccb", photos: [] },
  { id: "song-ga-in", name: "송가인", query: "송가인 가수", titleBadge: "미스트롯 眞 · 어게인", cheerMessage: "가인이어라~ 오늘도 건강하고 복 많이 받으세요! 💖", themeColor: "#be185d", subColor: "#fce7f3", photos: [] },
  { id: "yang-ji-eun", name: "양지은", query: "양지은 가수", titleBadge: "미스트롯2 眞 · 힘의 소리", cheerMessage: "맑고 힘찬 기운처럼 건강한 하루 보내세요! 🌸", themeColor: "#db2777", subColor: "#fdf2f8", photos: [] },
  { id: "jung-seo-joo", name: "정서주", query: "정서주 트롯", titleBadge: "미스트롯3 眞 · 천재 소녀", cheerMessage: "맑은 음색처럼 순수하고 기분 좋은 하루 되세요! 🎀", themeColor: "#e11d48", subColor: "#ffe4e6", photos: [] },
  { id: "bae-ah-hyun", name: "배아현", query: "배아현 트롯", titleBadge: "미스트롯3 善 · 정통 꺾기", cheerMessage: "정통 트롯의 멋처럼 품격 있는 하루 보내세요! 🌺", themeColor: "#9333ea", subColor: "#f3e8ff", photos: [] },
  { id: "oh-yu-jin", name: "오유진", query: "오유진 트롯", titleBadge: "미스트롯3 美 · 트롯 요정", cheerMessage: "상큼한 에너지처럼 활기찬 하루 되세요! 🍓", themeColor: "#f43f5e", subColor: "#ffe4e6", photos: [] },
  { id: "hong-ja", name: "홍자", query: "홍자 가수", titleBadge: "미스트롯 · 홍자시대", cheerMessage: "깊은 감성처럼 따뜻하고 멋진 하루 보내세요! ❤️", themeColor: "#b91c1c", subColor: "#fee2e2", photos: [] },
  { id: "jung-mi-ae", name: "정미애", query: "정미애 가수", titleBadge: "미스트롯 善 · 트롯 맘", cheerMessage: "시원한 가창력처럼 속 시원한 하루 보내세요! 🎤", themeColor: "#c2410c", subColor: "#ffedd5", photos: [] },
  { id: "kim-da-hyun", name: "김다현", query: "김다현 트롯", titleBadge: "국악 트롯 · 막내 여신", cheerMessage: "국악 장단처럼 흥겹고 복된 하루 보내세요! 🏮", themeColor: "#d97706", subColor: "#fef3c7", photos: [] },
  { id: "kim-tae-yeon", name: "김태연", query: "김태연 트롯", titleBadge: "아기 호랑이 · 신동 트롯", cheerMessage: "아기 호랑이 기운처럼 씩씩하고 멋진 하루 되세요! 🐯", themeColor: "#b45309", subColor: "#fef3c7", photos: [] },
  { id: "park-seo-jin", name: "박서진", query: "박서진 가수", titleBadge: "장구의 신 · 닻별", cheerMessage: "신명나는 장구 장단처럼 신나는 하루 보내세요! 🥁", themeColor: "#c2410c", subColor: "#ffedd5", photos: [] },
  { id: "enoch", name: "에녹", query: "에녹 가수", titleBadge: "뮤지컬 트롯 · 젠틀맨", cheerMessage: "무대 위의 품격처럼 멋지고 여유로운 하루 보내세요! 🎩", themeColor: "#1e3a8a", subColor: "#dbeafe", photos: [] },
  { id: "shin-seung-tae", name: "신승태", query: "신승태 가수", titleBadge: "카리스마 트롯 · 락트롯", cheerMessage: "시원한 고음처럼 통쾌한 하루 보내세요! 🔥", themeColor: "#991b1b", subColor: "#fee2e2", photos: [] },
  { id: "jeon-yu-jin", name: "전유진", query: "전유진 가수", titleBadge: "현역가왕 1대 · 감성 트롯", cheerMessage: "잔잔한 감동처럼 마음이 편안한 하루 보내세요! 🌊", themeColor: "#0e7490", subColor: "#cffafe", photos: [] }
];

function buildFallbackCardDataUrl(singer, variantIndex = 1) {
  const concepts = [
    { label: "콘서트 스페셜 포토", bg1: "#ffffff", icon: "🎤" },
    { label: "팬미팅 베스트 컷", bg1: "#fef9c3", icon: "💖" },
    { label: "무대 엔딩 요정 컷", bg1: "#fce7f3", icon: "✨" }
  ];
  const c = concepts[(variantIndex - 1) % concepts.length];

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <radialGradient id="g" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="${c.bg1}"/>
        <stop offset="55%" stop-color="${singer.subColor}"/>
        <stop offset="100%" stop-color="${singer.themeColor}"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <circle cx="300" cy="240" r="165" fill="#ffffff" opacity="0.9" stroke="${singer.themeColor}" stroke-width="8"/>
    <text x="300" y="232" text-anchor="middle" font-size="90">${c.icon}</text>
    <text x="300" y="308" text-anchor="middle" font-family="sans-serif" font-size="40" font-weight="900" fill="${singer.themeColor}">
      ${singer.name}
    </text>
    <text x="300" y="352" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="700" fill="#44403c">
      ${c.label} #${variantIndex}
    </text>
    <rect x="85" y="465" width="430" height="72" rx="18" fill="rgba(28, 25, 23, 0.86)" stroke="#fbbf24" stroke-width="3"/>
    <text x="300" y="509" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#fef08a">
      ★ ${singer.name} 팬덤 스페셜 에디션 ★
    </text>
  </svg>
  `.trim();

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
