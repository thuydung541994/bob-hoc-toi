/* Hình của app. Phần lớn là hình Canva (thư mục hinh/, nền trong suốt), khai báo ở cuối file.
   Các hình SVG bên dưới là bản vẽ tạm cũ, chỉ còn dùng cho: ổ khoá, loa, bong bóng, mặt trời, mây. */
'use strict';

const O = '#3b2a20';
const svg = (vb, body, cls = '') =>
  `<svg class="art ${cls}" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg"><g stroke="${O}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</g></svg>`;
const speck = pts => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.4" fill="#fff" stroke="none" opacity=".85"/>`).join('');
const dot = (x, y, r = 4.5) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${O}" stroke="none"/>`;
const blush = (x, y, rx = 7) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.62}" fill="#ff9c9c" stroke="none" opacity=".85"/>`;

function starPath(cx, cy, R, r) {
  let d = '';
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
    d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
  }
  return d + 'Z';
}


const ART = {
  bob: () => svg('0 0 120 130', `
    <path d="M22 130 Q24 95 60 93 Q96 95 98 130Z" fill="#f07a0a"/>
    <path d="M47 95 L60 108 L73 95" fill="#fff"/>
    ${speck([[34, 118], [84, 112], [76, 124], [42, 106]])}
    <circle cx="20" cy="60" r="8" fill="#ffd8b5"/><circle cx="100" cy="60" r="8" fill="#ffd8b5"/>
    <circle cx="60" cy="56" r="40" fill="#ffd8b5"/>
    <path d="M21 54 C19 22 42 12 62 13 C86 14 103 30 99 55 C93 42 82 35 72 33 C66 41 52 41 45 34 C37 38 27 45 21 54Z" fill="#3d2a1e"/>
    ${dot(45, 61)}${dot(75, 61)}
    <path d="M57 69 Q60 72.5 63 69" fill="none" stroke-width="2.5"/>
    <path d="M47 78 Q60 92 73 78" fill="none"/>
    ${blush(34, 75)}${blush(86, 75)}`),

  star: (cls = '') => svg('0 0 100 100', `<path d="${starPath(50, 52, 44, 20)}" fill="#ffc531"/>${speck([[40, 40], [58, 56], [50, 68]])}`, cls),
  starGrey: () => svg('0 0 100 100', `<path d="${starPath(50, 52, 44, 20)}" fill="#e9dccb" stroke="#bda98f"/>`),

  orange: () => svg('0 0 60 60', `
    <circle cx="30" cy="33" r="22" fill="#ff8a1a"/>
    <path d="M30 12 Q42 2 48 10 Q40 18 30 12Z" fill="#5fb84a"/>
    <ellipse cx="22" cy="26" rx="5" ry="3.5" fill="#fff" stroke="none" opacity=".7"/>
    ${speck([[36, 40], [26, 44], [40, 30]])}`),

  strawberry: () => svg('0 0 60 60', `
    <path d="M30 14 C48 12 54 26 30 54 C6 26 12 12 30 14Z" fill="#f2443f"/>
    <path d="M18 16 L24 8 L30 14 L36 8 L42 16 Q30 22 18 16Z" fill="#5fb84a"/>
    ${[[24, 26], [36, 26], [30, 34], [22, 36], [38, 36], [30, 44]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="1.6" ry="2.4" fill="#ffe27a" stroke="none"/>`).join('')}`),

  lock: () => svg('0 0 60 60', `
    <path d="M18 28 V20 Q18 8 30 8 Q42 8 42 20 V28" fill="none" stroke-width="5" stroke="#fff"/>
    <path d="M18 28 V20 Q18 8 30 8 Q42 8 42 20 V28" fill="none"/>
    <rect x="11" y="27" width="38" height="27" rx="6" fill="#ffc531"/>
    <circle cx="30" cy="39" r="4" fill="${O}" stroke="none"/><path d="M30 41 L30 47"/>`),

  speaker: () => svg('0 0 60 60', `
    <path d="M10 23 H20 L32 12 V48 L20 37 H10Z" fill="#2b9bd6"/>
    <path d="M40 22 Q46 30 40 38" fill="none"/><path d="M45 16 Q55 30 45 44" fill="none"/>`),

  /* ---- Biểu tượng loại bài ---- */
  book: () => svg('0 0 100 100', `
    <path d="M6 30 L6 84 Q28 76 50 86 Q72 76 94 84 L94 30Z" fill="#2b9bd6"/>
    <path d="M50 30 Q30 18 11 26 L11 78 Q30 70 50 80Z" fill="#fff"/>
    <path d="M50 30 Q70 18 89 26 L89 78 Q70 70 50 80Z" fill="#fff"/>
    <path d="M19 38 Q30 34 42 40 M19 50 Q30 46 42 52 M19 62 Q30 58 42 64 M58 40 Q70 34 81 38 M58 52 Q70 46 81 50" fill="none" stroke-width="2.5" stroke="#f07a0a"/>
    ${speck([[14, 82], [86, 82]])}`),

  notebook: () => svg('0 0 100 100', `
    <rect x="18" y="10" width="58" height="80" rx="6" fill="#ffb24d"/>
    <rect x="28" y="18" width="42" height="64" rx="3" fill="#fff"/>
    <path d="M34 32 H64 M34 44 H64 M34 56 H64 M34 68 H56" stroke-width="2.5" stroke="#9cc9e8"/>
    ${[22, 36, 50, 64, 78].map(y => `<path d="M12 ${y} H24" stroke-width="4"/>`).join('')}
    <path d="M70 88 L88 34 L96 37 L78 91 L70 94Z" fill="#ffc531"/>
    <path d="M70 88 L78 91 L70 94Z" fill="${O}"/>
    <path d="M88 34 L90 28 L98 31 L96 37Z" fill="#f2828a"/>
    ${speck([[22, 86], [72, 14]])}`),

  pencil: () => svg('0 0 100 100', `
    <rect x="8" y="16" width="70" height="74" rx="5" fill="#fff"/>
    <path d="M14 32 H72 M14 48 H72 M14 64 H72 M14 80 H72" stroke-width="2" stroke="#9cc9e8"/>
    <path d="M18 44 C24 30 28 30 28 44 C28 56 34 32 40 40 C44 46 46 36 52 38 C58 40 56 46 62 42" fill="none" stroke="#f07a0a" stroke-width="3.5"/>
    <path d="M56 86 L84 22 L95 27 L67 91 L56 96Z" fill="#2b9bd6"/>
    <path d="M56 86 L67 91 L56 96Z" fill="#ffd8b5"/>
    <path d="M84 22 L87 15 L98 20 L95 27Z" fill="#f2828a"/>`),

  sheet: () => svg('0 0 100 100', `
    <path d="M16 8 H66 L84 26 V92 H16Z" fill="#fff"/>
    <path d="M66 8 V26 H84" fill="#ffe3c2"/>
    <path d="M26 36 H62 M26 48 H74 M26 60 H74 M26 72 H50" stroke-width="2.5" stroke="#9cc9e8"/>
    <path d="${starPath(70, 76, 20, 9)}" fill="#ffc531"/>
    <circle cx="30" cy="22" r="5" fill="#f07a0a"/>`),

  /* ---- Thanh điều hướng ---- */
  navHome: () => svg('0 0 100 100', `
    <path d="M14 46 L50 14 L86 46 V88 H14Z" fill="#ffb24d"/>
    <rect x="40" y="60" width="20" height="28" rx="3" fill="#fff"/>
    <path d="${starPath(50, 40, 12, 5.5)}" fill="#ffc531"/>`),
  navGarden: () => svg('0 0 100 100', `
    <path d="M24 66 H76 L70 92 H30Z" fill="#f07a0a"/>
    <path d="M50 66 V34" fill="none" stroke-width="4"/>
    <path d="M50 46 Q30 20 16 34 Q30 52 50 46Z" fill="#5fb84a"/>
    <path d="M50 38 Q66 10 84 22 Q72 44 50 38Z" fill="#7cc950"/>
    <circle cx="70" cy="56" r="9" fill="#ff8a1a"/>`),
  navPet: () => svg('0 0 100 100', `
    <circle cx="50" cy="62" r="22" fill="#f4b46a"/>
    <circle cx="24" cy="40" r="10" fill="#f4b46a"/><circle cx="40" cy="22" r="10" fill="#f4b46a"/>
    <circle cx="60" cy="22" r="10" fill="#f4b46a"/><circle cx="76" cy="40" r="10" fill="#f4b46a"/>`),
  navShop: () => svg('0 0 100 100', `
    <rect x="14" y="40" width="72" height="50" rx="6" fill="#2b9bd6"/>
    <rect x="8" y="28" width="84" height="18" rx="5" fill="#57b6e8"/>
    <path d="M44 28 H56 V90 H44Z" fill="#ffc531"/>
    <path d="M50 28 Q30 4 24 18 Q24 28 50 28 Q76 28 76 18 Q70 4 50 28Z" fill="#ffc531"/>`),

  /* ---- Phần thưởng ---- */
  tv: () => svg('0 0 100 100', `
    <path d="M36 14 L50 28 L64 14" fill="none"/>
    <rect x="8" y="28" width="84" height="58" rx="10" fill="#2b9bd6"/>
    <rect x="16" y="35" width="68" height="44" rx="6" fill="#fff6ea"/>
    <path d="M42 46 L62 57 L42 68Z" fill="#f07a0a"/>
    <path d="M28 86 L24 94 M72 86 L76 94"/>`),
  car: () => svg('0 0 100 100', `
    <path d="M10 66 Q10 50 24 48 L34 30 Q38 24 46 24 H62 Q70 24 74 32 L82 48 Q92 50 92 64 V72 H10Z" fill="#f2443f"/>
    <path d="M38 34 Q40 30 46 30 H58 V48 H32Z" fill="#cfeaf7"/><path d="M64 30 Q68 30 70 34 L76 48 H64Z" fill="#cfeaf7"/>
    <circle cx="28" cy="74" r="11" fill="#555"/><circle cx="28" cy="74" r="4" fill="#ddd"/>
    <circle cx="74" cy="74" r="11" fill="#555"/><circle cx="74" cy="74" r="4" fill="#ddd"/>
    <path d="M50 8 L42 22 H50 L46 34 L60 16 H52 L56 8Z" fill="#ffc531" stroke-width="2.5"/>
    ${speck([[20, 60], [86, 58], [60, 62]])}`),
  paint: () => svg('0 0 100 100', `
    <rect x="18" y="80" width="44" height="12" rx="3" fill="#c98a4b"/>
    <path d="M24 80 Q22 56 30 50 Q24 40 30 30 Q40 18 50 30 Q56 40 50 50 Q58 56 56 80Z" fill="#fff"/>
    <path d="M30 50 Q40 46 50 50 Q58 56 56 80 H24 Q22 56 30 50Z" fill="#7cc950"/>
    ${dot(35, 36, 2.5)}${dot(45, 36, 2.5)}<path d="M36 43 Q40 46 44 43" fill="none" stroke-width="2"/>
    <path d="M70 70 L88 18 L94 20 L78 72Z" fill="#c98a4b"/>
    <path d="M68 68 Q66 82 74 84 Q82 82 80 72Z" fill="#f07a0a"/>
    <circle cx="80" cy="88" r="5" fill="#2b9bd6"/><circle cx="66" cy="92" r="4" fill="#f2443f"/>`),
  food: () => svg('0 0 100 100', `
    <path d="M30 16 Q26 24 32 30 M46 12 Q42 20 48 26 M62 16 Q58 24 64 30" fill="none" stroke="#bda98f"/>
    <path d="M8 46 H92 Q90 82 50 86 Q10 82 8 46Z" fill="#f07a0a"/>
    <path d="M14 46 Q30 34 50 40 Q70 34 86 46Z" fill="#ffe27a"/>
    <path d="M30 44 Q40 38 48 44 M54 42 Q64 36 72 42" fill="none" stroke-width="2.5"/>
    <circle cx="66" cy="40" r="6" fill="#f2443f"/><path d="M24 42 Q30 36 36 42Z" fill="#5fb84a"/>
    <path d="M70 10 L52 44 M84 14 L60 44" stroke-width="3.5"/>
    ${speck([[24, 60], [76, 62], [50, 74]])}`),
  gift: () => svg('0 0 100 100', `
    <rect x="16" y="42" width="68" height="48" rx="5" fill="#f2828a"/>
    <rect x="10" y="30" width="80" height="16" rx="4" fill="#f9a8ae"/>
    <path d="M44 30 H56 V90 H44Z" fill="#ffc531"/>
    <path d="M50 30 Q30 6 24 18 Q24 28 50 30 Q76 28 76 18 Q70 6 50 30Z" fill="#ffc531"/>`),

  /* ---- Dụng cụ vườn và thú cưng ---- */
  can: () => svg('0 0 120 90', `
    <path d="M28 30 Q28 10 50 10 Q72 10 72 30" fill="none" stroke-width="6"/>
    <path d="M28 30 Q28 10 50 10 Q72 10 72 30" fill="none" stroke="#2b9bd6" stroke-width="2.5"/>
    <path d="M18 30 H82 L76 82 H24Z" fill="#2b9bd6"/>
    <path d="M78 46 L112 22 L116 28 L82 60Z" fill="#57b6e8"/>
    <ellipse cx="114" cy="24" rx="5" ry="8" transform="rotate(35 114 24)" fill="#57b6e8"/>
    ${speck([[34, 50], [60, 64], [46, 70]])}`),
  bowl: () => svg('0 0 100 60', `
    <path d="M22 26 Q30 10 50 12 Q70 10 78 26Z" fill="#c98a4b"/>
    ${[[34, 20], [46, 16], [58, 18], [66, 23], [40, 25]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#a0642e" stroke-width="2"/>`).join('')}
    <path d="M10 26 H90 Q86 54 50 56 Q14 54 10 26Z" fill="#f07a0a"/>`),
  ball: () => svg('0 0 60 60', `<circle cx="30" cy="30" r="24" fill="#f2443f"/><path d="M8 24 Q30 36 52 24 M10 40 Q30 50 50 40" fill="none" stroke="#fff" stroke-width="5"/><path d="M8 24 Q30 36 52 24" fill="none" stroke-width="0"/>`),
  bubble: () => svg('0 0 40 40', `<circle cx="20" cy="20" r="16" fill="#cfeaf7" fill-opacity=".7" stroke="#57b6e8"/><ellipse cx="14" cy="13" rx="4" ry="3" fill="#fff" stroke="none"/>`),
  sun: () => svg('0 0 100 100', `
    ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return `<path d="M${50 + 32 * Math.cos(a)} ${50 + 32 * Math.sin(a)} L${50 + 46 * Math.cos(a)} ${50 + 46 * Math.sin(a)}" stroke="#ffb000" stroke-width="5"/>`; }).join('')}
    <circle cx="50" cy="50" r="24" fill="#ffc531"/>${dot(42, 48, 3)}${dot(58, 48, 3)}<path d="M42 57 Q50 64 58 57" fill="none" stroke-width="2.5"/>`),
  cloud: () => svg('0 0 120 60', `
    <path d="M20 50 Q4 50 6 36 Q8 24 24 26 Q28 8 50 10 Q66 4 76 20 Q96 14 104 30 Q118 32 114 44 Q112 52 100 50Z" fill="#fff"/>`),
};

/* ---- Cây: cam và dâu, 5 giai đoạn (0 mầm, 1 cây non, 2 cây lớn, 3 ra hoa, 4 có quả) ---- */
const FRUIT_POS = {
  cam: [[66, 108], [128, 88], [104, 134]],
  dau: [[62, 176], [138, 174]],
};

function fruitG(kind, i, x, y) {
  const shape = kind === 'cam'
    ? `<circle cx="0" cy="0" r="16" fill="#ff8a1a"/><path d="M0 -16 Q8 -26 16 -20 Q8 -12 0 -16Z" fill="#5fb84a"/><ellipse cx="-6" cy="-6" rx="4.5" ry="3" fill="#fff" stroke="none" opacity=".7"/>`
    : `<path d="M0 -14 C16 -16 20 -2 0 22 C-20 -2 -16 -16 0 -14Z" fill="#f2443f"/><path d="M-11 -12 L-6 -20 L0 -14 L6 -20 L11 -12 Q0 -6 -11 -12Z" fill="#5fb84a"/>` +
      [[-6, -4], [6, -4], [0, 4], [-4, 12], [4, 12]].map(([a, b]) => `<ellipse cx="${a}" cy="${b}" rx="1.5" ry="2.3" fill="#ffe27a" stroke="none"/>`).join('');
  return `<g transform="translate(${x} ${y})"><g class="fruit" data-act="harvest" data-k="${kind}" data-i="${i}"><circle r="26" fill="transparent" stroke="none"/>${shape}</g></g>`;
}

function blob(circles, fill) {
  // vẽ viền trước, rồi phủ màu lên để chỉ còn viền ngoài
  const c = circles.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"`);
  return c.map(s => `${s} fill="${fill}" stroke-width="6"/>`).join('') + c.map(s => `${s} fill="${fill}" stroke="none"/>`).join('');
}

