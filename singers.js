const TROT_SINGERS = [
  { id: "lim-young-woong", name: "임영웅", titleBadge: "미스터트롯 眞 · 영웅시대", cheerMessage: "건행하세요! 오늘도 빛나는 하루 되세요! 💙", themeColor: "#1d4ed8", subColor: "#dbeafe" },
  { id: "young-tak", name: "영탁", titleBadge: "미스터트롯 善 · 영탁이딱이야", cheerMessage: "찐이야~ 오늘 퍼즐 실력도 완전 찐이야! 👍", themeColor: "#b91c1c", subColor: "#fee2e2" },
  { id: "lee-chan-won", name: "이찬원", titleBadge: "미스터트롯 美 · 찬또배기", cheerMessage: "진또배기처럼 구수하고 기분 좋은 하루 보내세요! 🎶", themeColor: "#d97706", subColor: "#fef3c7" },
  { id: "jeong-dong-won", name: "정동원", titleBadge: "트롯 왕자 · 우주총동원", cheerMessage: "경쾌하고 신나는 하루 되세요! 🎷", themeColor: "#15803d", subColor: "#dcfce7" },
  { id: "jang-min-ho", name: "장민호", titleBadge: "트롯 신사 · 민호특공대", cheerMessage: "멋지고 품격 있는 하루 보내세요! ✨", themeColor: "#4338ca", subColor: "#e0e7ff" },
  { id: "kim-hee-jae", name: "김희재", titleBadge: "희랑별 · 퍼포먼스 트롯", cheerMessage: "활기차고 매력 넘치는 하루 되세요! 🌟", themeColor: "#c026d3", subColor: "#fae8ff" },
  { id: "ahn-sung-hoon", name: "안성훈", titleBadge: "미스터트롯2 眞 · 후니애니", cheerMessage: "따뜻한 진심처럼 행복한 하루 보내세요! 🧡", themeColor: "#ea580c", subColor: "#ffedd5" },
  { id: "park-ji-hyun", name: "박지현", titleBadge: "미스터트롯2 善 · 엔돌핀", cheerMessage: "오늘도 웃음 가득한 하루 되세요! ⚡", themeColor: "#0284c7", subColor: "#e0f2fe" },
  { id: "jin-hae-sung", name: "진해성", titleBadge: "미스터트롯2 美 · 정통 트롯", cheerMessage: "정통 트롯의 깊은 맛처럼 든든한 하루 보내세요! 🎼", themeColor: "#374151", subColor: "#e5e7eb" },
  { id: "kim-yong-bin", name: "김용빈", titleBadge: "미스터트롯3 眞 · 트롯 황태자", cheerMessage: "감성 가득한 하루 되세요! 👑", themeColor: "#7e22ce", subColor: "#f3e8ff" },
  { id: "son-bin-ah", name: "손빈아", titleBadge: "미스터트롯3 善 · 사이다 보컬", cheerMessage: "상쾌한 하루 보내세요! 🎤", themeColor: "#0f766e", subColor: "#ccfbf1" },
  { id: "cheon-rok-dam", name: "천록담", titleBadge: "미스터트롯3 美 · 감성 소울트롯", cheerMessage: "깊은 울림이 있는 멋진 하루 되세요! 🎵", themeColor: "#9a3412", subColor: "#ffedd5" },
  { id: "chun-gil", name: "춘길", titleBadge: "미스터트롯3 · 깊은 울림", cheerMessage: "행복한 하루 보내세요! 🍂", themeColor: "#78350f", subColor: "#fef3c7" },
  { id: "choi-jae-myung", name: "최재명", titleBadge: "미스터트롯3 · 감성 보컬", cheerMessage: "기분 좋은 하루 보내세요! 🌈", themeColor: "#0369a1", subColor: "#e0f2fe" },
  { id: "nam-seung-min", name: "남승민", titleBadge: "트롯 효자 · 승민이네", cheerMessage: "평안한 하루 보내세요! 🌻", themeColor: "#65a30d", subColor: "#ecfccb" },
  { id: "song-ga-in", name: "송가인", titleBadge: "미스트롯 眞 · 어게인", cheerMessage: "건강하고 복 많이 받으세요! 💖", themeColor: "#be185d", subColor: "#fce7f3" },
  { id: "yang-ji-eun", name: "양지은", titleBadge: "미스트롯2 眞 · 힘의 소리", cheerMessage: "맑고 힘찬 하루 되세요! 🌸", themeColor: "#db2777", subColor: "#fdf2f8" },
  { id: "jung-seo-joo", name: "정서주", titleBadge: "미스트롯3 眞 · 천재 소녀", cheerMessage: "기분 좋은 하루 되세요! 🎀", themeColor: "#e11d48", subColor: "#ffe4e6" },
  { id: "bae-ah-hyun", name: "배아현", titleBadge: "미스트롯3 善 · 정통 꺾기", cheerMessage: "품격 있는 하루 보내세요! 🌺", themeColor: "#9333ea", subColor: "#f3e8ff" },
  { id: "oh-yu-jin", name: "오유진", titleBadge: "미스트롯3 美 · 트롯 요정", cheerMessage: "상큼한 에너지로 활기찬 하루 되세요! 🍓", themeColor: "#f43f5e", subColor: "#ffe4e6" },
  { id: "hong-ja", name: "홍자", titleBadge: "미스트롯 · 홍자시대", cheerMessage: "따뜻하고 멋진 하루 보내세요! ❤️", themeColor: "#b91c1c", subColor: "#fee2e2" },
  { id: "jung-mi-ae", name: "정미애", titleBadge: "미스트롯 善 · 트롯 맘", cheerMessage: "속 시원한 하루 보내세요! 🎤", themeColor: "#c2410c", subColor: "#ffedd5" },
  { id: "kim-da-hyun", name: "김다현", titleBadge: "국악 트롯 · 막내 여신", cheerMessage: "흥겹고 복된 하루 되세요! 🏮", themeColor: "#d97706", subColor: "#fef3c7" },
  { id: "kim-tae-yeon", name: "김태연", titleBadge: "아기 호랑이 · 신동 트롯", cheerMessage: "씩씩하고 멋진 하루 되세요! 🐯", themeColor: "#b45309", subColor: "#fef3c7" },
  { id: "park-seo-jin", name: "박서진", titleBadge: "장구의 신 · 닻별", cheerMessage: "신명나는 하루 보내세요! 🥁", themeColor: "#c2410c", subColor: "#ffedd5" },
  { id: "enoch", name: "에녹", titleBadge: "뮤지컬 트롯 · 젠틀맨", cheerMessage: "여유로운 하루 되세요! 🎩", themeColor: "#1e3a8a", subColor: "#dbeafe" },
  { id: "shin-seung-tae", name: "신승태", titleBadge: "카리스마 트롯 · 락트롯", cheerMessage: "통쾌한 하루 보내세요! 🔥", themeColor: "#991b1b", subColor: "#fee2e2" },
  { id: "jeon-yu-jin", name: "전유진", titleBadge: "현역가왕 1대 · 감성 트롯", cheerMessage: "마음이 편안한 하루 되세요! 🌊", themeColor: "#0e7490", subColor: "#cffafe" }
];

