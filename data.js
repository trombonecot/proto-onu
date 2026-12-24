'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The world of 1956: places, council, crises. No player text here: see text.js.
// place: [lon, lat, council member id or '', region]
const PLACES = {
  newyork: [-73.97, 40.75, '', 'hq'], washington: [-77, 38.9, 'US', 'am'], ottawa: [-75.7, 45.4, '', 'am'], havana: [-82.4, 23.1, 'CU', 'am'],
  bogota: [-74.1, 4.7, 'CO', 'am'], lima: [-77, -12, 'PE', 'am'], rio: [-43.2, -22.9, '', 'am'],
  london: [-0.1, 51.5, 'UK', 'eu'], paris: [2.35, 48.85, 'FR', 'eu'], brussels: [4.4, 50.85, 'BE', 'eu'], stockholm: [18.1, 59.3, 'SE', 'eu'],
  madrid: [-3.7, 40.4, '', 'eu'], rome: [12.5, 41.9, '', 'eu'], geneva: [6.1, 46.2, '', 'eu'], belgrade: [20.5, 44.8, 'YU', 'eu'],
  moscow: [37.6, 55.75, 'SU', 'eu'], budapest: [19.05, 47.5, '', 'eu'], ankara: [32.9, 39.9, '', 'eu'],
  nicosia: [33.4, 35.2, '', 'me'], algiers: [3.1, 36.7, '', 'me'], cairo: [31.2, 30, '', 'me'], suez: [32.5, 30.6, '', 'me'], damascus: [36.3, 33.5, '', 'me'],
  baghdad: [44.4, 33.3, 'IQ', 'me'], tehran: [51.4, 35.7, 'IR', 'me'],
  accra: [-0.2, 5.6, '', 'af'], leopoldville: [15.3, -4.3, '', 'af'], addis: [38.7, 9, '', 'af'], pretoria: [28.2, -25.7, '', 'af'],
  delhi: [77.2, 28.6, '', 'as'], jakarta: [106.8, -6.2, '', 'as'], manila: [121, 14.6, 'PH', 'as'], taipei: [121.5, 25, 'CN', 'as'],
  vienna: [16.4, 48.2, '', 'eu'], tunis: [10.2, 36.8, '', 'me'], hongkong: [114.2, 22.3, '', 'as'], kualalumpur: [101.7, 3.1, '', 'as'], mexico: [-99.1, 19.4, '', 'am'],
  peking: [116.4, 39.9, '', 'as'], tokyo: [139.7, 35.7, '', 'as'], canberra: [149.1, -35.3, 'AU', 'as'],
};
const P5 = ['US', 'SU', 'UK', 'FR', 'CN'];
const COUNCIL_56 = ['CU', 'PE', 'BE', 'FR', 'UK', 'US', 'SU', 'CN', 'YU', 'IR', 'AU'];
const COUNCIL_57 = ['CU', 'CO', 'SE', 'FR', 'UK', 'US', 'SU', 'CN', 'IQ', 'PH', 'AU']; // the seats change after the January vote
const SEAT = {}; for (const k in PLACES) if (PLACES[k][2]) SEAT[PLACES[k][2]] = k;
// The four lines of a resolution, softest first. down: levels the crisis falls if it passes.
const SLOTS = ['fight', 'troops', 'force', 'extra'];
const OPTIONS = { fight: ['calm', 'cease', 'condemn'], troops: ['none', 'phased', 'now'], force: ['none', 'observers', 'keepers', 'takeover'], extra: ['none', 'a', 'b'] };
const DOWN = { calm: 0, cease: 1, condemn: 1, none: 0, phased: 1, now: 2 };
// How each kind of member takes each line
const ROLES = {
  target: { calm: 1, cease: 0, condemn: -2, t_none: 1, phased: -2, now: -4, f_none: 0, observers: 0, keepers: 1, takeover: 1 },
  iron:   { calm: 1, cease: 0, condemn: -3, t_none: 2, phased: -2, now: -4, f_none: 0, observers: -2, keepers: -3, takeover: -4 },
  patron: { calm: 1, cease: 0, condemn: -1, t_none: 1, phased: 0, now: -1, f_none: 0, observers: 0, keepers: 1, takeover: 1 },
  rival:  { calm: 0, cease: 0, condemn: 1, t_none: -1, phased: 0, now: 1, f_none: 0, observers: 0, keepers: -1, takeover: -1 },
  fair:   { calm: 0, cease: 1, condemn: -1, t_none: -1, phased: 1, now: 0, f_none: 0, observers: 1, keepers: 1, takeover: 0 },
  south:  { calm: -1, cease: 0, condemn: 1, t_none: -1, phased: 0, now: 1, f_none: 0, observers: 0, keepers: 0, takeover: -1 },
  aloof:  { calm: 0, cease: 0, condemn: 0, t_none: 0, phased: 0, now: 0, f_none: 0, observers: 0, keepers: 0, takeover: 0 },
};
// role and starting mood of every member on each crisis; ab: how lines a and b of the last slot land
const CRISES = {
  suez: { at: 1, level: 3, known: true, target: 'UK', unit: 'fleet', first: { fight: 'cease', troops: 'now', force: 'none', extra: 'none' },
    m: { US: ['fair', 1], SU: ['rival', 1], UK: ['target', 0], FR: ['target', -1], CN: ['aloof', 0], AU: ['patron', -1], BE: ['patron', -1], CU: ['fair', 0], PE: ['fair', 1], YU: ['south', 1], IR: ['south', 1], CO: ['fair', 1], SE: ['fair', 1], IQ: ['south', 1], PH: ['fair', 0] },
    a: { UK: 1, FR: 1, AU: 1, BE: 1, YU: -1, IQ: -1, IR: -1, US: 0 }, b: { YU: 1, IR: 1, IQ: 1, SU: 1, UK: -1, FR: -1 },
    blocs: { west: ['patron', 0], east: ['rival', 1], latin: ['fair', 1], asia: ['south', 1], africa: ['south', 1] }, gain: { a: { common: 1 }, b: { justice: 2 } } },
  budapest: { at: 1, level: 4, known: false, target: 'SU', unit: 'tanks', first: { fight: 'condemn', troops: 'now', force: 'none', extra: 'none' },
    m: { US: ['south', 1], SU: ['iron', -3], UK: ['south', 1], FR: ['south', 1], CN: ['south', 1], AU: ['south', 1], BE: ['south', 1], CU: ['fair', 1], PE: ['fair', 1], YU: ['aloof', 0], IR: ['fair', 0], CO: ['fair', 1], SE: ['fair', 1], IQ: ['fair', 0], PH: ['south', 1] },
    a: { US: 1, BE: 1, UK: 1, SE: 1, YU: 1, IR: 1, IQ: 1, AU: 1 }, b: { US: 1, SU: -2, UK: 1, CU: 1 },
    blocs: { west: ['south', 1], east: ['iron', -2], latin: ['fair', 1], asia: ['aloof', 0], africa: ['aloof', 0] }, gain: { a: { rights: 2 }, b: { rights: 1, justice: 1 } } },
  algiers: { at: 4, level: 2, known: false, target: 'FR', unit: 'barricade', first: { fight: 'cease', troops: 'phased', force: 'none', extra: 'none' },
    m: { US: ['aloof', 0], SU: ['rival', 1], UK: ['patron', -1], FR: ['target', -2], CN: ['aloof', 0], AU: ['patron', -1], BE: ['patron', -1], CU: ['fair', 0], PE: ['fair', 0], YU: ['south', 1], IR: ['south', 1], CO: ['fair', 0], SE: ['fair', 1], IQ: ['south', 2], PH: ['fair', 0] },
    a: { SE: 1, CO: 1, US: 1, FR: -1 }, b: { IQ: 1, IR: 1, YU: 1, SU: 1, FR: -2, UK: -1, AU: -1 },
    blocs: { west: ['patron', -1], east: ['rival', 1], latin: ['fair', 0], asia: ['south', 2], africa: ['south', 2] }, gain: { a: { rights: 2 }, b: { justice: 2 } } },
  nicosia: { at: 7, level: 2, known: true, target: 'UK', unit: 'barricade', first: { fight: 'cease', troops: 'none', force: 'observers', extra: 'none' },
    m: { US: ['fair', 0], SU: ['rival', 1], UK: ['target', -1], FR: ['patron', 0], CN: ['aloof', 0], AU: ['patron', 0], CU: ['fair', 0], CO: ['fair', 1], SE: ['fair', 1], IQ: ['south', 0], PH: ['fair', 0] },
    a: { US: 1, SE: 1, UK: 1, CO: 1 }, b: { SU: 1, CU: 1, CO: 1, UK: -2 },
    blocs: { west: ['patron', 0], east: ['rival', 1], latin: ['fair', 1], asia: ['south', 1], africa: ['south', 1] }, gain: { a: { common: 2 }, b: { justice: 2 } } },
  damascus: { at: 11, level: 3, known: false, target: 'US', unit: 'tanks', first: { fight: 'cease', troops: 'phased', force: 'observers', extra: 'none' },
    m: { US: ['target', 0], SU: ['rival', 0], UK: ['patron', 0], FR: ['patron', 0], CN: ['aloof', 0], AU: ['patron', 0], CU: ['patron', 0], CO: ['fair', 0], SE: ['fair', 1], IQ: ['south', 0], PH: ['patron', 0] },
    a: { SE: 1, SU: 1, US: 1, IQ: 1 }, b: { US: 1, UK: 1, IQ: 1, SU: -2 },
    blocs: { west: ['patron', 0], east: ['rival', 1], latin: ['fair', 1], asia: ['south', 1], africa: ['south', 1] }, gain: { a: { common: 2 }, b: { justice: 1 } } },
};
const BLOCS = ['latin', 'west', 'asia', 'africa', 'east']; // the groups of the Assembly, from left to right in the hall
// the groups each kind of speech moves
const SPEECH = { law: ['latin', 'africa'], peace: ['west', 'latin'], people: ['west', 'asia'], interest: ['asia', 'africa'] };
// Ten people to hire; five make a team. sk: talk, politics, mediate, field, aid, 1 to 5. good and bad: places or regions
// where they do better or worse. perk: the one thing only they can do (sim.js).
const SKILLS = ['talk', 'politics', 'mediate', 'field', 'aid'];
// the country each member holds on the map of 1956 (China's seat belongs to Taipei), and the colours of the map when it answers a question
const LAND = { US: 'USA', SU: 'URSS', UK: 'GBR', FR: 'FRA', CN: 'TWN', PE: 'PER', BE: 'BEL', YU: 'IUG', CU: 'CUB', IR: 'IRN', AU: 'AUS', CO: 'COL', SE: 'SWE', IQ: 'IRQ', PH: 'PHL' };
// the sea lanes of 1956 and how many lights sail on each. canal: only while ships can use Suez. cape: the long way round, busier when they cannot
const LANES = [
  { n: 13, way: [[-73.6, 40.2], [-55, 42.5], [-30, 47.5], [-5.8, 49.3]] },
  { n: 9, way: [[-73.6, 40], [-45, 39.5], [-10, 36.2], [-5.6, 35.95], [3, 37.4], [11.2, 37.7], [18, 35.6], [27, 33.6], [34.2, 33.6]] },
  { n: 7, way: [[-6, 48.9], [-10.2, 43.6], [-10, 37], [-5.6, 35.95], [2, 37.4], [6.5, 40.5], [5.2, 42.9]] },
  { n: 13, canal: 1, way: [[11.2, 37.7], [18, 35.4], [29, 32.4], [32.35, 31.5], [32.55, 29.9], [34.2, 27.2], [38.4, 20.6], [43.3, 12.6], [51, 12.4], [63, 14], [75.8, 7], [80.6, 5.4], [94, 6], [103.9, 1.1]] },
  { n: 14, cape: 1, way: [[-6, 48.9], [-11, 43.6], [-18.5, 28], [-18.6, 14], [-10, 3], [4, -13], [16.5, -33.5], [21, -36], [33, -31], [43, -13], [55, -3], [72, 3], [80.6, 5.2]] },
  { n: 6, way: [[-73.4, 40], [-73, 28], [-74, 20.2], [-79.7, 9.8]] },
  { n: 6, way: [[-42.8, -23.6], [-34, -9], [-24, 14], [-12, 40], [-6, 48.8]] },
  { n: 9, way: [[140, 34.4], [128, 27], [119.5, 20.4], [110.5, 10], [104.2, 1.4]] },
  { n: 5, way: [[151.6, -34], [147, -39.8], [131, -37], [114, -35.6], [92, -14], [80.8, 5]] },
];
// the rooms of tools3d/sales.py: the same camera, so that the lamps and the faces fall on the desks of the picture (metres, y away from us)
const ROOMS = {
  assembly: { eye: [0, -11, 8.6], to: [0, 14, 2.4], lens: 22.5, shift: 0.125, fan: 42, rows: [[10, 0], [12.7, 0.55], [15.4, 1.2], [18.1, 1.95], [20.8, 2.8]] },
  council: { eye: [0, -9.2, 13.1], to: [0, 0.35, 0], lens: 27, shift: 0, fan: 130, seat: 4.62 },
};
const PAINT = { votes: { y: '#4fae78', u: '#dfe5ea', a: '#87929d', n: '#d9858c', v: '#c0151f' }, friends: { 2: '#3aa468', 1: '#8cc7a3', 0: '#9aa3ad', '-1': '#d9858c', '-2': '#c0151f' } };
const AGENTS = {
  hammarskjold: { at: 'newyork', sk: [4, 3, 4, 1, 2], good: ['cairo', 'suez'], bad: ['moscow'], perk: 'authority' },
  sandvik: { at: 'geneva', sk: [4, 2, 3, 2, 2], good: ['london', 'paris'], bad: ['washington'], perk: 'trust' },
  iriarte: { at: 'newyork', sk: [3, 4, 2, 1, 2], good: ['havana', 'bogota', 'lima', 'rio', 'mexico', 'madrid'], bad: ['as'], perk: 'charm' },
  lacasse: { at: 'rome', sk: [1, 2, 3, 4, 2], good: ['ottawa', 'brussels', 'budapest'], bad: ['algiers', 'tunis'], perk: 'soldier' },
  haddad: { at: 'damascus', sk: [2, 1, 3, 2, 4], good: ['cairo', 'suez', 'damascus', 'baghdad', 'algiers', 'tunis'], bad: ['london', 'paris'], perk: 'lifeline' },
  okoro: { at: 'accra', sk: [3, 3, 2, 3, 1], good: ['af'], bad: ['london'], perk: 'law' },
  raman: { at: 'delhi', sk: [3, 2, 4, 1, 3], good: ['as'], bad: ['am'], perk: 'patience' },
  byrne: { at: 'nicosia', sk: [2, 1, 2, 4, 3], good: ['nicosia', 'vienna'], bad: ['newyork', 'washington'], perk: 'tough' },
  kowalska: { at: 'belgrade', sk: [3, 3, 2, 3, 1], good: ['moscow', 'budapest', 'belgrade'], bad: ['washington', 'taipei'], perk: 'coldblood' },
  hayes: { at: 'washington', sk: [2, 4, 1, 1, 3], good: ['washington', 'ottawa', 'london'], bad: ['me', 'af'], perk: 'banker' },
};
// the opening, shot by shot: where the camera looks, how high it starts and ends, how it drifts, for how long, and what lies on the screen
const SHOTS = [
  { at: [-73.9, 40.2], d: [92, 38], move: [0.5, -0.3], secs: 7.5, sound: 'ring' },
  { at: [31, 31.6], d: [60, 38], move: [0.7, 0.2], secs: 7.5, pic: 'suez', sound: 'plane' },
  { at: [18.4, 47.2], d: [54, 36], move: [0.5, 0.2], secs: 8, pic: 'budapest', sound: 'telex' },
  { at: [-22, 26], d: [130, 190], move: [0, 0], secs: 7.5, five: true, sound: 'stamp' },
  { at: [-73.9, 40.2], d: [62, 35], move: [0.3, 0.1], secs: 6.5, sound: 'ring' },
];
const TEAM = ['hammarskjold', 'sandvik', 'iriarte', 'lacasse', 'haddad']; // a balanced one, for a quick start
// the skill each job asks for; answering a request goes by its kind
const NEEDSKILL = { trade: 'talk', negotiate: 'talk', promise: 'talk', court: 'talk', support: 'talk', press: 'politics', votes: 'politics', address: 'politics', funds: 'politics', money: 'politics', mediate: 'mediate', verify: 'field', prepare: 'field', troops: 'field', relief: 'aid' };
const KINDSKILL = { aid: 'aid', talks: 'talk', rights: 'politics' };
const PILLARS = ['peace', 'rights', 'justice', 'common'];
// Standing programmes: paid every month, each one raises its own pillar
const PROGRAMMES = ['justice', 'rights', 'common'];
// The month each of these happens: 1 is October 1956
// What the powers may be planning. kind: arm (a crisis rises a level), lean (a member of the Council turns away from you),
// squeeze (money), smear (legitimacy), show (world tension), help (only from a friend)
const PLOTS = {
  su_suez: ['SU', 'arm', 'suez'], uk_suez: ['UK', 'arm', 'suez'], fr_algiers: ['FR', 'arm', 'algiers'], su_budapest: ['SU', 'arm', 'budapest'], uk_nicosia: ['UK', 'arm', 'nicosia'], us_damascus: ['US', 'arm', 'damascus'], su_damascus: ['SU', 'arm', 'damascus'],
  us_lean: ['US', 'lean', ['CU', 'PE', 'PH', 'CO']], su_lean: ['SU', 'lean', ['YU', 'IQ']], uk_lean: ['UK', 'lean', ['AU', 'IQ', 'IR']], fr_lean: ['FR', 'lean', ['BE', 'CO', 'IR']], cn_lean: ['CN', 'lean', ['PE', 'PH', 'CU']],
  us_squeeze: ['US', 'squeeze'], fr_squeeze: ['FR', 'squeeze'], su_smear: ['SU', 'smear'], uk_smear: ['UK', 'smear'], cn_smear: ['CN', 'smear'], su_show: ['SU', 'show'], us_show: ['US', 'show'],
  us_help: ['US', 'help', { troops: 1 }], su_help: ['SU', 'help', { common: 2 }], uk_help: ['UK', 'help', { favours: 1 }], fr_help: ['FR', 'help', { rights: 2 }], cn_help: ['CN', 'help', { favours: 1 }],
};
const OATHS = ['peace', 'small', 'law'];
// Precedents: when a pillar has grown enough you set one, and the UN keeps it for good. Two steps in each pillar, two to choose from in each
const PRECEDENTS = { peace: [['ready', 'look'], ['quiet', 'nerves']], rights: [['witness', 'cheap'], ['cameras', 'armband']], justice: [['equal', 'voice'], ['reason', 'unite']], common: [['friends', 'dues'], ['school', 'patient']] };
const ORDERS = ['hold', 'push', 'protect']; // what a mission is told to do
// which of the offices of tools3d/despatxos.py each ambassador receives you in
// What each ambassador sees from the window (assets/sales/v_*.jpg); without a view of their own, that of the room
const VIEW = { US: 'us', AU: 'north', UK: 'uk', FR: 'fr', SE: 'se', IR: 'cairo', IQ: 'cairo' };
const OFFICE = { US: 'washington', UK: 'london', AU: 'london', FR: 'paris', BE: 'north', SE: 'north', SU: 'moscow', YU: 'moscow', CU: 'tropic', PE: 'tropic', CO: 'tropic', PH: 'tropic', CN: 'tropic', IR: 'east', IQ: 'east' };
// who writes the letter of the month, or what is in the photograph clipped to it
const LETTER_FROM = { money: 'US', algiers: 'FR', hungary: 'SU', leak: 'UK', loyalty: 'US' }, LETTER_PIC = ['olympics', 'photos', 'plane', 'staff', 'palace', 'tests', 'satellite', 'canal'];
const WHEN = { seats: 4, dilemmas: { 5: 'money', 8: 'algiers', 10: 'hungary', 13: 'canal' } };
// What the rest of the world asks of you. from: the month it arrives; months: how long it waits; give and miss: what
// answering or ignoring it does; thanks: Council members who will remember it when they vote.
const NEEDS = {
  refugees: { at: 'vienna', from: 2, months: 3, kind: 'aid', cost: 20, give: { rights: 2 }, miss: { rights: -1, legit: -1 }, thanks: ['US', 'SE', 'AU'] },
  japan: { at: 'tokyo', from: 2, months: 2, kind: 'talks', cost: 0, give: { common: 2 }, miss: { common: -1 }, thanks: ['US', 'PH'] },
  pretoria: { at: 'pretoria', from: 3, months: 3, kind: 'rights', cost: 0, give: { justice: 2, rights: 1 }, miss: { justice: -1 }, thanks: ['IQ', 'CU'] },
  kashmir: { at: 'delhi', from: 4, months: 3, kind: 'talks', cost: 0, give: { peace: 2 }, miss: { tension: 1 }, thanks: ['IQ', 'UK'] },
  ghana: { at: 'accra', from: 5, months: 2, kind: 'talks', cost: 0, give: { common: 2, justice: 1 }, miss: { common: -1, legit: -1 }, thanks: ['IQ', 'CO', 'UK'] },
  flu: { at: 'hongkong', from: 7, months: 3, kind: 'aid', cost: 20, give: { rights: 2, common: 1 }, miss: { rights: -1, legit: -1 }, thanks: ['PH', 'AU', 'CN'] },
  tunis: { at: 'tunis', from: 9, months: 3, kind: 'aid', cost: 10, give: { rights: 2 }, miss: { rights: -1 }, thanks: ['SE', 'IQ'] },
  tehran: { at: 'tehran', from: 10, months: 2, kind: 'aid', cost: 10, give: { rights: 2 }, miss: { rights: -1, legit: -1 }, thanks: ['IQ', 'PH'] },
  mexico: { at: 'mexico', from: 11, months: 2, kind: 'aid', cost: 10, give: { rights: 1, common: 1 }, miss: { common: -1 }, thanks: ['CO', 'CU'] },
  malaya: { at: 'kualalumpur', from: 11, months: 2, kind: 'talks', cost: 0, give: { common: 2 }, miss: { common: -1 }, thanks: ['UK', 'AU', 'PH'] },
  ankara: { at: 'ankara', from: 12, months: 2, kind: 'aid', cost: 10, give: { rights: 1, peace: 1 }, miss: { rights: -1 }, thanks: ['US', 'IQ'] },
  guinea: { at: 'jakarta', from: 13, months: 2, kind: 'talks', cost: 0, give: { justice: 2 }, miss: { tension: 1 }, thanks: ['IQ', 'PH'] },
};
// The argument each member wants to hear about a text, and the one that spoils the meeting (veus.js has the words)
const APPEALS = ['law', 'peace', 'people', 'interest'];
const EARS = { US: ['peace', 'law'], SU: ['interest', 'people'], UK: ['interest', 'law'], FR: ['people', 'peace'], CN: ['law', 'interest'], CU: ['people', 'interest'], PE: ['law', 'interest'], BE: ['peace', 'interest'], YU: ['law', 'peace'], IR: ['interest', 'people'], AU: ['peace', 'law'], CO: ['law', 'interest'], SE: ['people', 'interest'], IQ: ['interest', 'peace'], PH: ['peace', 'interest'] };
// What a power wants kept quiet when you owe it a promise
const QUIET = { FR: 'algiers', UK: 'nicosia', SU: 'budapest', US: 'damascus' };
if (typeof module !== 'undefined') module.exports = { PROGRAMMES, PLACES, P5, COUNCIL_56, COUNCIL_57, SEAT, SLOTS, OPTIONS, DOWN, ROLES, CRISES, BLOCS, AGENTS, PILLARS, QUIET, WHEN, NEEDS, SKILLS, TEAM, NEEDSKILL, KINDSKILL, APPEALS, EARS, SPEECH, ORDERS, PLOTS, OATHS, PRECEDENTS };