function plantSVG(kind, stage, fr) {
  let b = '';
  if (kind === 'cam') {
    b += `<ellipse cx="100" cy="214" rx="82" ry="14" fill="#c98a4b"/>`;
    if (stage === 0) {
      b += `<path d="M100 212 V186" fill="none" stroke-width="4"/>
        <path d="M100 192 Q84 176 74 188 Q86 202 100 192Z" fill="#7cc950"/><path d="M100 190 Q116 172 128 184 Q116 200 100 190Z" fill="#5fb84a"/>`;
    } else if (stage === 1) {
      b += `<path d="M95 212 L97 150 H103 L105 212Z" fill="#a0642e"/>${blob([[100, 136, 30], [80, 150, 18], [120, 150, 18]], '#5fb84a')}
        <ellipse cx="90" cy="126" rx="8" ry="5" fill="#86d16a" stroke="none"/>`;
    } else {
      b += `<path d="M86 212 Q92 170 94 128 L106 128 Q108 170 114 212Z" fill="#a0642e"/>
        <path d="M96 160 L76 140 M104 150 L124 134" fill="none" stroke-width="5"/>
        ${blob([[62, 112, 38], [100, 78, 46], [140, 108, 38], [100, 124, 42], [76, 82, 30], [126, 80, 30]], '#5fb84a')}
        <ellipse cx="84" cy="64" rx="12" ry="7" fill="#86d16a" stroke="none"/><ellipse cx="136" cy="96" rx="9" ry="6" fill="#86d16a" stroke="none"/>
        ${speck([[60, 120], [112, 100], [140, 124], [90, 140], [118, 60]])}`;
      if (stage === 3) b += [[70, 96], [104, 64], [138, 102], [92, 126], [120, 126]].map(([x, y]) =>
        `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${6 * Math.cos(a * Math.PI / 180)}" cy="${6 * Math.sin(a * Math.PI / 180)}" r="4.5" fill="#fff" stroke-width="1.5"/>`).join('')}<circle r="3" fill="#ffc531" stroke-width="1.5"/></g>`).join('');
      if (stage === 4) FRUIT_POS.cam.forEach(([x, y], i) => { if (fr && fr[i]) b += fruitG('cam', i, x, y); });
    }
  } else {
    b += `<path d="M24 214 Q30 196 100 194 Q170 196 176 214Z" fill="#a0642e"/>`;
    if (stage === 0) {
      b += `<path d="M100 200 V180" fill="none" stroke-width="4"/>
        <path d="M100 186 Q86 170 76 182 Q88 196 100 186Z" fill="#7cc950"/><path d="M100 184 Q114 166 126 178 Q114 194 100 184Z" fill="#5fb84a"/>`;
    } else if (stage === 1) {
      b += `<path d="M100 200 V172 M100 186 L80 168 M100 184 L120 166" fill="none" stroke-width="3.5"/>
        ${blob([[100, 160, 16], [76, 160, 14], [124, 158, 14]], '#4fae45')}`;
    } else {
      b += `<path d="M100 200 V150 M100 186 L64 160 M100 182 L136 158 M70 166 L62 176 M132 164 L138 174" fill="none" stroke-width="3.5"/>
        ${blob([[100, 132, 30], [66, 146, 26], [134, 144, 26], [84, 116, 20], [118, 114, 20], [48, 160, 16], [152, 158, 16]], '#4fae45')}
        <ellipse cx="88" cy="112" rx="9" ry="5" fill="#7cc950" stroke="none"/>
        ${speck([[70, 150], [130, 140], [100, 122]])}`;
      if (stage === 3) b += [[72, 128], [104, 106], [134, 130]].map(([x, y]) =>
        `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle cx="${7 * Math.cos(a * Math.PI / 180)}" cy="${7 * Math.sin(a * Math.PI / 180)}" r="5.5" fill="#fff" stroke-width="1.5"/>`).join('')}<circle r="3.5" fill="#ffc531" stroke-width="1.5"/></g>`).join('');
      if (stage === 4) FRUIT_POS.dau.forEach(([x, y], i) => { if (fr && fr[i]) b += fruitG('dau', i, x, y); });
    }
  }
  return svg('0 0 200 230', b, 'plant-svg');
}

