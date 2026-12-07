/**
 * 트롯 가수 데이터 목록
 * - 초상권/저작권 분쟁 예방을 위해 기본값은 자체 SVG 캐리커처 일러스트를 생성해 사용합니다.
 * - 실제 사진으로 교체하고 싶다면 `customImage: "assets/singers/파일명.jpg"` 경로를 입력하세요.
 */
const TROT_SINGERS = [
  {
    id: "lim-young-woong",
    name: "임영웅",
    titleBadge: "미스터트롯 眞 · 영웅시대",
    hitSong: "이제 나만 믿어요 / 별빛 같은 나의 사랑아",
    cheerMessage: "건행하세요! 오늘도 별빛처럼 빛나는 하루 되세요 💙",
    themeColor: "#1d4ed8",
    subColor: "#dbeafe",
    hairStyle: "comma",
    glasses: false,
    outfit: "suit-blue",
    customImage: ""
  },
  {
    id: "young-tak",
    name: "영탁",
    titleBadge: "미스터트롯 善 · 영탁이딱이야",
    hitSong: "막걸리 한잔 / 찐이야",
    cheerMessage: "찐이야~ 오늘 퍼즐 실력도 완전 찐이야! 👍",
    themeColor: "#b91c1c",
    subColor: "#fee2e2",
    hairStyle: "pomade",
    glasses: false,
    outfit: "suit-red",
    customImage: ""
  },
  {
    id: "lee-chan-won",
    name: "이찬원",
    titleBadge: "미스터트롯 美 · 찬또배기",
    hitSong: "진또배기 / 시절인연",
    cheerMessage: "진또배기처럼 구수하고 기분 좋은 하루 보내세요! 🎶",
    themeColor: "#d97706",
    subColor: "#fef3c7",
    hairStyle: "neat",
    glasses: false,
    outfit: "suit-gold",
    customImage: ""
  },
  {
    id: "jeong-dong-won",
    name: "정동원",
    titleBadge: "트롯 왕자 · 우주총동원",
    hitSong: "여백 / 보릿고개",
    cheerMessage: "색소폰 소리처럼 경쾌한 하루 되세요! 🎷",
    themeColor: "#15803d",
    subColor: "#dcfce7",
    hairStyle: "bangs",
    glasses: false,
    outfit: "suit-green",
    customImage: ""
  },
  {
    id: "jang-min-ho",
    name: "장민호",
    titleBadge: "트롯 신사 · 민호특공대",
    hitSong: "남자는 말합니다 / 역쩐인생",
    cheerMessage: "트롯 신사처럼 멋지고 품격 있는 하루 보내세요! ✨",
    themeColor: "#4338ca",
    subColor: "#e0e7ff",
    hairStyle: "gentle",
    glasses: false,
    outfit: "suit-navy",
    customImage: ""
  },
  {
    id: "kim-yong-bin",
    name: "김용빈",
    titleBadge: "미스터트롯3 眞 · 트롯 황태자",
    hitSong: "애인 / 금수저",
    cheerMessage: "감성 가득한 트롯 선율처럼 행복한 하루 되세요! 🌟",
    themeColor: "#7e22ce",
    subColor: "#f3e8ff",
    hairStyle: "wave",
    glasses: false,
    outfit: "suit-purple",
    customImage: ""
  },
  {
    id: "son-bin-ah",
    name: "손빈아",
    titleBadge: "미스터트롯3 善 · 사이다 보컬",
    hitSong: "가버린 사랑 / 땡벌",
    cheerMessage: "속이 뻥 뚫리는 사이다처럼 상쾌한 하루 보내세요! 🎤",
    themeColor: "#0f766e",
    subColor: "#ccfbf1",
    hairStyle: "pomade",
    glasses: false,
    outfit: "suit-teal",
    customImage: ""
  },
  {
    id: "cheon-rok-dam",
    name: "천록담",
    titleBadge: "미스터트롯3 美 · 감성 소울트롯",
    hitSong: "님의 등불 / 내 나이가 어때서",
    cheerMessage: "깊은 울림이 있는 멋진 하루 되세요! 🎵",
    themeColor: "#9a3412",
    subColor: "#ffedd5",
    hairStyle: "neat",
    glasses: true,
    outfit: "suit-brown",
    customImage: ""
  },
  {
    id: "song-ga-in",
    name: "송가인",
    titleBadge: "미스트롯 眞 · 어게인",
    hitSong: "가인이어라 / 엄마아리랑",
    cheerMessage: "가인이어라~ 오늘도 건강하고 복 많이 받으세요! 💖",
    themeColor: "#be185d",
    subColor: "#fce7f3",
    hairStyle: "hanbok-up",
    glasses: false,
    outfit: "hanbok-pink",
    customImage: ""
  },
  {
    id: "park-seo-jin",
    name: "박서진",
    titleBadge: "장구의 신 · 닻별",
    hitSong: "지나야 / 밀어밀어",
    cheerMessage: "신명나는 장구 장단처럼 신나는 하루 보내세요! 🥁",
    themeColor: "#c2410c",
    subColor: "#ffedd5",
    hairStyle: "bangs",
    glasses: false,
    outfit: "suit-orange",
    customImage: ""
  }
];

