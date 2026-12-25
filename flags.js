'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The flags of 1956, drawn by hand in a box of 30 x 20 and simplified for a small size.
const FLAGS = (() => {
  const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${c}"/>`;
  const star = (x, y, s, c, n = 5, k = 0.42) => `<path fill="${c}" d="${Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / n, q = i % 2 ? s * k : s; return `${i ? 'L' : 'M'}${(x + q * Math.cos(a)).toFixed(2)} ${(y + q * Math.sin(a)).toFixed(2)}`; }).join('')}z"/>`;
  const jack = (w, h) => `<svg x="0" y="0" width="${w}" height="${h}" viewBox="0 0 60 40" preserveAspectRatio="none"><path fill="#1f3a7d" d="M0 0h60v40H0z"/><path stroke="#fff" stroke-width="8" d="M0 0l60 40M60 0L0 40"/><path stroke="#c8202f" stroke-width="3" d="M0 0l60 40M60 0L0 40"/><path stroke="#fff" stroke-width="13" d="M30 0v40M0 20h60"/><path stroke="#c8202f" stroke-width="7.500" d="M30 0v40M0 20h60"/></svg>`;
  return {
    US: Array.from({ length: 13 }, (_, i) => r(0, i * 20 / 13, 30, 20 / 13 + .05, i % 2 ? '#f4f4f4' : '#b72a38')).join('') + r(0, 0, 13, 10.8, '#2c3a6b') + Array.from({ length: 12 }, (_, i) => `<circle cx="${1.9 + i % 4 * 3.05}" cy="${2.2 + (i / 4 | 0) * 3.2}" r=".75" fill="#fff"/>`).join(''),
    SU: r(0, 0, 30, 20, '#c4202b') + star(5.6, 3.4, 1.7, '#f0c23a') + '<path fill="none" stroke="#f0c23a" stroke-width="1.150" d="M4 9.900a2.700 2.700 0 1 0 2.700-3.300M4.300 6.800l3.600 3.600"/>',
    UK: jack(30, 20),
    FR: r(0, 0, 10, 20, '#24408e') + r(10, 0, 10, 20, '#f4f4f4') + r(20, 0, 10, 20, '#d0303c'),
    CN: r(0, 0, 30, 20, '#c4202b') + r(0, 0, 15, 10, '#22356f') + star(7.5, 5, 3.9, '#fff', 12, .6) + '<circle cx="7.500" cy="5" r="2.100" fill="#fff" stroke="#22356f" stroke-width=".5"/>',
    CU: [0, 1, 2, 3, 4].map(i => r(0, i * 4, 30, 4, i % 2 ? '#f4f4f4' : '#27408f')).join('') + '<path fill="#c4202b" d="M0 0l15 10L0 20z"/>' + star(5, 10, 3, '#fff'),
    PE: r(0, 0, 10, 20, '#c8202f') + r(10, 0, 10, 20, '#f4f4f4') + r(20, 0, 10, 20, '#c8202f') + '<path fill="#3c8a55" d="M12.700 8c0 4 1 5.500 2.300 6 1.300-.5 2.300-2 2.300-6z"/><path fill="#d9b23f" d="M13.400 10.600h3.200L15 13.200z"/>',
    BE: r(0, 0, 10, 20, '#161616') + r(10, 0, 10, 20, '#f0c93a') + r(20, 0, 10, 20, '#d0303c'),
    YU: r(0, 0, 30, 6.7, '#27408f') + r(0, 6.7, 30, 6.6, '#f4f4f4') + r(0, 13.3, 30, 6.7, '#c8202f') + star(15, 10.4, 6.2, '#f0c23a') + star(15, 10.4, 5, '#c8202f'),
    IR: r(0, 0, 30, 6.7, '#2f8a52') + r(0, 6.7, 30, 6.6, '#f4f4f4') + r(0, 13.3, 30, 6.7, '#c8202f') + '<circle cx="15.800" cy="8.700" r="1.700" fill="#d9a62e"/><path fill="#d9a62e" d="M12 9.800h5.500l1.200 1v2.500h-1v-1.500H13v1.500h-1z"/>',
    AU: r(0, 0, 30, 20, '#22356f') + jack(15, 10) + star(7.5, 15, 2.4, '#fff', 7) + [[22.5, 3.6], [26.2, 8], [19, 9], [22.5, 16.4]].map(([x, y]) => star(x, y, 1.4, '#fff', 7)).join(''),
    CO: r(0, 0, 30, 10, '#f0c93a') + r(0, 10, 30, 5, '#27408f') + r(0, 15, 30, 5, '#c8202f'),
    SE: r(0, 0, 30, 20, '#2a65a0') + r(9, 0, 4, 20, '#f0c93a') + r(0, 8, 30, 4, '#f0c93a'),
    IQ: r(0, 0, 30, 6.7, '#161616') + r(0, 6.7, 30, 6.6, '#f4f4f4') + r(0, 13.3, 30, 6.7, '#2f8a52') + '<path fill="#c4202b" d="M0 0l9 5v10l-9 5z"/>' + star(4.4, 7.2, 1.9, '#fff', 7) + star(4.4, 12.8, 1.9, '#fff', 7),
    EG: r(0, 0, 30, 20, '#1f6b3f') + '<path fill="#fff" d="M16.500 3.600a7 7 0 1 0 0 12.800 6 6 0 1 1 0-12.800z"/>' + [[17, 7], [17, 13], [21, 10]].map(([x, y]) => star(x, y, 1.6, '#fff')).join(''),
    HU: r(0, 0, 30, 6.7, '#c8202f') + r(0, 6.7, 30, 6.6, '#f4f4f4') + r(0, 13.3, 30, 6.7, '#2f7a4a') + '<path fill="#16181a" d="M11.200 7.200l3-1.600 3.400.7 1.800 2.900-.7 3.500-3 1.800-3.500-.5-1.900-3z"/>',
    DZ: r(0, 0, 15, 20, '#1f7a4a') + r(15, 0, 15, 20, '#f4f4f4') + '<path fill="#c8202f" d="M18.500 5.200a5.600 5.600 0 1 0 0 9.600 4.700 4.700 0 1 1 0-9.600z"/>' + star(17.6, 10, 2.2, '#c8202f'),
    GR: r(0, 0, 30, 20, '#2a5fa8') + r(12.5, 0, 5, 20, '#f4f4f4') + r(0, 7.5, 30, 5, '#f4f4f4'),
    SY: r(0, 0, 30, 6.7, '#2f7a4a') + r(0, 6.7, 30, 6.6, '#f4f4f4') + r(0, 13.3, 30, 6.7, '#161616') + [8, 15, 22].map(x => star(x, 10, 2.1, '#c8202f')).join(''),
    TR: r(0, 0, 30, 20, '#c8202f') + '<path fill="#f4f4f4" d="M15 5.600a5.400 5.400 0 1 0 0 8.800 4.400 4.400 0 1 1 0-8.800z"/>' + star(17.6, 10, 2.2, '#f4f4f4'),
    NL: r(0, 0, 30, 6.7, '#b72a38') + r(0, 6.7, 30, 6.6, '#f4f4f4') + r(0, 13.3, 30, 6.7, '#27408f'),
    ID: r(0, 0, 30, 10, '#c8202f') + r(0, 10, 30, 10, '#f4f4f4'),
    PH: r(0, 0, 30, 10, '#2447a0') + r(0, 10, 30, 10, '#c8202f') + '<path fill="#f4f4f4" d="M0 0l15 10L0 20z"/>' + star(5.2, 10, 2.8, '#f0c23a', 8, .5),
  };
})();
if (typeof module !== 'undefined') module.exports = { FLAGS };