/* ---- Thú cưng: chó, mèo, khủng long ---- */
function petSVG(kind, sad) {
  const mouth = sad
    ? `<path d="M90 116 Q100 108 110 116" fill="none"/>`
    : `<path d="M88 108 Q100 122 112 108" fill="none"/>`;
  const brows = sad ? `<path d="M72 68 L86 72 M128 68 L114 72" fill="none" stroke-width="2.5"/>` : '';
  const tear = sad ? `<path d="M124 90 Q128 98 124 102 Q120 98 124 90Z" fill="#9cc9e8" stroke-width="1.5"/>` : '';
  let b = '';
  if (kind === 'cho') {
    b = `<path d="M146 150 Q178 140 172 108 Q186 120 180 146 Q170 166 146 164Z" fill="#f4b46a"/>
      <ellipse cx="100" cy="152" rx="50" ry="38" fill="#f4b46a"/>
      <ellipse cx="100" cy="160" rx="26" ry="22" fill="#ffe3c2"/>
      <ellipse cx="72" cy="188" rx="15" ry="9" fill="#f4b46a"/><ellipse cx="128" cy="188" rx="15" ry="9" fill="#f4b46a"/>
      <circle cx="100" cy="86" r="50" fill="#f4b46a"/>
      <path d="M126 50 Q144 46 146 66 Q136 74 124 64Z" fill="#c98a4b" stroke="none"/>
      <path d="M58 52 Q30 62 36 110 Q54 116 64 84Z" fill="#9a5b2e"/><path d="M142 52 Q170 62 164 110 Q146 116 136 84Z" fill="#9a5b2e"/>
      <ellipse cx="100" cy="104" rx="22" ry="16" fill="#ffe3c2"/>
      <ellipse cx="100" cy="95" rx="7" ry="5" fill="${O}"/>
      ${dot(80, 80)}${dot(120, 80)}${mouth}${brows}${tear}
      ${sad ? '' : `<path d="M96 114 Q100 126 104 114Z" fill="#f2828a" stroke-width="2"/>`}
      ${blush(70, 98)}${blush(130, 98)}
      ${speck([[80, 140], [126, 146], [110, 46], [70, 60]])}`;
  } else if (kind === 'meo') {
    b = `<path d="M148 168 Q190 160 178 120 Q172 104 160 110 Q172 124 166 140 Q160 152 144 152Z" fill="#ffa64d"/>
      <ellipse cx="100" cy="154" rx="46" ry="36" fill="#ffa64d"/>
      <ellipse cx="100" cy="162" rx="24" ry="20" fill="#ffe3c2"/>
      <ellipse cx="74" cy="188" rx="14" ry="9" fill="#ffa64d"/><ellipse cx="126" cy="188" rx="14" ry="9" fill="#ffa64d"/>
      <path d="M54 66 L58 20 L92 46Z" fill="#ffa64d"/><path d="M146 66 L142 20 L108 46Z" fill="#ffa64d"/>
      <path d="M62 52 L64 32 L80 46Z" fill="#f9a8ae" stroke="none"/><path d="M138 52 L136 32 L120 46Z" fill="#f9a8ae" stroke="none"/>
      <circle cx="100" cy="88" r="48" fill="#ffa64d"/>
      <path d="M90 44 L92 58 M100 42 V58 M110 44 L108 58" fill="none" stroke="#d9741e" stroke-width="4"/>
      <path d="M140 140 L150 134 M144 156 L154 152" stroke="#d9741e" stroke-width="4"/>
      ${dot(80, 84)}${dot(120, 84)}
      <path d="M95 98 H105 L100 104Z" fill="#f2828a" stroke-width="2"/>
      ${sad ? `<path d="M90 116 Q100 108 110 116" fill="none"/>` : `<path d="M88 106 Q94 114 100 106 Q106 114 112 106" fill="none"/>`}
      ${brows}${tear}
      <path d="M50 96 L74 100 M50 108 L74 106 M150 96 L126 100 M150 108 L126 106" stroke-width="2"/>
      ${blush(70, 100)}${blush(130, 100)}${speck([[82, 150], [120, 144], [70, 70]])}`;
  } else {
    b = `<path d="M140 170 Q186 168 192 128 Q176 148 140 142Z" fill="#6cc26a"/>
      ${[[52, 50], [70, 34], [92, 26], [114, 28], [134, 38]].map(([x, y], i) => `<path d="M${x - 12} ${y + 10} L${x} ${y - 12} L${x + 12} ${y + 10}Z" fill="#ff9a3c" transform="rotate(${-40 + i * 20} ${x} ${y})"/>`).join('')}
      <ellipse cx="100" cy="152" rx="48" ry="38" fill="#6cc26a"/>
      <ellipse cx="100" cy="160" rx="28" ry="24" fill="#d9f2b4"/>
      <path d="M86 150 H114 M84 162 H116 M88 174 H112" fill="none" stroke="#a6d47e" stroke-width="2.5"/>
      <ellipse cx="72" cy="188" rx="15" ry="9" fill="#6cc26a"/><ellipse cx="128" cy="188" rx="15" ry="9" fill="#6cc26a"/>
      <circle cx="100" cy="86" r="50" fill="#6cc26a"/>
      <ellipse cx="100" cy="106" rx="30" ry="18" fill="#8fd68a" stroke="none"/>
      ${dot(80, 80)}${dot(120, 80)}
      <circle cx="92" cy="98" r="2.5" fill="${O}" stroke="none"/><circle cx="108" cy="98" r="2.5" fill="${O}" stroke="none"/>
      ${mouth}${brows}${tear}
      ${sad ? '' : `<path d="M94 110 L97 116 L100 110 M100 110 L103 116 L106 110" fill="#fff" stroke-width="1.5"/>`}
      ${blush(70, 98)}${blush(130, 98)}
      <path d="M58 140 Q48 146 52 156 M142 140 Q152 146 148 156" fill="none" stroke-width="5"/>
      ${speck([[72, 64], [130, 62], [80, 144], [124, 140], [100, 46]])}`;
  }
  return svg('0 0 200 200', b, 'pet-svg');
}

