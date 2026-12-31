/* ULIST: biểu tượng, bồ câu, bản đồ, hộp thoại, xuất Word */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

const I = {
  map: '<path d="M3 5.5l5-2 6 2 5-2v13l-5 2-6-2-5 2zM8 3.5v13M14 5.5v13"/>', users: '<circle cx="8.5" cy="7.5" r="3.2"/><path d="M2.8 18c.4-3.2 2.6-5 5.7-5s5.3 1.8 5.7 5M14.5 4.6a3.2 3.2 0 010 5.8M16.3 13.4c1.8.7 2.8 2.3 3 4.6"/>',
  home: '<path d="M3.5 10L11 3.5 18.5 10v8.5h-5V13h-5v5.5h-5z"/>', folder: '<path d="M3 6.5A1.5 1.5 0 014.500 5H9l2 2.500h6.500A1.500 1.500 0 0119 9v7.500a1.500 1.500 0 01-1.500 1.500h-13A1.500 1.500 0 013 16.500z"/>',
  chart: '<path d="M3 18.500h16M6 18V10M11 18V4M16 18v-5"/>', bag: '<path d="M4.500 7.500h13l-.8 11h-11.400zM8 9.500V6a3 3 0 016 0v3.500"/>', cup: '<path d="M7 3.500h8v5a4 4 0 01-8 0zM7 5H4c0 3 1 4.500 3.200 4.800M15 5h3c0 3-1 4.500-3.200 4.800M11 12.500v3M8 18.500h6M9 15.500h4"/>',
  search: '<circle cx="9.500" cy="9.500" r="5.500"/><path d="M14 14l4.500 4.500"/>', bell: '<path d="M5 15.500c1.500-1.500 1.500-3 1.500-6a4.500 4.500 0 019 0c0 3 0 4.500 1.500 6zM9 18.500h4"/>', plus: '<path d="M11 4.500v13M4.500 11h13"/>', minus: '<path d="M4.500 11h13"/>',
  check: '<path d="M5 11.500l4 4 8-9"/>', lock: '<rect x="5" y="10" width="12" height="8.500" rx="2"/><path d="M7.500 10V7.500a3.500 3.500 0 017 0V10"/>', video: '<rect x="2.500" y="6" width="11.500" height="10" rx="2.500"/><path d="M14 10l5-2.500v7L14 12"/>',
  up: '<path d="M11 18V4.500M5.500 10L11 4.500l5.500 5.500"/>', star: '<path d="M11 3l1.800 6.200L19 11l-6.200 1.800L11 19l-1.800-6.200L3 11l6.200-1.800z" fill="currentColor" stroke="none"/>', undo: '<path d="M7.500 5L4 8.500 7.500 12M4 8.500h8.500a5 5 0 010 10H9"/>', redo: '<path d="M14.500 5L18 8.500 14.500 12M18 8.500H9.500a5 5 0 000 10H13"/>',
  list: '<path d="M8 6h11M8 11h11M8 16h11M4 6h.01M4 11h.01M4 16h.01"/>', x: '<path d="M5.500 5.500l11 11M16.500 5.500l-11 11"/>', eye: '<path d="M2.500 11S5.500 5.500 11 5.500 19.500 11 19.500 11 16.500 16.500 11 16.500 2.500 11 2.500 11z"/><circle cx="11" cy="11" r="2.500"/>',
  snd: '<path d="M3.500 8.500h3l4.500-4v13l-4.500-4h-3zM14 8.300a4 4 0 010 5.400M16.500 5.800a7.500 7.500 0 010 10.400"/>', mute: '<path d="M3.500 8.500h3l4.500-4v13l-4.500-4h-3zM14.500 8.800l4.400 4.400M18.900 8.800l-4.400 4.400"/>',
  file: '<path d="M6 3h7l4 4v12H6zM13 3v4h4M9 11h5M9 14.500h5"/>', down: '<path d="M11 4v10M6.500 10L11 14.500 15.500 10M4.500 18.500h13"/>', mic: '<rect x="8" y="3" width="6" height="10" rx="3"/><path d="M5 10.500a6 6 0 0012 0M11 16.500V19"/>', dots: '<path d="M4.500 11h.01M11 11h.01M17.500 11h.01" stroke-width="3.200"/>', board: '<rect x="3" y="4" width="16" height="11" rx="2"/><path d="M8 18.500h6M11 15v3.500"/>', chat: '<path d="M4 17.500l1-3.500a7 7 0 113 3z"/>'
};
const ic = (n, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[n]}</svg>`;
const bread = (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><path d="M3.500 17.500C1 14 6 9 11 6s9.500-3 10.500 0-3 7.500-7.500 10.500-8.500 3.800-10.500 1z" fill="#f3c06e"/><path d="M8 11.500l2 3M12 8.800l2 3M16 6.800l1.600 2.800" stroke="#b9792b" stroke-width="1.700" stroke-linecap="round"/></svg>`;

