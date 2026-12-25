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
  const presses = (s, m) => wars(s).filter(k => WARLORD[k].includes(m) && s.crises[k].war > 1); // the wars that this country could bring nearer to a truce. The last step is always taken at the table
  const warCost = k => ({ [WARCOST[k]]: WARCOST[k] === 'budget' ? -tune.war_money : WARCOST[k] === 'tension' ? tune.war_points : -tune.war_points });
  const open = s => Object.keys(s.crises).filter(k => s.crises[k].state === 'open');
  // every change of a score is written down with its cause, so that the player can ask where each point came from: [month, how much, cause, about]
  const wrote = (s, what, d, key, x) => { if (d) (s.why = s.why || {})[what] = (s.why[what] || []).concat([[s.turn, d, key || 'other', x]]).slice(-40); };
  const legit = (s, d, key, x) => { const was = s.legit; s.legit = clamp(s.legit + d, 0, 10); wrote(s, 'legit', s.legit - was, key, x); };
  const tense = (s, d, key, x) => { const was = s.tension; s.tension = clamp(s.tension + d, Math.min(was, tune.tension_floor), tune.tension_max); wrote(s, 'tension', s.tension - was, key, x); };
  const rel = (s, p, d) => { if (s.rel[p] !== undefined) { s.rel[p] = clamp(s.rel[p] + d, -3, 3); s.relAt[p] = s.turn; } };
  const gain = (s, g, key, x) => { for (const p in g) { const was = s.pillars[p]; s.pillars[p] = Math.max(0, was + g[p]); wrote(s, p, s.pillars[p] - was, key, x); } };
  const remember = (s, m, key, val, turns = 2) => { (s.mem[m] = s.mem[m] || []).push({ key, val, until: s.turn + turns * tune.memory }); };
  const isP5 = m => P5.includes(m);
  // what happened between you and each country, for them to bring it up the next time you meet
  const visited = (s, m) => { s.visits = s.visits || {}; s.visits[m] = (s.visits[m] || 0) + 1; }; // each visit goes on with the conversation of the last one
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
    if (s.pact && s.pact.done && s.pact.k !== 'tests' && s.turn > s.pact.done) gain(s, { [TREATIES[s.pact.k][0]]: 1 }, 'pact', s.pact.k);
    for (const k in s.ag.done) { const n = s.turn - s.ag.done[k] + 1; if (AGENCIES[k].t === 1 && n > 0 && n % tune.ag_every === 0) { gain(s, { [AGENCIES[k].p]: tune.ag_gain }, 'agency', k); add('agency_gives', { agency: k, good: 1 }); } }
    const w = s.ag.now; if (w && --w.left <= 0) { s.ag.done[w.k] = s.turn + 1; s.ag.now = null; if (w.k === 'ecosoc') owe(s, fewest(s)); add('agency', { agency: w.k, good: 1 }); }
  }
  // a crisis is over: the Commission on Human Rights makes its report
  const over9 = (s, k) => { if (set(s, 'chr')) gain(s, { rights: tune.ag_solved }, 'agency', 'chr'); };
  const cap = s => tune.lobby_cap, hotAt = s => set(s, 'disarm') ? tune.ag_nerves : 2;

  // the Council meets every tune.vote_every months
  // the next month of nuclear tests (0 if there are no more), and whether the two sides hold them back
  const armsAt = s => { for (let t = nextVote(s); t <= tune.turns; t += tune.vote_every) if (t >= tune.arms_from) return t; return 0; }, armsHeld = s => set(s, 'iaea') || !!(s.pact && s.pact.done && s.pact.k === 'tests') || ['US', 'SU'].every(p => s.rel[p] >= tune.arms_calm);
  const session = s => s.turn % tune.vote_every === 0, nextVote = s => Math.ceil(s.turn / tune.vote_every) * tune.vote_every;
  const TALK = ['trade', 'negotiate', 'promise', 'press', 'votes'], talked = why => why.reduce((n, x) => n + (TALK.includes(x[0]) ? x[1] : 0), 0);

  // The first game follows the calendar of history. In the next ones things come earlier or later, and some never come
  const PINNED = ['refugees', 'ghana', 'malaya', 'ifni']; // these have a date nobody can move
  function calendar(seed) {
    let r = (seed * 2654435761) >>> 0 || 7; const next = () => (r = (r * 48271) % 2147483647) / 2147483647, when = { suez: 1, budapest: 1 }, off = [];
    next(); next(); for (const k in CRISES) if (CRISES[k].at > 1) when[k] = Math.min(CRISES[k].last || 99, CRISES[k].at + Math.floor(next() * 4) - 1);
    const free = Object.keys(NEEDS).filter(k => !PINNED.includes(k)); for (let i = 0; i < tune.calendar_off; i++) off.push(free.splice(Math.floor(next() * free.length), 1)[0]);
    for (const k in NEEDS) when[k] = off.includes(k) ? 0 : PINNED.includes(k) ? NEEDS[k].from : clamp(NEEDS[k].from + Math.floor(next() * 4) - 1, 2, tune.turns - 2);
    // never too many requests at once: the ones that can move go to the nearest month with room
    const asks = t => Object.keys(NEEDS).filter(k => when[k] && t >= when[k] && t < when[k] + NEEDS[k].months).length, full = k => { for (let t = when[k]; t < when[k] + NEEDS[k].months; t++) if (asks(t) > tune.calendar_most) return true; return false; };
    for (const k in NEEDS) if (when[k] && !PINNED.includes(k) && full(k)) { const was = when[k]; for (const d of [1, -1, 2, -2, 3, -3, 4, -4]) { when[k] = clamp(was + d, 2, tune.turns - 2); if (!full(k)) break; } if (full(k)) when[k] = 0; }
    if (when.valencia && when.valencia + NEEDS.valencia.months > when.ifni) { if (seed % 2) when.ifni = 0; else when.valencia = 0; } // Madrid asks for one thing at a time
    // the four big letters keep their order, but not their month
    const big = {}; let least = 2; for (const t in WHEN.dilemmas) { const m = clamp(+t + Math.floor(next() * 5) - 2, least, tune.turns - 1); big[m] = WHEN.dilemmas[t]; least = m + 1; }
    return { when, big, swap: next() < 0.5 };
  }
  function create(seed, team = TEAM, hard = 0, loose = false) {
    const cal = loose ? calendar(seed) : { when: Object.fromEntries(Object.keys(NEEDS).filter(k => NEEDS[k].later).map(k => [k, 0])), swap: false }, s = { when: cal.when, big: cal.big, swap: cal.swap, rnd: seed | 0, turn: 1, phase: 'brief', hard, budget: tune.start_budget - hard * tune.hard_budget, ...purse(), legit: tune.start_legitimacy, tension: tune.start_tension + hard * tune.hard_tension, favours: tune.start_favours, fav: { latin: tune.start_favours, west: 0, asia: 0, east: 0 }, troops: 0, broke: 0,
      pillars: { peace: 0, rights: 0, justice: 0, common: 0 }, rel: { US: 1, SU: 0, UK: 0, FR: 0, CN: 0 }, seats: COUNCIL_56.slice(), agents: {}, crises: {}, draft: null, drafts: {}, tabled: [],
      lobby: {}, mem: {}, past: {}, met: {}, said: {}, ears: {}, oath: null, offices: {}, tables: {}, tabs: {}, table: null, accords: {}, broken: [], echoes: [], reps: {}, ag: { done: {}, now: null }, sent: 0, plots: [], plotted: {}, promises: [], needs: {}, asks: [], asmAt: 0, log: [], seen: {}, history: [], trail: [], did: {}, mins: 0, seed, over: '', dilemma: null, report: [], vote: null, free: [] };
    for (const a of team) s.agents[a] = person(a);
    spawn(s); newDraft(s, 'suez');
    return s;
  }
  // before a crisis there are signs of it, for a month or two: somebody who talks to both sides then makes it begin one level lower, and with the truth known
  const begins = (s, k) => (s.when || {})[k] || CRISES[k].at, signs = s => Object.keys(CRISES).filter(k => !s.crises[k] && begins(s, k) > s.turn && begins(s, k) - s.turn <= tune.signs), eased = (s, k) => !!(s.eased && s.eased[k]);
  function spawn(s) {
    const born = [];
    for (const k in CRISES) if (!s.crises[k] && ((s.when || {})[k] || CRISES[k].at) <= s.turn) { s.drafts[k] = { crisis: k, ...firstText(s, k) }; s.crises[k] = { level: Math.min(4, CRISES[k === 'suez' && s.swap ? 'budapest' : k === 'budapest' && s.swap ? 'suez' : k].level + (s.turn >= LATE ? tune.late_level : 0)) - (eased(s, k) ? 1 : 0), state: 'open', mission: null, fresh: 0, wait: 0, prep: 0, evidence: 0, sure: CRISES[k].known || eased(s, k), rep: Math.min(3, CRISES[k].level - 1 + (s.turn >= LATE ? tune.late_level : 0)) }; born.push(k); }
    look(s); return born;
  }
  // Whoever is on the ground sees the truth. Anywhere else there are only reports, which may run one level low.
  function look(s) { for (const k in s.crises) { const c = s.crises[k]; if (Object.values(s.agents).some(a => a.at === k) || c.mission) c.sure = true; } }
  // every open crisis keeps its own draft; s.draft is the one on the table
  function newDraft(s, k, fresh) { if (fresh || !s.drafts[k]) s.drafts[k] = { crisis: k, ...firstText(s, k) }; s.draft = s.drafts[k]; }
  const person = a => { const g = { at: AGENTS[a].at, job: null, sk: {}, xp: 0, lvl: 1, pts: 0, out: 0 }; SKILLS.forEach((k, i) => g.sk[k] = AGENTS[a].sk[i]); return g; };
  const purse = () => ({ owed: {}, relAt: {}, held: {}, swing: null, books: [] }); // owed: dues each payer has not sent; swing: who pays late or extra this month
  function relink(s) { if (s.fav && s.fav.africa !== undefined) { const f = s.fav; s.fav = { latin: +(f.latin > 0), west: +(f.west > 0), asia: +(f.asia + f.africa > 0), east: +(f.east > 0) }; tot(s); } s.did = s.did || {}; s.mins = s.mins || 0; if (!s.fav) { s.fav = { latin: 0, west: 0, asia: 0, east: 0 }; for (let i = 0, had = s.favours || 0; i < had; i++) owe(s, RANK9[i % 3]); } for (const k in s.crises) { const c = s.crises[k]; if (c.state === 'lost' && c.war === undefined && !c.over) c.war = tune.war_steps; } /* a disaster from before the wars went on */ s.plots = s.plots || []; s.plotted = s.plotted || {}; for (const k of ['past', 'met', 'said', 'ears', 'tables', 'accords', 'reps']) s[k] = s[k] || {}; s.echoes = s.echoes || []; s.broken = s.broken || []; s.tabs = s.tabs || {}; for (const x in s.tabs) if (!s.tabs[x].hand && !s.tabs[x].done) { /* a table from before the cards: it is set again */ if (s.agents[x] && s.agents[x].job) s.agents[x].job = null; if (s.table && s.table.a === x) s.table = null; delete s.tabs[x]; } if (s.table && !s.table.hand) s.table = null; { const old9 = /^x_(people|paper|bread|money|chair|friends)$/; s.notes10 = (s.notes10 || []).filter(x => !['path', 'after', 'road', 'ground', 'ground0'].includes(x[1][0])); if (s.log) s.log = s.log.filter(x => !old9.test(x[0])); if (old9.test(s.dilemma || '')) s.dilemma = null; if (Array.isArray(s.report)) s.report = s.report.filter(x => x.key !== 'plot_told'); for (const k of ['path', 'pathAt', 'acts9', 'grounds', 'ground9', 'road9', 'led9', 'asked9', 'keep']) delete s[k]; } /* a game saved when it had three parts and jobs led by hand */ s.table = s.table ? s.tabs[s.table.a] || null : null; s.offices = s.offices || {}; s.ag = s.ag || { done: {}, now: null }; if (s.assemblyUsed) s.asmAt = s.asmAt || s.turn; // a game saved before the ambassadors had a memory
    if (!Array.isArray(s.tabled)) s.tabled = s.tabled && s.draft ? [s.draft.crisis] : []; // a game saved when the Council took one text at a time
    for (const a in s.agents) if (!s.agents[a].sk) s.agents[a] = { ...person(a), ...s.agents[a] }; // a game saved before people had skills
    if (!s.owed) { Object.assign(s, purse()); s.budget *= 10; s.broke = 0; } // a game saved before the monthly dues
    for (const k of open(s)) if (!s.drafts[k]) s.drafts[k] = { crisis: k, ...firstText(s, k) };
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
    for (const a in s.agents) { const j = s.agents[a].job; if (j && !j.done && !j.far && SEAT[m] === j.to && j.crisis === d.crisis && j.ok !== false) { const v = lobbyValue(s, a, j.task); if (v) talk([j.task, v, a]); } }
    return why;
  }
  const lobbyValue = (s, a, t) => t === 'negotiate' ? (s.agents[a].sk.talk >= 4 ? tune.negotiate_best : tune.negotiate) : t === 'promise' ? tune.promise : t === 'press' ? tune.press : t === 'trade' ? tune.trade : 0;
  const sum = w => w.reduce((n, x) => n + x[1], 0);
  function votes(s, d = s.draft) {
    const out = {}; for (const m of s.seats) { const why = raw(s, m, d); out[m] = { why, n: sum(why) }; }
    for (const a in s.agents) { const j = s.agents[a].job; if (j && !j.done && j.task === 'votes' && j.crisis === d.crisis && j.ok !== false) whip(s, out, a, d); }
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
  const resting = (s, a) => !!(s.agents[a].job && (s.agents[a].job.done || ['rest', 'rep'].includes(s.agents[a].job.task))) || seated(s, a);
  const knows = (list, p) => list.includes(p) || list.includes(PLACES[p][3]);
  // The chance that a job works, and why: [reason, how much it counts]
  function chance(s, a, to, task, arg) {
    if (task === 'pact' && arg === 'cond' || task === 'stop' && arg === 'stay' || ['travel', 'wait', 'rest', 'trade', 'office', 'table', 'rep'].includes(task) || task === 'court' && AGENTS[a].perk === 'host') return { p: 1, why: [] };
    const A = AGENTS[a], nk = task === 'answer' && needAt(s, to), k = nk ? KINDSKILL[NEEDS[nk].kind] : NEEDSKILL[task], v = s.agents[a].sk[k], why = [[k, v]], m = PLACES[to][2], c = s.crises[to];
    let p = tune.chance_base + tune.chance_step * v - (s.hard || 0) * tune.hard_chance; const add = (key, d) => { p += d; why.push([key, d]); };
    if (knows(A.good, to)) add('good', tune.chance_step); if (knows(A.bad, to)) add('bad', -tune.chance_step);
    if (officeAt(s, to)) add('office', tune.office_chance);
    if (task === 'mediate' || task === 'truce') { p -= tune.chance_mediate; if (set(s, 'panel')) add('look', tune.ag_look); if (c && c.evidence) add('evidence', tune.chance_evidence); if (c && c.level >= 4 && task === 'mediate' && A.perk !== 'patience') add('high', -tune.chance_high); }
    if (task === 'truce') { add('war', -tune.chance_war); if (c && c.corridor) add('corridor', tune.chance_corridor); }
    if (task === 'stop') add('war', -tune.chance_stop); if (task === 'pact') add('bare', -tune.pact_hard);
    if (isP5(m) && ['negotiate', 'promise', 'press', 'court', 'stop', 'pact'].includes(task)) { if (s.rel[m] <= -2 && A.perk !== 'coldblood') add('foe', -tune.chance_foe); if (s.rel[m] >= 2) add('friend', tune.chance_friend); }
    if (task === 'negotiate' && arg && EARS[m]) { if (EARS[m][0] === arg) add('ear', tune.chance_ear); if (EARS[m][1] === arg && A.perk !== 'listener') add('deaf', -tune.chance_ear); }
    return { p: clamp(p, 0.05, 0.9), why, skill: k };
  }
  const nextLevel = g => { let n = 0; for (let i = 0; i < g.lvl; i++) n += tune.xp_level + i * tune.xp_step; return n; }; // experience that brings the next point
  function learn(s, a, k) { const g = s.agents[a]; if (!g || g.pts < 1 || g.sk[k] >= tune.skill_max) return false; g.pts--; g.sk[k]++; return true; }
  const far = (s, a, to) => !has(a, 'pilot') && km(s.agents[a].at, to) > tune.short_trip + (set(s, 'icao') ? tune.ag_range : 0);
  // some jobs exist only once an agency works for you (UNLOCK in data.js)
  const closedLine = (s, o) => TEXT_LOCK[o] && !set(s, TEXT_LOCK[o]) ? TEXT_LOCK[o] : null, firstText = (s, k) => { const d = { ...CRISES[k].first }; for (const x in d) if (closedLine(s, d[x])) d[x] = 'none'; return d; };
  const missing = (s, t) => UNLOCK[t] && !set(s, UNLOCK[t][0]) ? UNLOCK[t][0] : null, barred = (s, a, to) => resting(s, a) || far(s, a, to) ? [] : local(s, a, to).filter(t => missing(s, t));
  function tasks(s, a, to) { if (resting(s, a)) return []; return far(s, a, to) ? ['travel'] : local(s, a, to).filter(t => !missing(s, t)).concat(s.agents[a].at === to ? ['wait'] : []); }
  function local(s, a, to) { return (tableAt(s, to, a) ? ['table'] : []).concat(needAt(s, to) ? ['answer'] : [], canGuard(s, to) ? ['guard'] : [], usual(s, a, to)); }
  const ruled = (s, to) => s.turn < (COLONY[to] || 0); // nobody there can lend soldiers or speak for you yet
  function usual(s, a, to) {
    if (signs(s).includes(to) && !eased(s, to)) return ['calm'];
    const any = open(s).length > 0;
    if (to === 'newyork') return (any ? ['votes'] : []).concat('funds', !s.addressed ? ['address'] : []);
    if (s.crises[to] && s.crises[to].state === 'open') return (!s.crises[to].evidence || reports(s, a, to) > 0 || s.oath === 'law' ? ['verify'] : []).concat(s.crises[to].mission ? 'patrol' : 'prepare', 'relief'); if (atWar(s, to)) return s.crises[to].corridor ? ['relief'] : ['corridor', 'relief']; if (s.crises[to]) return ['relief'].concat(!ruled(s, to) && canWin(s, a, to) ? ['support'] : [], canOpen(s, a, to) ? ['office'] : []); // after a crisis you bring help, you do not ask for money
    const m = PLACES[to][2], pact = m && s.seats.includes(m) && pactOpen(s, m) ? ['pact'] : []; if (m && s.seats.includes(m) && any) return pact.concat(s.promises.some(p => p.to === m) ? ['negotiate', 'press'] : ['negotiate', 'promise', 'press']).concat('court', presses(s, m).length ? ['stop'] : []);
    return pact.concat(m && s.seats.includes(m) ? presses(s, m).length ? ['court', 'stop'] : ['court'] : ruled(s, to) || s.troops >= tune.troops_max ? [] : ['troops']).concat(raises(a, s) > 0 ? ['money'] : [], !ruled(s, to) && canWin(s, a, to) ? ['support'] : [], !(m && s.seats.includes(m)) && canOpen(s, a, to) ? ['office'] : []);
  }
  // a UN office in a region: it costs money every month, and everybody works better there. One for each region, outside the capitals of the Council
  // a region owes you one favour or none: Latin America, the West, Asia and Africa, Eastern Europe; s.favours is how many regions do
  const blocAt = p => BLOC_AT[p] || BLOC_FROM[PLACES[p][3]], blocOf = m => blocAt(SEAT[m]), tot = s => { s.favours = Object.values(s.fav).reduce((n, x) => n + x, 0); };
  const owe = (s, b, n = 1) => { s.fav[b] = Math.min(tune.favours_max, s.fav[b] + n); tot(s); }, payer = (s, k) => [blocAt(NEEDS[k].at), ...NEEDS[k].thanks.map(blocOf)].find(b => !s.fav[b]) || null, // who owes you for answering a request: the region that asked or, if it already does, one of those who will remember it
    spend = (s, b) => { if (!s.fav[b]) return false; s.fav[b]--; tot(s); return true; };
  const RANK9 = ['latin', 'asia', 'west', 'east'], fewest = s => RANK9.slice().sort((a, b) => s.fav[a] - s.fav[b])[0];
  const region = p => PLACES[p][3], officeAt = (s, p) => s.offices[region(p)] || null;
  // a friend is worth winning only where nobody owes you anything yet, and no other envoy is seeing to it
  const canWin = (s, a, to) => !s.fav[blocAt(to)] && !Object.keys(s.agents).some(x => { const j = s.agents[x].job; return x !== a && j && !j.done && !j.far && ['support', 'answer'].includes(j.task) && blocAt(j.to) === blocAt(to); });
  const canOpen = (s, a, to) => s.turn < tune.turns /* nobody settles in for the last month */ && Object.keys(s.reps).length + Object.keys(s.agents).filter(x => { const j = s.agents[x].job; return x !== a && j && !j.done && j.task === 'office'; }).length < tune.reps && region(to) !== 'hq' && !officeAt(s, to) && !Object.keys(s.agents).some(x => { const j = s.agents[x].job; return x !== a && j && !j.done && j.task === 'office' && region(j.to) === region(to); });
  // ---- what the rest of the world asks
  const needAt = (s, p) => Object.keys(s.needs).find(k => s.needs[k].state === 'open' && NEEDS[k].at === p) || null;
  const needs = s => Object.keys(s.needs).filter(k => s.needs[k].state === 'open').sort((x, y) => s.needs[x].left - s.needs[y].left);
  const half = (a, n) => a && has(a, 'lifeline') ? Math.ceil(n / 2) : n;
  const cheap = (s, n) => Math.max(0, n - (set(s, 'unicef') ? tune.ag_cheap : 0)), needCost = (s, k) => cheap(s, NEEDS[k].cost);
  // ---- the treaty that you write yourself: chosen once, signed country by country, and each one may ask for a condition
  const pactOpen = (s, m) => !!(s.pact && !s.pact.done && m && TREATIES[s.pact.k][1].includes(m) && !s.pact.sign[m]), pactAsk = s => !s.pact && !s.log.some(x => x[2] === s.turn) && s.turn >= tune.pact_from && s.turn <= tune.turns - 4;
  const pactFull = s => !s.pact || pactConds(s) + Object.values(s.agents).filter(g => g.job && !g.job.done && g.job.task === 'pact' && g.job.arg === 'cond').length >= tune.pact_max, pactSigned = s => Object.keys(s.pact.sign).length, pactConds = s => Object.values(s.pact.sign).filter(x => x === 'cond').length, pactWorth = s => Math.max(tune.pact_cut, tune.pact_worth - tune.pact_cut * pactConds(s));
  function pactPick(s, k) { if (s.phase !== 'brief' || !pactAsk(s) || !TREATIES[k]) return false; s.pact = { k, sign: {}, born: s.turn, done: 0 }; return true; }
  function pactSign(s, m, how) { if (!pactOpen(s, m)) return; s.pact.sign[m] = how; if (pactSigned(s) >= tune.pact_need) { s.pact.done = s.turn; gain(s, { [TREATIES[s.pact.k][0]]: pactWorth(s) }, 'pact', s.pact.k); legit(s, 1, 'pact', s.pact.k); } }
  const price = (s, j, a) => half(j && j.task === 'office' ? null : a, !j || j.far ? 0 : j.task === 'relief' ? cheap(s, tune.cost_relief) : j.task === 'office' ? Math.ceil(tune.office_cost / (a && has(a, 'builder') ? 2 : 1)) : j.task === 'answer' ? NEEDS[needAt(s, j.to)] ? needCost(s, needAt(s, j.to)) : 0 : 0);
  const committed = (s, but) => Object.keys(s.agents).reduce((n, a) => n + (a === but || (s.agents[a].job || {}).done ? 0 : price(s, s.agents[a].job, a)), 0);
  function apply(s, o, key, x) { for (const k in o) { if (k === 'legit') legit(s, o[k], key, x); else if (k === 'tension') tense(s, o[k], key, x); else gain(s, { [k]: o[k] }, key, x); } }
  const boosted = (s, a, k) => s.agents[a].sk[KINDSKILL[NEEDS[k].kind]] >= 4;
  // the justice that a confirmed report brings: the first one of each crisis, and one more every time with a lawyer
  const reports = (s, a, k) => (s.crises[k] && !s.crises[k].evidence ? tune.report_justice : 0) + (has(a, 'law') ? 1 : 0);
  function gives(s, a, k) { const g = { ...NEEDS[k].give }; if (has(a, 'law') && NEEDS[k].kind === 'rights') g.justice = (g.justice || 0) + 1; if (has(a, 'teacher')) g.common = (g.common || 0) + 1; if (boosted(s, a, k)) { const p = Object.keys(g)[0]; g[p] += tune.need_best; } if (set(s, 'who') && NEEDS[k].kind === 'aid') g.rights = (g.rights || 0) + tune.ag_witness; return g; }
  // the next Council meeting's money: what comes in and what goes out
  // ---- the money engine: every month each payer sends its dues, by how it gets on with you
  const PAYERS = P5.concat('rest');
  const feel = (s, m) => Math.sign((s.mem[m] || []).reduce((n, x) => n + x.val, 0)); // a small country: grateful, sore or neither
  const visits = (s, m, t) => Object.values(s.agents).filter(g => g.job && !g.job.done && !g.job.far && g.job.task === t && g.job.to === SEAT[m] && g.job.ok !== false).length;
  // relations as they will be once this month's jobs are done
  function mood(s, m) { const sore = Object.keys(s.agents).filter(a => { const j = s.agents[a].job; return !has(a, 'charm') && j && !j.done && j.task === 'press' && j.to === SEAT[m]; }).length; return clamp(s.rel[m] + visits(s, m, 'court') - sore, -3, 3); }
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
    const rows = income(s), hosts = Object.keys(s.reps).length * tune.rep_pays, inc = rows.reduce((n, x) => n + x.n, 0) + hosts, toll = s.crises.suez && s.crises.suez.state === 'open' ? tune.toll : 0, missions = open(s).filter(k => s.crises[k].mission), upkeep = missions.reduce((n, k) => n + keepUp(s, k), 0), out = committed(s);
    const raised = Object.keys(s.agents).filter(a => { const j = s.agents[a].job; return j && !j.done && ['funds', 'money'].includes(j.task); }).reduce((n, a) => n + raises(a, s), 0); return { hand: s.budget, rows, hosts, inc, raised, out, missions, upkeep, staff, offices, toll, net: inc - upkeep - staff - offices - toll, after: s.budget + inc + raised - out - upkeep - staff - offices - toll };
  }
  const asker = (s, a) => { const j = s.agents[a] && s.agents[a].job; return !!j && !j.far && j.ok !== false && ['funds', 'money'].includes(j.task); }, asks0 = a => tune.funds + (has(a, 'banker') ? tune.banker : 0);
  // what an envoy brings: the best of those who ask this month brings it all, the next one half, and so on
  const raises = (a, s) => { if (!s) return asks0(a); const l = Object.keys(s.agents).filter(x => x !== a && asker(s, x)), n = l.filter(x => s.agents[x].job.done || asks0(x) > asks0(a) || asks0(x) === asks0(a) && (!asker(s, a) || l.length && Object.keys(s.agents).indexOf(x) < Object.keys(s.agents).indexOf(a))).length; return Math.round(asks0(a) / tune.funds_tired ** n); };
  const warmer = (s, m) => isP5(m) ? s.rel[m] < 3 : !(s.mem[m] || []).some(x => x.key === 'courted');
  // a new month: old quarrels and old friendships both fade, and now and then somebody pays late or sends extra
  function fade(s) { for (const p of P5) if (s.rel[p] && !(s.rel[p] > 0 && set(s, 'ece')) && s.turn - (s.relAt[p] || 1) >= tune.rel_fade) rel(s, p, -Math.sign(s.rel[p])); }
  function swing(s) {
    const lucky = roll(s) < tune.swing, p = PAYERS[Math.floor(roll(s) * PAYERS.length)], x = roll(s); if (!lucky) return null;
    const r = p === 'rest' ? (s.legit >= 7 ? 1 : s.legit <= 4 ? -1 : 0) : s.rel[p]; if (r <= tune.withhold_at) return null;
    const how = x < 0.5 + r * 0.3 ? 'extra' : 'late', k = p + how, n = (s.swung = s.swung || {})[k] || 0; s.swung[k] = n + 1;
    return { p, how, n }; // friends send extra, the rest pay late; n: how many times before, so that the news is told another way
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
      for (const slot of SLOTS) if (!bound(s, j, slot)) for (const to of OPTIONS[slot]) { if (closedLine(s, to)) continue; const t = { ...d, [slot]: to }, g = sum(raw(s, m, t)) - now; if (g <= 0 || (best && g <= best.g)) continue; const c1 = count(votes(s, t)); if (c1.y < c0.y || c1.v > c0.v || falls(t) < falls(d)) best = { slot, from: d[slot], to, g, j }; } } // nobody sells a vote for something you would do anyway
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
    if (task === 'stop' && arg === 'stay' && canStay(s, k)) g.job.arg = 'stay'; if (task === 'pact') { g.job.arg = null; g.job.arg = arg === 'cond' && !pactFull(s) ? 'cond' : 'plain'; }
    if (task === 'table') { g.job.crisis = tableAt(s, to, a); g.job.far = false; sitDown(s, a, g.job.crisis); }
    return true; }
  const stayCost = s => s.pillars.justice >= tune.stay_justice ? [tune.stay_justice, tune.stay_legit] : [0, tune.stay_legit + tune.stay_justice]; // with no justice left, legitimacy pays for it
  const canStay = (s, k) => atWar(s, k) && !s.crises[k].stay; // once in each war: a truce with the troops where they are, sure and unjust
  // how a member would vote on a text if this agent did this
  function preview(s, a, to, task, crisis) { const g = s.agents[a], was = g.job; g.job = { to, task, crisis, far: false }; const v = votes(s, s.drafts[crisis])[PLACES[to][2]]; g.job = was; return v; }
  // the one change to the text that would please a member most
  function wish(s, m, k) { const d = s.drafts[k], now = sum(raw(s, m, d)); let best = null; for (const sl of SLOTS) for (const o of OPTIONS[sl]) { if (closedLine(s, o)) continue; const g = sum(raw(s, m, { ...d, [sl]: o })) - now; if (g > 0 && (!best || g > best.g)) best = { slot: sl, from: d[sl], to: o, g }; } return best; }
  // a crisis left alone gets worse after a few months; this says whether that happens at the end of this one
  const patience = (s, c) => Math.max(1, (c.level >= 3 ? tune.wait_high : tune.wait_low) + (set(s, 'radio') ? tune.ag_cameras : 0) - (s.turn >= LATE ? tune.late_wait : 0));
  const LATE = 7; // April 1957: the second half of the term
  const covered = (s, k) => !!s.crises[k].mission || repHolds(s, k) || Object.values(s.agents).some(a => a.job && a.job.task === 'table' && a.job.crisis === k && !a.job.far) || !!(s.now && s.now.held[k]) || Object.values(s.agents).some(a => a.job && !a.job.done && a.job.to === k && !a.job.far && !['wait', 'rest'].includes(a.job.task));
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
    const frail = roll(s) < (quiet(s) ? tune.quiet_break : tune.break_chance) ? breakable(s) : null; if (frail) s.plots.push({ id: 'x_' + frail[0], who: frail[1], kind: 'break', m: null, crisis: frail[0] });
    for (let i = s.plots.length; i < n; i++) {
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
  const TALKS = ['negotiate', 'promise', 'press', 'court', 'pact'], talks = (s, m) => Object.keys(s.agents).find(a => { const j = s.agents[a].job; return j && j.ok !== false && j.to === SEAT[m] && !j.far && TALKS.includes(j.task); });
  const against = (s, q) => q.kind === 'help' ? null : q.kind === 'break' ? repGuards(s, q) ? 'rep' : talks(s, q.who) || Object.keys(s.agents).find(a => { const j = s.agents[a].job; return j && j.ok !== false && !j.far && j.task === 'guard' && j.to === q.crisis; }) || null : q.crisis && s.crises[q.crisis].mission ? 'mission' : talks(s, q.who) || q.m && talks(s, q.m) || null;
  // the end of the month: it happens, or it does not
  function plots(s, add) {
    const won = m => m && s.met[m] && s.met[m].turn === s.turn && s.met[m].ok;
    for (const q of s.plots) {
      const base = { m: q.who, id: q.id, to: q.m, crisis: q.crisis, place: q.crisis || SEAT[q.kind === 'lean' ? q.m : q.who] }, c = q.crisis && s.crises[q.crisis];
      if (q.kind === 'help') { const g = PLOTS[q.id][2]; if (g.troops) s.troops = Math.min(tune.troops_max, s.troops + 1); else if (g.favours) owe(s, blocOf(q.who)); else gain(s, g, 'help', q.who); add('plot_help', { ...base, good: 1 }); continue; }
      if (q.kind === 'break') { const A = s.accords[q.crisis], rep = repGuards(s, q); if (!A) continue; if (rep || won(q.who) || A.kept === s.turn) { gain(s, { common: tune.plot_stopped }, 'stopped', q.who); add('break_stopped', { ...base, by: rep ? 'rep' : won(q.who) ? 'talk' : 'guard', good: 1 }); } else loosen(s, q.crisis, 1, add, q.who); continue; }
      if (c && c.state !== 'open') continue;
      if (won(q.who) || won(q.m) || c && c.mission) { gain(s, { common: tune.plot_stopped }, 'stopped', q.who); add('plot_stopped', { ...base, level: c ? c.level : undefined, by: c && c.mission && !won(q.who) ? 'mission' : 'talk', good: 1 }); continue; }
      if (q.kind === 'arm') { if (c.level < 4) c.level++; else tense(s, 1, 'plot', q.who); }
      if (q.kind === 'lean') remember(s, q.m, 'leaned', -1, 2); if (q.kind === 'squeeze') s.budget = Math.max(0, s.budget - tune.plot_squeeze); if (q.kind === 'smear') legit(s, -1, 'plot', q.who); if (q.kind === 'show') tense(s, 1, 'plot', q.who);
      add('plot_done', { ...base, level: c ? c.level : undefined, bad: 1 });
    }
    s.plots = [];
  }
  // what a plan does when nobody stops it, as plots() applies it
  const plotEffect = (s, q) => q.kind === 'break' ? ['solid', -1] : q.kind === 'arm' ? !s.crises[q.crisis].sure || s.crises[q.crisis].level < 4 ? ['level', 1] : ['tension', 1] : q.kind === 'lean' ? ['votes', q.m] : q.kind === 'squeeze' ? ['budget', -tune.plot_squeeze] : q.kind === 'smear' ? ['legit', -1] : q.kind === 'show' ? ['tension', 1] : Object.entries(PLOTS[q.id][2])[0];
  // months until a crisis left alone gets worse; 1 is the end of this month
  const waits = (s, c) => c.fresh + Math.max(1, patience(s, c) - c.wait);
  // what is at stake, as rules.solved and rules.lost apply it
  const stakes = () => ({ solved: { peace: 3, legit: 1, tension: -1 }, lost: { legit: -tune.disaster_legitimacy, tension: tune.disaster_tension, rights: -2, peace: -1 } });
  // put a text before the next meeting, or take it back
  function table(s, k) { if (s.phase !== 'plan' || !session(s) || !open(s).includes(k)) return false; s.tabled = s.tabled.includes(k) ? s.tabled.filter(x => x !== k) : s.tabled.concat(k); return true; }
  const left = s => Object.values(s.agents).filter(a => !a.job).length;
  function recall(s, a) { if (s.phase === 'plan' && s.agents[a].job && s.agents[a].job.task === 'rep') { unrep(s, a); return; } if (s.phase === 'plan' && s.tabs[a] && !s.tabs[a].used) { undo9(s, a); s.agents[a].job = null; return; } if (s.phase === 'plan' && !resting(s, a)) { untrade(s, a); s.agents[a].job = null; } }
  function setClause(s, slot, opt) {
    if (s.phase !== 'plan' || closedLine(s, opt)) return; const x = bound(s, s.draft.crisis, slot); s.draft[slot] = opt; if (!x || opt === x.to) return;
    s.deals = s.deals.filter(d => d !== x); s.lobby[x.m] = (s.lobby[x.m] || []).filter(l => l[0] !== 'trade'); const g = s.agents[x.a]; if (g && g.job && g.job.task === 'trade' && x.turn === s.turn && !g.job.done) g.job = null; // the word is broken there and then
    past(s, x.m, 'broken'); if (isP5(x.m)) rel(s, x.m, -1); else remember(s, x.m, 'broken', -2, 3); s.brokeDeal = x.m;
  }
  const prepares = a => has(a, 'soldier') ? tune.prepare_soldier : tune.prepare;
  // what one more month of preparing adds: the first time all of it, then one at a time up to the most there can be
  const readies = (s, a, k) => { const had = s.crises[k] && s.crises[k].prep || 0; return Math.max(0, Math.min(had ? 1 : prepares(a), tune.prepare_max - had)); };
  const strength = (s, k, f) => tune['str_' + f] + (s.crises[k].prep || 0) + s.troops + (set(s, 'unef') ? tune.ag_ready : 0) + (s.oath === 'peace' ? tune.oath_strength : 0) - (s.rel[CRISES[k].target] <= -2 ? 1 : 0);
  // chances of a mission, from the 36 ways two dice fall
  const calmsAt = o => tune.mission_calms + (o === 'push' ? -tune.push_calms : o === 'protect' ? tune.protect_calms : 0), slipsAt = o => tune.mission_slips + (o === 'push' ? tune.push_slips : 0);
  function odds(str, level, order) { let good = 0, bad = 0, save = 0; for (let a = 1; a < 7; a++) for (let b = 1; b < 7; b++) { const n = a + b + str - level; if (n >= calmsAt(order)) good++; else if (n <= slipsAt(order)) bad++; if (order === 'protect' && n >= tune.protect_saves) save++; } return { good: good / 36, bad: bad / 36, save: save / 36, hold: 1 - (good + bad) / 36 }; }
  // --- the mission on the ground: its orders, more soldiers, or home. Somebody good in the field working beside it makes it stronger
  const helper = (s, k) => Object.keys(s.agents).find(a => { const j = s.agents[a].job; return j && j.to === k && !j.far && !['wait', 'rest'].includes(j.task) && s.agents[a].sk.field >= tune.mission_help_at; });
  // the strength the dice will be thrown with at the end of the month: with what a patrol has added
  const force9 = (s, k) => might(s, k) + (s.now && s.now.power[k] || 0);
  const might = (s, k) => s.crises[k].mission.str + (helper(s, k) ? tune.mission_help : 0);
  const theirs = (s, k) => s.phase === 'plan' && s.crises[k] && s.crises[k].mission;
  function order(s, k, o) { const M = theirs(s, k); if (!M || !ORDERS.includes(o)) return false; M.order = o; return true; }
  const morePrice = M => Math.round(cost(M.kind) * tune.reinforce_share);
  const canMore = (s, k) => { const M = s.crises[k].mission; return M.str >= tune.mission_max ? 'max' : M.more === s.turn ? 'done' : s.budget - committed(s) < morePrice(M) ? 'poor' : ''; };
  function reinforce(s, k) { const M = theirs(s, k); if (!M || canMore(s, k)) return false; s.budget -= morePrice(M); M.str++; M.more = s.turn; note(s, k, { key: 'reinforced' }); return true; }
  function withdraw(s, k) { const c = s.crises[k]; if (!theirs(s, k)) return false; c.mission = null; c.wait = 0; for (const a in s.agents) { const j = s.agents[a].job; if (j && !j.done && j.to === k && j.task === 'patrol') s.agents[a].job = null; } if (c.level >= 3) legit(s, -tune.leave_legitimacy, 'left', k); note(s, k, { key: 'withdrawn' }); return true; }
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
    else if (x === 'money') s.budget += tune.crit_money; else if (x === 'legit') legit(s, 1, 'address'); else if (x === 'justice' || x === 'rights') gain(s, { [x]: 1 }, { verify: 'report', relief: 'relief', corridor: 'corridor' }[j.task], k); else if (x === 'favour') owe(s, blocAt(j.to)); else if (x === 'troops') { if (j.task === 'troops') s.troops = Math.min(tune.troops_max, s.troops + 1); /* preparing adds its own when it is carried out */ }
    j.extra = x; if (!x) j.grade = '';
  }
  // somebody leaves for good, and three people wait for a call
  function part(s, a, how) {
    const g = s.agents[a]; if (!g) return; s.gone = (s.gone || []).concat({ a, how, turn: s.turn, at: g.at, lvl: g.lvl, since: g.since || 1 }); delete s.agents[a]; if (how === 'died') s.fell = a;
    const pool = Object.keys(AGENTS).filter(x => x !== 'hammarskjold' && !s.agents[x] && !s.gone.some(y => y.a === x)), out = [], take = l => { if (l.length) { const x = l[Math.floor(roll(s) * l.length)]; out.push(x); pool.splice(pool.indexOf(x), 1); } };
    take(pool.filter(x => AGENTS[x].home === AGENTS[a].home)); while (out.length < 3 && pool.length) take(pool); s.cands = out.length ? out : null;
  }
  // whoever comes late has worked elsewhere: a point to spend for every few months gone by
  function hire(s, a) { if (!s.cands || !s.cands.includes(a)) return false; const g = person(a), n = Math.floor(s.turn / tune.hire_months); g.lvl += n; g.pts = n; g.xp = n ? nextLevel({ lvl: n }) : 0; g.at = 'newyork'; g.since = s.turn; s.agents[a] = g; s.cands = null; return true; }
  // what is learned from a job, and what a failure costs
  function study(s, a, ok) { const g = s.agents[a]; g.xp += ((ok ? tune.xp_works : tune.xp_fails) + (set(s, 'unesco') ? tune.ag_school : 0)) * (has(a, 'scholar') ? 2 : 1); if (g.xp >= nextLevel(g)) { g.lvl++; g.pts++; g.fresh = 1; } }
  function fail(s, a, j, m, c, held, add) {
    const talk = ['negotiate', 'promise', 'press', 'court', 'stop', 'pact'].includes(j.task), sore = j.task === 'press';
    if (talk) {
      if (j.task === 'court') visited(s, m); const harm = (j.harm && !has(a, 'trust')) || sore; if (!harm) j.grade = ''; if (harm) { past(s, m, 'pressed'); if (isP5(m)) rel(s, m, -1); else remember(s, m, 'pressed', -1, 2); }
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
  // whoever tells what happens: the first thing told about somebody's work carries their odds with it
  function teller(s, R) {
    let doer = null; const seen9 = s.words = s.words || {}, once9 = k => { seen9[k] = (seen9[k] || 0) + 1; return seen9[k] - 1; };
    return { by: d => { doer = d; }, add: (key, o = {}) => { o = { ...o, w: once9(key), wc: o.crisis || o.m ? once9(`${key}:${o.crisis || o.m}`) : 0 }; const x = { key, ...o }; if (doer && o.a === doer.a) { Object.assign(x, { task: doer.task, ok: doer.ok, p: doer.p, r: doer.r, grade: doer.j.grade, extra: doer.j.extra, good: doer.ok ? 1 : 0, bad: doer.ok ? 0 : 1 }); doer = null; } R.push(x); if (o.crisis) note(s, o.crisis, { ...o, key, crisis: undefined }); } };
  }
  // what the envoys have done so far this month: the crises they hold, what they add to a mission, and the news
  const month9 = s => { if (!s.now) { s.before = Object.fromEntries(Object.keys(s.crises).map(k => [k, s.crises[k].level])); s.now = { held: {}, power: {}, news: [] }; } return s.now; };
  // an order is carried out the moment it is given. The envoy is then taken until the month passes. Returns the news of it
  const idle9 = j => !j || j.done || ['wait', 'rest', 'rep'].includes(j.task);
  function carry(s, a) {
    const j = s.agents[a] && s.agents[a].job; if (idle9(j)) return [];
    const N = month9(s), R = [], { add, by } = teller(s, R);
    if (!j.far && j.task !== 'table') { j.p = chance(s, a, j.to, j.task, j.arg).p; j.r = roll(s); j.ok = j.r < j.p; j.grade = j.p >= 1 ? '' : j.ok ? j.r < Math.min(tune.crit, j.p / 2) ? 'crit' : '' : j.r > 1 - Math.min(tune.slip, (1 - j.p) / 2) ? 'slip' : ''; j.harm = j.grade === 'slip'; if (asker(s, a)) j.brings = raises(a, s); j.price = price(s, j, a); const w9 = CAME[j.task]; if (w9 && s.crises[j.to]) { const g9 = !j.ok ? 0 : j.grade === 'crit' ? 2 : 1, said = s.words9 = s.words9 || {}, v = [s.times || 0, (s.times || 0) + 1].map(x => x % 2).find(x => !said[`${w9}${g9}${x}`]); if (v !== undefined) said[`${w9}${g9}${v}`] = [s.turn, a]; } }
    work(s, a, j, N, add, by); by(null);
    for (const k of open(s)) if (s.crises[k].level <= 0) over8(s, k, add);
    tidy(s, add); look(s); j.done = 1; if (s.agents[a]) s.agents[a].job = j; N.news.push(...R); return R;
  }
  // the player's own order, in the middle of the month: a game can also end here
  function act(s, a) { if (s.phase !== 'plan') return []; const R = carry(s, a); for (const x of R) x.now = 1; lose(s); return R; }
  // a crisis that is over
  function over8(s, k, add) { const c = s.crises[k]; c.state = 'solved'; c.mission = null; gain(s, { peace: 3 }, 'solved', k); legit(s, 1, 'solved', k); tense(s, -1, 'solved', k); over9(s, k); add('solved', { crisis: k, level: 0, good: 1 }); }
  // nothing is left on the desk about a crisis that has just ended: its text, and the plans to arm it
  function tidy(s, add) {
    const o = open(s), gone = k => !o.includes(k); for (const k of s.tabled.filter(gone)) add('withdrawn', { crisis: k, place: k, good: 1 }); s.tabled = s.tabled.filter(k => !gone(k));
    s.plots = s.plots.filter(q => q.kind === 'break' || !q.crisis || !gone(q.crisis)); if (s.draft && gone(s.draft.crisis)) { const k = o.slice().sort((x, y) => s.crises[y].level - s.crises[x].level)[0]; if (k) newDraft(s, k); else s.draft = null; }
  }
  function work(s, a, j, { held, power }, add, by) {
    const g = s.agents[a]; if (g.at !== j.to) g.since = s.turn; if (!j.far && !['wait', 'rest', 'travel'].includes(j.task)) for (const q of s.promises) if (q.kind === 'visit' && SEAT[q.to] === j.to && (g.since || 0) > q.born) q.kept = 1; g.at = j.to; g.job = null; /* its effects are counted now, and no longer as a forecast */ const c = s.crises[j.to], m = PLACES[j.to][2]; if (EARS[m] && !j.far && ['trade', 'negotiate', 'promise', 'press', 'court', 'stop'].includes(j.task)) s.met[m] = { turn: s.turn, a, ok: j.ok };
    if (j.task === 'table') return rise(s, a, j, held, add);
    by(j.far ? null : { a, task: j.task, ok: j.ok, p: j.p, r: j.r, j });
    { const n = j.far ? 'travel' : j.task, q = s.did[n] || (s.did[n] = [0, 0]); q[0]++; if (j.far || j.ok) q[1]++; } // what the player uses, for the summary at the end
    if (!j.far) study(s, a, j.ok);
    if (!j.far && !j.ok) { fail(s, a, j, m, c, held, add); return; }
    boon(s, a, j, m, c);
    if (j.task === 'stop') { if (atWar(s, j.crisis)) { if (j.arg === 'stay') { s.crises[j.crisis].stay = 1; const [jus, leg] = stayCost(s); if (jus) gain(s, { justice: -jus }, 'stay', j.crisis); legit(s, -leg, 'stay', j.crisis); } cool(s, j.crisis, a, add); } else add('talk_works', { a, m, place: j.to, good: 1 }); return; }
    if (j.task === 'pact') { pactSign(s, m, j.arg === 'cond' ? 'cond' : 'plain'); add(j.arg === 'cond' ? 'pact_cond' : 'pact_plain', { a, m, place: j.to, good: 1 }); return; }
    if (j.task === 'court') { visited(s, m); past(s, m, 'courted'); if (isP5(m)) rel(s, m, 1); else remember(s, m, 'courted', 1, 1); add('courted', { a, m, place: j.to, good: 1 }); return; }
    if (j.task === 'negotiate' || j.task === 'press' || j.task === 'promise' || j.task === 'trade') {
      (s.lobby[m] = s.lobby[m] || []).push([j.task, lobbyValue(s, a, j.task) + (j.grade === 'crit' ? 1 : 0), a, j.crisis]);
      add(j.task === 'trade' ? 'traded' : 'talk_works', { a, m, place: j.to, good: 1 }); if (j.task === 'press' && !has(a, 'charm')) { past(s, m, 'pressed'); if (isP5(m)) rel(s, m, -1); else remember(s, m, 'pressed', -1, 2); }
      if (j.task === 'promise') { const kind = pledge(m, j.crisis); s.promises.push({ to: m, kind, due: s.turn + tune.promise_turns, born: s.turn }); add('promised_' + kind, { place: j.to, m, a }); }
    } else if (j.task === 'answer') { const k = needAt(s, j.to); if (k && s.budget >= j.price) { s.budget -= j.price; s.needs[k].state = 'done'; apply(s, gives(s, a, k), 'need', k); { const b = payer(s, k); if (b) owe(s, b); } for (const x of NEEDS[k].thanks) { past(s, x, 'thanks'); remember(s, x, 'thanks', tune.thanks, 2); rel(s, x, 1); } add('answered', { a, need: k, place: j.to, good: 1 }); }
    } else if (j.task === 'votes') { g.job = j; const v = votes(s, s.drafts[j.crisis]); g.job = null; for (const k in v) if ((v[k].won || []).includes(a)) (s.lobby[k] = s.lobby[k] || []).push(['votes', 1, a, j.crisis]); add('votes_ok', { a, place: j.to, topic: j.crisis }); }
    else if (j.task === 'funds' || j.task === 'money') { s.budget += j.brings; add('raised', { a, n: j.brings + (j.grade === 'crit' ? tune.crit_money : 0), place: j.to, good: 1 }); }
    else if (j.task === 'address') { s.addressed = true; legit(s, has(a, 'voice') ? 2 : 1, 'address'); gain(s, { common: 1 }, 'address'); add('address', { a, place: j.to, good: 1 }); }
    else if (j.task === 'office') { if (canOpen(s, a, j.to) && s.budget >= j.price) { s.budget -= j.price; s.offices[region(j.to)] = j.to; s.reps[region(j.to)] = a; gain(s, { common: 1 }, 'office'); add('opened', { a, place: j.to, good: 1 }); } }
    else if (j.task === 'guard') { const A = s.accords[j.to]; if (A) { A.solid = Math.min(tune.solid_max, A.solid + 1 + (j.grade === 'crit' ? 1 : 0)); A.kept = s.turn; note(s, j.to, { key: 'guarded' }); } add('guarded', { a, place: j.to, crisis: undefined, topic: j.to, solid: A ? A.solid : 0, good: 1 }); }
    else if (j.task === 'calm') { s.eased = { ...s.eased, [j.to]: 1 }; add('calmed', { a, place: j.to, good: 1 }); }
    else if (j.task === 'troops') { s.troops = Math.min(tune.troops_max, s.troops + 1); add('troops', { a, place: j.to, good: 1 }); }
    else if (j.task === 'support') { owe(s, blocAt(j.to)); add('support', { a, place: j.to, good: 1 }); }
    else if (atWar(s, j.to)) {
      held[j.to] = true;
      if (j.task === 'truce') cool(s, j.to, a, add);
      if (j.task === 'corridor') { if (!c.corridor) gain(s, { rights: tune.corridor_rights }, 'corridor', j.to); c.corridor = 1; add('corridor', { a, crisis: j.to, good: 1 }); }
      if (j.task === 'relief') { s.budget -= j.price; gain(s, { rights: tune.relief_rights + (has(a, 'nurse') ? 1 : 0) }, 'relief', j.to); if (c) c.aided = 1; add('relief', { a, crisis: j.to, good: 1 }); }
    }
    else if (c && c.state === 'open') {
      held[j.to] = true; c.sure = true;
      if (j.task === 'mediate') { c.level = Math.max(0, c.level - 1); c.wait = 0; add('mediate_ok', { a, crisis: j.to, level: c.level, good: 1 }); }
      if (j.task === 'verify') { const just = reports(s, a, j.to); if (just) gain(s, { justice: just }, 'report', j.to); c.evidence = 1; if (has(a, 'scout')) c.prep = Math.max(c.prep, tune.prepare); if (s.oath === 'law') gain(s, { justice: tune.oath_justice }, 'oath'); add('verified', { a, crisis: j.to, level: c.level, good: 1 }); }
      if (j.task === 'prepare') { c.prep = Math.min(tune.prepare_max, c.prep + readies(s, a, j.to) + (j.grade === 'crit' ? 1 : 0)); add('prepared', { a, crisis: j.to }); }
      if (j.task === 'patrol') { if (c.mission) { c.mission.str = Math.max(c.mission.str, Math.min(tune.mission_max, c.mission.str + 1)); power[j.to] = (power[j.to] || 0) + tune.patrol_power + (j.grade === 'crit' ? 2 : 0); } add('patrolled', { a, crisis: j.to, good: 1 }); }
      if (j.task === 'relief') { s.budget -= j.price; gain(s, { rights: tune.relief_rights + (has(a, 'nurse') ? 1 : 0) }, 'relief', j.to); if (c) c.aided = 1; add('relief', { a, crisis: j.to, good: 1 }); }
    }
    else if (c && j.task === 'relief') { s.budget -= j.price; gain(s, { rights: tune.relief_rights + (has(a, 'nurse') ? 1 : 0) }, 'relief', j.to); if (c) c.aided = 1; add('relief', { a, crisis: j.to, good: 1 }); }
  }
  function endTurn(s) {
    const N = month9(s), meets = session(s); for (const a of Object.keys(s.agents)) carry(s, a); // whoever still had an order to carry out
    const held = N.held, power = {}, R = s.report = N.news.slice(), { add } = teller(s, R); for (const k of open(s)) if (s.crises[k].mission) power[k] = might(s, k) + (N.power[k] || 0);
    for (const a in s.agents) if (s.agents[a].job && s.agents[a].job.task !== 'rep') s.agents[a].job = null; s.now = null;
    const money = ledger(s); // the dues follow the relations as they stand after the talks
    stewards(s, held, add);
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
      if (n >= calmsAt(o) && c.level <= tune.text_floor) { gain(s, { peace: 1 }, 'mission', k); add('mission_quiet', { crisis: k, level: c.level, good: 1 }); } else if (n >= calmsAt(o)) { c.level = Math.max(0, c.level - 1); c.wait = 0; gain(s, { peace: 1 }, 'mission', k); add('mission_calms', { crisis: k, level: c.level, good: 1 }); }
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
      if (c.level <= 0) over8(s, k, add);
      else if (c.level >= 5) { c.level = 5; c.state = 'lost'; c.war = tune.war_steps; c.mission = null; legit(s, -tune.disaster_legitimacy, 'lost', k); tense(s, tune.disaster_tension, 'lost', k); gain(s, { rights: -2, peace: -1 }, 'lost', k); add('lost', { crisis: k, level: 5, bad: 1 }); }
      const was = c.sure; c.sure = !!(held[k] || c.mission || R.some(x => x.crisis === k && x.level === c.level)); // what the papers have just said is known, too
      if (!c.sure) c.rep = c.level - (roll(s) < 0.5 ? 1 : 0); if (was && !c.sure) c.rep = Math.max(0, c.rep);
    }
    const hot = open(s).filter(k => s.crises[k].level >= 3).length; if (meets && hot >= hotAt(s)) { tense(s, 1, 'hot'); add('tension', { bad: 1 }); }
    if (meets && armsAt(s) === s.turn) { if (armsHeld(s)) add(set(s, 'iaea') ? 'arms_iaea' : 'arms_held', { good: 1 }); else { tense(s, 1, 'arms'); add('arms', { bad: 1 }); } }
    // money, every month
    s.budget += money.net; add('dues', { n: money.inc, up: money.upkeep + money.staff + money.offices + money.toll, good: money.net > 0 ? 1 : 0, bad: money.net < 0 ? 1 : 0 });
    for (const x of money.rows) { s.owed[x.p] = x.owed; if (x.how === 'back') add('arrears', { m: x.p, n: x.was, place: SEAT[x.p], good: 1 }); if (x.how === 'holds' && !s.held[x.p]) add('withhold', { m: x.p, place: SEAT[x.p], bad: 1 }); s.held[x.p] = x.how === 'holds'; }
    agencies(s, add);
    if (s.budget < 0) { s.broke++; s.budget = 0; legit(s, -1, 'broke'); add('broke', { bad: 1 }); const k = open(s).find(x => s.crises[x].mission); if (k) { s.crises[k].mission = null; add('mission_unpaid', { crisis: k, bad: 1 }); } } else s.broke = 0;
    s.books.push({ turn: s.turn, inc: money.inc, end: s.budget });
    // how each crisis stood when the month ended, as far as the office knew: level (6 solved, 7 lost), and whether a mission was there
    s.record = s.record || {}; s.record[s.turn] = Object.fromEntries(Object.keys(s.crises).filter(k => s.crises[k].state !== 'none').map(k => { const c = s.crises[k]; return [k, [c.state === 'solved' ? 6 : c.state === 'lost' ? c.over ? 8 : 7 : c.sure ? c.level : c.rep, c.mission ? 1 : 0, c.state === 'open' && !c.sure ? 1 : 0]]; }));
    // lobbying in the corridors before the vote: a power against pulls one member away, a power keen pulls one in
    // a text about a crisis that ended this month is no longer needed: the Council does not vote on it
    if (meets) for (const k of s.tabled) if (s.drafts[k] && s.crises[k].state === 'solved') add('withdrawn', { crisis: k, place: k, good: 1 });
    for (const m in s.mem) s.mem[m] = s.mem[m].filter(x => x.until > s.turn);
    s.agenda = meets ? s.tabled.filter(k => s.drafts[k] && s.crises[k].state === 'open') : []; s.item = -1; nextItem(s);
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


  // ---- the table. The envoy goes, the player negotiates: four points with three wordings, sides that want opposite things, and
  // a different importance for each point, which nobody says out loud
  const tableFor = (s, k) => TABLES[k], live = (s, k) => !!s.crises[k] && (s.crises[k].state === 'open' || atWar(s, k));
  const tableAt = (s, to, a) => Object.keys(TABLES).find(k => TABLES[k].at === to && live(s, k) && !((s.tables[k] || {}).rest > s.turn) && !Object.keys(s.agents).some(x => { const j = s.agents[x].job; return x !== a && j && !j.far && j.task === 'table' && j.crisis === k; })) || null;
  const seated = (s, a) => { const T = s.tabs[a]; return !!(T && (T.used || T.done)); };
  const pts = (want, o) => want === 1 ? (o === 1 ? 1 : -1) : want === 0 ? 1 - o : o - 1;
  const signers = k => TABLES[k].sides.filter(x => x !== TABLES[k].absent);
  // every text that a set of hidden weights would let through
  const EVERY = Array.from({ length: 81 }, (_, i) => [i % 3, Math.floor(i / 3) % 3, Math.floor(i / 9) % 3, Math.floor(i / 27)]);
  const plain = (k, H, side, t) => t.reduce((n, o, i) => n + H.w[side][i] * pts(TABLES[k].want[side][i], o), 0), broke = (k, H, side, t) => { const r = H.red[side]; return !!r && t[r[0]] === r[1]; };
  function hidden(s, k) {
    if (s.tables[k] && s.tables[k].w) return s.tables[k]; const X = TABLES[k], mix = () => { const l = [3, 2, 1, 1]; for (let i = 3; i > 0; i--) { const j = Math.floor(roll(s) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; }, S = signers(k); let H;
    for (let n = 0; n < 300; n++) {
      H = { w: {}, red: {} }; for (const q of X.sides) { const w = H.w[q] = mix(), i = w.indexOf(3), want = X.want[q][i]; H.red[q] = [i, want === 0 ? 2 : want === 2 ? 0 : roll(s) < 0.5 ? 0 : 2]; }
      const ok = EVERY.filter(t => S.every(q => !broke(k, H, q, t) && plain(k, H, q, t) >= 1) && (X.rule !== 'even' || Math.abs(plain(k, H, S[0], t) - plain(k, H, S[1], t)) <= 1)).length, top = S.map(q => H.w[q].indexOf(3));
      if (X.rule === 'absent' ? top[0] !== H.w[X.absent].indexOf(3) : ok >= 3 && ok <= 12 && new Set(top).size === top.length) break;
    }
    return s.tables[k] = { ...(s.tables[k] || {}), ...H, known: Object.fromEntries(X.sides.map(q => [q, X.absent === q ? [1, 1, 1, 1] : [0, 0, 0, 0]])), line: Object.fromEntries(X.sides.map(q => [q, X.absent === q ? 1 : 0])), text: [null, null, null, null], lock: {}, v: 2, sat: 0 };
  }
  // how many rounds this envoy will have there, and why
  function rounds(s, a, k) {
    const X = TABLES[k], A = AGENTS[a], c = s.crises[k], why = [['base', tune.table_base + s.agents[a].sk.mediate]]; const add = (x, n) => why.push([x, n]);
    if (X.rule === 'secret') add('secret', tune.table_secret); if (knows(A.good, X.at)) add('good', 1); if (knows(A.bad, X.at)) add('bad', -1); if (officeAt(s, X.at)) add('office', 1); if (A.perk === 'patience') add('patience', 1); if (set(s, 'panel')) add('panel', 1);
    if (c && c.mandate) add('mandate', 1); if (c && c.corridor) add('corridor', 1); if (s.hard > 0) add('hard', -1);
    return { n: clamp(why.reduce((n, x) => n + x[1], 0), 3, tune.table_max + (X.rule === 'secret' ? 2 : 0)), why };
  }
  // ---- the table is a game of cards. The page starts blank, with four points. On each point the others put down their reasons, and you answer them with
  // what you have: what your envoy is good at, and what the office has done before coming. A reason with no answer costs patience.
  const KINDS9 = ['sec', 'gent', 'cost', 'law'], sideFor = (k, reg) => signers(k).filter(q => TABLES[k].backs[q][1] === reg), metLately = (s, p) => s.met[p] && s.met[p].ok && s.turn - s.met[p].turn <= tune.card_fresh;
  // the cards of an envoy at one table, and [the ones that are missing, with what to do to have them]
  function handOf(s, a, k) {
    const X = TABLES[k], A = AGENTS[a], c = s.crises[k], sk = s.agents[a].sk, by = n => n >= 5 ? 3 : n >= 3 ? 2 : 1, l = [], no = [], put = (id, n, kinds, o) => l.push({ id, n, k: kinds, ...(o || {}) });
    // what the envoy does best, whatever the case
    for (const [id, f, w] of [['word', 'talk', 'law'], ['line', 'field', 'sec'], ['folk', 'aid', 'gent'], ['sums', 'politics', 'cost']].sort((x, y) => sk[y[1]] - sk[x[1]]).slice(0, tune.hand_own)) put(id, by(sk[f]), [w]);
    if (c.evidence) put('report', 3, ['sec', 'law']); else no.push('report');
    if (c.aided || c.corridor) put('aid', 3, ['gent', 'cost']); else no.push('aid');
    if (c.mandate) put('mandate', 3, ['law', 'sec']); if (c.mission) put('blue', 3, ['sec', 'gent'], { own: 1 }); else if (set(s, 'field')) put('blue', 3, ['sec', 'gent'], { cost: tune.table_blue }); else no.push('blue');
    for (const p of [...new Set(signers(k).map(q => X.backs[q][0]))]) if (metLately(s, p) || s.rel[p] >= 2) put('heard:' + p, 3, null, { q: signers(k).filter(q => X.backs[q][0] === p) }); else no.push('heard:' + p);
    for (const r of [...new Set(signers(k).map(q => X.backs[q][1]))]) if (s.fav[r] > 0) put('favour:' + r, 3, null, { q: sideFor(k, r) });
    put('fund', set(s, 'bank') ? 4 : 3, ['cost', 'gent'], { cost: tune.table_money }); if (X.rule !== 'secret') put('press', 2, null);
    if (officeAt(s, X.at)) put('office', 2, ['gent', 'sec']); if (knows(A.good, X.at)) put('place', 2, null);
    { const p = Object.keys(s.accords).filter(x => x !== k).sort((x, y) => s.accords[y].turn - s.accords[x].turn)[0]; if (p) put('before:' + p, 2, ['law', 'cost']); }
    return { have: l.slice().sort((x, y) => y.n - x.n).slice(0, tune.hand_max).sort((x, y) => l.indexOf(x) - l.indexOf(y)), no };
  }
  const repliesOf = (s, k) => clamp(Math.ceil(asks9(s, k) / 2) + (s.hard > 0 ? 1 : 0), 1, 3);
  const patient = T => T; // (a table saved by an earlier version starts again: see sitDown)
  function sitDown(s, a, k) {
    const H = hidden(s, k), c = s.crises[k], n = rounds(s, a, k).n; if (s.tabs[a] && s.tabs[a].k === k && s.tabs[a].hand) return s.table = s.tabs[a];
    if (H.v !== 2) { H.v = 2; H.text = [null, null, null, null]; } if (!H.lock) H.lock = {};
    for (const q in H.line) if (c.evidence) H.line[q] = 1; for (const q of signers(k)) if (metLately(s, TABLES[k].backs[q][0])) { H.known[q] = [1, 1, 1, 1]; H.line[q] = 1; }
    const reps = {}, seen = {}; for (const q of signers(k)) { const l = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(roll(s) * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } reps[q] = l.slice(0, repliesOf(s, k)).map(x => ({ l: x, f: 1 + Math.floor(roll(s) * tune.reply_top) })); seen[q] = !!H.line[q] && metLately(s, TABLES[k].backs[q][0]); }
    return s.table = s.tabs[a] = { k, a, max: n, left: n, used: 0, pat: Object.fromEntries(signers(k).map(q => [q, n])), talked: {}, hand: handOf(s, a, k).have, text: H.text.slice(), lock: { ...H.lock }, at: null, o: null, on: {}, reps, seen, offered: {}, back: {}, blue: 0, court: null, more: 0, tries: 0, log: [], done: '' };
  }
  // how hard the whole table is: more the worse the crisis is
  const asks9 = (s, k) => { const c = s.crises[k]; return (c.war > 0 ? 1 + c.war : Math.max(1, c.level + tune.table_ask)) + (TABLES[k].ask || 0) + (raw9(s, k) ? tune.table_new : 0); }, raw9 = (s, k) => s.turn < ripe9(s, k), ripe9 = (s, k) => ((s.crises[k].log || []).filter(x => x.key === 'opened' || x.key === 'accord_broken').map(x => x.turn).pop() || (s.when || {})[k] || CRISES[k].at) + tune.table_ripe; // the first month in which they ask for less
  const cell = (s, side, i, o) => s.table.court === i || o === null ? 0 : pts(TABLES[s.table.k].want[side][i], o);
  const worth9 = (s, side, t = s.table.text) => t.reduce((n, o, i) => n + s.tables[s.table.k].w[side][i] * cell(s, side, i, o), 0);
  const mine = s => s.table && !s.table.done && s.phase === 'plan', full9 = s => s.table.text.every(o => o !== null);
  const won9 = (s, q) => s.table.text.filter((o, i) => s.table.court !== i && o === TABLES[s.table.k].want[q][i]).length;
  const uneven = s => { const T = s.table; if (TABLES[T.k].rule !== 'even') return null; const [x, y] = signers(T.k), d = won9(s, x) - won9(s, y); return Math.abs(d) <= 1 ? null : d > 0 ? y : x; }; // the one who got less
  const agreed = s => !!s.table && full9(s) && signers(s.table.k).every(q => s.table.pat[q] > 0) && !uneven(s);
  // what each side has against a wording: its reason, and the answer it may have kept for you
  const heavy9 = (s, w) => w + (s.hard >= 0 && w > 1 || s.hard > 0 ? tune.table_force : 0); // what matters to them weighs more; in a harsher world, everything does
  const grip9 = (s, q, i, o) => { const X = TABLES[s.table.k], d = Math.abs(X.want[q][i] - o); return q === X.absent || !d ? 0 : heavy9(s, s.tables[s.table.k].w[q][i]) + (d > 1 ? tune.table_far : 0); };
  const pile = (s, q, i = s.table.at) => s.table.on[i + q] || null;
  const topOf = (s, q) => { const P = s.table.at === null || s.table.o === null ? null : pile(s, q), F = P ? grip9(s, q, s.table.at, s.table.o) : 0; if (!P || !F || P.fold) return null; return P.c < F ? { ...P, f: F, c: P.c, k: WORRY[s.table.k][q][s.table.at], left: F - P.c } : P.rep && P.rc < P.rep.f ? { f: P.rep.f, c: P.rc, k: REPLY[s.table.k][q][P.rep.l], left: P.rep.f - P.rc, rep: P.rep } : null; };
  const short9 = (s, q) => { const t = topOf(s, q); return t ? t.left : 0; };
  const fits = (s, d, q) => { const t = topOf(s, q); return !!t && !d.used && (!d.q || d.q.includes(q)) && (!d.k || d.k.includes(t.k)); };
  const payable9 = (s, d) => !d.cost || s.budget - committed(s) >= d.cost;
  function getUp(s) { const T = s.table, S = signers(T.k); T.left = Math.min(...S.map(q => T.pat[q])); if (!T.done && T.left <= 0) { T.done = 'left'; T.who = S.find(q => T.pat[q] <= 0); Object.assign(s.tables[T.k], { text: [null, null, null, null], lock: {}, rest: s.turn + 1 + tune.table_rest }); } }
  // open a point: everybody says why it matters to them
  function openAt(s, i) { const T = s.table; if (!mine(s) || !(i >= 0 && i < 4) || T.text[i] !== null || T.at === i) return false; T.at = i; T.o = T.lock[i] === undefined ? null : T.lock[i]; for (const q in s.tables[T.k].known) s.tables[T.k].known[q][i] = 1; if (T.o !== null) face(s); return true; }
  const face = s => { const T = s.table; for (const q of signers(T.k)) if (grip9(s, q, T.at, T.o) && !T.on[T.at + q]) T.on[T.at + q] = { c: 0, rc: 0, rep: null, by: [] }; };
  const redAt = (s, i, o) => signers(s.table.k).filter(q => { const r = s.tables[s.table.k].red[q]; return r[0] === i && r[1] === o; });
  // put a wording forward. A line that somebody will never sign takes two of their patience, and then everybody knows
  function put9(s, o) {
    const T = s.table; if (!mine(s) || T.at === null || T.o === o || !(o >= 0 && o < 3) || T.lock[T.at] !== undefined) return false; const bad = redAt(s, T.at, o), H = s.tables[T.k];
    if (bad.length) { if (bad.every(q => H.line[q])) return false; T.used++; for (const q of bad) { H.line[q] = 1; T.pat[q] = Math.max(0, T.pat[q] - tune.red_cost); } T.log.push({ key: 'red', i: T.at, o, q: bad[0] }); getUp(s); return true; }
    T.o = o; face(s); return true;
  }
  // a card on a reason. When a reason that matters is answered in full, they may answer back, once on each point
  function play9(s, id, q) {
    const T = s.table; if (!mine(s)) return false; const d = T.hand.find(x => x.id === id); if (!d || !fits(s, d, q) || !payable9(s, d)) return false; const P = pile(s, q), t = topOf(s, q), key = id.split(':')[0];
    if (d.cost) s.budget -= d.cost; if (key === 'favour') spend(s, id.slice(7)); if (key === 'press' && !has(T.a, 'charm')) rel(s, TABLES[T.k].backs[q][0], -1); if (key === 'blue') T.blue = 1;
    d.used = 1; T.used++; P.by.push(id); if (t.rep) P.rc += d.n; else P.c += d.n; const e = { key: 'card', id, q, i: T.at, n: d.n, rep: !!t.rep, l: t.rep ? t.rep.l : null };
    if (!topOf(s, q)) { e.win = 1; if (!t.rep && s.tables[T.k].w[q][T.at] > 1 && T.reps[q].length && !P.rep) { P.rep = T.reps[q].shift(); if (topOf(s, q)) { e.win = 0; e.back = P.rep.l; } } } T.log.push(e); return true;
  }
  // write the line as it is. Whoever still had something to say loses patience; whoever gets what they came for has more
  const toll9 = s => Object.fromEntries(signers(s.table.k).map(q => { const T = s.table, n = short9(s, q), d = T.o === null ? 9 : TABLES[T.k].want[q][T.at] - T.o; return [q, n ? -Math.min(tune.toll_top, n) : !d && s.tables[T.k].w[q][T.at] > 1 && T.pat[q] < T.max ? 1 : 0]; }));
  function write9(s) {
    const T = s.table, X = TABLES[T.k]; if (!mine(s) || T.at === null || T.o === null) return false; const P = toll9(s), i = T.at; for (const q in P) T.pat[q] = clamp(T.pat[q] + P[q], 0, T.max);
    T.text[i] = T.o; T.at = null; T.o = null; T.used++; if (X.clock && T.text.filter(o => o !== null).length === 2) T.reps[X.clock].push({ l: Math.floor(roll(s) * 3), f: tune.reply_top }); T.log.push({ key: 'wrote', i, o: T.text[i], says: P }); getUp(s); return true;
  }
  // a way out that they offer themselves: they let this point go if another one is written their way
  function offerOf(s, q) {
    const T = s.table, X = TABLES[T.k], H = s.tables[T.k]; if (!mine(s) || T.at === null || T.offered[q] || !short9(s, q) || H.w[q][T.at] > 2 || T.lock[T.at] !== undefined) return null;
    const j = [0, 1, 2, 3].filter(x => x !== T.at && T.text[x] === null && T.lock[x] === undefined && H.w[q][x] > H.w[q][T.at] && !redAt(s, x, X.want[q][x]).length).sort((a, b) => H.w[q][b] - H.w[q][a])[0]; return j === undefined ? null : [j, X.want[q][j]];
  }
  function deal9(s, q) { const O = offerOf(s, q); if (!O) return false; const T = s.table; T.offered[q] = 1; T.lock[O[0]] = O[1]; pile(s, q).fold = 1; T.used++; T.log.push({ key: 'deal', q, i: T.at, j: O[0], o: O[1] }); return true; }
  // a word in private: what each point is worth to one side, and what it is keeping for you. The others watch the clock; the best diplomats offend nobody
  function talk9(s, q) {
    const T = s.table; if (!mine(s) || T.talked[q] || T.seen[q] || q === TABLES[T.k].absent) return false; const H = s.tables[T.k], S = signers(T.k), sulk = s.agents[T.a].sk.talk >= 4 ? [] : S.filter(x => x !== q);
    T.talked[q] = 1; T.seen[q] = 1; H.known[q] = [1, 1, 1, 1]; H.line[q] = 1; for (const x of sulk) T.pat[x] = Math.max(0, T.pat[x] - 1); T.used++; T.log.push({ key: 'ask', q, says: Object.fromEntries(sulk.map(x => [x, -1])) }); getUp(s); return true;
  }
  // the International Law Commission: the point leaves the table and goes to the Court
  function court9(s) { const T = s.table; if (!mine(s) || !set(s, 'ilc') || T.court !== null || T.at === null || T.lock[T.at] !== undefined) return false; T.court = T.at; T.text[T.at] = 1; T.log.push({ key: 'court', i: T.at }); T.at = null; T.o = null; T.used++; return true; }
  // once the page is full, a line may be opened again, once: everybody sighs
  const canBack = (s, i) => mine(s) && full9(s) && !T0(s).back[i] && T0(s).court !== i && T0(s).lock[i] === undefined && T0(s).left > 1, T0 = s => s.table;
  function back9(s, i) { if (!canBack(s, i)) return false; const T = s.table; T.back[i] = 1; T.text[i] = null; for (const q of signers(T.k)) { T.pat[q]--; delete T.on[i + q]; } T.log.push({ key: 'reopen', i, says: Object.fromEntries(signers(T.k).map(q => [q, -1])) }); T.used++; getUp(s); return openAt(s, i); }
  // they would sign. One condition more makes it firmer, if they stay: it takes one, two or three of their patience, and each time one more. Every card you add takes one off
  const strain = (s, ids = []) => { const T = s.table, off = Math.min(2, ids.length), m = Math.min(...signers(T.k).map(q => T.pat[q])), l = [0, 1, 2].map(n => Math.max(0, n + tune.more_cost + T.tries - off)); return { p: l.filter(n => n < m).length / 3, l, m }; };
  const canPush9 = s => mine(s) && agreed(s) && s.table.more < tune.more_top && solidNow(s) < tune.solid_max;
  function more9(s, ids = []) {
    if (!canPush9(s)) return false; const T = s.table, S = signers(T.k); ids = ids.filter(x => T.hand.some(d => d.id === x && !d.used && payable9(s, d))).slice(0, 2); const { p, l } = strain(s, ids); if (!p) return false;
    for (const x of ids) { const d = T.hand.find(q => q.id === x); d.used = 1; if (d.cost) s.budget -= d.cost; if (x.startsWith('favour')) spend(s, x.slice(7)); if (x === 'blue') T.blue = 1; if (x === 'press' && !has(T.a, 'charm')) rel(s, TABLES[T.k].backs[S.slice().sort((a, b) => T.pat[a] - T.pat[b])[0]][0], -1); }
    const r = roll(s), n = l[Math.min(2, Math.floor(r * 3))], ok = r < p; T.used++; T.tries++; for (const q of S) T.pat[q] = Math.max(0, T.pat[q] - n); if (ok) T.more++; T.log.push({ key: 'more', p, r, ok, n, says: Object.fromEntries(S.map(q => [q, -n])) }); getUp(s); return true;
  }
  // enough for this month: once in each crisis you may go on the month after, with the lines that are written
  function pause(s) { if (!mine(s) || !s.table.used || s.tables[s.table.k].sat) return false; const T = s.table, H = s.tables[T.k]; T.done = 'pause'; H.sat = 1; keep9(H, T); return true; }
  const keep9 = (H, T) => { H.text = T.text.map((o, i) => T.court === i ? null : o); H.lock = { ...T.lock }; };
  function giveUp(s) { const T = s.table; if (!T || T.done) return false; if (!T.used) { const a = T.a; undo9(s, a); s.agents[a].job = null; return true; } T.left = 0; T.done = 'left'; Object.assign(s.tables[T.k], { text: [null, null, null, null], lock: {}, rest: s.turn + 1 + tune.table_rest }); return true; }
  // what the text would give you as it stands, those who are not in the room included
  function takes(s) {
    const T = s.table, X = TABLES[T.k], g = {}; T.text.forEach((o, i) => { if (o === null) return; const z = T.court === i ? { justice: 1 } : X.gives[i][o]; for (const p in z) g[p] = (g[p] || 0) + z[p]; });
    if (sold(s)) { g.rights = (g.rights || 0) - tune.sold_rights; g.legit = (g.legit || 0) - 1; } for (const p in g) if (!g[p]) delete g[p]; return g;
  }
  const sold = s => { const X = TABLES[s.table.k]; return !!X.absent && worth9(s, X.absent) < 0; };
  const solidNow = s => clamp(1 + (s.table.left >= tune.firm_from ? 1 : 0) + (s.table.blue ? 1 : 0) + s.table.more - (sold(s) ? 1 : 0), 1, tune.solid_max);
  function sign(s) { if (!mine(s) || !agreed(s)) return false; const T = s.table; T.solid = solidNow(s); T.take = takes(s); T.sold = sold(s); T.worst = signers(T.k).slice().sort((x, y) => T.pat[x] - T.pat[y] || worth9(s, x) - worth9(s, y))[0]; T.done = 'signed'; return true; }
  // getting up before a word is said costs nothing
  function undo9(s, a) { const T = s.tabs[a]; if (!T) return; delete s.tabs[a]; if (s.table === T) s.table = null; }
  // the end of the month: the envoy gets up from the table with what the player left on it
  function rise(s, a, j, held, add) {
    const T = s.table = s.tabs[a] || null, k = j.crisis, c = s.crises[k]; held[k] = true; if (c && c.state === 'open') c.sure = true; const ok = !!T && T.done === 'signed'; j.how9 = ok ? 'signed' : T && (T.done === 'left' || T.left <= 0) ? 'left' : 'pause'; s.did.table = s.did.table || [0, 0]; s.did.table[0]++; if (ok) s.did.table[1]++; study(s, a, ok);
    if (!T || !live(s, k)) return; if (!ok) { if (T.done === 'left' || T.left <= 0) return add('table_left', { a, crisis: k, bad: 1 }); if (!T.done && T.used) { s.tables[k].sat = 1; keep9(s.tables[k], T); } return add('table_pause', { a, crisis: k }); }
    const war = c.war > 0; for (const p in T.take) { const v = T.take[p]; if (p === 'budget') s.budget = Math.max(0, s.budget + v); else apply(s, { [p]: v }, 'accord', k); }
    s.accords[k] = { text: T.text.slice(), court: T.court, solid: T.solid, turn: s.turn, a, worst: T.worst, blue: T.blue, war: war ? 1 : 0, first: T.solid, take: T.take, sold: T.sold }; s.tables[k].sat = 0; s.tables[k].text = [null, null, null, null]; s.tables[k].lock = {};
    if (T.court === 1 || T.text[1] > 0 && ['suez', 'budapest', 'damascus'].includes(k)) s.sent = (s.sent || 0) + (T.court === 1 ? 0 : 1);
    { const l = ECHOES[k].filter(([i, o, id]) => T.court !== i && T.text[i] === o && !s.echoes.some(x => x.id === id) && !s.log.some(x => x[0] === id)); if (l.length) later(s, l[Math.floor(roll(s) * l.length)][2], k); }
    if (war) { c.war = 0; c.over = s.turn; gain(s, { peace: tune.war_peace }, 'truce', k); legit(s, 1, 'truce', k); tense(s, -1, 'truce', k); }
    else { c.level = 0; c.state = 'solved'; c.mission = null; gain(s, { peace: 3 }, 'solved', k); legit(s, 1, 'solved', k); tense(s, -1, 'solved', k); over9(s, k); }
    add('accord', { a, crisis: k, level: war ? undefined : 0, war: war ? 0 : undefined, solid: T.solid, good: 1 });
  }
  // an agreement holds less than it did; with nothing left it breaks, and the crisis is back
  function loosen(s, k, n, add, by, quiet) {
    const A = s.accords[k]; if (!A) return; A.solid -= n; const c = s.crises[k]; if (A.solid > 0) { if (add) add('break_hit', { m: by, topic: k, place: k, solid: A.solid, bad: 1 }); return; }
    delete s.accords[k]; if (s.phase !== 'world') s.plots = s.plots.filter(q => q.kind !== 'break' || q.crisis !== k); /* a plan against an agreement that is gone */ s.broken.push({ k, turn: s.turn, signed: A.turn }); s.echoes = s.echoes.filter(x => x.gone || x.of !== k); /* what was still to come of it never comes */ Object.assign(c, { state: 'open', level: tune.broken_level, fresh: 1, broke: 1, wait: 0, sure: true, rep: tune.broken_level, mission: null, war: undefined, over: undefined, mandate: 0 });
    s.drafts[k] = { crisis: k, ...firstText(s, k) }; if (s.phase !== 'world' && !s.draft) newDraft(s, k); s.tables[k] = { rest: 0, sat: 0, again: ((s.tables[k] || {}).again || 0) + 1 }; /* months of living with it have changed what each side cares about: new cards */ legit(s, -1, 'broken9', k); gain(s, { peace: -2 }, 'broken9', k); if (add) add('accord_broken', { m: by, crisis: k, level: c.level, bad: 1 });
  }
  const BACK9 = (k, side) => TABLES[k].backs[side][0];
  // the agreement a power goes for this month: the frailest one, by whoever backs the side that got least
  const quiet = s => !Object.values(s.crises).some(c => c.state === 'open' || c.war > 0); // nothing on fire anywhere
  function breakable(s) { const after = quiet(s) ? tune.quiet_after : tune.break_after, l = Object.keys(s.accords).filter(k => s.turn >= s.accords[k].turn + after); if (!l.length) return null; l.sort((x, y) => s.accords[x].solid - s.accords[y].solid || s.accords[x].turn - s.accords[y].turn); const k = l[Math.floor(roll(s) * Math.min(2, l.length))]; return [k, BACK9(k, s.accords[k].worst)]; }
  const canGuard = (s, k) => !!s.accords[k] && s.accords[k].solid < tune.solid_max && !Object.values(s.agents).some(g => g.job && g.job.ok !== false && g.job.task === 'guard' && g.job.to === k);

  // ---- an envoy who stays in a region runs it alone
  const repIn = (s, r) => s.reps[r] && s.agents[s.reps[r]] ? s.reps[r] : null, repHolds = (s, k) => !!repIn(s, region(k)) && s.crises[k].state === 'open' && s.crises[k].level <= tune.rep_hold;
  const repGuards = (s, q) => { const r = region(q.crisis), a = repIn(s, r); return a && s.plots.filter(x => x.kind === 'break' && region(x.crisis) === r)[0] === q ? a : null; };
  function unrep(s, a) { for (const r in s.reps) if (s.reps[r] === a) { delete s.reps[r]; delete s.offices[r]; } if (s.since9) delete s.since9[a]; s.agents[a].job = null; }
  const repPays = (s, k) => Math.round(needCost(s, k) * tune.rep_half);
  function stewards(s, held, add) {
    for (const r in s.reps) {
      const a = s.reps[r]; if (!s.agents[a] || s.agents[a].at !== s.offices[r] || s.agents[a].dead) continue; for (const k of open(s)) if (region(k) === r && s.crises[k].level <= tune.rep_hold) held[k] = true;
      // the longer they live there, the more they are worth: agreements get firmer, and they write to you
      { s.since9 = s.since9 || {}; if (!s.since9[a]) s.since9[a] = s.turn; const n = s.turn - s.since9[a]; if (n && n % tune.rep_firm === 0) { gain(s, { common: 1 }, 'office'); const w = Object.keys(s.accords).filter(k => region(k) === r && s.accords[k].solid < tune.solid_max).sort((x, y) => s.accords[x].solid - s.accords[y].solid)[0]; if (w) { s.accords[w].solid++; note(s, w, { key: 'guarded' }); add('rep_firm', { a, crisis: w, good: 1 }); } } if (n % 2 === 0) { const w = s.wires9 = s.wires9 || [], i = w.filter(x => x[2] === r).length; if (i < 5) w.push([s.turn, a, r, i, s.offices[r]]); } }
      const k = needs(s).find(x => region(NEEDS[x].at) === r && s.budget - repPays(s, x) >= tune.rep_keeps); if (!k) continue; s.budget -= repPays(s, k); s.needs[k].state = 'done'; apply(s, NEEDS[k].give, 'need', k); { const b = payer(s, k); if (b) owe(s, b); } for (const x of NEEDS[k].thanks) { past(s, x, 'thanks'); remember(s, x, 'thanks', tune.thanks, 2); } add('rep_answers', { a, need: k, place: NEEDS[k].at, good: 1 });
    }
  }
  // a request answered with a cheque, and nobody travels
  const chequeCost = (s, k) => needCost(s, k) + tune.cheque_more;
  function cheque(s, k) { if (s.phase !== 'plan' || !set(s, 'unicef') || !s.needs[k] || s.needs[k].state !== 'open' || s.budget - committed(s) < chequeCost(s, k)) return false; s.budget -= chequeCost(s, k); s.needs[k].state = 'done'; for (const x in s.agents) { const j = s.agents[x].job; if (j && j.task === 'answer' && j.to === NEEDS[k].at) s.agents[x].job = null; } apply(s, NEEDS[k].give, 'need', k); return true; }

  // ---- what two of the agencies let you do, now and then
  const verbLeft = (s, k) => Math.max(0, ((s.verb || {})[k] || -99) + tune.verb_rest - s.turn), used9 = (s, k) => { s.verb = { ...(s.verb || {}), [k]: s.turn }; };
  const canBlue = (s, k) => set(s, 'unef') && s.crises[k] && s.crises[k].state === 'open' && !s.crises[k].mission && !verbLeft(s, 'unef') && s.budget - committed(s) >= cost('keepers');
  function sendBlue(s, k) { if (s.phase !== 'plan' || !canBlue(s, k)) return false; s.budget -= cost('keepers'); s.crises[k].mission = { kind: 'keepers', str: strength(s, k, 'keepers'), turns: 0 }; s.crises[k].prep = 0; s.troops = 0; used9(s, 'unef'); note(s, k, { key: 'blue9' }); look(s); return true; }
  const canAir = (s, q) => set(s, 'radio') && q && q.kind !== 'help' && !verbLeft(s, 'radio');
  function onAir(s, i) { const q = s.plots[i]; if (s.phase !== 'plan' || !canAir(s, q)) return false; s.plots.splice(i, 1); rel(s, q.who, -1); gain(s, { common: tune.plot_stopped }, 'stopped', q.who); used9(s, 'radio'); return true; }

  // ---- the notebook: one entry a month, about what weighed most
  function notebook(s) {
    const t = s.turn - 1, R = s.report || [], got = k => R.find(x => x.key === k), used = (s.notes10 || []).map(x => x[1].slice(0, 2).join()), g = (s.gone || []).find(x => x.turn === t);
    const pick = (k, a) => { for (let i = 0; i < 9; i++) if (!used.includes([k, i].join()) && i < (NOTES[k] || 1)) return [k, i, a]; return null; };
    const A = got('accord'), sold = A && A.crisis === 'budapest' && s.accords.budapest && s.accords.budapest.take && s.accords.budapest.sold;
    return (g && pick(g.how === 'died' ? 'died' : 'gone', g.a)) || (got('lost') && pick('war')) || (s.pact && s.pact.done === t && ['pact', s.pact.k]) || (got('accord_broken') && pick('broken')) || (sold && pick('sold')) || (A && !used.includes('accord,' + A.crisis) && ['accord', A.crisis]) || (s.history.some(x => x.turn === t && x.vetoes && x.vetoes.length) && pick('veto')) || (got('opened') && pick('stay', got('opened').a)) || (got('table_left') && pick('left')) || (s.history.some(x => x.turn === t && x.floor) && pick(`amend${s.history.find(x => x.turn === t && x.floor).floor[1]}`)) || (s.history.some(x => x.turn === t && x.pass) && pick('passed')) || (got('missed') && pick('missed')) || (got('answered') && pick('helped')) || (got('rise') && pick('worse')) || pick('quiet');
  }
  const NOTES = { amend1: 2, amend0: 2, broken: 2, war: 2, left: 2, veto: 2, passed: 2, missed: 2, helped: 2, worse: 2, quiet: 5, accord: 9 };

  // ---- what you signed, and some of what you answered, comes back
  function later(s, id, of) { s.echoes.push({ id, of, from: s.turn, at: s.turn + tune.echo_from + Math.floor(roll(s) * tune.echo_span) }); }
  function comesBack(s) {
    const l = s.echoes.filter(x => !x.gone && x.at <= s.turn && (!x.id.startsWith('q_') || s.agents[whose(x.id)] || x.id === 'q_sandvik_1') && (!DILEMMAS[x.id][0].concat(DILEMMAS[x.id][1]).some(z => z[0] === 'solid') || s.accords[x.of])); if (!l.length) return null;
    l[0].gone = 1; s.echo = l[0]; return l[0].id;
  }

  // what was still on its way when the last month ended: other people will answer it
  function tooLate(s) { return s.echoes.filter(x => !x.gone && (!whose(x.id) || s.agents[whose(x.id)] || x.id === 'q_sandvik_1') && (!TABLES[x.of] || s.accords[x.of])).sort((a, b) => !!whose(a.id) - !!whose(b.id) || a.at - b.at).slice(0, tune.late_post); }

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
    s.vote.amend = amendment(s); if (s.vote.amend) (s.floor9 = s.floor9 || []).push({ turn: s.turn, k, m: s.vote.amend.m });
    return true;
  }
  // --- an amendment: from tune.amend_from on, once in each meeting, a member asks for one line to be changed before the vote.
  // Nothing is given away: the new text does less, or somebody else moves off
  const LINE9 = { cease: { peace: 1 }, condemn: { justice: 1, rights: 1 }, now: { justice: 2 }, phased: { justice: 1 }, takeover: { justice: -1 } };
  function brings(d) { const g = {}, add = o => { for (const p in o || {}) g[p] = (g[p] || 0) + o[p]; }; for (const sl of SLOTS) add(sl === 'extra' ? d.extra !== 'none' && CRISES[d.crisis].gain[d.extra] : LINE9[d[sl]]); return g; }
  const heavy = d => falls(d) * 3 + Object.values(brings(d)).reduce((n, x) => n + x, 0) + { none: 0, observers: 1, keepers: 2, takeover: 3 }[d.force];
  const tell = (s, v) => { const c = count(v), y = c.y + (sgHome(s) ? s.seats.filter(m => v[m].v === 'u' && !isP5(m)).length : 0); return { y, v: c.v, ok: y >= tune.votes_needed && !c.v }; }; // as the player reads it
  function amendment(s) {
    const d = s.vote.draft, k = d.crisis, before = s.floor9 || []; if (s.turn < tune.amend_from || before.some(x => x.turn === s.turn)) return null;
    const now = votes(s, d), c0 = count(now), out = [];
    for (const m of s.seats) {
      if (now[m].n > 0 || before.slice(-2).some(x => x.m === m)) continue; const own9 = sum(raw(s, m, d));
      for (const slot of SLOTS) if (!bound(s, k, slot)) for (const to of OPTIONS[slot]) {
        if (to === d[slot] || closedLine(s, to) || slot === 'force' && cost(to) > s.budget) continue; const t = { ...d, [slot]: to }, g = sum(raw(s, m, t)) - own9; if (g <= 0 || now[m].n + g + tune.amend_step < (isP5(m) ? 0 : 1)) continue;
        const v = votes(s, t), lost = s.seats.some(q => q !== m && now[q].v === 'y' && v[q].v !== 'y'); if (count(v).v > c0.v || heavy(t) >= heavy(d) && !lost) continue;
        // neither answer may be a trap: if the text would have passed, it still can; and saying yes has to be of some use
        const l = s.lobby[m] = s.lobby[m] || [], ask = (x, n) => { l.push(['floor', n, null, k]); const c = tell(s, votes(s, x)); l.pop(); return c; }, yes9 = ask(t, tune.amend_step), no9 = ask(d, -tune.amend_step), was = tell(s, now);
        if (was.ok && !yes9.ok && !no9.ok || no9.ok && !yes9.ok || yes9.ok === no9.ok && !(yes9.v < no9.v || yes9.y > no9.y)) continue;
        out.push({ m, slot, from: d[slot], to, w: { v: 4, n: 2, u: 1 }[now[m].v] + roll(s) * 3 });
      }
    }
    return out.sort((x, y) => y.w - x.w)[0] || null;
  }
  const motion = s => s.vote && s.vote.amend && s.vote.amend.a === undefined && !s.vote.done ? s.vote.amend : null;
  // how everybody would vote with one answer or the other
  function amended(s, a) { const q = s.vote.amend, d = s.vote.draft, k = d.crisis, l = s.lobby[q.m] = s.lobby[q.m] || []; l.push([a ? 'floor' : 'floored', a ? tune.amend_step : -tune.amend_step, null, k]); const v = votes(s, a ? { ...d, [q.slot]: q.to } : d); l.pop(); return v; }
  function amend(s, a) {
    const q = motion(s); if (!q || s.phase !== 'council' || a !== 0 && a !== 1) return false; const d = s.vote.draft; q.a = a; if (a) d[q.slot] = q.to; s.floor9[s.floor9.length - 1].a = a;
    (s.lobby[q.m] = s.lobby[q.m] || []).push([a ? 'floor' : 'floored', a ? tune.amend_step : -tune.amend_step, null, d.crisis]); return true;
  }
  // the seats where a favour can be called in now: only if, with the favours you hold, the text could still pass
  function offers(s) {
    const V = s.vote; if (!V || V.done || s.phase !== 'council' || motion(s)) return [];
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
    if (motion(s)) amend(s, 0);
    const d = s.vote.draft, v = d ? votes(s, d) : backing(s), res = {}, home = sgHome(s);
    for (const m of s.seats) res[m] = v[m].v !== 'u' ? v[m].v : isP5(m) ? 'a' : home || d && roll(s) < 0.5 ? 'y' : 'a';
    const yes = s.seats.filter(m => res[m] === 'y').length, vetoes = s.seats.filter(m => res[m] === 'v');
    s.vote.res = res; s.vote.yes = yes; s.vote.vetoes = vetoes; s.vote.done = true; for (const m of s.vote.called || []) if (isP5(m)) { if (s.turn >= tune.turns) rel(s, m, -tune.favour_price); else (s.bills = s.bills || []).push(m); } s.vote.pass = yes >= tune.votes_needed && !vetoes.length; s.vote.out = [];
    if (s.vote.term) { s.term = { pass: s.vote.pass, yes, vetoes: vetoes.slice() }; return s.vote; }
    for (const m of vetoes) past(s, m, 'vetoed');
    if (s.vote.pass) { enact(s, d, 1); if (yes >= 9) { gain(s, { common: 2 }, 'united', d.crisis); s.vote.out.push(['united']); } }
    else { if (!(vetoes.length && set(s, 'ilc'))) legit(s, -1, vetoes.length ? 'vetoed' : 'short', d.crisis); s.vote.out.push([vetoes.length ? 'vetoed' : 'short']); }
    s.history.push({ turn: s.turn, crisis: d.crisis, pass: s.vote.pass, yes, vetoes: vetoes.slice(), res: { ...res }, floor: s.vote.amend ? [s.vote.amend.m, s.vote.amend.a] : undefined });
    { const q = s.vote.amend, id = q && (q.a ? s.vote.pass && `f_${q.slot}` : 'f_no'); if (id && s.turn + tune.echo_from < tune.turns && !s.echoes.some(x => x.id === id)) later(s, id, 'floor'); } // the line that was changed, or was not, comes back as a letter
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
    if (n) { n = Math.min(n, Math.max(0, c.level - tune.text_floor)); c.level = Math.max(0, c.level - n); out.push(n ? ['falls', n] : ['least9']); } else out.push(['words']);
    c.fresh = tune.truce; c.broke = 0; c.wait = 0;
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
    if (s.turn === tune.missile_at) tense(s, Math.min(tune.missile_tension, tune.tension_max - 1 - s.tension), 'missile');
    s.news = spawn(s); s.phase = 'brief'; s.asks = Object.keys(NEEDS).filter(k => (s.when && s.when[k] !== undefined ? s.when[k] : NEEDS[k].from) === s.turn); for (const k of s.asks) s.needs[k] = { left: NEEDS[k].months + (set(s, 'fao') ? tune.ag_wait : 0), state: 'open' };
    for (const k of open(s)) if (!s.drafts[k]) s.drafts[k] = { crisis: k, ...firstText(s, k) }; // a voted text starts again
    const o = open(s), same = s.draft && o.includes(s.draft.crisis);
    if (voted || !same) { const k = o.slice().sort((x, y) => s.crises[y].level - s.crises[x].level)[0]; if (k) newDraft(s, k); else s.draft = null; }
    for (const k in s.before || {}) { const c = s.crises[k], d = c.level - s.before[k]; if (d && c && c.state === 'open') (s.moves = s.moves || []).push([k, d > 0 ? 'grew' : 'eased', c.level, s.turn]); }
    fade(s); s.swing = swing(s); s.dilemma = s.fell ? 'fallen' : lastCall(s) || ((s.bills || []).length ? 'bill_' + s.bills[0] : null) || bigLetter(s) || (pactAsk(s) ? null : comesBack(s) || turn(s) || fromOwn(s) || letter(s)); // one question a month: the choice of a treaty waits for a month with no letter
    if (s.turn >= tune.turns) for (const m of (s.bills || []).splice(s.dilemma === 'bill_' + (s.bills || [])[0] ? 1 : 0)) rel(s, m, -tune.favour_price);
    s.notes = ['seats'].filter(k => WHEN[k] === s.turn).concat(s.turn >= tune.turns ? ['last'] : []);
    if (voted) for (const x of s.history) if (x.turn === s.turn - 1 && x.pass && s.crises[x.crisis]) s.crises[x.crisis].mandate = 1;
    { const w = notebook(s); if (w) (s.notes10 = s.notes10 || []).push([s.turn - 1, w]); } s.table = null; s.tabs = {}; for (const r in s.reps) { const a = s.reps[r]; if (!s.agents[a] || s.agents[a].out) { if (!s.agents[a]) { delete s.reps[r]; delete s.offices[r]; } } else s.agents[a].job = { to: s.agents[a].at, from: s.agents[a].at, task: 'rep', crisis: null, far: false }; }
    s.phase = 'plan';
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
    laika: [14, 14, [['rights', 1], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['legit', -1]]],
    rapacki: [13, 15, [['tension', -1], ['rel', 'US', -1]], [['rel', 'US', 1], ['peace', -1]]],
    fund: [15, 15, [['common', 2], ['rel', 'US', -1]], [['rel', 'US', 1], ['common', -1]]],
    satellite: [13, 14, [['common', 2], ['rel', 'US', -1]], [['rel', 'SU', 1], ['rel', 'US', -1], ['tension', -1]]],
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
  const whose = k => k && (k.startsWith('p_') || k.startsWith('m_')) ? k.slice(2) : k && k.startsWith('q_') ? k.slice(2, -2) : null, posts = s => s.log.some(x => x[0].startsWith('m_') || x[0] === 'p_sandvik') || !!(s.gone || []).length, best = s => Object.keys(s.agents).filter(a => s.agents[a].lvl > 1 && LETTERS['m_' + a]).sort((a, b) => s.agents[b].lvl - s.agents[a].lvl || s.agents[b].xp - s.agents[a].xp)[0];
  for (const k in LETTERS) DILEMMAS[k] = LETTERS[k].slice(2); Object.assign(DILEMMAS, SECOND);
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
  // the second letter of each turning point, and of the four that come every year
  Object.assign(TURNS, {
    hot2_suez: [[['level', 'suez', -1], ['budget', -20]], [['justice', 2], ['rel', 'UK', -1]]],
    cool2_suez: [[['rel', 'FR', 1], ['justice', -1]], [['justice', 1], ['common', 1], ['rel', 'FR', -1]]],
    hot2_budapest: [[['level', 'budapest', -1], ['justice', -2]], [['rights', 2], ['rel', 'SU', -1]]],
    cool2_budapest: [[['rights', 2], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['rights', -1]]],
    hot2_algiers: [[['rights', 2], ['justice', 1], ['rel', 'FR', -1]], [['level', 'algiers', -1], ['justice', -2]]],
    cool2_algiers: [[['justice', 2], ['rel', 'FR', -1]], [['common', 2], ['budget', -10]]],
    hot2_nicosia: [[['rights', 3], ['rel', 'UK', -1]], [['level', 'nicosia', -1], ['legit', -1]]],
    cool2_nicosia: [[['common', 2], ['budget', -10]], [['legit', 1], ['common', -1]]],
    hot2_jakarta: [[['level', 'jakarta', -1], ['budget', -20]], [['rights', 1], ['common', 1]]],
    cool2_jakarta: [[['justice', 2], ['budget', -10]], [['common', 1], ['justice', -1]]],
    hot2_damascus: [[['level', 'damascus', -1], ['rel', 'US', -1]], [['rel', 'US', 1], ['justice', -1]]],
    cool2_damascus: [[['rights', 2], ['budget', -10]], [['peace', 2], ['legit', -1]]],
  });
  Object.assign(DILEMMAS, { money2: [[['budget', 30], ['rel', 'SU', 1], ['rights', -2]], [['rights', 1], ['rel', 'SU', -1]]], algiers2: [[['justice', 2], ['rel', 'FR', -1]], [['rel', 'FR', 1], ['justice', -1]]], hungary2: [[['rights', 2], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['justice', -2]]], canal2: [[['common', 2], ['rel', 'UK', -1]], [['rel', 'UK', 1], ['common', -1]]] });
  const TWIN = k => ({ money: 'money2', algiers: 'algiers2', hungary: 'hungary2', canal: 'canal2' })[k] || k.replace(/^(hot|cool)_/, '$12_');
  const fought = (s, k) => { const c = s.crises[k]; return !!c && (c.war > 0 || !!c.over || c.state === 'lost'); }; // was there ever a war there
  const other = (s, k) => { const o = TWIN(k), l = s.known || []; if (k === 'canal' && !fought(s, 'suez')) return k; return !l.includes(k) || !DILEMMAS[o] ? k : !l.includes(o) ? o : (s.seed + k.length + k.charCodeAt(1)) % 2 ? o : k; };
  // what comes back: the letters of ECHOES and ECHO_AFTER (data.js)
  Object.assign(DILEMMAS, {
    e_suez_stay: [[['solid', 'suez', 1], ['rel', 'UK', -1]], [['rel', 'UK', 1], ['justice', -2]]],
    e_suez_ship: [[['solid', 'suez', 1], ['budget', -10]], [['solid', 'suez', -1], ['common', 1]]],
    e_suez_toll: [[['budget', -15], ['solid', 'suez', 1]], [['justice', 1], ['solid', 'suez', -1]]],
    e_suez_bill: [[['rel', 'UK', -1], ['rel', 'FR', -1], ['justice', 1]], [['budget', -20], ['common', 1]]],
    e_suez_board: [[['solid', 'suez', 1], ['justice', -1]], [['justice', 2], ['solid', 'suez', -1]]],
    e_hu_silence: [[['rights', 2], ['solid', 'budapest', -1]], [['solid', 'budapest', 1], ['legit', -1]]],
    e_hu_trial: [[['rights', 1], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['rights', -2]]],
    e_hu_border: [[['budget', -15], ['rights', 2]], [['solid', 'budapest', -1]]],
    e_hu_tanks: [[['solid', 'budapest', 1], ['rel', 'SU', -1]], [['solid', 'budapest', -1], ['tension', -1]]],
    e_hu_strike: [[['rights', 2], ['solid', 'budapest', -1]], [['solid', 'budapest', 1], ['rights', -1]]],
    e_al_free: [[['solid', 'algiers', 1], ['rel', 'FR', -1]], [['rel', 'FR', 1], ['rights', -1]]],
    e_al_vote: [[['budget', -15], ['justice', 2]], [['solid', 'algiers', -1], ['rel', 'FR', 1]]],
    e_al_french: [[['justice', 1], ['solid', 'algiers', -1]], [['rel', 'FR', 1], ['justice', -1]]],
    e_al_name: [[['solid', 'algiers', 1], ['rel', 'FR', -1]], [['solid', 'algiers', -1], ['rel', 'FR', 1]]],
    e_cy_union: [[['solid', 'nicosia', 1], ['budget', -10]], [['solid', 'nicosia', -1], ['rights', 1]]],
    e_cy_bishop: [[['common', 2], ['rel', 'UK', -1]], [['rel', 'UK', 1], ['solid', 'nicosia', -1]]],
    e_cy_wall: [[['budget', -10], ['rights', 2]], [['solid', 'nicosia', 1], ['rights', -1]]],
    e_cy_flag: [[['common', 2], ['budget', -5]], [['solid', 'nicosia', 1]]],
    e_sy_border: [[['solid', 'damascus', 1], ['rel', 'US', -1]], [['rel', 'US', 1], ['justice', -1]]],
    e_sy_guns: [[['justice', 1], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['tension', 1]]],
    e_sy_polls: [[['justice', 1], ['rel', 'US', -1]], [['solid', 'damascus', 1], ['justice', -1]]],
    e_ng_ships: [[['budget', -15], ['rights', 2]], [['rights', -1], ['common', 1]]],
    e_ng_papua: [[['justice', 2], ['solid', 'jakarta', -1]], [['solid', 'jakarta', 1], ['justice', -1]]],
    e_ng_flag: [[['solid', 'jakarta', 1], ['budget', -5]], [['common', 1]]],
    e_l_witness: [[['rights', 2], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['rights', -1]]],
    e_l_leak: [[['legit', -1], ['justice', 1]], [['legit', -2], ['rel', 'SU', 1]]],
    e_l_book: [[['legit', 1], ['rel', 'SU', -1]], [['rel', 'SU', 1], ['rights', -1]]],
    e_l_returned: [[['rights', 1], ['rel', 'SU', -1]], [['legit', -1]]],
    e_l_togo: [[['justice', 2], ['rel', 'FR', -1]], [['legit', -1]]],
    e_l_helmets: [[['budget', -15], ['peace', 1]], [['legit', -1]]],
    e_l_film: [[['legit', 1], ['budget', -10]], [['legit', -1], ['budget', 10]]],
    e_l_palace: [[['justice', 1], ['budget', -10]], [['legit', -1]]],
  });
  for (const m of ['US', 'SU', 'UK', 'FR', 'CN']) Object.defineProperty(DILEMMAS, 'bill_' + m, { enumerable: true, get: () => [[['budget', -tune.favour_bill]], [['rel', m, -tune.favour_price]]] });
  // each of the two great choices sends one letter: what it costs somebody, or a chance to go back on it
  Object.assign(DILEMMAS, {
    phone: [[['tension', -3], ['rel', 'US', -1], ['rel', 'SU', -1]], [['tension', -2], ['justice', 2], ['rights', -2]]], e_phone: [[['rights', 3], ['legit', -1]], [['justice', 1], ['rights', -1]]], resign: [[['legit', 3], ['common', -2]], [['legit', 2], ['budget', -15]]],
    f_fight: [[['peace', 2], ['legit', -1]], [['rights', 1], ['common', 1]]], f_troops: [[['justice', 2], ['tension', 1]], [['common', 1]]], f_force: [[['rights', 2], ['budget', -10]], [['justice', 1]]],
    f_extra: [[['justice', 1], ['rights', 1], ['common', -1]], [['common', 2], ['justice', -1]]], f_no: [[['common', 2], ['legit', -1]], [['legit', 1], ['common', -1]]],
  });
  Object.assign(DILEMMAS, TURNS, { fallen: [[['justice', 2], ['tension', 1]], [['legit', 1]]] });
  const turning = k => k && TURNS[k] ? k.split('_')[1] : null; // the crisis a hard choice belongs to
  const bigLetter = s => { const k = (s.big || WHEN.dilemmas)[s.turn]; return k ? other(s, k) : k; };
  function turn(s) { const seen = k => s.log.some(x => x[0] === k || x[0] === TWIN(k)), w = wars(s).find(k => !seen('war_' + k)); if (w) return 'war_' + w; const o = open(s).sort((x, y) => s.crises[y].level - s.crises[x].level); const hot = o.find(k => s.crises[k].level >= 4 && !seen('hot_' + k)), cool = o.find(k => s.crises[k].level <= 1 && !seen('cool_' + k)); return hot ? other(s, 'hot_' + hot) : cool ? other(s, 'cool_' + cool) : null; }
  function letter(s) { const l = Object.keys(LETTERS).filter(k => LETTERS[k][0] <= s.turn && LETTERS[k][1] >= s.turn && !s.log.some(x => x[0] === k) && (!whose(k) || s.agents[whose(k)]) && (!k.startsWith('m_') || !posts(s) && k === 'm_' + best(s)) && (k !== 'p_sandvik' || !posts(s))), a = roll(s), b = roll(s), one = l.find(k => LETTERS[k][0] === LETTERS[k][1]); return !l.length || a >= tune.dilemma_chance ? null : one || pickLetter(unread(s, l), b); }
  const unread = (s, l) => { const n = l.filter(k => !(s.known || []).includes(k)); return n.length ? n : l; }; // a letter that no other game has shown goes first
  // more than a third of them come from your own people, while they have something to say
  function pickLetter(l, b) { const own = l.filter(whose), rest = l.filter(k => !whose(k)), from = own.length && (b < 0.38 || !rest.length) ? own : rest, c = from === own ? (rest.length ? b / 0.38 : b) : own.length ? (b - 0.38) / 0.62 : b; return from[Math.min(from.length - 1, Math.floor(c * from.length))]; }
  const payable = (s, i) => !(s.dilemma || '').startsWith('bill_') || i > 0 || s.budget >= tune.favour_bill; // a power that dropped a veto is paid, or it is offended
  // some months the letter comes from one of your five, who has something to say or tells you how it ended
  // two nights that come once at the most: when the war is very near, and when nobody listens any more
  const lastCall = s => [['phone', s.tension >= tune.night_from], ['resign', s.legit <= tune.resign_from]].filter(([k, on]) => on && s.turn > 1 && !s.log.some(x => x[0] === k)).map(x => x[0])[0] || null;
  function fromOwn(s) {
    if (s.turn < tune.own_from) return null; const x = s.echoes.find(q => !q.gone && q.at <= s.turn && q.id.startsWith('q_') && (s.agents[whose(q.id)] || q.id === 'q_sandvik_1')); if (x) { x.gone = 1; s.echo = x; return x.id; }
    if (s.turn - (s.ownAt || 0) < tune.own_every) return null; const l = Object.keys(LETTERS).filter(k => k.startsWith('p_') && LETTERS[k][0] <= s.turn && LETTERS[k][1] >= s.turn && s.agents[whose(k)] && !s.log.some(q => q[0] === k) && (k !== 'p_sandvik' || !posts(s))); if (!l.length) return null; s.ownAt = s.turn; const u = unread(s, l); return u[Math.floor(roll(s) * u.length)];
  }
  function choose(s, i) {
    if (!s.dilemma || !payable(s, i)) return; if (s.dilemma.startsWith('bill_')) s.bills.shift(); for (const [k, a, b] of DILEMMAS[s.dilemma][i]) { if (k === 'rel') rel(s, a, b); else if (k === 'level') { const c = s.crises[a]; if (c && c.state === 'open') { c.level = clamp(c.level + b, 1, 4); c.rep = clamp(c.rep + b, 0, 4); c.wait = 0; note(s, a, { key: 'choice', level: c.level }); } } else if (k === 'war') { const c = s.crises[a]; if (c && c.war > 1) { c.war += b; note(s, a, { key: 'choice' }); } } else if (k === 'xp') { const g = s.agents[a]; if (g) { g.xp += b; if (g.xp >= nextLevel(g)) { g.lvl++; g.pts++; g.fresh = 1; } } } else if (k === 'solid') { const A = s.accords[a]; if (A) { if (b > 0) A.solid = Math.min(tune.solid_max, A.solid + b); else loosen(s, a, -b, null, null, 1); } } else if (k === 'legit') legit(s, a, 'letter', s.dilemma); else if (k === 'leave') part(s, a, 'left'); else if (k === 'favours') a > 0 ? owe(s, b || 'latin', a) : spend(s, b || most(s)); else if (k === 'budget') s.budget = Math.max(0, s.budget + a); else if (k === 'tension') tense(s, a, 'letter', s.dilemma); else gain(s, { [k]: a }, 'letter', s.dilemma); }
    { const e = ECHO_AFTER[s.dilemma]; if (e && e[i]) later(s, e[i], s.dilemma); if (s.dilemma.startsWith('p_') && s.turn + tune.echo_from < tune.turns) later(s, `q_${s.dilemma.slice(2)}_${i}`, s.dilemma); if (s.echo && s.echo.id === s.dilemma) s.echo = null; }
    s.log.push([s.dilemma, i, s.turn]); s.dilemma = null; lose(s);
  }
  function verdict(s) { const p = PILLARS.map(k => s.pillars[k]), low = Math.min(...p), v = vow(s), oath = v && v.kept ? tune.oath_points : 0, term = s.term && s.term.pass ? tune.term_points : 0, total = p.reduce((a, b) => a + b, 0) + 2 * low + oath + term, earned = total >= tune.verdict_4 ? 4 : total >= tune.verdict_3 ? 3 : total >= tune.verdict_2 ? 2 : 1, wars = burning(s), rank = wars.length ? Math.min(earned, tune.verdict_war) : earned; return { total, low, oath, term, rank, held: rank < earned ? wars : null }; }
  // the wars that are still open
  function burning(s) { return Object.keys(s.crises).filter(k => s.crises[k].state === 'lost' && !s.crises[k].over || s.crises[k].war > 0); }
  // the last page of the report: one thing that worked, one that did not, and whoever comes after. All three happened in this game
  function lastPage(s) {
    const pick = l => l[(s.seed || 0) % l.length], good = Object.keys(s.accords).filter(k => LASTPAGE.good[k]); if (s.pact && s.pact.done) good.push('pact');
    const dead = (s.gone || []).find(x => x.how === 'died'), war = Object.keys(s.crises).find(k => s.crises[k].state === 'lost' || s.crises[k].over), torn = s.broken.filter(x => s.crises[x.k].state !== 'solved').pop() || s.broken[s.broken.length - 1], late = Object.keys(s.needs).filter(k => s.needs[k].state === 'missed').pop(), veto = s.history.filter(x => !x.pass && (x.vetoes || []).length).pop();
    const bad = dead ? ['died', dead.a] : war ? ['war', war] : torn ? [s.crises[torn.k].state === 'solved' ? 'mended' : 'broken', torn.k] : late ? ['missed', NEEDS[late].at] : veto ? ['veto', veto.crisis] : ['none', null];
    return [['good', good.length ? pick(good) : 'none', null], ['bad', ...bad], ['next', s.term && s.term.pass ? 'stay' : 'leave', null]];
  }
  const lastWorth = (s, n, i) => { const [a, b] = lastPage(s)[n]; return [[LASTPAGE[a][b][i], tune.last_worth]]; }, unwritten = s => s.phase === 'done' && !s.over && (s.last9 || []).length < 3;
  function writeLast(s, i) { if (!unwritten(s) || i !== 0 && i !== 1) return false; const l = s.last9 = s.last9 || [], n = l.length, [a, b, x] = lastPage(s)[n]; gain(s, Object.fromEntries(lastWorth(s, n, i)), 'last9'); l.push([a, b, x, i]); return true; }
  // the goals reached by a term that got to its last month
  const REACHED = {
    oath: (s, v) => v.oath > 0, hall: s => s.history.some(x => x.asm), whole: s => !s.hurts, word: s => !!s.word && s.word.yes >= tune.goal_word && !s.word.no, poles: s => s.rel.US >= 2 && s.rel.SU >= 2, calm: s => s.tension <= tune.goal_calm,
    agencies: s => Object.keys(s.ag.done).length >= tune.goal_agencies, clean: s => !Object.values(s.crises).some(c => c.state === 'lost'), again: s => !!s.term && !!s.term.pass, even: s => PILLARS.every(k => s.pillars[k] >= tune.goal_even),
    all: s => Object.values(s.crises).every(c => c.state === 'solved'), harsh: (s, v) => s.hard > 0 && v.rank === 4,
  };
  // how each goal stands in the game being played: [on, lost for this term, what there is, what is needed]
  const goalsNow = s => { const v = vow(s) || {}, C = Object.values(s.crises), w = s.word || {}, low = PILLARS.slice().sort((a, b) => s.pillars[a] - s.pillars[b])[0]; return {
    oath: [!!v.kept, !!v.lost], clean: [false, C.some(c => c.state === 'lost')], calm: [s.tension <= tune.goal_calm, false, s.tension], again: [!!s.term && !!s.term.pass, !!s.term && !s.term.pass], word: [(w.yes || 0) >= tune.goal_word && !w.no, !!w.no, w.yes || 0, tune.goal_word],
    whole: [false, !!s.hurts], hall: [s.history.some(x => x.asm), false], agencies: [Object.keys(s.ag.done).length >= tune.goal_agencies, false, Object.keys(s.ag.done).length, tune.goal_agencies], all: [C.filter(c => c.state === 'solved').length === Object.keys(CRISES).length, false, C.filter(c => c.state === 'solved').length, Object.keys(CRISES).length],
    poles: [s.rel.US >= 2 && s.rel.SU >= 2, false, s.rel.US, s.rel.SU], even: [s.pillars[low] >= tune.goal_even, false, low, s.pillars[low]], harsh: [false, s.hard <= 0] }; };
  function goals(s) { if (s.over) return []; const v = verdict(s); return GOALS.filter(k => REACHED[k](s, v)); }
  const lossOf = (s, q, i) => s.table.court === i || s.table.text[i] === null ? -9 : -s.tables[s.table.k].w[q][i] * cell(s, q, i, s.table.text[i]);
  return { act, ripe9, repIn, readies, fought, lastPage, lastWorth, unwritten, writeLast, pactFull, pactOpen, pactAsk, pactSigned, pactConds, pactWorth, pactPick, recent: raw9, closedLine, lossOf, missing, barred, signers, tableAt, tableFor, sitDown, rounds, asks9, worth9, patient, handOf, repliesOf, openAt, put9, play9, write9, toll9, topOf, pile, fits, payable9, redAt, grip9, short9, uneven, full9, canBack, back9, strain, canPush9, more9, offerOf, deal9, talk9, agreed, court9, pause, sign, giveUp, unrep, repHolds, repGuards, canGuard, cheque, chequeCost, canBlue, sendBlue, canAir, onAir, takes, solidNow, verbLeft, needs9, twin, rival, payer, payable, canStay, stayCost, pledge, blocAt, blocOf, hire, mortal, urgentOdds, canCall, callUrgent, signs, begins, eased, presses, warCost, brink, atWar, wars, goals, goalsNow, reports, set, stepAt, agNeeds, agLow, agState, agOpen, agCost, agMonths, fund, cap, hotAt, talked, turning, offer, bound, whose, create, votes, count, compare, tasks, far, km, assign, recall, setClause, newDraft, odds, strength, cost, falls, endTurn, payPromise, favour, offers, motion, amended, amend, brings, openVote, nextItem, standing, backing, table, assembly, floor, officeAt, region, asmRest, hall, worth, talksFor, canTalk, guess, nations, swear, vow, against, plotEffect, order, reinforce, withdraw, helper, might, force9, morePrice, canMore, next, choose, verdict, burning, tooLate, open, sgHome, isP5, DILEMMAS, lose, session, nextVote, danger, covered, waits, stakes, keepUp, left, due, warmer, mood, chance, learn, nextLevel, resting, prepares, raises, has, knows, whips, relink, preview, wish, about, told, feel, needs, needAt, gives, boosted, price, committed, ledger, swayed, armsAt, armsHeld };
})();
if (typeof module !== 'undefined') module.exports = Sim;
