'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The rules, with no drawing and no player text.
// The state is plain data, so it can be saved. Every roll goes through roll(), seeded in the state.
const Sim = (() => {
  const km = (a, b) => { const r = Math.PI / 180, [x1, y1] = PLACES[a], [x2, y2] = PLACES[b]; return 12742 * Math.asin(Math.sqrt(Math.sin((y2 - y1) * r / 2) ** 2 + Math.cos(y1 * r) * Math.cos(y2 * r) * Math.sin((x2 - x1) * r / 2) ** 2)); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function roll(s) { s.rnd = (s.rnd + 0x6D2B79F5) | 0; let t = Math.imul(s.rnd ^ (s.rnd >>> 15), s.rnd | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  const die = s => 1 + Math.floor(roll(s) * 6);
  // a disaster does not end by itself: the fighting goes on until somebody negotiates a truce. war: the steps that are left; over: the month it stopped
  const atWar = (s, k) => { const c = s.crises[k]; return !!c && c.state === 'lost' && c.war > 0; }, wars = s => Object.keys(s.crises).filter(k => atWar(s, k));
  const presses = (s, m) => wars(s).filter(k => WARLORD[k].includes(m)); // the wars that this country could stop
  const warCost = k => ({ [WARCOST[k]]: WARCOST[k] === 'budget' ? -tune.war_money : WARCOST[k] === 'tension' ? tune.war_points : -tune.war_points });
  const open = s => Object.keys(s.crises).filter(k => s.crises[k].state === 'open');
  // every change of a score is written down with its cause, so that the player can ask where each point came from: [month, how much, cause, about]
  const wrote = (s, what, d, key, x) => { if (d) (s.why = s.why || {})[what] = (s.why[what] || []).concat([[s.turn, d, key || 'other', x]]).slice(-40); };
  const legit = (s, d, key, x) => { const was = s.legit; s.legit = clamp(s.legit + d, 0, 10); wrote(s, 'legit', s.legit - was, key, x); };
  const tense = (s, d, key, x) => { const was = s.tension; s.tension = clamp(s.tension + d, 0, tune.tension_max); wrote(s, 'tension', s.tension - was, key, x); };
  const rel = (s, p, d) => { if (s.rel[p] !== undefined) { s.rel[p] = clamp(s.rel[p] + d, -3, 3); s.relAt[p] = s.turn; } };
  const gain = (s, g, key, x) => { for (const p in g) { const was = s.pillars[p]; s.pillars[p] = Math.max(0, was + g[p]); wrote(s, p, s.pillars[p] - was, key, x); } };
  const remember = (s, m, key, val, turns = 2) => { (s.mem[m] = s.mem[m] || []).push({ key, val, until: s.turn + turns * tune.memory }); };
  const isP5 = m => P5.includes(m);
  // what happened between you and each country, for them to bring it up the next time you meet
  const past = (s, m, key) => { (s.past[m] = s.past[m] || []).push({ key, turn: s.turn }); };

  // --- the agencies: a tree of small lasting benefits. One project at a time: paid at the start, ready some months later
  const set = (s, k) => !!(s.ag && s.ag.done[k]);
  const stepAt = (p, t) => tune[`step_${p}_${t}`],
    // the levels an agency asks for: its own pillar at its column, and a second one at the column before
    agNeeds = k => { const A = AGENCIES[k]; return [[A.p, stepAt(A.p, A.t)], ...(A.also ? [[A.also, stepAt(A.also, A.t - 1)]] : [])]; }, agLow = (s, k) => agNeeds(k).filter(([p, n]) => s.pillars[p] < n), agCost = k => tune['ag_cost_' + AGENCIES[k].t], agMonths = k => tune['ag_months_' + AGENCIES[k].t];
  // where an agency is: done, now, from (another one comes first), pillar (a pillar is too low), busy (another project is under way), poor, or open
  const twin = k => tune.ag_fork && AGENCIES[k].t === 2 ? Object.keys(AGENCIES).find(x => x !== k && AGENCIES[x].p === AGENCIES[k].p && AGENCIES[x].t === 2) : null;
  const rival = (s, k) => { const x = twin(k), f = AGENCIES[k].from; return x ? set(s, x) || s.ag.now && s.ag.now.k === x ? x : null : tune.ag_fork && f.length && f.every(q => rival(s, q)) ? rival(s, f[0]) : null; }; // the one that closed this one, when the branches exclude each other
  function agState(s, k) { const A = AGENCIES[k]; return set(s, k) ? 'done' : s.ag.now && s.ag.now.k === k ? 'now' : rival(s, k) ? 'shut' : A.from.length && !A.from.some(x => set(s, x)) ? 'from' : agLow(s, k).length ? 'pillar' : s.ag.now ? 'busy' : s.budget - committed(s) < agCost(k) ? 'poor' : 'open'; }
  const agOpen = s => Object.keys(AGENCIES).filter(k => agState(s, k) === 'open');
  function fund(s, k) { if (s.phase !== 'plan' || !AGENCIES[k] || agState(s, k) !== 'open') return false; s.budget -= agCost(k); s.ag.now = { k, left: agMonths(k) }; return true; }
  // at the end of the month the project moves on, and the first of each branch adds to its pillar now and then
  function agencies(s, add) {
    for (const k in s.ag.done) { const n = s.turn - s.ag.done[k] + 1; if (AGENCIES[k].t === 1 && n > 0 && n % tune.ag_every === 0) { gain(s, { [AGENCIES[k].p]: tune.ag_gain }, 'agency', k); add('agency_gives', { agency: k, good: 1 }); } }
    const w = s.ag.now; if (w && --w.left <= 0) { s.ag.done[w.k] = s.turn + 1; s.ag.now = null; if (w.k === 'ecosoc') owe(s, fewest(s)); add('agency', { agency: w.k, good: 1 }); }
  }
  // a crisis is over: the Commission on Human Rights makes its report
  const over9 = (s, k) => { if (set(s, 'chr')) gain(s, { rights: tune.ag_solved }, 'agency', 'chr'); };
  const cap = s => tune.lobby_cap, hotAt = s => set(s, 'disarm') ? tune.ag_nerves : 2;

  // the Council meets every tune.vote_every months
  // the next month of nuclear tests (0 if there are no more), and whether the two sides hold them back
  const armsAt = s => { for (let t = nextVote(s); t <= tune.turns; t += tune.vote_every) if (t >= tune.arms_from) return t; return 0; }, armsHeld = s => set(s, 'iaea') || ['US', 'SU'].every(p => s.rel[p] >= tune.arms_calm);
  const session = s => s.turn % tune.vote_every === 0, nextVote = s => Math.ceil(s.turn / tune.vote_every) * tune.vote_every;
  const TALK = ['trade', 'negotiate', 'promise', 'press', 'votes'], talked = why => why.reduce((n, x) => n + (TALK.includes(x[0]) ? x[1] : 0), 0);

  // The first game follows the calendar of history. In the next ones things come earlier or later, and some never come
  const PINNED = ['refugees', 'ghana', 'malaya']; // these have a date nobody can move
  function calendar(seed) {
    let r = (seed * 2654435761) >>> 0 || 7; const next = () => (r = (r * 48271) % 2147483647) / 2147483647, when = { suez: 1, budapest: 1 }, off = [];
    next(); next(); for (const k in CRISES) if (CRISES[k].at > 1) when[k] = Math.min(CRISES[k].last || 99, CRISES[k].at + Math.floor(next() * 4) - 1);
    const free = Object.keys(NEEDS).filter(k => !PINNED.includes(k)); for (let i = 0; i < tune.calendar_off; i++) off.push(free.splice(Math.floor(next() * free.length), 1)[0]);
    for (const k in NEEDS) when[k] = off.includes(k) ? 0 : PINNED.includes(k) ? NEEDS[k].from : clamp(NEEDS[k].from + Math.floor(next() * 4) - 1, 2, tune.turns - 2);
    // never too many requests at once: the ones that can move go to the nearest month with room
    const asks = t => Object.keys(NEEDS).filter(k => when[k] && t >= when[k] && t < when[k] + NEEDS[k].months).length, full = k => { for (let t = when[k]; t < when[k] + NEEDS[k].months; t++) if (asks(t) > tune.calendar_most) return true; return false; };
    for (const k in NEEDS) if (when[k] && !PINNED.includes(k) && full(k)) { const was = when[k]; for (const d of [1, -1, 2, -2, 3, -3, 4, -4]) { when[k] = clamp(was + d, 2, tune.turns - 2); if (!full(k)) break; } if (full(k)) when[k] = 0; }
    // the four big letters keep their order, but not their month
    const big = {}; let least = 2; for (const t in WHEN.dilemmas) { const m = clamp(+t + Math.floor(next() * 5) - 2, least, tune.turns - 1); big[m] = WHEN.dilemmas[t]; least = m + 1; }
    return { when, big, swap: next() < 0.5 };
  }
  function create(seed, team = TEAM, hard = 0, loose = false) {
    const cal = loose ? calendar(seed) : { when: Object.fromEntries(Object.keys(NEEDS).filter(k => NEEDS[k].later).map(k => [k, 0])), swap: false }, s = { when: cal.when, big: cal.big, swap: cal.swap, rnd: seed | 0, turn: 1, phase: 'brief', hard, budget: tune.start_budget - hard * tune.hard_budget, ...purse(), legit: tune.start_legitimacy, tension: tune.start_tension + hard * tune.hard_tension, favours: tune.start_favours, fav: { latin: tune.start_favours, west: 0, asia: 0, east: 0 }, troops: 0, broke: 0,
      pillars: { peace: 0, rights: 0, justice: 0, common: 0 }, rel: { US: 1, SU: 0, UK: 0, FR: 0, CN: 0 }, seats: COUNCIL_56.slice(), agents: {}, crises: {}, draft: null, drafts: {}, tabled: [],
      lobby: {}, mem: {}, past: {}, met: {}, said: {}, ears: {}, oath: null, offices: {}, ag: { done: {}, now: null }, sent: 0, plots: [], plotted: {}, promises: [], needs: {}, asks: [], asmAt: 0, log: [], seen: {}, history: [], trail: [], did: {}, mins: 0, seed, over: '', dilemma: null, report: [], vote: null, free: [] };
    for (const a of team) s.agents[a] = person(a);
    spawn(s); newDraft(s, 'suez');
    return s;
  }
  // before a crisis there are signs of it, for a month or two: somebody who talks to both sides then makes it begin one level lower, and with the truth known
  const begins = (s, k) => (s.when || {})[k] || CRISES[k].at, signs = s => Object.keys(CRISES).filter(k => !s.crises[k] && begins(s, k) > s.turn && begins(s, k) - s.turn <= tune.signs), eased = (s, k) => !!(s.eased && s.eased[k]);
  function spawn(s) {
    const born = [];
    for (const k in CRISES) if (!s.crises[k] && ((s.when || {})[k] || CRISES[k].at) <= s.turn) { s.drafts[k] = { crisis: k, ...CRISES[k].first }; s.crises[k] = { level: Math.min(4, CRISES[k === 'suez' && s.swap ? 'budapest' : k === 'budapest' && s.swap ? 'suez' : k].level + (s.turn >= LATE ? tune.late_level : 0)) - (eased(s, k) ? 1 : 0), state: 'open', mission: null, fresh: 0, wait: 0, prep: 0, evidence: 0, sure: CRISES[k].known || eased(s, k), rep: Math.min(3, CRISES[k].level - 1 + (s.turn >= LATE ? tune.late_level : 0)) }; born.push(k); }
    look(s); return born;
  }
  // Whoever is on the ground sees the truth. Anywhere else there are only reports, which may run one level low.
  function look(s) { for (const k in s.crises) { const c = s.crises[k]; if (Object.values(s.agents).some(a => a.at === k) || c.mission) c.sure = true; } }
  // every open crisis keeps its own draft; s.draft is the one on the table
  function newDraft(s, k, fresh) { if (fresh || !s.drafts[k]) s.drafts[k] = { crisis: k, ...CRISES[k].first }; s.draft = s.drafts[k]; }
  const person = a => { const g = { at: AGENTS[a].at, job: null, sk: {}, xp: 0, lvl: 1, pts: 0, out: 0 }; SKILLS.forEach((k, i) => g.sk[k] = AGENTS[a].sk[i]); return g; };
  const purse = () => ({ owed: {}, relAt: {}, held: {}, swing: null, books: [] }); // owed: dues each payer has not sent; swing: who pays late or extra this month
  function relink(s) { if (s.fav && s.fav.africa !== undefined) { const f = s.fav; s.fav = { latin: +(f.latin > 0), west: +(f.west > 0), asia: +(f.asia + f.africa > 0), east: +(f.east > 0) }; tot(s); } s.did = s.did || {}; s.mins = s.mins || 0; if (!s.fav) { s.fav = { latin: 0, west: 0, asia: 0, east: 0 }; for (let i = 0, had = s.favours || 0; i < had; i++) owe(s, RANK9[i % 3]); } for (const k in s.crises) { const c = s.crises[k]; if (c.state === 'lost' && c.war === undefined && !c.over) c.war = tune.war_steps; } /* a disaster from before the wars went on */ s.plots = s.plots || []; s.plotted = s.plotted || {}; for (const k of ['past', 'met', 'said', 'ears']) s[k] = s[k] || {}; s.offices = s.offices || {}; s.ag = s.ag || { done: {}, now: null }; if (s.assemblyUsed) s.asmAt = s.asmAt || s.turn; // a game saved before the ambassadors had a memory
    if (!Array.isArray(s.tabled)) s.tabled = s.tabled && s.draft ? [s.draft.crisis] : []; // a game saved when the Council took one text at a time
    for (const a in s.agents) if (!s.agents[a].sk) s.agents[a] = { ...person(a), ...s.agents[a] }; // a game saved before people had skills
    if (!s.owed) { Object.assign(s, purse()); s.budget *= 10; s.broke = 0; } // a game saved before the monthly dues
    for (const k of open(s)) if (!s.drafts[k]) s.drafts[k] = { crisis: k, ...CRISES[k].first };
    if (s.draft) s.draft = s.drafts[s.draft.crisis]; return s; } // after a save is read back

  // ---- votes
  const tag = (slot, o) => slot === 'troops' && o === 'none' ? 't_none' : slot === 'force' && o === 'none' ? 'f_none' : o;
  function raw(s, m, d) {
    const [role, base] = CRISES[d.crisis].m[m] || ['aloof', 0], why = [];
    if (base) why.push(['base', base]);
    for (const sl of ['fight', 'troops', 'force']) { const v = ROLES[role][tag(sl, d[sl])]; if (v) why.push(['clause', v, sl, d[sl]]); }
    if (d.extra !== 'none') { const v = CRISES[d.crisis][d.extra][m]; if (v) why.push(['clause', v, 'extra', d.extra]); }
    if (isP5(m) && s.rel[m] >= 2) why.push(['friend', 1]); if (isP5(m) && s.rel[m] <= -2) why.push(['foe', -1]);
    if (s.crises[d.crisis] && s.crises[d.crisis].evidence && role === 'fair') why.push(['evidence', 1]);
    if (role === 'fair' && set(s, 'fourth')) why.push(['equal', 1]);
    for (const x of s.mem[m] || []) why.push([x.key, x.val]);
    // your agents' talks add up month after month, to a limit, until the Council votes
    const talk = x => { if (!TALK.includes(x[0])) return why.push(x); const push = x[0] === 'press', v = Math.min(x[1], cap(s) + tune.press_over - talked(why), push ? 9 : cap(s) - talked(why.filter(w => w[0] !== 'press'))); if (v <= 0) return; const same = why.find(w => w[0] === x[0] && w[2] === x[2]); if (same) same[1] += v; else why.push([x[0], v, x[2]]); };
    for (const x of s.lobby[m] || []) if (!x[3] || x[3] === d.crisis) talk(x); // talks count only for the text they were about
    for (const a in s.agents) { const j = s.agents[a].job; if (j && !j.far && SEAT[m] === j.to && j.crisis === d.crisis && j.ok !== false) { const v = lobbyValue(s, a, j.task); if (v) talk([j.task, v, a]); } }
    return why;
  }
  const lobbyValue = (s, a, t) => t === 'negotiate' ? (s.agents[a].sk.talk >= 4 ? tune.negotiate_best : tune.negotiate) : t === 'promise' ? tune.promise : t === 'press' ? tune.press : t === 'trade' ? tune.trade : 0;
  const sum = w => w.reduce((n, x) => n + x[1], 0);
  function votes(s, d = s.draft) {
    const out = {}; for (const m of s.seats) { const why = raw(s, m, d); out[m] = { why, n: sum(why) }; }
    for (const a in s.agents) { const j = s.agents[a].job; if (j && j.task === 'votes' && j.crisis === d.crisis && j.ok !== false) whip(s, out, a, d); }
    for (const m of s.seats) { const n = out[m].n; out[m].v = n > 0 ? 'y' : n === 0 ? 'u' : isP5(m) ? 'v' : 'n'; }
    for (const m of called(s, d)) out[m].v = isP5(m) ? 'u' : 'y';
    return out;
  }
  const called = (s, d) => s.vote && !s.vote.done && s.vote.draft === d && s.vote.called || [];
  const whips = (s, a) => s.agents[a].sk.politics >= 4 ? 3 : 2; // members won over in a month of corridors
  function whip(s, out, a) { const k = whips(s, a); s.seats.filter(m => !isP5(m) && out[m].n <= 0 && talked(out[m].why) < cap(s)).sort((x, y) => out[y].n - out[x].n || s.seats.indexOf(x) - s.seats.indexOf(y)).slice(0, k).forEach(m => { const w = out[m].why.find(x => x[0] === 'votes' && x[2] === a); if (w) w[1]++; else out[m].why.push(['votes', 1, a]); (out[m].won = out[m].won || []).push(a); out[m].n++; }); }
  // the elected members that one envoy would move this month on one text: [member, votes yes with it]
  function swayed(s, a, k) {
    const g = s.agents[a], job = g.job; g.job = null; const was = votes(s, s.drafts[k]); g.job = { to: 'newyork', task: 'votes', crisis: k }; const now = votes(s, s.drafts[k]); g.job = job;
    return s.seats.filter(m => now[m].n !== was[m].n).map(m => [m, now[m].v === 'y']);
  }
  const count = v => { const c = { y: 0, n: 0, u: 0, v: 0 }; for (const m in v) c[v[m].v]++; return c; };
  const has = (a, perk) => AGENTS[a].perk === perk;
  const sgHome = s => Object.keys(s.agents).some(a => has(a, 'authority') && (s.agents[a].job ? s.agents[a].job.to : s.agents[a].at) === 'newyork');
  // what each option of one line would change, member by member
  function compare(s, slot, opt) { const now = votes(s), then = votes(s, { ...s.draft, [slot]: opt }); return s.seats.filter(m => now[m].v !== then[m].v).map(m => [m, now[m].v, then[m].v]); }

  // ---- agents
  const resting = (s, a) => !!(s.agents[a].job && s.agents[a].job.task === 'rest');
  const knows = (list, p) => list.includes(p) || list.includes(PLACES[p][3]);
  // The chance that a job works, and why: [reason, how much it counts]
  function chance(s, a, to, task, arg) {
    if (task === 'stop' && arg === 'stay' || ['travel', 'wait', 'rest', 'trade', 'office'].includes(task) || task === 'court' && AGENTS[a].perk === 'host') return { p: 1, why: [] };
    const A = AGENTS[a], nk = task === 'answer' && needAt(s, to), k = nk ? KINDSKILL[NEEDS[nk].kind] : NEEDSKILL[task], v = s.agents[a].sk[k], why = [[k, v]], m = PLACES[to][2], c = s.crises[to];
    let p = tune.chance_base + tune.chance_step * v - (s.hard || 0) * tune.hard_chance; const add = (key, d) => { p += d; why.push([key, d]); };
    if (knows(A.good, to)) add('good', tune.chance_step); if (knows(A.bad, to)) add('bad', -tune.chance_step);
    if (officeAt(s, to)) add('office', tune.office_chance);
    if (task === 'mediate' || task === 'truce') { p -= tune.chance_mediate; if (set(s, 'panel')) add('look', tune.ag_look); if (c && c.evidence) add('evidence', tune.chance_evidence); if (c && c.level >= 4 && task === 'mediate' && A.perk !== 'patience') add('high', -tune.chance_high); }
    if (task === 'truce') { add('war', -tune.chance_war); if (c && c.corridor) add('corridor', tune.chance_corridor); }
    if (task === 'stop') add('war', -tune.chance_stop);
    if (isP5(m) && ['negotiate', 'promise', 'press', 'court', 'stop'].includes(task)) { if (s.rel[m] <= -2 && A.perk !== 'coldblood') add('foe', -tune.chance_foe); if (s.rel[m] >= 2) add('friend', tune.chance_friend); }
    if (task === 'negotiate' && arg && EARS[m]) { if (EARS[m][0] === arg) add('ear', tune.chance_ear); if (EARS[m][1] === arg && A.perk !== 'listener') add('deaf', -tune.chance_ear); }
    return { p: clamp(p, 0.05, 0.9), why, skill: k };
  }
  const nextLevel = g => { let n = 0; for (let i = 0; i < g.lvl; i++) n += tune.xp_level + i * tune.xp_step; return n; }; // experience that brings the next point
  function learn(s, a, k) { const g = s.agents[a]; if (!g || g.pts < 1 || g.sk[k] >= tune.skill_max) return false; g.pts--; g.sk[k]++; return true; }
  const far = (s, a, to) => !has(a, 'pilot') && km(s.agents[a].at, to) > tune.short_trip + (set(s, 'icao') ? tune.ag_range : 0);
  function tasks(s, a, to) { if (resting(s, a)) return []; return far(s, a, to) ? ['travel'] : local(s, a, to).concat(s.agents[a].at === to ? ['wait'] : []); }
  function local(s, a, to) { return (needAt(s, to) ? ['answer'] : []).concat(usual(s, a, to)); }
  function usual(s, a, to) {
    if (signs(s).includes(to) && !eased(s, to)) return ['calm'];
    const any = open(s).length > 0;
    if (to === 'newyork') return (any ? ['votes'] : []).concat('funds', !s.addressed ? ['address'] : []);
    if (s.crises[to] && s.crises[to].state === 'open') return ['mediate', 'verify', 'prepare', 'relief']; if (atWar(s, to)) return s.crises[to].corridor ? ['truce', 'relief'] : ['truce', 'corridor', 'relief'];
    const m = PLACES[to][2]; if (m && s.seats.includes(m) && any) return (s.promises.some(p => p.to === m) ? ['negotiate', 'press'] : ['negotiate', 'promise', 'press']).concat('court', presses(s, m).length ? ['stop'] : []);
    return (m && s.seats.includes(m) ? presses(s, m).length ? ['court', 'stop'] : ['court'] : ['troops']).concat('money', canWin(s, a, to) ? ['support'] : [], !(m && s.seats.includes(m)) && canOpen(s, a, to) ? ['office'] : []);
  }
  // a UN office in a region: it costs money every month, and everybody works better there. One for each region, outside the capitals of the Council
  // a region owes you one favour or none: Latin America, the West, Asia and Africa, Eastern Europe; s.favours is how many regions do
  const blocAt = p => BLOC_AT[p] || BLOC_FROM[PLACES[p][3]], blocOf = m => blocAt(SEAT[m]), tot = s => { s.favours = Object.values(s.fav).reduce((n, x) => n + x, 0); };
  const owe = (s, b, n = 1) => { s.fav[b] = Math.min(tune.favours_max, s.fav[b] + n); tot(s); }, payer = (s, k) => [blocAt(NEEDS[k].at), ...NEEDS[k].thanks.map(blocOf)].find(b => !s.fav[b]) || null, // who owes you for answering a request: the region that asked or, if it already does, one of those who will remember it
    spend = (s, b) => { if (!s.fav[b]) return false; s.fav[b]--; tot(s); return true; };
  const RANK9 = ['latin', 'asia', 'west', 'east'], fewest = s => RANK9.slice().sort((a, b) => s.fav[a] - s.fav[b])[0];
  const region = p => PLACES[p][3], officeAt = (s, p) => s.offices[region(p)] || null;
  // a friend is worth winning only where nobody owes you anything yet, and no other envoy is seeing to it
  const canWin = (s, a, to) => !s.fav[blocAt(to)] && !Object.keys(s.agents).some(x => { const j = s.agents[x].job; return x !== a && j && !j.far && ['support', 'answer'].includes(j.task) && blocAt(j.to) === blocAt(to); });
  const canOpen = (s, a, to) => region(to) !== 'hq' && !officeAt(s, to) && !Object.keys(s.agents).some(x => { const j = s.agents[x].job; return x !== a && j && j.task === 'office' && region(j.to) === region(to); });
  // ---- what the rest of the world asks
  const needAt = (s, p) => Object.keys(s.needs).find(k => s.needs[k].state === 'open' && NEEDS[k].at === p) || null;
  const needs = s => Object.keys(s.needs).filter(k => s.needs[k].state === 'open').sort((x, y) => s.needs[x].left - s.needs[y].left);
  const half = (a, n) => a && has(a, 'lifeline') ? Math.ceil(n / 2) : n;
  const cheap = (s, n) => Math.max(0, n - (set(s, 'unicef') ? tune.ag_cheap : 0));
  const price = (s, j, a) => half(j && j.task === 'office' ? null : a, !j || j.far ? 0 : j.task === 'relief' ? cheap(s, tune.cost_relief) : j.task === 'office' ? Math.ceil(tune.office_cost / (a && has(a, 'builder') ? 2 : 1)) : j.task === 'answer' ? NEEDS[needAt(s, j.to)] ? cheap(s, NEEDS[needAt(s, j.to)].cost) : 0 : 0);
  const committed = (s, but) => Object.keys(s.agents).reduce((n, a) => n + (a === but ? 0 : price(s, s.agents[a].job, a)), 0);
  function apply(s, o, key, x) { for (const k in o) { if (k === 'legit') legit(s, o[k], key, x); else if (k === 'tension') tense(s, o[k], key, x); else gain(s, { [k]: o[k] }, key, x); } }
  const boosted = (s, a, k) => s.agents[a].sk[KINDSKILL[NEEDS[k].kind]] >= 4;
  // the justice that a confirmed report brings: the first one of each crisis, and one more every time with a lawyer
  const reports = (s, a, k) => (s.crises[k] && !s.crises[k].evidence ? tune.report_justice : 0) + (has(a, 'law') ? 1 : 0);
  function gives(s, a, k) { const g = { ...NEEDS[k].give }; if (has(a, 'law') && NEEDS[k].kind === 'rights') g.justice = (g.justice || 0) + 1; if (has(a, 'teacher')) g.common = (g.common || 0) + 1; if (boosted(s, a, k)) { const p = Object.keys(g)[0]; g[p] += tune.need_best; } if (set(s, 'who') && NEEDS[k].kind === 'aid') g.rights = (g.rights || 0) + tune.ag_witness; return g; }
  // the next Council meeting's money: what comes in and what goes out
  // ---- the money engine: every month each payer sends its dues, by how it gets on with you
  const PAYERS = P5.concat('rest');
  const feel = (s, m) => Math.sign((s.mem[m] || []).reduce((n, x) => n + x.val, 0)); // a small country: grateful, sore or neither
  const visits = (s, m, t) => Object.values(s.agents).filter(g => g.job && !g.job.far && g.job.task === t && g.job.to === SEAT[m] && g.job.ok !== false).length;
  // relations as they will be once this month's jobs are done
  function mood(s, m) { const sore = Object.keys(s.agents).filter(a => { const j = s.agents[a].job; return !has(a, 'charm') && j && j.task === 'press' && j.to === SEAT[m]; }).length; return clamp(s.rel[m] + visits(s, m, 'court') - sore, -3, 3); }
  function due(s, p, r) {
    if (p === 'rest') return Math.max(0, Math.round(tune.due_rest * s.legit / 6) + s.seats.filter(m => !isP5(m)).reduce((n, m) => n + (visits(s, m, 'court') ? 1 : feel(s, m)), 0) + (set(s, 'contrib') ? tune.ag_dues : 0));
    r = r === undefined ? mood(s, p) : r; return r <= tune.withhold_at ? 0 : Math.round(tune['due_' + p.toLowerCase()] * (1 + r * tune.due_step));
  }
  // what each payer does this month. how: '' pays, holds: too hostile to pay, late: pays next month, extra: sends more, back: settles what it owed
  function income(s) {
    return PAYERS.map(p => {
      const r = p === 'rest' ? null : mood(s, p), base = tune['due_' + p.toLowerCase()], owed = s.owed[p] || 0, sw = s.swing && s.swing.p === p ? s.swing.how : '', d = due(s, p);
      if (r !== null && r <= tune.withhold_at) return { p, r, n: 0, how: 'holds', owed: owed + base };
      if (sw === 'late') return { p, r, n: 0, how: 'late', owed: owed + d };
      return { p, r, n: d + owed + (sw ? base : 0), how: sw || (owed ? 'back' : ''), was: owed, owed: 0 };
    });
  }
  const keepUp = (s, k) => Math.ceil(Math.round(cost(s.crises[k].mission.kind) * tune.upkeep_share) / (set(s, 'bank') ? 2 : 1));
  // this month's accounts, before it ends: what is in hand, what comes in, what goes out
  function ledger(s) {
    const staff = tune.running + Object.values(s.agents).reduce((n, g) => n + (g.lvl - 1) * tune.wage, 0) - (Object.keys(s.agents).some(a => has(a, 'thrift')) ? tune.thrift : 0), offices = Object.keys(s.offices).length * tune.office_keep; // experience is paid for
    const rows = income(s), inc = rows.reduce((n, x) => n + x.n, 0), missions = open(s).filter(k => s.crises[k].mission), upkeep = missions.reduce((n, k) => n + keepUp(s, k), 0), out = committed(s);
    const raised = Object.keys(s.agents).filter(a => { const j = s.agents[a].job; return j && ['funds', 'money'].includes(j.task); }).reduce((n, a) => n + raises(a), 0); return { hand: s.budget, rows, inc, raised, out, missions, upkeep, staff, offices, net: inc - upkeep - staff - offices, after: s.budget + inc + raised - out - upkeep - staff - offices };
  }
  const raises = a => tune.funds + (has(a, 'banker') ? tune.banker : 0);
  const warmer = (s, m) => isP5(m) ? s.rel[m] < 3 : !(s.mem[m] || []).some(x => x.key === 'courted');
  // a new month: old quarrels and old friendships both fade, and now and then somebody pays late or sends extra
  function fade(s) { for (const p of P5) if (s.rel[p] && !(s.rel[p] > 0 && set(s, 'ece')) && s.turn - (s.relAt[p] || 1) >= tune.rel_fade) rel(s, p, -Math.sign(s.rel[p])); }
  function swing(s) {
    const lucky = roll(s) < tune.swing, p = PAYERS[Math.floor(roll(s) * PAYERS.length)], x = roll(s); if (!lucky) return null;
    const r = p === 'rest' ? (s.legit >= 7 ? 1 : s.legit <= 4 ? -1 : 0) : s.rel[p]; if (r <= tune.withhold_at) return null;
    return { p, how: x < 0.5 + r * 0.3 ? 'extra' : 'late' }; // friends send extra, the rest pay late
  }
  const about = t => ['trade', 'negotiate', 'promise', 'press', 'votes'].includes(t); // talks are always about one resolution
  // one case a month: once somebody has argued their point in a capital, they cannot start again with another
  const told = (s, a, m) => { const x = s.said[a + m]; return x && x.turn === s.turn ? x.arg : null; };
  // --- a trade: a member gives you its vote on one crisis if you change a line for it in the text on another.
  // It holds until the Council meets. Change the line back and the vote is gone, and they do not forget it.
  function offer(s, m, k) {
    if (s.phase !== 'plan' || !s.seats.includes(m) || !s.drafts[k] || (s.deals || []).some(x => x.m === m)) return null;
    const n = sum(raw(s, m, s.drafts[k])), room = Math.min(tune.trade, cap(s) - talked(raw(s, m, s.drafts[k]))); if (n > 0 || room <= 0 || n + room < 0) return null;
    let best = null; for (const j of open(s)) { if (j === k || !s.drafts[j]) continue; const d = s.drafts[j], now = sum(raw(s, m, d)), c0 = count(votes(s, d));
      for (const slot of SLOTS) if (!bound(s, j, slot)) for (const to of OPTIONS[slot]) { const t = { ...d, [slot]: to }, g = sum(raw(s, m, t)) - now; if (g <= 0 || (best && g <= best.g)) continue; const c1 = count(votes(s, t)); if (c1.y < c0.y || c1.v > c0.v || falls(t) < falls(d)) best = { slot, from: d[slot], to, g, j }; } } // nobody sells a vote for something you would do anyway
    return best && { m, k, j: best.j, slot: best.slot, from: best.from, to: best.to, then: n + room > 0 ? 'y' : 'u' };
  }
  function trade(s, a, to, k) {
    const m = PLACES[to][2], x = m && offer(s, m, k), g = s.agents[a]; if (!x || resting(s, a) || far(s, a, to) || (g.job && g.job.task === 'trade')) return false;
    s.drafts[x.j][x.slot] = x.to; (s.deals = s.deals || []).push({ ...x, a, turn: s.turn }); g.job = { to, task: 'trade', crisis: k, from: g.at, far: false }; return true;
  }
  const untrade = (s, a) => { const j = s.agents[a].job; if (!j || j.task !== 'trade') return; const x = (s.deals || []).find(d => d.a === a && d.turn === s.turn); if (x) { if (s.drafts[x.j] && s.drafts[x.j][x.slot] === x.to) s.drafts[x.j][x.slot] = x.from; s.deals = s.deals.filter(d => d !== x); } };
  // what a country asks in return: silence about its own war, unless that is what the text is about; a visit; or money
  const pledge = (m, k) => QUIET[m] ? QUIET[m] === k ? 'visit' : 'quiet' : ['YU', 'IR', 'PH', 'CN', 'CU'].includes(m) ? 'visit' : 'aid';
  const bound = (s, j, slot) => (s.deals || []).find(x => x.j === j && x.slot === slot) || null;
  function assign(s, a, to, task, crisis, arg) { if (task === 'trade') return trade(s, a, to, crisis); if (s.phase !== 'plan' || !tasks(s, a, to).includes(task)) return false; const k = about(task) ? crisis || (s.draft && s.draft.crisis) : task === 'stop' ? (l => l.includes(crisis) ? crisis : l[0])(presses(s, PLACES[to][2])) : null; if (about(task) && !open(s).includes(k)) return false; if (task === 'court' && !warmer(s, PLACES[to][2])) return false; const cost = price(s, { to, task }, a); if (cost && s.budget - committed(s, a) < cost) return false; const m = PLACES[to][2], g = s.agents[a]; untrade(s, a); g.job = { to, task, crisis: k, from: g.at, far: task === 'travel' };
    if (task === 'negotiate' && (arg || told(s, a, m))) { const q = g.job.arg = told(s, a, m) || arg; s.said[a + m] = { turn: s.turn, arg: q }; if (EARS[m].includes(q)) (s.ears[m] = s.ears[m] || {})[q] = EARS[m][0] === q ? 1 : -1; }
    if (task === 'stop' && arg === 'stay' && canStay(s, k)) g.job.arg = 'stay';
    return true; }
  const stayCost = s => s.pillars.justice >= tune.stay_justice ? [tune.stay_justice, tune.stay_legit] : [0, tune.stay_legit + tune.stay_justice]; // with no justice left, legitimacy pays for it
  const canStay = (s, k) => atWar(s, k) && !s.crises[k].stay; // once in each war: a truce with the troops where they are, sure and unjust
  // how a member would vote on a text if this agent did this
  function preview(s, a, to, task, crisis) { const g = s.agents[a], was = g.job; g.job = { to, task, crisis, far: false }; const v = votes(s, s.drafts[crisis])[PLACES[to][2]]; g.job = was; return v; }
  // the one change to the text that would please a member most
  function wish(s, m, k) { const d = s.drafts[k], now = sum(raw(s, m, d)); let best = null; for (const sl of SLOTS) for (const o of OPTIONS[sl]) { const g = sum(raw(s, m, { ...d, [sl]: o })) - now; if (g > 0 && (!best || g > best.g)) best = { slot: sl, from: d[sl], to: o, g }; } return best; }
  // a crisis left alone gets worse after a few months; this says whether that happens at the end of this one
  const patience = (s, c) => Math.max(1, (c.level >= 3 ? tune.wait_high : tune.wait_low) + (set(s, 'radio') ? tune.ag_cameras : 0) - (s.turn >= LATE ? tune.late_wait : 0));
  const LATE = 7; // April 1957: the second half of the term
  const covered = (s, k) => !!s.crises[k].mission || Object.values(s.agents).some(a => a.job && a.job.to === k && !a.job.far && !['wait', 'rest'].includes(a.job.task));
  const danger = (s, k) => { const c = s.crises[k]; return !!c && c.state === 'open' && !c.fresh && !covered(s, k) && c.wait + 1 >= patience(s, c); };
  // the crises that may be lost when this month ends, as far as you know: at the worst of the levels in your report, with nobody there and no text on the table
  const brink = s => open(s).filter(k => danger(s, k) && !s.tabled.includes(k) && (s.crises[k].sure ? s.crises[k].level : s.crises[k].rep + 1) >= 4);
  // what has happened in a crisis, month by month, for its file
  function note(s, k, x) { const c = s.crises[k]; if (c) (c.log = c.log || []).push({ turn: s.turn, ...x }); }
  // --- the oath of the first morning: a gift now, and points at the end if it is kept
  function swear(s, k) { if (s.oath || !OATHS.includes(k)) return false; s.oath = k; gain(s, { [OATH_PILLAR[k]]: tune.oath_start }, 'oath'); if (k === 'small') for (const b of ['latin', 'asia']) owe(s, b, tune.oath_favours); return true; }
  function vow(s) {
    const cs = Object.values(s.crises), k = s.oath; if (!k) return null; const of = tune['oath_' + k], lost = k === 'peace' && cs.some(c => c.state === 'lost');
    const n = k === 'peace' ? cs.filter(c => c.state === 'solved').length : k === 'small' ? Object.values(s.needs).filter(x => x.state === 'done').length : s.sent || 0; return { k, n, of, lost, kept: !lost && n >= of };
  }
  // --- what the powers are planning this month
  function scheme(s) {
    s.plots = []; if (s.turn < tune.plot_from) return; const n = (roll(s) < tune.plot_chance + (s.hard || 0) * tune.hard_plots ? 1 : 0) + (roll(s) < tune.plot_second + (s.hard || 0) * tune.hard_plots && s.turn >= tune.plot_two ? 1 : 0);
    for (let i = 0; i < n; i++) {
      const bag = []; for (const id in PLOTS) {
        const [who, kind, x] = PLOTS[id], r = s.rel[who]; if (s.plots.some(q => q.who === who) || s.plotted[id] && s.plotted[id] + tune.plot_rest > s.turn) continue;
        if (kind === 'help' ? r < 2 || x.favours && s.fav[blocOf(who)] : r >= 2) continue; if (kind === 'arm' && (!s.crises[x] || s.crises[x].state !== 'open' || s.crises[x].level < 1)) continue; if (kind === 'lean' && !x.some(m => s.seats.includes(m))) continue; if (kind === 'squeeze' && s.rel[who] <= tune.withhold_at) continue;
        for (let w = kind === 'help' ? 4 : (kind === 'arm' ? 3 : 1) + (r < 0 ? 1 : 0); w > 0; w--) bag.push(id);
      }
      if (!bag.length) break; const id = bag[Math.floor(roll(s) * bag.length)], [who, kind, x] = PLOTS[id], near = kind === 'lean' ? x.filter(m => s.seats.includes(m)) : null;
      s.plots.push({ id, who, kind, m: near ? near[Math.floor(roll(s) * near.length)] : null, crisis: kind === 'arm' ? x : null }); s.plotted[id] = s.turn;
    }
  }
  // somebody is on the way to stop it: a talk in that capital, with the member they are after, or a mission in between
  const TALKS = ['negotiate', 'promise', 'press', 'court'], talks = (s, m) => Object.keys(s.agents).find(a => { const j = s.agents[a].job; return j && j.to === SEAT[m] && !j.far && TALKS.includes(j.task); });
  const against = (s, q) => q.kind === 'help' ? null : q.crisis && s.crises[q.crisis].mission ? 'mission' : talks(s, q.who) || q.m && talks(s, q.m) || null;
  // the end of the month: it happens, or it does not
  function plots(s, add) {
    const won = m => m && s.met[m] && s.met[m].turn === s.turn && s.met[m].ok;
    for (const q of s.plots) {
      const base = { m: q.who, id: q.id, to: q.m, crisis: q.crisis, place: q.crisis || SEAT[q.kind === 'lean' ? q.m : q.who] }, c = q.crisis && s.crises[q.crisis];
      if (q.kind === 'help') { const g = PLOTS[q.id][2]; if (g.troops) s.troops = Math.min(3, s.troops + 1); else if (g.favours) owe(s, blocOf(q.who)); else gain(s, g, 'help', q.who); add('plot_help', { ...base, good: 1 }); continue; }
      if (c && c.state !== 'open') continue;
      if (won(q.who) || won(q.m) || c && c.mission) { gain(s, { common: tune.plot_stopped }, 'stopped', q.who); add('plot_stopped', { ...base, level: c ? c.level : undefined, by: c && c.mission && !won(q.who) ? 'mission' : 'talk', good: 1 }); continue; }
      if (q.kind === 'arm') { if (c.level < 4) c.level++; else tense(s, 1, 'plot', q.who); }
      if (q.kind === 'lean') remember(s, q.m, 'leaned', -1, 2); if (q.kind === 'squeeze') s.budget = Math.max(0, s.budget - tune.plot_squeeze); if (q.kind === 'smear') legit(s, -1, 'plot', q.who); if (q.kind === 'show') tense(s, 1, 'plot', q.who);
      add('plot_done', { ...base, level: c ? c.level : undefined, bad: 1 });
    }
    s.plots = [];
  }
  // what a plan does when nobody stops it, as plots() applies it
  const plotEffect = (s, q) => q.kind === 'arm' ? !s.crises[q.crisis].sure || s.crises[q.crisis].level < 4 ? ['level', 1] : ['tension', 1] : q.kind === 'lean' ? ['votes', q.m] : q.kind === 'squeeze' ? ['budget', -tune.plot_squeeze] : q.kind === 'smear' ? ['legit', -1] : q.kind === 'show' ? ['tension', 1] : Object.entries(PLOTS[q.id][2])[0];
  // months until a crisis left alone gets worse; 1 is the end of this month
  const waits = (s, c) => c.fresh + Math.max(1, patience(s, c) - c.wait);
  // what is at stake, as rules.solved and rules.lost apply it
  const stakes = () => ({ solved: { peace: 3, legit: 1, tension: -1 }, lost: { legit: -tune.disaster_legitimacy, tension: tune.disaster_tension, rights: -2, peace: -1 } });
  // put a text before the next meeting, or take it back
  function table(s, k) { if (s.phase !== 'plan' || !session(s) || !open(s).includes(k)) return false; s.tabled = s.tabled.includes(k) ? s.tabled.filter(x => x !== k) : s.tabled.concat(k); return true; }
  const left = s => Object.values(s.agents).filter(a => !a.job).length;
  function recall(s, a) { if (s.phase === 'plan' && !resting(s, a)) { untrade(s, a); s.agents[a].job = null; } }
  function setClause(s, slot, opt) {
    if (s.phase !== 'plan') return; const x = bound(s, s.draft.crisis, slot); s.draft[slot] = opt; if (!x || opt === x.to) return;
    s.deals = s.deals.filter(d => d !== x); s.lobby[x.m] = (s.lobby[x.m] || []).filter(l => l[0] !== 'trade'); const g = s.agents[x.a]; if (g && g.job && g.job.task === 'trade' && x.turn === s.turn) g.job = null; // the word is broken there and then
    past(s, x.m, 'broken'); if (isP5(x.m)) rel(s, x.m, -1); else remember(s, x.m, 'broken', -2, 3); s.brokeDeal = x.m;
  }
  const prepares = a => has(a, 'soldier') ? tune.prepare_soldier : tune.prepare;
  const strength = (s, k, f) => tune['str_' + f] + (s.crises[k].prep || 0) + s.troops + (set(s, 'unef') ? tune.ag_ready : 0) + (s.oath === 'peace' ? tune.oath_strength : 0) - (s.rel[CRISES[k].target] <= -2 ? 1 : 0);
  // chances of a mission, from the 36 ways two dice fall
  const calmsAt = o => tune.mission_calms + (o === 'push' ? -tune.push_calms : o === 'protect' ? tune.protect_calms : 0), slipsAt = o => tune.mission_slips + (o === 'push' ? tune.push_slips : 0);
  function odds(str, level, order) { let good = 0, bad = 0, save = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) { const n = a + b + str - level; if (n >= calmsAt(order)) good++; else if (n <= slipsAt(order)) bad++; if (order === 'protect' && n >= tune.protect_saves) save++; } return { good: good / 36, bad: bad / 36, save: save / 36, hold: 1 - (good + bad) / 36 }; }
  // --- the mission on the ground: its orders, more soldiers, or home. Somebody good in the field working beside it makes it stronger
  const helper = (s, k) => Object.keys(s.agents).find(a => { const j = s.agents[a].job; return j && j.to === k && !j.far && !['wait', 'rest'].includes(j.task) && s.agents[a].sk.field >= tune.mission_help_at; });
  const might = (s, k) => s.crises[k].mission.str + (helper(s, k) ? tune.mission_help : 0);
  const theirs = (s, k) => s.phase === 'plan' && s.crises[k] && s.crises[k].mission;
  function order(s, k, o) { const M = theirs(s, k); if (!M || !ORDERS.includes(o)) return false; M.order = o; return true; }
  const morePrice = M => Math.round(cost(M.kind) * tune.reinforce_share);
  const canMore = (s, k) => { const M = s.crises[k].mission; return M.str >= tune.mission_max ? 'max' : M.more === s.turn ? 'done' : s.budget - committed(s) < morePrice(M) ? 'poor' : ''; };
  function reinforce(s, k) { const M = theirs(s, k); if (!M || canMore(s, k)) return false; s.budget -= morePrice(M); M.str++; M.more = s.turn; note(s, k, { key: 'reinforced' }); return true; }
  function withdraw(s, k) { const c = s.crises[k]; if (!theirs(s, k)) return false; c.mission = null; c.wait = 0; if (c.level >= 3) legit(s, -tune.leave_legitimacy, 'left', k); note(s, k, { key: 'withdrawn' }); return true; }
  const cost = f => f === 'none' ? 0 : tune['cost_' + f];

  // ---- the month ends: agents act, missions roll, the powers move
  // the worst that can happen: hurt for a month and, very rarely and only where people are shooting, dead. Never the Secretary-General
  function wound(s, a, j, risk) {
    if (!j.harm || has(a, 'tough') || set(s, 'field')) { j.grade = ''; return ''; }
    s.agents[a].out = 1; s.hurts = (s.hurts || 0) + 1; if (!risk || a === 'hammarskjold' || s.turn < tune.death_from || (s.gone || []).some(x => x.how === 'died') || roll(s) >= risk) return 'hurt';
    s.agents[a].dead = 1; return 'killed';
  }
  const mortal = (s, a, k) => a !== 'hammarskjold' && !has(a, 'tough') && !set(s, 'field') && s.turn >= tune.death_from && !(s.gone || []).some(x => x.how === 'died') && (atWar(s, k) || !!s.crises[k] && s.crises[k].state === 'open' && s.crises[k].level >= 3);
  // a job that goes better than anybody hoped gives something more, on top of what it gives
  function boon(s, a, j, m, c) {
    if (j.grade !== 'crit') return; const T9 = { mediate: 'level', stop: 'step', truce: 'step', court: 'rel', negotiate: 'vote', promise: 'vote', press: 'vote', funds: 'money', money: 'money', address: 'legit', verify: 'justice', relief: 'rights', corridor: 'rights', troops: 'troops', prepare: 'troops' }; let x = T9[j.task] || '';
    const k = j.task === 'stop' ? j.crisis : j.to, w = s.crises[k];
    if (x === 'level') { if (w.level > 1) w.level--; else x = ''; } else if (x === 'step') { if (atWar(s, k) && w.war > 1) w.war--; else x = ''; } else if (x === 'rel') { if (isP5(m)) rel(s, m, 1); else remember(s, m, 'courted', 1, 1); }
    else if (x === 'money') s.budget += tune.crit_money; else if (x === 'legit') legit(s, 1, 'address'); else if (x === 'justice' || x === 'rights') gain(s, { [x]: 1 }, { verify: 'report', relief: 'relief', corridor: 'corridor' }[j.task], k); else if (x === 'favour') owe(s, blocAt(j.to)); else if (x === 'troops') { if (j.task === 'troops') s.troops = Math.min(3, s.troops + 1); else c.prep = (c.prep || 0) + 1; }
    j.extra = x; if (!x) j.grade = '';
  }
  // somebody leaves for good, and three people wait for a call
  function part(s, a, how) {
    const g = s.agents[a]; if (!g) return; s.gone = (s.gone || []).concat({ a, how, turn: s.turn, at: g.at, lvl: g.lvl }); delete s.agents[a]; if (s.keep) delete s.keep[a]; if (how === 'died') s.fell = a;
    const pool = Object.keys(AGENTS).filter(x => x !== 'hammarskjold' && !s.agents[x] && !s.gone.some(y => y.a === x)), out = [], take = l => { if (l.length) { const x = l[Math.floor(roll(s) * l.length)]; out.push(x); pool.splice(pool.indexOf(x), 1); } };
    take(pool.filter(x => AGENTS[x].home === AGENTS[a].home)); while (out.length < 3 && pool.length) take(pool); s.cands = out.length ? out : null;
  }
  // whoever comes late has worked elsewhere: a point to spend for every few months gone by
  function hire(s, a) { if (!s.cands || !s.cands.includes(a)) return false; const g = person(a), n = Math.floor(s.turn / tune.hire_months); g.lvl += n; g.pts = n; g.xp = n ? nextLevel({ lvl: n }) : 0; g.at = 'newyork'; g.since = s.turn; s.agents[a] = g; s.cands = null; return true; }
  // what is learned from a job, and what a failure costs
  function study(s, a, ok) { const g = s.agents[a]; g.xp += ((ok ? tune.xp_works : tune.xp_fails) + (set(s, 'unesco') ? tune.ag_school : 0)) * (has(a, 'scholar') ? 2 : 1); if (g.xp >= nextLevel(g)) { g.lvl++; g.pts++; g.fresh = 1; } }
  function fail(s, a, j, m, c, held, add) {
    const talk = ['negotiate', 'promise', 'press', 'court', 'stop'].includes(j.task), sore = j.task === 'press';
    if (talk) {
      const harm = (j.harm && !has(a, 'trust')) || sore; if (!harm) j.grade = ''; if (harm) { past(s, m, 'pressed'); if (isP5(m)) rel(s, m, -1); else remember(s, m, 'pressed', -1, 2); }
      return add(harm ? 'talk_harm' : 'talk_fails', { a, m, place: j.to, bad: 1 });
    }
    if (c && c.state === 'open') { held[j.to] = held[j.to] || c.level < tune.hold_below; c.sure = true; const hurt = wound(s, a, j, c.level >= 3 ? tune.death_high : 0); return add(hurt || (j.task === 'mediate' ? 'mediate_hold' : 'fail_' + j.task), { a, crisis: j.to, level: c.level, bad: j.task === 'mediate' && !hurt ? 0 : 1 }); }
    if (atWar(s, j.to)) { held[j.to] = true; const hurt = wound(s, a, j, tune.death_war); return add(hurt || 'fail_' + j.task, { a, crisis: j.to, bad: 1 }); }
    j.grade = ''; add('fail_' + (j.task === 'money' ? 'funds' : j.task), { a, place: j.to, bad: 1 });
  }
  // one step nearer to a truce, or the truce itself
  function cool(s, k, a, add) {
    const c = s.crises[k]; if (--c.war > 0) return add('truce_step', { a, crisis: k, war: c.war, good: 1 });
    c.over = s.turn; gain(s, { peace: tune.war_peace }, 'truce', k); legit(s, 1, 'truce', k); tense(s, -1, 'truce', k); add('war_over', { a, crisis: k, war: 0, good: 1, stay: c.stay });
  }
  // an emergency session of the Assembly, where nobody has a veto: once in each war, for a favour. It cannot take the last step: that one is an envoy's work
  const urgentOdds = s => clamp(tune.urgent_base + tune.urgent_legit * s.legit, 0.05, 0.9), canCall = (s, k) => atWar(s, k) && s.crises[k].war > 1 && !s.crises[k].called && !asmRest(s) && !wars(s).some(x => s.crises[x].called === 1);
  function callUrgent(s, k) { const c = s.crises[k]; if (!c || s.phase !== 'plan') return false; if (c.called === 1) { c.called = 0; return true; } if (!canCall(s, k)) return false; c.called = 1; return true; }
  function endTurn(s) { s.before = Object.fromEntries(Object.keys(s.crises).map(k => [k, s.crises[k].level]));
    let doer = null; const R = s.report = [], add = (key, o = {}) => { const x = { key, ...o }; if (doer && o.a === doer.a) { Object.assign(x, { task: doer.task, ok: doer.ok, p: doer.p, r: doer.r, grade: doer.j.grade, extra: doer.j.extra, good: doer.ok ? 1 : 0, bad: doer.ok ? 0 : 1 }); doer = null; } R.push(x); if (o.crisis) note(s, o.crisis, { ...o, key, crisis: undefined }); };
    const held = {}, meets = session(s), power = {}; s.keep = {}; for (const k of open(s)) if (s.crises[k].mission) power[k] = might(s, k);
    // first of all, who gets it right this month
    for (const a in s.agents) { const j = s.agents[a].job; if (!j || j.far || ['wait', 'rest'].includes(j.task)) continue; j.p = chance(s, a, j.to, j.task, j.arg).p; j.r = roll(s); j.ok = j.r < j.p; j.grade = j.p >= 1 ? '' : j.ok ? j.r < Math.min(tune.crit, j.p / 2) ? 'crit' : '' : j.r > 1 - Math.min(tune.slip, (1 - j.p) / 2) ? 'slip' : ''; j.harm = j.grade === 'slip'; j.price = price(s, j, a); }
    const money = ledger(s); // the dues follow the relations as they stand after the talks
    for (const a in s.agents) {
      const g = s.agents[a], j = g.job; if (!j) continue; if (g.at !== j.to) g.since = s.turn; if (!j.far && !['wait', 'rest', 'travel'].includes(j.task)) for (const q of s.promises) if (q.kind === 'visit' && SEAT[q.to] === j.to && (g.since || 0) > q.born) q.kept = 1; g.at = j.to; g.job = null; const c = s.crises[j.to], m = PLACES[j.to][2]; if (['negotiate', 'votes', 'funds', 'money', 'mediate'].includes(j.task)) s.keep[a] = { task: j.task, crisis: j.crisis, arg: j.arg }; if (EARS[m] && !j.far && ['trade', 'negotiate', 'promise', 'press', 'court', 'stop'].includes(j.task)) s.met[m] = { turn: s.turn, a, ok: j.ok };
      if (j.task === 'wait' || j.task === 'rest') continue;
      doer = j.far ? null : { a, task: j.task, ok: j.ok, p: j.p, r: j.r, j };
      { const n = j.far ? 'travel' : j.task, q = s.did[n] || (s.did[n] = [0, 0]); q[0]++; if (j.far || j.ok) q[1]++; } // what the player uses, for the summary at the end
      if (!j.far) study(s, a, j.ok);
      if (!j.far && !j.ok) { fail(s, a, j, m, c, held, add); continue; }
      boon(s, a, j, m, c);
      if (j.task === 'stop') { if (atWar(s, j.crisis)) { if (j.arg === 'stay') { s.crises[j.crisis].stay = 1; const [jus, leg] = stayCost(s); if (jus) gain(s, { justice: -jus }, 'stay', j.crisis); legit(s, -leg, 'stay', j.crisis); } cool(s, j.crisis, a, add); } else add('talk_works', { a, m, place: j.to, good: 1 }); continue; }
      if (j.task === 'court') { past(s, m, 'courted'); if (isP5(m)) rel(s, m, 1); else remember(s, m, 'courted', 1, 1); add('courted', { a, m, place: j.to, good: 1 }); continue; }
      if (j.task === 'negotiate' || j.task === 'press' || j.task === 'promise' || j.task === 'trade') {
        (s.lobby[m] = s.lobby[m] || []).push([j.task, lobbyValue(s, a, j.task) + (j.grade === 'crit' ? 1 : 0), a, j.crisis]);
        add(j.task === 'trade' ? 'traded' : 'talk_works', { a, m, place: j.to, good: 1 }); if (j.task === 'press' && !has(a, 'charm')) { past(s, m, 'pressed'); if (isP5(m)) rel(s, m, -1); else remember(s, m, 'pressed', -1, 2); }
        if (j.task === 'promise') { const kind = pledge(m, j.crisis); s.promises.push({ to: m, kind, due: s.turn + tune.promise_turns, born: s.turn }); add('promised_' + kind, { place: j.to, m, a }); }
      } else if (j.task === 'answer') { const k = needAt(s, j.to); if (k && s.budget >= j.price) { s.budget -= j.price; s.needs[k].state = 'done'; apply(s, gives(s, a, k), 'need', k); { const b = payer(s, k); if (b) owe(s, b); } for (const x of NEEDS[k].thanks) { past(s, x, 'thanks'); remember(s, x, 'thanks', tune.thanks, 2); rel(s, x, 1); } add('answered', { a, need: k, place: j.to, good: 1 }); }
      } else if (j.task === 'votes') { g.job = j; const v = votes(s, s.drafts[j.crisis]); g.job = null; for (const k in v) if ((v[k].won || []).includes(a)) (s.lobby[k] = s.lobby[k] || []).push(['votes', 1, a, j.crisis]); add('votes_ok', { a, place: j.to, topic: j.crisis }); }
      else if (j.task === 'funds' || j.task === 'money') { s.budget += raises(a); add('raised', { a, n: raises(a), place: j.to, good: 1 }); }
      else if (j.task === 'address') { s.addressed = true; legit(s, has(a, 'voice') ? 2 : 1, 'address'); gain(s, { common: 1 }, 'address'); add('address', { a, place: j.to, good: 1 }); }
      else if (j.task === 'office') { if (canOpen(s, a, j.to) && s.budget >= j.price) { s.budget -= j.price; s.offices[region(j.to)] = j.to; gain(s, { common: 1 }, 'office'); add('opened', { a, place: j.to, good: 1 }); } }
      else if (j.task === 'calm') { s.eased = { ...s.eased, [j.to]: 1 }; add('calmed', { a, place: j.to, good: 1 }); }
      else if (j.task === 'troops') { s.troops = Math.min(3, s.troops + 1); add('troops', { a, place: j.to, good: 1 }); }
      else if (j.task === 'support') { owe(s, blocAt(j.to)); add('support', { a, place: j.to, good: 1 }); }
      else if (atWar(s, j.to)) {
        held[j.to] = true;
        if (j.task === 'truce') cool(s, j.to, a, add);
        if (j.task === 'corridor') { if (!c.corridor) gain(s, { rights: tune.corridor_rights }, 'corridor', j.to); c.corridor = 1; add('corridor', { a, crisis: j.to, good: 1 }); }
        if (j.task === 'relief') { s.budget -= j.price; gain(s, { rights: tune.relief_rights + (has(a, 'nurse') ? 1 : 0) }, 'relief', j.to); add('relief', { a, crisis: j.to, good: 1 }); }
      }
      else if (c && c.state === 'open') {
        held[j.to] = true; c.sure = true;
        if (j.task === 'mediate') { c.level = Math.max(0, c.level - 1); c.wait = 0; add('mediate_ok', { a, crisis: j.to, level: c.level, good: 1 }); }
        if (j.task === 'verify') { const just = reports(s, a, j.to); if (just) gain(s, { justice: just }, 'report', j.to); c.evidence = 1; if (has(a, 'scout')) c.prep = Math.max(c.prep, tune.prepare); if (s.oath === 'law') gain(s, { justice: tune.oath_justice }, 'oath'); add('verified', { a, crisis: j.to, level: c.level, good: 1 }); }
        if (j.task === 'prepare') { c.prep = prepares(a) + (j.grade === 'crit' ? 1 : 0); add('prepared', { a, crisis: j.to }); }
        if (j.task === 'relief') { s.budget -= j.price; gain(s, { rights: tune.relief_rights + (has(a, 'nurse') ? 1 : 0) }, 'relief', j.to); add('relief', { a, crisis: j.to, good: 1 }); }
      }
    }
    doer = null;
    for (const k of wars(s)) if (s.crises[k].called === 1) { const c = s.crises[k], ok = roll(s) < urgentOdds(s); c.called = 2; s.asmAt = s.turn; // the Assembly has met: it needs its rest before it can overrule a veto
      held[k] = true; if (ok && c.war > 1) { c.war--; add('urgent_ok', { crisis: k, war: c.war, good: 1 }); } else { legit(s, -1, 'short', k); add('urgent_no', { crisis: k, bad: 1 }); } }
    for (const k of needs(s)) if (--s.needs[k].left <= 0) { s.needs[k].state = 'missed'; apply(s, NEEDS[k].miss, 'missed', k); add('missed', { need: k, place: NEEDS[k].at, bad: 1 }); }
    // promises: a visit is kept above, by an envoy who comes back; silence is broken by a text on the table
    for (const p of s.promises) { if (p.kind === 'quiet' && meets && s.tabled.includes(QUIET[p.to])) p.broken = 1; }
    for (const a in s.agents) if (s.agents[a].fresh) { s.agents[a].fresh = 0; add('learned', { a, place: s.agents[a].at, good: 1 }); }
    settle(s, add, false);
    if (meets && set(s, 'ecosoc')) owe(s, fewest(s));
    plots(s, add);
    // missions
    for (const k of open(s)) {
      const c = s.crises[k], M = c.mission; if (!M) continue;
      const o = M.order || 'hold', n = die(s) + die(s) + (power[k] || M.str) - c.level; M.turns++; if (o === 'protect' && n >= tune.protect_saves) { gain(s, { rights: 1 }, 'mission', k); add('mission_saves', { crisis: k, level: c.level, good: 1 }); }
      if (n >= calmsAt(o)) { c.level = Math.max(0, c.level - 1); c.wait = 0; gain(s, { peace: 1 }, 'mission', k); add('mission_calms', { crisis: k, level: c.level, good: 1 }); }
      else if (n <= slipsAt(o)) { c.level++; M.str = Math.max(0, M.str - 1); legit(s, -1, 'slips', k); add('mission_slips', { crisis: k, level: c.level, bad: 1 }); if (n <= slipsAt(o) - 3) { c.mission = null; add('mission_leaves', { crisis: k, bad: 1 }); } }
      else if (o !== 'protect') add('mission_holds', { crisis: k, level: c.level });
      held[k] = true;
    }
    // where there is war, people go on dying
    if (meets) for (const k of wars(s)) if (!held[k]) { const o = warCost(k); if (o.budget) s.budget = Math.max(0, s.budget + o.budget); else apply(s, o, 'war', k); add('war_goes', { crisis: k, bad: 1 }); }
    // the powers and their friends move on every crisis nobody is holding
    for (const k of open(s)) {
      const c = s.crises[k];
      if (!held[k] && c.level > 0) { if (!c.fresh && ++c.wait >= patience(s, c)) { c.level++; c.wait = 0; add('rise', { crisis: k, level: c.level, bad: 1 }); } }
      c.fresh = Math.max(0, c.fresh - 1);
      if (c.level <= 0) { c.state = 'solved'; c.mission = null; gain(s, { peace: 3 }, 'solved', k); legit(s, 1, 'solved', k); tense(s, -1, 'solved', k); over9(s, k); add('solved', { crisis: k, level: 0, good: 1 }); }
      else if (c.level >= 5) { c.level = 5; c.state = 'lost'; c.war = tune.war_steps; c.mission = null; legit(s, -tune.disaster_legitimacy, 'lost', k); tense(s, tune.disaster_tension, 'lost', k); gain(s, { rights: -2, peace: -1 }, 'lost', k); add('lost', { crisis: k, level: 5, bad: 1 }); }
      const was = c.sure; c.sure = !!(held[k] || c.mission); if (!c.sure) c.rep = c.level - (roll(s) < 0.5 ? 1 : 0); if (was && !c.sure) c.rep = Math.max(0, c.rep);
    }
    const hot = open(s).filter(k => s.crises[k].level >= 3).length; if (meets && hot >= hotAt(s)) { tense(s, 1, 'hot'); add('tension', { bad: 1 }); }
    if (meets && armsAt(s) === s.turn) { if (armsHeld(s)) add(set(s, 'iaea') ? 'arms_iaea' : 'arms_held', { good: 1 }); else { tense(s, 1, 'arms'); add('arms', { bad: 1 }); } }
    // money, every month
    s.budget += money.net; add('dues', { n: money.inc, up: money.upkeep + money.staff + money.offices, good: money.net > 0 ? 1 : 0, bad: money.net < 0 ? 1 : 0 });
    for (const x of money.rows) { s.owed[x.p] = x.owed; if (x.how === 'back') add('arrears', { m: x.p, n: x.was, place: SEAT[x.p], good: 1 }); if (x.how === 'holds' && !s.held[x.p]) add('withhold', { m: x.p, place: SEAT[x.p], bad: 1 }); s.held[x.p] = x.how === 'holds'; }
    agencies(s, add);
    if (s.budget < 0) { s.broke++; s.budget = 0; legit(s, -1, 'broke'); add('broke', { bad: 1 }); const k = open(s).find(x => s.crises[x].mission); if (k) { s.crises[k].mission = null; add('mission_unpaid', { crisis: k, bad: 1 }); } } else s.broke = 0;
    s.books.push({ turn: s.turn, inc: money.inc, end: s.budget });
    // how each crisis stood when the month ended, as far as the office knew: level (6 solved, 7 lost), and whether a mission was there
    s.record = s.record || {}; s.record[s.turn] = Object.fromEntries(Object.keys(s.crises).filter(k => s.crises[k].state !== 'none').map(k => { const c = s.crises[k]; return [k, [c.state === 'solved' ? 6 : c.state === 'lost' ? c.over ? 8 : 7 : c.sure ? c.level : c.rep, c.mission ? 1 : 0, c.state === 'open' && !c.sure ? 1 : 0]]; }));
    // lobbying in the corridors before the vote: a power against pulls one member away, a power keen pulls one in
    // a text about a crisis that ended this month is no longer needed: the Council does not vote on it
    if (meets) for (const k of s.tabled) if (s.drafts[k] && s.crises[k].state === 'solved') add('withdrawn', { crisis: k, place: k, good: 1 });
    s.agenda = meets ? s.tabled.filter(k => s.drafts[k] && s.crises[k].state === 'open') : []; s.item = -1; nextItem(s);
    for (const m in s.mem) s.mem[m] = s.mem[m].filter(x => x.until > s.turn);
    look(s); s.phase = 'world'; lose(s); return R;
  }
  function settle(s, add, last) {
    s.promises = s.promises.filter(p => {
      if (p.paid) p.kept = 1; const due = last || s.turn >= p.due;
      if (p.broken || (due && !p.kept && p.kind !== 'quiet')) { s.word = { ...s.word, no: ((s.word || {}).no || 0) + 1 }; past(s, p.to, 'broken'); legit(s, -1, 'broken', p.to); if (isP5(p.to)) rel(s, p.to, -2); else remember(s, p.to, 'broken', -2, 3); add('promise_broken', { m: p.to, place: SEAT[p.to], bad: 1 }); return false; }
      if (p.kept || (due && p.kind === 'quiet')) { s.word = { ...s.word, yes: ((s.word || {}).yes || 0) + 1 }; past(s, p.to, 'kept'); gain(s, { common: 1 }, 'kept', p.to); if (isP5(p.to)) rel(s, p.to, 1); else { owe(s, blocOf(p.to)); remember(s, p.to, 'kept', 1, 3); } add('promise_kept', { m: p.to, place: SEAT[p.to], good: 1 }); return false; }
      return true;
    });
  }
  function payPromise(s, i) { const p = s.promises[i]; if (p && p.kind === 'aid' && !p.paid && s.budget >= tune.promise_aid) { s.budget -= tune.promise_aid; p.paid = 1; return true; } return false; }
  function lose(s) { if (s.tension >= tune.tension_max) s.over = 'war'; else if (s.legit <= 0) s.over = 'ignored'; else if (s.broke >= tune.broke_months) s.over = 'broke'; return s.over; }

  // ---- the Council chamber
  // Every tabled resolution is voted in the same meeting, one after another. The corridors work on each text apart.
  // --- your second term. From the autumn every country on the Council makes up its mind about you, and in the last month it votes.
  const standing = s => s.turn >= tune.term_from && s.turn <= tune.turns && !s.term;
  function backing(s) {
    const all = [], v = vow(s), lost = Object.values(s.crises).filter(c => c.state === 'lost' && !c.over).length, out = {};
    if (v && v.kept) all.push(['oath', 1]); if (lost) all.push(['lost', -lost]); if (s.legit >= tune.term_high) all.push(['legit', 1]); else if (s.legit <= tune.term_low) all.push(['shaky', -1]);
    for (const m of s.seats) {
      const own = isP5(m) ? s.rel[m] : feel(s, m), why = (own ? [[own > 0 ? 'friend' : 'foe', own]] : []).concat(isP5(m) ? [['power', -1]] : [], all), n = why.reduce((a, x) => a + x[1], 0), asked = s.vote && s.vote.term && (s.vote.called || []).includes(m);
      out[m] = { n, why, v: asked ? isP5(m) ? 'u' : 'y' : n > 0 ? 'y' : n < 0 ? isP5(m) ? 'v' : 'n' : 'u' };
    }
    return out;
  }
  function termVote(s) {
    if (s.turn !== tune.turns || s.term || lose(s)) return false; const n = (s.agenda || []).length + 1;
    s.vote = { term: true, moves: [], n, of: n }; return true;
  }
  function nextItem(s) {
    const k = s.agenda && s.agenda[++s.item]; if (!k) return termVote(s);
    s.vote = { draft: { ...s.drafts[k] }, moves: [], n: s.item + 1, of: s.agenda.length + (s.turn === tune.turns ? 1 : 0) }; const w = votes(s, s.vote.draft), el = s.seats.filter(m => !isP5(m)), free = x => !s.vote.moves.some(q => q[1] === x);
    for (const p of P5) {
      if (p === 'CN') continue; const t = w[p].n, against = t < 0; if (!against && t < 3) continue;
      const m = el.filter(x => free(x) && (against ? w[x].n >= 0 && w[x].n <= 2 : w[x].n <= 0)).sort((x, y) => against ? w[x].n - w[y].n : w[y].n - w[x].n)[0]; if (m) s.vote.moves.push([p, m, against ? -1 : 1]);
    }
    for (const [p, m, d] of s.vote.moves) (s.lobby[m] = s.lobby[m] || []).push([d > 0 ? 'pulled' : 'pushed', d, p, k]);
    return true;
  }
  // the seats where a favour can be called in now: only if, with the favours you hold, the text could still pass
  function offers(s) {
    const V = s.vote; if (!V || V.done || s.phase !== 'council') return [];
    const v = V.term ? backing(s) : votes(s, V.draft), near = m => s.fav[blocOf(m)] && v[m].n >= tune.favour_reach, home = sgHome(s);
    const veto = s.seats.filter(m => v[m].v === 'v'), by = veto.map(blocOf); if (!veto.every(near) || new Set(by).size < by.length) return [];
    const yes = s.seats.filter(m => v[m].v === 'y' || home && v[m].v === 'u' && !isP5(m)).length, more = yes >= tune.votes_needed ? [] : s.seats.filter(m => !isP5(m) && near(m) && !by.includes(blocOf(m)) && (v[m].v === 'n' || v[m].v === 'u' && !home));
    const luck = home ? 0 : s.seats.filter(m => !isP5(m) && v[m].v === 'u' && !more.includes(m)).length; // undecided members may still say yes by themselves
    return yes + luck + new Set(more.map(blocOf)).size >= tune.votes_needed ? veto.concat(more) : [];
  }
  function favour(s, m) {
    const V = s.vote; if (!V || V.done || s.phase !== 'council') return false; const had = V.called || [];
    if (had.includes(m)) { V.called = had.filter(x => x !== m); owe(s, blocOf(m)); return true; }
    if (!offers(s).includes(m)) return false; spend(s, blocOf(m)); V.called = had.concat(m); return true;
  }
  function openVote(s) {
    const d = s.vote.draft, v = d ? votes(s, d) : backing(s), res = {}, home = sgHome(s);
    for (const m of s.seats) res[m] = v[m].v !== 'u' ? v[m].v : isP5(m) ? 'a' : home || d && roll(s) < 0.5 ? 'y' : 'a';
    const yes = s.seats.filter(m => res[m] === 'y').length, vetoes = s.seats.filter(m => res[m] === 'v');
    s.vote.res = res; s.vote.yes = yes; s.vote.vetoes = vetoes; s.vote.done = true; for (const m of s.vote.called || []) if (isP5(m)) { if (s.turn >= tune.turns) rel(s, m, -tune.favour_price); else (s.bills = s.bills || []).push(m); } s.vote.pass = yes >= tune.votes_needed && !vetoes.length; s.vote.out = [];
    if (s.vote.term) { s.term = { pass: s.vote.pass, yes, vetoes: vetoes.slice() }; return s.vote; }
    for (const m of vetoes) past(s, m, 'vetoed');
    if (s.vote.pass) { enact(s, d, 1); if (yes >= 9) { gain(s, { common: 2 }, 'united', d.crisis); s.vote.out.push(['united']); } }
    else { if (!(vetoes.length && set(s, 'ilc'))) legit(s, -1, vetoes.length ? 'vetoed' : 'short', d.crisis); s.vote.out.push([vetoes.length ? 'vetoed' : 'short']); }
    s.history.push({ turn: s.turn, crisis: d.crisis, pass: s.vote.pass, yes, vetoes: vetoes.slice(), res: { ...res } });
    note(s, d.crisis, { key: 'vote', pass: s.vote.pass, yes, vetoes: vetoes.slice() });
    return s.vote;
  }
  const falls = d => DOWN[d.fight] + DOWN[d.troops];
  function enact(s, d, share, soft = false) {
    const c = s.crises[d.crisis], C = CRISES[d.crisis], out = s.vote.out; let n = falls(d); if (share < 1) n = Math.ceil(n / 2); if (soft) n = Math.max(1, n - 1);
    legit(s, 1, 'passed', d.crisis); out.push(['passed']); if (set(s, 'icj')) gain(s, { justice: tune.ag_court }, 'agency', 'icj'); if (d.troops !== 'none') s.sent = (s.sent || 0) + 1;
    if (d.fight === 'cease') gain(s, { peace: 1 }, 'passed', d.crisis); if (d.fight === 'condemn') gain(s, { justice: 1, rights: 1 }, 'passed', d.crisis); if (d.troops === 'now') gain(s, { justice: 2 }, 'passed', d.crisis); if (d.troops === 'phased') gain(s, { justice: 1 }, 'passed', d.crisis); if (d.extra !== 'none') gain(s, C.gain[d.extra], 'passed', d.crisis);
    if (d.fight === 'condemn') { past(s, C.target, 'grudge'); rel(s, C.target, -1); remember(s, C.target, 'grudge', -1, 3); if (C.target === 'UK' && d.crisis === 'suez') rel(s, 'FR', -1); }
    if (c.state !== 'open') { out.push(['late']); return; }
    if (n) { c.level = Math.max(0, c.level - n); out.push(['falls', n]); } else out.push(['words']);
    c.fresh = tune.truce; c.wait = 0;
    if (d.force !== 'none' && c.level > 0) { const f = share < 1 && d.force === 'takeover' ? 'keepers' : d.force, p = cost(f); if (s.budget >= p) { s.budget -= p; c.mission = { kind: f, str: strength(s, d.crisis, f), turns: 0 }; c.prep = 0; s.troops = 0; if (f === 'takeover') gain(s, { justice: -1 }, 'passed', d.crisis); out.push(['mission', f, p]); } else out.push(['nomoney', f, p]); }
    if (c.level === 0) { c.state = 'solved'; c.mission = null; gain(s, { peace: 3 }, 'solved', d.crisis); legit(s, 1, 'solved', d.crisis); tense(s, -1, 'solved', d.crisis); over9(s, d.crisis); note(s, d.crisis, { key: 'solved', crisis: d.crisis, level: 0, good: 1 }); out.push(['solved', d.force !== 'none']); }
    look(s);
  }
  // Uniting for Peace: a vetoed text can go to every member. Two thirds of those who vote yes or no pass it, and there is no veto
  const asmRest = s => s.asmAt ? Math.max(0, s.asmAt + (set(s, 'uniting') ? tune.ag_rest : tune.assembly_rest) - s.turn) : 0;
  const nations = s => BLOCS.flatMap(b => NATIONS[b].concat(JOINED.filter(x => x[0] === b && x[2] <= s.turn).map(x => x[1])).map(n => [b, n]));
  // how each group leans: the chance that one of its countries votes yes
  function leaning(s, d, speech, favs = {}) { const C = CRISES[d.crisis], out = {}; for (const k of BLOCS) { const [role, base] = C.blocs[k]; let n = base; for (const sl of ['fight', 'troops', 'force']) n += ROLES[role][tag(sl, d[sl])]; if (d.extra !== 'none') n += k === 'asia' || k === 'latin' ? 1 : 0; out[k] = clamp(tune.assembly_base + tune.assembly_step * n + ((speech && SPEECH[speech].includes(k) ? 1 : 0) + (favs[k] || 0)) * tune.assembly_speech, 0.03, 0.97); } return out; }
  const NO = 0.55; // of those who do not say yes, the share that votes no; the rest abstain
  // where every country stands: the chance of a yes (p) and, for the eleven of the Council, the vote they have already given
  const own = (n, k) => { let h = 7; for (const c of n + k) h = (h * 31 + c.charCodeAt(0)) % 9973; return (h / 9973 - 0.5) * 2 * tune.assembly_own; };
  function hall(s, d, speech, favs = {}, talks = []) {
    const L = leaning(s, d, speech, favs), res = s.vote && s.vote.draft === d && s.vote.res || {}, led = new Set(BLOCS.filter(b => talks.includes(LEADS[b])));
    return nations(s).map(([b, n]) => { const c = res[n], fix = c === 'y' ? 'y' : c === 'v' ? 'n' : '', p = fix ? +(fix === 'y') : clamp(L[b] + own(n, d.crisis) + (talks.includes(n) ? tune.assembly_talk : 0) + (led.has(b) ? tune.assembly_lead : 0), 0.03, 0.97); return { b, n, p, fix, lead: LEADS[b] === n, v: p >= 0.65 ? 'y' : p <= 0.35 ? 'n' : 'u' }; });
  }
  const needs9 = n => Math.ceil(n * tune.assembly_share - 1e-9); // the votes that make two thirds: 40 of 60, not 41
  function guess(s, d, speech, favs, talks) { const out = { y: 0, n: 0, b: {} }; for (const x of hall(s, d, speech, favs, talks)) { out.y += x.p; out.n += x.fix === 'n' ? 1 : (1 - x.p) * NO; out.b[x.b] = (out.b[x.b] || 0) + x.p; } out.y = Math.round(out.y); out.n = Math.round(out.n); out.over = out.y - needs9(out.y + out.n); return out; }
  // the corridors: how many delegations you have time for, and the ones worth it, the most useful first
  const talksFor = s => Math.min(tune.assembly_talks_max, tune.assembly_talks + Object.keys(s.agents).filter(a => s.agents[a].at === 'newyork' && !s.agents[a].out).length);
  const canTalk = (x, talks) => !x.fix && !talks.includes(x.n) && x.p < 0.95;
  function worth(s, d, speech, favs, talks = []) { const H = hall(s, d, speech, favs, talks), size = {}; for (const x of H) size[x.b] = (size[x.b] || 0) + 1; const gain = x => Math.min(tune.assembly_talk, 0.97 - x.p) + (x.lead ? tune.assembly_lead * size[x.b] : 0) - Math.abs(x.p - 0.5) / 10; return H.filter(x => canTalk(x, talks) && x.p > 0.1).sort((a, b) => gain(b) - gain(a)); }
  // after your speech the power that vetoed answers, and the group with most to give asks for something
  const HOME = { US: 'west', UK: 'west', FR: 'west', SU: 'east', CN: 'asia' };
  function floor(s, speech, favs = {}, talks = []) {
    const d = s.vote.draft, who = s.vote.vetoes[0], hit = HOME[who], now = pulled(favs, hit, -tune.floor_pull), g0 = guess(s, d, speech, now, talks), n = Math.ceil(falls(d) / 2);
    const asks = BLOCS.filter(b => b !== hit).map(b => [b, guess(s, d, speech, pulled(now, b, tune.floor_gain), talks).y]).sort((x, y) => y[1] - x[1])[0][0], g1 = guess(s, d, speech, pulled(now, asks, tune.floor_gain), talks);
    return { who, hit, asks, none: g0, words: g1, money: g1, falls: n, soft: n > 1, canPay: s.budget >= tune.floor_cost };
  }
  const pulled = (favs, b, n) => ({ ...favs, [b]: (favs[b] || 0) + n });
  // deal: what you gave the group that asked. words: a softer text. money: help. Nothing at all: the text as it was
  function assembly(s, speech, favs = {}, deal = 'none', talks = []) {
    if (asmRest(s) || !s.vote || s.vote.term || !s.vote.vetoes.length || s.vote.asm) return null; s.asmAt = s.turn; { const paid = Object.keys(s.fav).filter(r => favs[r] && spend(s, r)); favs = Object.fromEntries(BLOCS.filter(b => paid.includes(b === 'africa' ? 'asia' : b)).map(b => [b, 1])); }
    talks = talks.slice(0, talksFor(s)); const F = floor(s, speech, favs, talks); if (deal === 'money' && !F.canPay) deal = 'none'; let mod = pulled(favs, F.hit, -tune.floor_pull); if (deal !== 'none') mod = pulled(mod, F.asks, tune.floor_gain); if (deal === 'money') s.budget -= tune.floor_cost;
    const d = s.vote.draft, H = hall(s, d, speech, mod, talks), list = H.map(x => { const c = s.vote.res[x.n], a = roll(s), z = roll(s); return { b: x.b, n: x.n, v: c === 'v' ? 'n' : c === 'y' ? 'y' : a < x.p ? 'y' : z < NO ? 'n' : 'a' }; });
    // the order of the roll call: the groups that are sure first, the divided ones later, and the delegations you spoke to at the very end
    const doubt = b => { const l = H.filter(x => x.b === b); return l.reduce((n, x) => n + x.p * (1 - x.p), 0) / l.length; }, by = BLOCS.slice().sort((a, b) => doubt(a) - doubt(b)), order = list.map((x, i) => i).sort((a, b) => talks.includes(list[a].n) - talks.includes(list[b].n) || by.indexOf(list[a].b) - by.indexOf(list[b].b) || a - b);
    const yes = list.filter(x => x.v === 'y').length, no = list.filter(x => x.v === 'n').length, pass = yes >= needs9(yes + no);
    s.vote.asm = { list, yes, no, tot: list.length, pass, speech, deal, order, talks };
    for (const p of s.vote.vetoes) { past(s, p, 'grudge'); rel(s, p, -1); remember(s, p, 'grudge', -1, 2); }
    s.vote.out = []; if (pass) { enact(s, d, 0.5, deal === 'words'); if (deal === 'words' && !F.soft) gain(s, { justice: -1 }, 'passed', d.crisis); s.history[s.history.length - 1].asm = true; note(s, d.crisis, { key: 'asm' }); } return s.vote.asm;
  }

  // ---- a new month
  function next(s) {
    s.fell = null; for (const a of Object.keys(s.agents)) if (s.agents[a].dead) part(s, a, 'died');
    if (lose(s)) { s.phase = 'done'; return []; }
    if (s.turn >= tune.turns) { const out = []; settle(s, (key, o) => out.push({ key, ...o }), true); lose(s); s.phase = 'done'; s.last = out; return out; }
    const voted = !!s.vote; if (voted) for (const k of s.agenda) delete s.drafts[k]; if (session(s)) { s.lobby = {}; s.deals = []; s.addressed = false; }
    if (s.trail) s.trail.push([s.legit, s.tension]);
    s.turn++; s.vote = null; s.tabled = []; s.agenda = [];
    if (s.turn === WHEN.seats) s.seats = COUNCIL_57.slice();
    s.news = spawn(s); s.phase = 'brief'; s.asks = Object.keys(NEEDS).filter(k => (s.when && s.when[k] !== undefined ? s.when[k] : NEEDS[k].from) === s.turn); for (const k of s.asks) s.needs[k] = { left: NEEDS[k].months + (set(s, 'fao') ? tune.ag_wait : 0), state: 'open' };
    for (const k of open(s)) if (!s.drafts[k]) s.drafts[k] = { crisis: k, ...CRISES[k].first }; // a voted text starts again
    const o = open(s), same = s.draft && o.includes(s.draft.crisis);
    if (voted || !same) { const k = o.slice().sort((x, y) => s.crises[y].level - s.crises[x].level)[0]; if (k) newDraft(s, k); else s.draft = null; }
    for (const k in s.before || {}) { const c = s.crises[k], d = c.level - s.before[k]; if (d && c.state === 'open') (s.moves = s.moves || []).push([k, d > 0 ? 'grew' : 'eased', c.level, s.turn]); }
    fade(s); s.swing = swing(s); s.dilemma = s.fell ? 'fallen' : ((s.bills || []).length ? 'bill_' + s.bills[0] : null) || bigLetter(s) || turn(s) || letter(s);
    if (s.turn >= tune.turns) for (const m of (s.bills || []).splice(s.dilemma === 'bill_' + (s.bills || [])[0] ? 1 : 0)) rel(s, m, -tune.favour_price);
    s.notes = ['seats'].filter(k => WHEN[k] === s.turn).concat(s.turn >= tune.turns ? ['last'] : []);
    // talks, mediation and fund-raising go on until you say otherwise
    s.phase = 'plan'; for (const a in s.keep) if (!s.keep[a].crisis || open(s).includes(s.keep[a].crisis)) assign(s, a, s.agents[a].at, s.keep[a].task, s.keep[a].crisis, s.keep[a].arg);
    for (const a in s.agents) { const g = s.agents[a]; if (g.out) { g.out = 0; g.job = { to: g.at, from: g.at, task: 'rest', crisis: null, far: false }; } } // hurt last month: a month to recover
    scheme(s); s.phase = 'brief'; return s.news;
  }
  // A hard letter every few months. Each option lists what it does.
  const DILEMMAS = {
    money: [[['budget', 30], ['rel', 'US', 1], ['rel', 'SU', -1]], [['justice', 1], ['rel', 'US', -1]]],
    algiers: [[['rel', 'FR', 1], ['rights', -1]], [['justice', 1], ['rights', 1], ['rel', 'FR', -1]]],
    hungary: [[['rights', 2], ['rel', 'SU', -2]], [['rel', 'SU', 1], ['rights', -1], ['legit', -1]]],
    canal: [[['budget', -30], ['common', 2]], [['rel', 'UK', -1], ['rel', 'FR', -1], ['budget', 10]]],
  };
  // months without one of those may bring another, each only once a game. from and to: the months it can come
  const LETTERS = {
    togo: [2, 5, [['rel', 'FR', 1], ['justice', -1]], [['justice', 2], ['rel', 'FR', -1]]],
    helmets: [2, 6, [['budget', -10], ['peace', 1]], [['common', 1], ['peace', -1]]],
    radio: [2, 6, [['justice', 1], ['rel', 'US', -1]], [['rel', 'US', 1], ['legit', -1]]],
    canadians: [3, 8, [['common', 1], ['rel', 'UK', -1]], [['rel', 'UK', 1], ['common', -1]]],
    children: [3, 9, [['rights', 2], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['rights', -1]]],
    defector: [3, 14, [['rights', 1], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['justice', -1]]],
    petition: [4, 14, [['justice', 2], ['rel', 'UK', -1]], [['common', 1], ['justice', -1]]],
    film: [4, 14, [['budget', 20], ['legit', -1]], [['legit', 1], ['budget', -5]]],
    charter: [6, 14, [['justice', 2], ['rel', 'SU', -1], ['rel', 'FR', -1]], [['common', 1], ['justice', -1]]],
    pugwash: [10, 11, [['tension', -1], ['rel', 'US', -1]], [['rel', 'US', 1], ['peace', -1]]],
    oman: [11, 12, [['justice', 1], ['rel', 'UK', -1]], [['rel', 'UK', 1], ['justice', -1]]],
    peking: [12, 13, [['justice', 1], ['rel', 'SU', 1], ['rel', 'US', -1], ['rel', 'CN', -1]], [['rel', 'US', 1], ['rel', 'CN', 1], ['justice', -1]]],
    olympics: [2, 2, [['common', 1], ['rights', -1]], [['rights', 1], ['common', -1]]],
    photos: [3, 9, [['rights', 1], ['rel', 'SU', -1]], [['budget', 10]]],
    leak: [3, 14, [['justice', 1], ['rel', 'UK', -1]], [['rel', 'UK', 1], ['legit', -1]]],
    loyalty: [3, 14, [['rel', 'US', 1], ['justice', -1]], [['legit', 1], ['rel', 'US', -1]]],
    plane: [3, 14, [['budget', -10]], [['rights', 1], ['tension', 1]]],
    staff: [4, 14, [['budget', -10], ['legit', 1]], [['common', -1]]],
    tests: [6, 14, [['rights', 1], ['rel', 'US', -1], ['rel', 'SU', -1]], [['legit', -1], ['common', 1]]],
    palace: [6, 14, [['budget', 10], ['justice', -1]], [['justice', 1], ['tension', 1]]],
    satellite: [14, 14, [['common', 2], ['rel', 'US', -1]], [['rel', 'SU', 1], ['rel', 'US', -1], ['tension', -1]]],
  };
  // what your own people bring to your door; each only comes if that person works for you
  const PERSONAL = {
    p_hammarskjold: [['legit', 1]], p_sandvik: [['xp', 'sandvik', 3]], p_iriarte: [['budget', -10], ['common', 2]], p_lacasse: [['rel', 'SU', 1], ['rel', 'US', -1]], p_haddad: [['xp', 'haddad', 4], ['legit', -1]],
    p_okoro: [['justice', 2], ['rel', 'US', -1]], p_raman: [['budget', -5], ['rights', 2]], p_byrne: [['xp', 'byrne', 4], ['legit', -1]], p_kowalska: [['rel', 'US', 1], ['rel', 'SU', -1]], p_hayes: [['budget', 20], ['justice', -2]],
    p_varela: [['justice', 1], ['rel', 'US', -1]], p_fahmy: [['budget', -10], ['peace', 2]], p_azari: [['xp', 'azari', 4], ['legit', -1]], p_aydin: [['rights', 1], ['rel', 'US', -1]], p_tekle: [['budget', -10], ['rights', 2]],
    p_mensah: [['common', 2], ['rel', 'UK', -1]], p_cooper: [['legit', 1], ['rel', 'US', -1]], p_khin: [['common', 1], ['rel', 'CN', -1]], p_morita: [['budget', 15], ['common', -1]], p_rahayu: [['rights', 2], ['rel', 'FR', -1]],
  }, OTHERWISE = {
    p_hammarskjold: [['xp', 'hammarskjold', 3]], p_sandvik: [['leave', 'sandvik'], ['favours', 1, 'west'], ['common', 2]], p_iriarte: [['justice', 1], ['common', -1]], p_lacasse: [['xp', 'lacasse', 2]], p_haddad: [['justice', 1], ['rights', -1]],
    p_okoro: [['common', 1], ['justice', -1]], p_raman: [['legit', 1], ['rights', -1]], p_byrne: [['legit', 1], ['common', 1], ['rights', -1]], p_kowalska: [['xp', 'kowalska', 4]], p_hayes: [['legit', 1]],
    p_varela: [['rel', 'US', 1], ['justice', -1]], p_fahmy: [['budget', 5], ['common', -1]], p_azari: [['legit', 1]], p_aydin: [['xp', 'aydin', 4], ['rights', -1]], p_tekle: [['legit', 1], ['rights', -1]],
    p_mensah: [['rel', 'UK', 1], ['common', -1]], p_cooper: [['rel', 'US', 1], ['legit', -1]], p_khin: [['xp', 'khin', 3]], p_morita: [['legit', 1]], p_rahayu: [['common', 1], ['rights', -1]],
  };
  for (const k in PERSONAL) LETTERS[k] = [3, k === 'p_mensah' ? 5 : 14, PERSONAL[k], OTHERWISE[k]]; // her country is independent in March
  LETTERS.p_sandvik[0] = 5; // a government wants one of your people: keep them, or lose them and have a friend there
  for (const a in AGENTS) if (a !== 'hammarskjold' && a !== 'sandvik') LETTERS['m_' + a] = [5, 12, [['xp', a, 3], ['common', -1]], [['leave', a], ['favours', 1, AGENT_BLOC[a] || BLOC_FROM[AGENTS[a].home]], ['common', 2]]];
  const whose = k => k && (k.startsWith('p_') || k.startsWith('m_')) ? k.slice(2) : null, posts = s => s.log.some(x => x[0].startsWith('m_') || x[0] === 'p_sandvik') || !!(s.gone || []).length, best = s => Object.keys(s.agents).filter(a => s.agents[a].lvl > 1 && LETTERS['m_' + a]).sort((a, b) => s.agents[b].lvl - s.agents[a].lvl || s.agents[b].xp - s.agents[a].xp)[0];
  for (const k in LETTERS) DILEMMAS[k] = LETTERS[k].slice(2);
  // the turning points of each crisis: one when it is about to burn, one when it is nearly over. level moves the crisis itself
  const TURNS = {
    // the first month of a war. war: one step nearer to the truce, but the last step is always an envoy's work
    war_suez: [[['war', 'suez', -1], ['rel', 'UK', -1]], [['budget', -10], ['rights', 2]]],
    war_budapest: [[['budget', -15], ['rights', 2]], [['war', 'budapest', -1], ['justice', -1]]],
    war_algiers: [[['war', 'algiers', -1], ['rights', 1], ['justice', -2]], [['justice', 2], ['rel', 'FR', -1]]],
    war_nicosia: [[['war', 'nicosia', -1], ['common', -2]], [['common', 2], ['rel', 'UK', -1]]],
    war_damascus: [[['war', 'damascus', -1], ['legit', -1]], [['legit', 1], ['tension', 1]]],
    war_jakarta: [[['war', 'jakarta', -1], ['budget', -15]], [['justice', 2], ['common', -1]]],
    hot_suez: [[['level', 'suez', -1], ['budget', -20], ['rel', 'UK', -1]], [['rel', 'UK', 1], ['justice', -1]]],
    cool_suez: [[['rel', 'UK', 1], ['rel', 'FR', 1], ['justice', -1]], [['justice', 2], ['rel', 'UK', -1]]],
    hot_budapest: [[['rights', 2], ['rel', 'SU', -1]], [['level', 'budapest', -1], ['legit', -1]]],
    cool_budapest: [[['rights', 2], ['justice', -2]], [['justice', 2], ['level', 'budapest', 1]]],
    hot_algiers: [[['rights', 2], ['justice', 1], ['rel', 'FR', -2]], [['level', 'algiers', -1], ['rights', -1]]],
    cool_algiers: [[['common', 2], ['budget', -10]], [['legit', 1], ['rel', 'FR', -1]]],
    hot_nicosia: [[['level', 'nicosia', -1], ['budget', -20]], [['level', 'nicosia', -1], ['common', -2]]],
    cool_nicosia: [[['common', 2], ['budget', -10]], [['rights', 1], ['common', 1]]],
    hot_jakarta: [[['level', 'jakarta', -1], ['rel', 'FR', -1]], [['level', 'jakarta', -1], ['budget', -20]]],
    cool_jakarta: [[['common', 2], ['budget', -10]], [['justice', 2], ['common', -1]]],
    hot_damascus: [[['level', 'damascus', -1], ['rel', 'US', -1]], [['level', 'damascus', -1], ['rel', 'SU', -1]]],
    cool_damascus: [[['tension', -1], ['rel', 'US', -1], ['rel', 'SU', -1]], [['rel', 'US', 1], ['rel', 'SU', 1], ['legit', -1]]],
  };
  for (const m of ['US', 'SU', 'UK', 'FR', 'CN']) Object.defineProperty(DILEMMAS, 'bill_' + m, { enumerable: true, get: () => [[['budget', -tune.favour_bill]], [['rel', m, -tune.favour_price]]] });
  Object.assign(DILEMMAS, TURNS, { fallen: [[['justice', 2], ['tension', 1]], [['legit', 1]]] });
  const turning = k => k && TURNS[k] ? k.split('_')[1] : null; // the crisis a hard choice belongs to
  const bigLetter = s => (s.big || WHEN.dilemmas)[s.turn];
  function turn(s) { const seen = k => s.log.some(x => x[0] === k), w = wars(s).find(k => !seen('war_' + k)); if (w) return 'war_' + w; const o = open(s).sort((x, y) => s.crises[y].level - s.crises[x].level); const hot = o.find(k => s.crises[k].level >= 4 && !seen('hot_' + k)), cool = o.find(k => s.crises[k].level <= 1 && !seen('cool_' + k)); return hot ? 'hot_' + hot : cool ? 'cool_' + cool : null; }
  function letter(s) { const l = Object.keys(LETTERS).filter(k => LETTERS[k][0] <= s.turn && LETTERS[k][1] >= s.turn && !s.log.some(x => x[0] === k) && (!whose(k) || s.agents[whose(k)]) && (!k.startsWith('m_') || !posts(s) && k === 'm_' + best(s)) && (k !== 'p_sandvik' || !posts(s))), a = roll(s), b = roll(s), one = l.find(k => LETTERS[k][0] === LETTERS[k][1]); return !l.length || a >= tune.dilemma_chance ? null : one || pickLetter(l, b); }
  // more than a third of them come from your own people, while they have something to say
  function pickLetter(l, b) { const own = l.filter(whose), rest = l.filter(k => !whose(k)), from = own.length && (b < 0.38 || !rest.length) ? own : rest, c = from === own ? (rest.length ? b / 0.38 : b) : own.length ? (b - 0.38) / 0.62 : b; return from[Math.min(from.length - 1, Math.floor(c * from.length))]; }
  const payable = (s, i) => !(s.dilemma || '').startsWith('bill_') || i > 0 || s.budget >= tune.favour_bill; // a power that dropped a veto is paid, or it is offended
  function choose(s, i) {
    if (!s.dilemma || !payable(s, i)) return; if (s.dilemma.startsWith('bill_')) s.bills.shift(); for (const [k, a, b] of DILEMMAS[s.dilemma][i]) { if (k === 'rel') rel(s, a, b); else if (k === 'level') { const c = s.crises[a]; if (c && c.state === 'open') { c.level = clamp(c.level + b, 1, 4); c.rep = clamp(c.rep + b, 0, 4); c.wait = 0; note(s, a, { key: 'choice', level: c.level }); } } else if (k === 'war') { const c = s.crises[a]; if (c && c.war > 1) { c.war += b; note(s, a, { key: 'choice' }); } } else if (k === 'xp') { const g = s.agents[a]; if (g) { g.xp += b; if (g.xp >= nextLevel(g)) { g.lvl++; g.pts++; g.fresh = 1; } } } else if (k === 'legit') legit(s, a, 'letter', s.dilemma); else if (k === 'leave') part(s, a, 'left'); else if (k === 'favours') a > 0 ? owe(s, b || 'latin', a) : spend(s, b || most(s)); else if (k === 'budget') s.budget = Math.max(0, s.budget + a); else if (k === 'tension') tense(s, a, 'letter', s.dilemma); else gain(s, { [k]: a }, 'letter', s.dilemma); }
    s.log.push([s.dilemma, i, s.turn]); s.dilemma = null; lose(s);
  }
  function verdict(s) { const p = PILLARS.map(k => s.pillars[k]), low = Math.min(...p), v = vow(s), oath = v && v.kept ? tune.oath_points : 0, term = s.term && s.term.pass ? tune.term_points : 0, total = p.reduce((a, b) => a + b, 0) + 2 * low + oath + term; return { total, low, oath, term, rank: total >= tune.verdict_4 ? 4 : total >= tune.verdict_3 ? 3 : total >= tune.verdict_2 ? 2 : 1 }; }
  // the goals reached by a term that got to its last month
  const REACHED = {
    oath: (s, v) => v.oath > 0, hall: s => s.history.some(x => x.asm), whole: s => !s.hurts, word: s => !!s.word && s.word.yes >= tune.goal_word && !s.word.no, poles: s => s.rel.US >= 2 && s.rel.SU >= 2, calm: s => s.tension <= tune.goal_calm,
    agencies: s => Object.keys(s.ag.done).length >= tune.goal_agencies, clean: s => !Object.values(s.crises).some(c => c.state === 'lost'), again: s => !!s.term && !!s.term.pass, even: s => PILLARS.every(k => s.pillars[k] >= tune.goal_even),
    all: s => Object.values(s.crises).every(c => c.state === 'solved'), harsh: (s, v) => s.hard > 0 && v.rank === 4,
  };
  function goals(s) { if (s.over) return []; const v = verdict(s); return GOALS.filter(k => REACHED[k](s, v)); }
  return { needs9, twin, rival, payer, payable, canStay, stayCost, pledge, blocAt, blocOf, hire, mortal, urgentOdds, canCall, callUrgent, signs, begins, eased, presses, warCost, brink, atWar, wars, goals, reports, set, stepAt, agNeeds, agLow, agState, agOpen, agCost, agMonths, fund, cap, hotAt, talked, turning, offer, bound, whose, create, votes, count, compare, tasks, far, km, assign, recall, setClause, newDraft, odds, strength, cost, falls, endTurn, payPromise, favour, offers, openVote, nextItem, standing, backing, table, assembly, floor, officeAt, region, asmRest, hall, worth, talksFor, canTalk, guess, nations, swear, vow, against, plotEffect, order, reinforce, withdraw, helper, might, morePrice, canMore, next, choose, verdict, open, sgHome, isP5, DILEMMAS, lose, session, nextVote, danger, covered, waits, stakes, keepUp, left, due, warmer, mood, chance, learn, nextLevel, resting, prepares, raises, has, knows, whips, relink, preview, wish, about, told, feel, needs, needAt, gives, boosted, price, committed, ledger, swayed, armsAt, armsHeld };
})();
if (typeof module !== 'undefined') module.exports = Sim;