/* ===== Bồ câu: vẽ theo mockup, thay màu và phụ kiện được ===== */
const COL = {
  grey: ['#b7bfd3', '#9ea8c0', '#e1e5ee', '#a9dcd3', '#dfe5f1'], purple: ['#ccc1f3', '#b5a7ec', '#ebe6fc', '#a9dcd3', '#ece7fc'], mint: ['#a6dcd4', '#86c8bf', '#daf2ee', '#f7bfcf', '#dbf3ee'],
  pink: ['#f7bfcf', '#eea2b8', '#fde3ea', '#ccc1f3', '#fde1e8'], yellow: ['#f5d97f', '#e9c65a', '#fbeec0', '#a9dcd3', '#fcefc3'], blue: ['#aaccf2', '#86b3e3', '#dcebfb', '#f5d97f', '#dbe9fa'], peach: ['#f8c6a6', '#eda983', '#fde7da', '#a9c8f0', '#fde8dc']
};
const WEAR = {
  scarf: '<path d="M59 289Q260 391 461 289V346Q260 450 59 346Z" fill="#8db0ec"/><path d="M308 370l60-4 21 124-60 6z" fill="#769ee3"/>',
  bow: '<path d="M191 311l64 32-64 45zM329 311l-64 32 64 45z" fill="#f28c9c"/><circle cx="260" cy="349" r="20" fill="#e36b80"/>',
  glass: '<g fill="#ffffff30" stroke="#3b3a52" stroke-width="13"><circle cx="188" cy="232" r="66"/><circle cx="332" cy="232" r="66"/></g><path d="M250 222q10-9 20 0" stroke="#3b3a52" stroke-width="12" fill="none"/>',
  cap: '<path d="M170 128h180v66q-90 32-180 0z" fill="#4a4866"/><path d="M128 119L260 62l132 57-132 57z" fill="#3b3a52"/><path d="M392 119v80" stroke="#f0c04a" stroke-width="9"/><circle cx="392" cy="203" r="14" fill="#f0c04a"/>',
  phone: '<path d="M68 216C64 96 134 44 260 44s196 52 192 172" fill="none" stroke="#f28c9c" stroke-width="27"/><rect x="28" y="196" width="72" height="116" rx="32" fill="#f28c9c"/><rect x="420" y="196" width="72" height="116" rx="32" fill="#f28c9c"/>',
  beanie: '<circle cx="260" cy="42" r="27" fill="#fff"/><path d="M118 172C122 88 180 56 260 56s138 32 142 116z" fill="#e36b80"/><rect x="104" y="144" width="312" height="46" rx="23" fill="#fbd9e2"/>',
  bag: '<path d="M136 252q-14 130 6 260M384 252q14 130-6 260" stroke="#7bbfa3" stroke-width="22" fill="none" stroke-linecap="round"/>'
};
const BG = { bgsan: '#cdebdf', bgchieu: '#d9cff8' };
function dove(c = 'grey', w = {}, o = {}) {
  const [b, wg, y, col] = COL[c] || COL.grey, k = o.k ? '' : ' class="blink"';
  return `<svg class="dove" viewBox="${o.vb || '0 20 520 620'}" ${o.w ? `width="${o.w}" height="${Math.round(o.w * (o.hr || 1.19))}"` : ''} aria-hidden="true">
${o.flat ? '' : '<ellipse cx="260" cy="608" rx="148" ry="21" fill="#0000000f"/>'}${w.back === 'bag' ? '<rect x="92" y="300" width="336" height="250" rx="76" fill="#8fd0b5"/>' : ''}
<path d="M194 540h30v52h-30zM296 540h30v52h-30z" fill="#f2a68a"/><ellipse cx="200" cy="592" rx="36" ry="15" fill="#f2a68a"/><ellipse cx="320" cy="592" rx="36" ry="15" fill="#f2a68a"/>
<ellipse cx="280" cy="102" rx="27" ry="38" transform="rotate(20 280 102)" fill="${b}"/><ellipse cx="260" cy="334" rx="210" ry="228" fill="${b}"/><ellipse cx="260" cy="430" rx="138" ry="120" fill="${y}"/>
<path d="M62 289Q260 391 458 289V312Q260 414 62 312Z" fill="${col}"/><ellipse cx="75" cy="415" rx="46" ry="93" transform="rotate(14 75 415)" fill="${wg}"/><ellipse cx="446" cy="415" rx="46" ry="93" transform="rotate(-14 446 415)" fill="${wg}"/>
<ellipse cx="131" cy="295" rx="27" ry="17" fill="#f08fa8a6"/><ellipse cx="389" cy="295" rx="27" ry="17" fill="#f08fa8a6"/>${WEAR[w.back] || ''}
<g${k}><circle cx="188" cy="232" r="54" fill="#fff"/><circle cx="332" cy="232" r="54" fill="#fff"/><g class="pup"><circle cx="197" cy="241" r="28.500" fill="#2f2c35"/><circle cx="323" cy="241" r="28.500" fill="#2f2c35"/><circle cx="208" cy="229" r="9" fill="#fff"/><circle cx="334" cy="229" r="9" fill="#fff"/></g></g>
<path d="M227 285q33-31 66 0-33 38-66 0z" fill="#f5b860"/>${WEAR[w.neck] || ''}${WEAR[w.eyes] || ''}${WEAR[w.head] || ''}</svg>`;
}
const GHOST = { id: '', n: 'Người đã rời', s: 'Người đã rời', k: '', c: 'grey', w: {} };
const P = id => D.ppl[id] || GHOST;          // tra người theo mã
const wearOf = id => P(id).w;
const isOn = id => ON.has(id);
const av = (id, s = 40) => { const p = P(id), bg = BG[p.w.bg] || COL[p.c][4]; return `<span class="av" style="width:${s}px;height:${s}px;background:${bg}" title="${esc(p.n)}">${dove(p.c, wearOf(id), { vb: '0 14 520 520', w: s, hr: 1, flat: 1, k: 1 })}</span>`; };
const avs = (ids, s = 32, max = 5) => `<span class="avs">${ids.slice(0, max).map(i => av(i, s)).join('')}${ids.length > max ? `<span class="more">+${ids.length - max}</span>` : ''}</span>`;
const medal = r => { const c = COL[{ green: 'mint', yellow: 'yellow', purple: 'purple', blue: 'blue', pink: 'pink', orange: 'peach' }[ROLE[r]?.c || 'yellow']]; return `<svg class="medal" viewBox="0 0 54 60" aria-hidden="true"><path d="M15 34l-6 22 9-4 6 7 4-21zM39 34l6 22-9-4-6 7-4-21z" fill="#e36b80"/><circle cx="27" cy="24" r="22" fill="#e9b93f"/><circle cx="27" cy="24" r="17" fill="${c[4]}"/><path d="M27 13l3.300 7 7.700.900-5.700 5.200 1.600 7.500L27 29.800l-6.900 3.800 1.600-7.500-5.700-5.200 7.700-.900z" fill="${c[1]}"/></svg>`; };
const chipR = (r, x = '') => `<span class="chip ${ROLE[r].c}">${ROLE[r].n}${x}</span>`;
const barH = (v, c = '') => `<div class="bar ${c}"><i style="width:${Math.max(0, Math.min(100, v))}%"></i></div>`;