/* ================== Hình Canva (đã duyệt kiểu mắt chấm, tông cam) ================== */
const IMG = (n, cls = '') => `<img class="art ${cls}" src="hinh/${n}.png" alt="" draggable="false">`;
Object.assign(ART, {
  bob: () => IMG('bob-mat'),
  bobChao: () => IMG('bob-chao'), bobDoc: () => IMG('bob-doc'), bobNhay: () => IMG('bob-nhay'),
  bobSao: () => IMG('bob-sao'), bobLike: () => IMG('bob-like'),
  star: (cls = '') => IMG('i-sao', cls),
  orange: () => IMG('cam-qua'), strawberry: () => IMG('dau-qua'),
  book: () => IMG('i-sach'), notebook: () => IMG('i-vo'), pencil: () => IMG('i-tapviet'), sheet: () => IMG('i-phieu'),
  gift: () => IMG('i-qua'),
  navHome: () => IMG('i-sach'), navGarden: () => IMG('cam-1'), navPet: () => IMG('cho'), navShop: () => IMG('i-qua'),
  tv: () => IMG('tv'), car: () => IMG('xe-dien'), paint: () => IMG('to-tuong'), food: () => IMG('di-an'),
  can: () => IMG('binh-tuoi'), bowl: () => IMG('bat-an'), ball: () => IMG('bong'),
});