function buildCardDataUrl(singer, variantIndex = 1) {
  const concepts = [
    { label: "스페셜 포토카드 #1", bg1: "#ffffff", icon: "🎤" },
    { label: "팬덤 베스트 컷 #2", bg1: "#fef9c3", icon: "💖" },
    { label: "무대 하이라이트 #3", bg1: "#fce7f3", icon: "✨" }
  ];
  const c = concepts[(variantIndex - 1) % concepts.length];

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <radialGradient id="g" cx="50%" cy="40%" r="65%">
        <stop offset="0%" stop-color="${c.bg1}"/>
        <stop offset="55%" stop-color="${singer.subColor}"/>
        <stop offset="100%" stop-color="${singer.themeColor}"/>
      </radialGradient>
    </defs>
    <rect width="600" height="600" fill="url(#g)"/>
    <circle cx="300" cy="235" r="160" fill="#ffffff" opacity="0.92" stroke="${singer.themeColor}" stroke-width="8"/>
    <text x="300" y="228" text-anchor="middle" font-size="88">${c.icon}</text>
    <text x="300" y="305" text-anchor="middle" font-family="sans-serif" font-size="42" font-weight="900" fill="${singer.themeColor}">${singer.name}</text>
    <text x="300" y="348" text-anchor="middle" font-family="sans-serif" font-size="21" font-weight="700" fill="#44403c">${c.label}</text>
    <rect x="80" y="465" width="440" height="72" rx="18" fill="rgba(28, 25, 23, 0.88)" stroke="#fbbf24" stroke-width="3"/>
    <text x="300" y="509" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="800" fill="#fef08a">★ ${singer.name} 트롯 별빛 퍼즐 ★</text>
  </svg>`;

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