/* ===== Bản đồ ULIS ===== */
const SPOT = {
  san: { n: 'Sân bóng', s: 'Tìm đồng đội', x: 1612, y: 369, c: '#7cc7a8', go: 'san-bong' },
  dn: { n: 'Homies Đa năng', s: 'Cuộc thi, ngoại khóa', x: 1560, y: 62, c: '#e9c65a', go: 'homies', room: 'DN' },
  c3: { n: 'Homies C3', s: 'Nghiên cứu', x: 735, y: 512, c: '#b5a7ec', go: 'homies', room: 'C3' },
  b2: { n: 'Homies B2', s: 'Bài tập học phần', x: 520, y: 800, c: '#8db0ec', go: 'homies', room: 'B2' },
  a2: { n: 'Homies A2', s: 'Báo cáo cho giảng viên', x: 830, y: 880, c: '#eea2b8', go: 'bao-cao' },
  sat: { n: 'Cổng Sắt', s: 'Cửa hàng', x: 1700, y: 726, c: '#f29f7a', go: 'cong-sat' }
};
/* Lối đi trên bản đồ: mỗi nơi nối ra đường nội bộ (y = 636). Đổi hình bản đồ thì sửa cả ở đây. */
const WAY = { cong: [[1190, 636]], sat: [[1806, 636]], san: [[1321, 636], [1321, 470], [1450, 470]], dn: [[1321, 636], [1321, 196], [1368, 196]], c3: [[900, 636], [900, 430]], b2: [[381, 636], [381, 850], [364, 850]], a2: [[1076, 636], [1076, 716]] };
for (const k in SPOT) SPOT[k].at = WAY[k].at(-1);
function route(a, b) {
  const p = [...(WAY[a] || WAY.cong)].reverse().concat(WAY[b] || WAY.cong);
  for (let i = 1; i < p.length;) { const [x, y] = p[i - 1], [u, v] = p[i], n = p[i + 1]; if (x === u && y === v || n && (u - x) * (n[1] - v) === (v - y) * (n[0] - u) && (u - x) * (n[0] - u) + (v - y) * (n[1] - v) < 0) { p.splice(i, 1); i = Math.max(1, i - 1); } else i++; }   // bỏ điểm trùng và đoạn đi quá rồi quay lại
  return p;
}
const span = p => p.reduce((s, q, i) => i ? s + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
function along(p, d) { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d <= l) return [a[0] + (b[0] - a[0]) * d / l, a[1] + (b[1] - a[1]) * d / l]; d -= l; } return p.at(-1); }
function mapSvg() {
  const B = (x, y, w, h, t, f = ['#e4ded4', '#d6cfc3']) => `<rect x="${x}" y="${y + 9}" width="${w}" height="${h}" rx="17" fill="${f[1]}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="17" fill="${f[0]}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="17" fill="url(#dots)"/>${t ? `<text x="${x + w / 2}" y="${y + h / 2 + 7}" font-size="20">${t}</text>` : ''}`;
  const tree = (x, y, s = 1) => `<rect x="${x - 17 * s}" y="${y - 19 * s}" width="${34 * s}" height="${42 * s}" rx="${17 * s}" fill="#a8d6c2"/><rect x="${x - 17 * s}" y="${y - 21 * s}" width="${34 * s}" height="${37 * s}" rx="${17 * s}" fill="#bfe3d3"/>`;
  const v = ['#d9d0f7', '#bfb2ee'], pk = ['#f9d2dd', '#eeafc2'];
  return `<svg viewBox="0 0 1935 934" preserveAspectRatio="none" aria-hidden="true"><defs><pattern id="dots" width="27" height="27" patternUnits="userSpaceOnUse"><circle cx="13" cy="13" r="4.300" fill="#ffffff66"/></pattern><pattern id="hat" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="15" height="34" fill="#e6e0d5"/></pattern></defs>
<rect width="1935" height="934" fill="#fff"/><g fill="#efeae2"><path d="M0 74h1283v507H0zM1360 74h575v507h-575zM0 656h356v278H0zM407 656h211v278H407zM668 656h1267v278H668z"/></g><rect x="409" y="666" width="207" height="268" rx="16" fill="url(#hat)"/>
<path d="M900 650V396M1076 650V716M1350 196H1386M1350 470H1386M364 850H334" stroke="#fff" stroke-width="42" fill="none"/>
<path d="M0 37h1935M0 618h1935" stroke="#e6dfd4" stroke-width="3" stroke-dasharray="7 5"/><rect x="30" y="18" width="232" height="36" fill="#fff"/><text x="146" y="41" font-size="20">Đường Phạm Văn Đồng</text><rect x="758" y="600" width="232" height="36" fill="#fff"/><text x="874" y="622" font-size="20">Đường nội bộ ĐHQGHN</text>
${B(10, 98, 259, 98, 'HT Nguyễn Văn Đạo')}${B(625, 101, 309, 88, 'HT Vũ Đình Liên')}${B(1094, 101, 143, 88, 'Bãi xe')}${B(54, 286, 281, 174, 'Khu tổ hợp dịch vụ')}${B(372, 226, 85, 175, 'B3')}${B(503, 199, 98, 175, 'C2')}${B(503, 417, 98, 118, 'C4')}${B(963, 199, 116, 175, 'C1')}${B(951, 406, 147, 79, 'C5')}${B(1129, 218, 114, 314, 'A6')}${B(1787, 95, 128, 464, '')}<text x="1851" y="300" font-size="20">Ký túc xá</text>
${B(23, 675, 303, 74, '')}<text x="120" y="720" font-size="20">Tòa Sunwah</text>${B(856, 713, 131, 78, 'A3')}${B(1374, 814, 302, 100, 'A1')}${B(1703, 680, 131, 194, '')}<text x="1768" y="852" font-size="20">A5</text>
<g class="hot" data-act="walk" data-k="c3">${B(625, 286, 299, 105, '', v)}${B(722, 235, 104, 210, '', v)}</g><g class="hot" data-act="walk" data-k="dn">${B(1384, 95, 376, 141, '', ['#f9e4a7', '#eacb73'])}</g>
<g class="hot" data-act="walk" data-k="san"><rect x="1384" y="271" width="376" height="280" rx="17" fill="#9dd3bb"/><rect x="1384" y="262" width="376" height="280" rx="17" fill="#b8e1cf"/><path d="M1431 262h47v280h-47zM1525 262h47v280h-47zM1619 262h47v280h-47zM1713 262h30q17 0 17 17v246q0 17-17 17h-30z" fill="#c5e7d8"/><g fill="none" stroke="#eef9f3" stroke-width="3"><rect x="1409" y="287" width="326" height="229" rx="7"/><path d="M1572 287v229"/><circle cx="1572" cy="402" r="33"/></g></g>
<g class="hot" data-act="walk" data-k="b2">${B(23, 770, 313, 151, '', ['#c4dbf7', '#9dbfea'])}</g><g class="hot" data-act="walk" data-k="a2">${B(1017, 716, 118, 206, '', pk)}${B(1118, 854, 179, 68, '', pk)}</g>
<g class="hot" data-act="walk" data-k="sat"><path d="M1846 602h17v51h-17zM1909 602h17v51h-17z" fill="#f7b99b"/><path d="M1870 604v49M1880 604v49M1890 604v49M1900 604v49" stroke="#f7b99b" stroke-width="4"/><rect x="1844" y="585" width="81" height="18" rx="7" fill="#f29f7a"/></g>
${tree(102, 512)}${tree(160, 517, .85)}${tree(219, 512)}${tree(277, 517, .85)}${tree(1492, 566, .8)}${tree(1576, 566, .8)}${tree(1660, 566, .8)}${tree(755, 696)}${tree(803, 706, .8)}${tree(1192, 696)}${tree(1257, 700, .85)}${tree(1874, 745, 1.1)}
<g><rect x="1249" y="78" width="112" height="32" rx="16" fill="#8a8278"/><text x="1305" y="100" font-size="18" style="fill:#fff">Cổng số 2</text><rect x="16" y="598" width="200" height="32" rx="16" fill="#8a8278"/><text x="116" y="620" font-size="18" style="fill:#fff">Cổng 144 Xuân Thủy</text></g></svg>`;
}
let mz = 1;
function mapHtml(pos, extra) {
  const at = (WAY[pos] || WAY.cong).at(-1), X = x => (x / 1935 * 100).toFixed(2) + '%', Y = y => (y / 934 * 100).toFixed(2) + '%';
  const npc = (id, x, y, s) => `<span class="dv" style="left:${X(x)};top:${Y(y)};width:${s}%" title="${esc(P(id).n)}">${dove(P(id).c, wearOf(id), { flat: 1 })}</span>`;
  const q = {}, near = Object.entries(PRES).filter(([id]) => id !== me().id && D.ppl[id]).slice(0, 10).map(([id, v]) => { const k = WAY[v.at] ? v.at : 'cong', n = q[k] = (q[k] || 0) + 1, [x, y] = along(route(k, 'cong').concat([[240, 636]]), 18 + n * 54); return npc(id, x, y, 2.3); }).join('');   // bạn đang mở ULIST
  return `<div class="mapw"><div class="maps" id="maps"><div class="mapi" id="mapi">${mapSvg()}${near}
${Object.entries(SPOT).map(([k, s]) => `<button class="spot" style="left:${X(s.x)};top:${Y(s.y)}" data-act="walk" data-k="${k}"><i style="background:${s.c}"></i><span>${s.n}<small>${extra[k] || s.s}</small></span></button>`).join('')}
<span class="dv" id="meDv" data-act="coo" style="left:${X(at[0])};top:${Y(at[1])}"><b>Bạn</b>${dove(me().color, me().wear)}</span></div></div>
<div class="zoom">${sndBtn()}<button data-act="zoom" data-k="1" aria-label="Phóng to">${ic('plus')}</button><button data-act="zoom" data-k="-1" aria-label="Thu nhỏ">${ic('minus')}</button></div></div>`;
}
function sizeMap(center) {
  const m = $('#maps'), i = $('#mapi'); if (!m) return;
  i.style.width = Math.max(m.clientWidth, 980) * mz + 'px';
  if (center) { const d = $('#meDv'); m.scrollLeft = d.offsetLeft - m.clientWidth / 2; m.scrollTop = d.offsetTop - m.clientHeight / 1.6; }
}
function dragMap() {
  const m = $('#maps'); if (!m) return; let s = null;
  m.onpointerdown = e => { if (e.pointerType === 'mouse' && !e.target.closest('button')) s = [e.clientX, e.clientY, m.scrollLeft, m.scrollTop]; };
  m.onpointermove = e => { if (s) { m.classList.add('drag'); m.scrollLeft = s[2] - e.clientX + s[0]; m.scrollTop = s[3] - e.clientY + s[1]; } };
  m.onpointerup = m.onpointerleave = () => { s = null; m.classList.remove('drag'); };
}