/* Cây: 0 mầm, 1 cây non, 2 cây lớn, 3 ra hoa, 4 có quả (dùng hình cây lớn, quả gắn lên để chạm hái) */
const PLANT_IMG = { cam: ['cam-0', 'cam-1', 'cam-2', 'cam-3', 'cam-2'], dau: ['dau-0', 'dau-1', 'dau-2', 'dau-3', 'dau-2'] };
const PLANT_H = [0.42, 0.68, 1, 1, 1];
const FRUIT_AT = { cam: [[27, 30], [72, 24], [50, 50]], dau: [[25, 56], [74, 50]] };   // tâm quả, % theo khung hình cây
plantSVG = function (kind, stage, fr) {
  const fruits = stage === 4 && fr ? FRUIT_AT[kind].map(([x, y], i) => fr[i]
    ? `<button class="fruit f-${kind}" data-act="harvest" data-k="${kind}" data-i="${i}" style="left:${x}%;top:${y}%">${IMG(kind === 'cam' ? 'cam-qua' : 'dau-qua')}</button>` : '').join('') : '';
  return `<div class="plant-box" style="height:${PLANT_H[stage] * 100}%">${IMG(PLANT_IMG[kind][stage], 'plant-img')}${fruits}</div>`;
};
petSVG = (kind, sad) => IMG(sad ? kind + '-buon' : kind, 'pet-img');