/**
 * 초상권 침해 없는 고품질 SVG 일러스트 카드 생성기
 */
function buildSingerIllustrationDataUrl(singer) {
  if (singer.customImage && singer.customImage.trim() !== "") {
    return singer.customImage;
  }

  const isFemale = singer.outfit.startsWith("hanbok");
  const hairBack = isFemale
    ? `<ellipse cx="300" cy="245" rx="125" ry="135" fill="#1f1a17"/>`
    : `<path d="M185 250 Q180 120 300 115 Q420 120 415 250 Z" fill="#1f1a17"/>`;

  const hairFront = isFemale
    ? `<path d="M190 230 Q230 145 300 145 Q370 145 410 230 Q365 180 300 185 Q235 180 190 230 Z" fill="#1f1a17"/>
       <circle cx="300" cy="118" r="34" fill="#1f1a17"/>
       <rect x="275" y="138" width="50" height="10" rx="5" fill="#f43f5e"/>`
    : singer.hairStyle === "comma"
    ? `<path d="M185 225 Q195 110 305 112 Q415 115 415 225 Q385 165 320 175 Q275 182 268 215 Q245 180 185 225 Z" fill="#1f1a17"/>`
    : singer.hairStyle === "pomade"
    ? `<path d="M188 220 Q190 100 315 105 Q418 115 412 220 Q365 155 300 155 Q235 155 188 220 Z" fill="#1f1a17"/>`
    : `<path d="M186 225 Q195 112 300 112 Q405 112 414 225 Q360 165 300 168 Q240 165 186 225 Z" fill="#1f1a17"/>`;

  const glassesSvg = singer.glasses
    ? `<g stroke="#1c1917" stroke-width="6" fill="rgba(255,255,255,0.25)">
         <rect x="220" y="232" width="64" height="44" rx="12"/>
         <rect x="316" y="232" width="64" height="44" rx="12"/>
         <line x1="284" y1="252" x2="316" y2="252"/>
       </g>`
    : "";

  const outfitSvg = isFemale
    ? `<path d="M120 560 Q140 400 300 390 Q460 400 480 560 Z" fill="${singer.themeColor}"/>
       <path d="M235 395 L300 470 L365 395 L340 390 L300 438 L260 390 Z" fill="#ffffff"/>
       <path d="M292 455 Q270 510 278 555" stroke="#fde047" stroke-width="10" fill="none" stroke-linecap="round"/>`
    : `<path d="M120 560 Q140 395 300 390 Q460 395 480 560 Z" fill="${singer.themeColor}"/>
       <polygon points="245,392 355,392 300,520" fill="#ffffff"/>
       <polygon points="288,405 312,405 305,495 295,495" fill="#fbbf24"/>
       <path d="M245 392 L272 480 L300 445" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="5"/>
       <path d="M355 392 L328 480 L300 445" fill="none" stroke="rgba(255,255,255,0.45)" stroke-width="5"/>`;

  const svg = `
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
    <defs>
      <radialGradient id="spot" cx="50%" cy="35%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="55%" stop-color="${singer.subColor}"/>
        <stop offset="100%" stop-color="${singer.themeColor}"/>
      </radialGradient>
    </defs>

    <!-- 무대 조명 배경 -->
    <rect width="600" height="600" fill="url(#spot)"/>
    <circle cx="300" cy="260" r="215" fill="none" stroke="#ffffff" stroke-width="4" stroke-dasharray="14 10" opacity="0.75"/>

    <!-- 음표 장식 -->
    <text x="58" y="110" font-size="46" fill="${singer.themeColor}" opacity="0.45">♪</text>
    <text x="505" y="130" font-size="52" fill="${singer.themeColor}" opacity="0.45">♫</text>
    <text x="72" y="450" font-size="42" fill="#ffffff" opacity="0.7">✦</text>
    <text x="500" y="430" font-size="42" fill="#ffffff" opacity="0.7">✦</text>

    <!-- 뒷머리 & 목 -->
    ${hairBack}
    <rect x="266" y="330" width="68" height="75" rx="20" fill="#f7c8a5"/>

    <!-- 의상 -->
    ${outfitSvg}

    <!-- 얼굴형 -->
    <path d="M205 225 Q205 355 300 365 Q395 355 395 225 Q395 150 300 150 Q205 150 205 225 Z" fill="#fed7ba"/>

    <!-- 귀 -->
    <ellipse cx="200" cy="262" rx="14" ry="24" fill="#f7c8a5"/>
    <ellipse cx="400" cy="262" rx="14" ry="24" fill="#f7c8a5"/>

    <!-- 눈썹 -->
    <path d="M228 222 Q252 210 276 220" stroke="#1f1a17" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M324 220 Q348 210 372 222" stroke="#1f1a17" stroke-width="7" fill="none" stroke-linecap="round"/>

    <!-- 반달 눈웃음 -->
    <path d="M234 252 Q253 236 272 252" stroke="#1f1a17" stroke-width="7" fill="none" stroke-linecap="round"/>
    <path d="M328 252 Q347 236 366 252" stroke="#1f1a17" stroke-width="7" fill="none" stroke-linecap="round"/>

    <!-- 볼터치 -->
    <ellipse cx="232" cy="280" rx="18" ry="10" fill="#fb7185" opacity="0.45"/>
    <ellipse cx="368" cy="280" rx="18" ry="10" fill="#fb7185" opacity="0.45"/>

    <!-- 코 & 환한 미소 -->
    <path d="M300 256 L294 284 L306 286" stroke="#d97757" stroke-width="5" fill="none" stroke-linecap="round"/>
    <path d="M262 304 Q300 342 338 304 Z" fill="#e11d48"/>
    <path d="M268 306 Q300 318 332 306 Z" fill="#ffffff"/>

    ${glassesSvg}
    ${hairFront}

    <!-- 마이크 -->
    <g transform="translate(365, 365) rotate(22)">
      <rect x="14" y="42" width="18" height="95" rx="8" fill="#334155"/>
      <circle cx="23" cy="28" r="24" fill="#94a3b8" stroke="#475569" stroke-width="4"/>
      <line x1="3" y1="28" x2="43" y2="28" stroke="#334155" stroke-width="3"/>
    </g>

    <!-- 하단 명패 -->
    <rect x="90" y="516" width="420" height="64" rx="32" fill="rgba(28, 25, 23, 0.86)" stroke="#fbbf24" stroke-width="4"/>
    <text x="300" y="558" text-anchor="middle" font-family="sans-serif" font-size="34" font-weight="900" fill="#fef08a">
      ★ ${singer.name} ★
    </text>
  </svg>
  `.trim();

  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