/* ===== Hộp thoại, thông báo ===== */
let modalNow = null, lastFocus = null;
function modal(html, cls = '') {
  if (!modalNow) lastFocus = document.activeElement; modalNow = true;
  $('#layer').innerHTML = `<div class="ov" data-act="ovclose"><div class="mod ${cls}" role="dialog" aria-modal="true">${html}<button class="x" data-act="close" aria-label="Đóng">${ic('x')}</button></div></div>`;
  const f = $('#layer [autofocus]') || $('#layer .mod button,#layer .mod input,#layer .mod select,#layer .mod textarea'); f?.focus({ preventScroll: true });
}
function closeModal() { $('#layer').innerHTML = ''; modalNow = null; lastFocus?.isConnected && lastFocus.focus({ preventScroll: true }); }
function toast(t, bad) {
  snd(bad ? 'no' : 'ok');
  const d = document.createElement('div'); d.className = 'toast'; if (bad) d.style.background = '#a3304c'; d.textContent = t; const b = $('#toasts'); b.append(d);
  while (b.children.length > 2) b.firstChild.remove(); setTimeout(() => d.remove(), 3800);
}
function confetti() {
  snd('win');
  if (calm) return; const c = document.createElement('div'); c.className = 'conf';
  c.innerHTML = Array.from({ length: 70 }, (_, i) => `<i style="left:${Math.random() * 100}%;background:${['#f28c9c', '#8db0ec', '#7cc7a8', '#f5d97f', '#b5a7ec'][i % 5]};animation-delay:${Math.random() * .9}s"></i>`).join('');
  document.body.append(c); setTimeout(() => c.remove(), 3800);
}

/* Ghi tệp .docx thật (một tệp zip không nén, ba phần XML) */
function docx(blocks) {
  const X = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]).replace(/[\u0000-\u0008\u000b-\u001f]/g, ' ');
  const run = (t, sz, b) => `<w:r><w:rPr><w:rFonts w:ascii="Times New Roman" w:hAnsi="Times New Roman" w:cs="Times New Roman"/>${b ? '<w:b/>' : ''}<w:sz w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${X(t)}</w:t></w:r>`;
  const para = (t, sz = 26, b = 0) => `<w:p><w:pPr><w:spacing w:before="${b ? 200 : 0}" w:after="120" w:line="312" w:lineRule="auto"/></w:pPr>${run(t, sz, b)}</w:p>`;
  const line = ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(k => `<w:${k} w:val="single" w:sz="4" w:color="888888"/>`).join(''), W3 = [2700, 1200, 5100];
  let body = '', tb = '';
  const flush = () => { if (tb) body += `<w:tbl><w:tblPr><w:tblW w:w="9000" w:type="dxa"/><w:tblBorders>${line}</w:tblBorders></w:tblPr><w:tblGrid>${W3.map(w => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>${tb}</w:tbl>`; tb = ''; };
  blocks.forEach(([k, v], i) => { if (k === 'tr') { tb += `<w:tr>${v.map((c, j) => `<w:tc><w:tcPr><w:tcW w:w="${W3[j]}" w:type="dxa"/></w:tcPr>${para(c, 24, blocks[i - 1]?.[0] !== 'tr')}</w:tc>`).join('')}</w:tr>`; return; } flush(); body += para(v, k === 'h1' ? 34 : k === 'h2' ? 28 : 26, k !== 'p'); });
  flush();
  const H = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', O = 'http://schemas.openxmlformats.org/', files = [
    ['[Content_Types].xml', `${H}<Types xmlns="${O}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ['_rels/.rels', `${H}<Relationships xmlns="${O}package/2006/relationships"><Relationship Id="rId1" Type="${O}officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ['word/document.xml', `${H}<w:document xmlns:w="${O}wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1700" w:header="709" w:footer="709" w:gutter="0"/></w:sectPr></w:body></w:document>`]];
  const crc = u => { let c = -1; for (const x of u) { c ^= x; for (let k = 0; k < 8; k++) c = c >>> 1 ^ (c & 1 ? 0xEDB88320 : 0); } return (c ^ -1) >>> 0; };
  const le = (...a) => a.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => v >>> 8 * i & 255)), out = [], dir = []; let at = 0;
  for (const [n, t] of files) { const N = new TextEncoder().encode(n), D = new TextEncoder().encode(t), c = crc(D), h = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5A21, 2], [c, 4], [D.length, 4], [D.length, 4], [N.length, 2], [0, 2]];
    out.push(new Uint8Array(le([0x04034b50, 4], ...h)), N, D); dir.push(new Uint8Array(le([0x02014b50, 4], [20, 2], ...h, [0, 2], [0, 2], [0, 2], [0, 4], [at, 4])), N); at += 30 + N.length + D.length; }
  const ds = dir.reduce((x, y) => x + y.length, 0);
  return new Blob([...out, ...dir, new Uint8Array(le([0x06054b50, 4], [0, 2], [0, 2], [3, 2], [3, 2], [ds, 4], [at, 4], [0, 2]))], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
}
function giveFile(name, blocks) { const a = document.createElement('a'); a.href = URL.createObjectURL(docx(blocks)); a.download = name + '.docx'; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); toast('Đã tải tệp Word.'); }
const text = h => new DOMParser().parseFromString(h, 'text/html').body.textContent || '';
const paras = h => text(h.replace(/<br\s*\/?>|<\/(div|p|li)>|<(div|p|ul|ol)>/g, '\n')).split('\n').map(x => x.trim()).filter(Boolean);
const fname = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/[^\w ]/g, '').trim().replace(/\s+/g, '-').slice(0, 60);
/* Nội dung do người khác viết luôn được lọc trước khi hiện */
const clean = h => DOMPurify.sanitize(h || '', { ALLOWED_TAGS: ['b', 'i', 'u', 'strong', 'em', 'mark', 'ul', 'ol', 'li', 'br', 'div', 'p'], ALLOWED_ATTR: [] });
function fromEditor(el) { const c = el.cloneNode(true); c.querySelectorAll('[style*=background]').forEach(x => { if (!x.style.backgroundColor || x.style.backgroundColor === 'transparent') return; const m = document.createElement('mark'); m.append(...x.childNodes); x.replaceWith(m); }); const h = clean(c.innerHTML); return text(h).trim() ? h : ''; }
