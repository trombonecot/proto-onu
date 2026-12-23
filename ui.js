'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The interface over the map: it draws the state and turns clicks into act(name, value).
const UI = (() => {
  const $ = id => document.getElementById(id), T = TEXT, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const last = {}; const put = (id, html) => { if (last[id] !== html) { $(id).innerHTML = article(html); last[id] = html; } };
  // three countries take "the" in a sentence, and none in a label or a list: "The Soviet Union votes no", but "Harlan Whitlock, United States"
  const THE = '(United States|Soviet Union|Philippines)', NOVERB = '(?!(?:warmer|colder|warm|cold|cool|neutral|friendly|hostile)\\b)', STARTS = new RegExp(`(^|>|\u201c|[.!?] )${THE} (?=${NOVERB}[a-z])`, 'g'), INSIDE = new RegExp(`\\b([a-z]+) ${THE}\\b`, 'g');
  const article = h => h.replace(STARTS, '$1The $2 ').replace(INSIDE, (x, w, c) => w === 'the' ? x : `${w} the ${c}`);
  let zoom = 1, ver = -1; const labels = {};
  const btn = (act, val, html, cls = '', more = '') => `<button class="${cls}" data-act="${act}" data-val="${esc(val)}" ${more}>${html}</button>`;
  const HEAD = '<svg class="face" viewBox="0 0 62 76" aria-hidden="true"><rect width="62" height="76" fill="#141d2a"/><path d="M6 76c1-15 9-20 18-23l1-6c-5-4-7-10-7-17 0-11 5-18 14-18s13 7 13 17c0 7-2 14-7 18l1 6c9 3 16 8 17 23z" fill="#cbbf9f"/><path d="M28 54l4 5 4-5 2 22H26z" fill="#141d2a"/></svg>';
  // two sizes of the same photograph: portrait for the talk and the files, face (closer) for everything small
  const img = src => src ? `<img class="face" src="${src}" alt="">` : HEAD, portrait = (k, mood) => img((mood && CARES[`${k}_${mood}`]) || CARES[k]), face = (k, mood) => img((mood && CARES[`${k}_${mood}s`]) || CARES[`${k}_os`] || CARES[k]);
  const pct = p => Math.round(p * 100), chanceOf = (s, a, p, t) => { const n = pct(Sim.chance(s, a, p, t).p); return `<small class="pc ${n >= 70 ? 'hi' : n < 50 ? 'lo' : ''}" data-tip="odds:${a}:${p}:${t}">${T.file.chance(n)}</small>`; };
  const points = n => `<span class="sk">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'o' : ''}"></i>`).join('')}</span>`;
  const whyOdds = c => c.why.map(([k, v], i) => i ? T.luck[k] : `${T.skills[k]} ${v}`).join(', ');
  // hurt last month: out until the next one
  const hurt = (s, a) => Sim.resting(s, a) || (s.phase === 'council' && !!s.agents[a].out), backIn = s => (T.dates[s.turn] || T.dates[s.turn - 1]).split(' ')[0];
  const roster = s => Object.keys(s.agents);
  // the first month's advice names people you really have: a talker near Paris, somebody for Budapest
  function guides(s) { const near = (p, k, not) => roster(s).filter(a => a !== not && !Sim.far(s, a, p)).sort((x, y) => s.agents[y].sk[k] - s.agents[x].sk[k])[0], a = near('paris', 'talk') || roster(s)[0]; return [a, near('budapest', 'mediate', a) || roster(s).find(x => x !== a)]; }
  const pips = (n, maybe) => `<span class="pips">${[1, 2, 3, 4, 5].map(i => `<i class="${i <= n ? 'o' : i <= maybe ? 'q' : ''}"></i>`).join('')}</span>`;
  const seen = (st, k) => (st.show || st.sim.crises)[k];
  const levelOf = c => c.sure ? [c.level, c.level] : [Math.max(1, c.rep), Math.min(4, c.rep + 1)];
  const levelText = c => { const [a, b] = levelOf(c); return a === b ? T.level(a) : T.between(a, b); };
  const clause = (slot, o, k) => (slot === 'troops' && o === 'none' ? T.clause.t_none : slot === 'force' && o === 'none' ? T.clause.f_none : slot === 'extra' && o === 'none' ? T.clause.e_none : T.clause[o])(k);
  const shortName = a => T.agents[a].n.split(' ').pop(), member = m => T.members[m], seatName = m => T.short[m] || member(m);
  const doing = g => { const j = g.job; return j.far ? T.doing.travel : `${T.doing[j.task]}${j.crisis ? `: ${T.topic[j.crisis]}` : ''}`; };
  // what an agent can choose at a place, talks tied to a resolution: 'task' or 'task:crisis'
  const talking = st => !!(st.sel && st.place) && Sim.tasks(st.sim, st.sel, st.place).includes('negotiate');
  const topic = st => { const o = Sim.open(st.sim); return o.includes(st.about) ? st.about : st.sim.draft ? st.sim.draft.crisis : o[0]; };
  // a talk is about one matter at a time: the text on one crisis, a trade, a call for help from that country, or how you get on
  const matters = st => { const s = st.sim, m = PLACES[st.place][2], o = Sim.open(s); return o.map(k => 'text:' + k).concat(o.filter(k => Sim.offer(s, m, k)).map(k => 'trade:' + k), Sim.needAt(s, st.place) ? ['answer:'] : [], ['bond:']); };
  const inMatter = st => { const k = topic(st), t = Sim.tasks(st.sim, st.sel, st.place), M = st.matter; return (M === 'text' ? ['negotiate', 'promise', 'press'].filter(x => t.includes(x)).map(x => `${x}:${k}`) : M === 'trade' ? [`trade:${k}`] : M === 'answer' ? ['answer'] : M === 'bond' ? ['court'] : matters(st).map(x => 'matter:' + x)).concat(M ? ['matter:'] : []); };
  // is that choice on the screen and open to click?
  const pickable = (st, q) => { const [t, v] = q.split(/:(.*)/), b = [...document.querySelectorAll(`.talk [data-act="${t === 'matter' ? 'matter' : 'task'}"]`)].find(x => x.dataset.val === (t === 'matter' ? v : q)); return !!b && !b.disabled; };
  const choices = st => st.arguing && talking(st) ? APPEALS.map(x => `negotiate:${topic(st)}:${x}`).concat('back') : talking(st) ? inMatter(st) : Sim.tasks(st.sim, st.sel, st.place).flatMap(t => t === 'votes' ? Sim.open(st.sim).map(k => 'votes:' + k) : Sim.about(t) ? [`${t}:${topic(st)}`] : [t]);
  const crisisName = k => T.places[k];
  const why = (w, m) => { const [key, v, x, o] = w; return key === 'clause' ? null : (T.why[key] ? T.why[key](key === 'base' ? v : x) : key); };
  const signed = v => `<i class="${v > 0 ? 'up' : 'dn'}">${sg(v)}</i>`;
  const SEATC = { y: '#9cc79a', n: '#b9ac95', v: '#ef5a3c', u: '#f3cf86', a: '#b9ac95' };
  const VOTE_SIGN = { y: 'M4 8.500l3 3 5.500-6.500', u: 'M4 9.500c2-4 6 2 8-2', a: 'M5 8h6', n: 'M4 8h8', v: 'M4.500 4.500l7 7m0-7l-7 7' };
  function chair(v, big) { const w = big ? 30 : 24; return `<svg class="vs1" style="--c:${SEATC[v]}" width="${w}" height="${w}" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.500"/><path d="${VOTE_SIGN[v]}"/></svg>`; }
  function even(n, rx, ry) { // angles that leave the seats evenly spaced along the horseshoe
    const N = 240, A0 = Math.PI * 1.1, A1 = -Math.PI * 0.1, L = [0]; for (let i = 1; i <= N; i++) { const a = A0 + (A1 - A0) * i / N, b = A0 + (A1 - A0) * (i - 1) / N; L.push(L[i - 1] + Math.hypot(rx * (Math.cos(a) - Math.cos(b)), ry * (Math.sin(a) - Math.sin(b)))); }
    return Array.from({ length: n }, (_, k) => { const g = L[N] * k / (n - 1); let i = L.findIndex(v => v >= g - 1e-6); return A0 + (A1 - A0) * i / N; });
  }
  // the face of a delegation, with what it would vote around it: the sign says it too, for those who do not tell the colours apart
  const seatFace = (m, v) => `<span class="sf ${v}" style="--c:${SEATC[v]}">${face(m)}<svg viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="7.500"/><path d="${VOTE_SIGN[v]}"/></svg></span>`;
  function ring(seats, res, w, rx, ry, cy, sel) { const ang = even(seats.length, rx, ry); return seats.map((m, i) => { const a = ang[i], x = w / 2 + rx * Math.cos(a), y = cy - ry * Math.sin(a); return btn('seat', m, seatFace(m, res[m] || 'a') + `<span>${seatName(m)}</span>`, `se ${Sim.isP5(m) ? 'p5' : ''} ${sel === m ? 'sel' : ''}`, `data-tip="seat:${m}" style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px" aria-label="${member(m)}: ${T.status[res[m] || 'a']}"`); }).join(''); }

  // ---- the dials of the top bar
  const PILLAR_ICON = { peace: 'talks', rights: 'support', justice: 'rights', common: 'court' };
  // the threshold a pillar is growing towards: null when both precedents are within reach
  const nextStep = (s, p) => { const i = PRECEDENTS[p].findIndex((l, i) => s.pillars[p] < Sim.stepAt(p, i) && !l.some(k => Sim.set(s, k))); return i < 0 ? null : Sim.stepAt(p, i); };
  // the clock of the world: at the limit of tension it strikes midnight
  function midnight(v, max) {
    const a = -120 * (1 - v / max), pt = (d, r) => [24 + r * Math.sin(d * Math.PI / 180), 24 - r * Math.cos(d * Math.PI / 180)].map(x => x.toFixed(1)).join(' ');
    return `<svg class="dial clk" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="22"/>${a < -1 ? `<path class="gap" d="M24 24L${pt(a, 20)}A20 20 0 0 1 ${pt(0, 20)}Z"/>` : ''}${Array.from({ length: 12 }, (_, i) => `<path class="tick ${i === 0 || i > 7 ? 'r' : ''}" d="M${pt(i * 30, i % 3 ? 19.5 : 17.5)}L${pt(i * 30, 21.5)}"/>`).join('')}<path class="hh" d="M24 24L${pt(a / 12, 10.5)}"/><g class="mh" style="transform:rotate(${a.toFixed(1)}deg)"><path d="M24 27V6.500"/></g><circle class="hub" cx="24" cy="24" r="2"/></svg>`;
  }
  // the wreath of the United Nations: ten leaves, as many alight as people listen to you
  function wreath(n) {
    const leaf = (i, side) => { const t = (24 + i * 29) * Math.PI / 180, x = 24 + side * 17.5 * Math.sin(t), y = 25 + 17.5 * Math.cos(t), r = side * -(24 + i * 29 + 22); return `<ellipse class="${n > i * 2 + (side > 0 ? 1 : 0) ? 'o' : ''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="6.600" ry="3.100" transform="rotate(${r.toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; };
    return `<svg class="dial wre" viewBox="0 0 48 48" aria-hidden="true">${[0, 1, 2, 3, 4].map(i => leaf(i, -1) + leaf(i, 1)).join('')}<circle cx="24" cy="24" r="6.500"/><path d="M17.500 24h13M24 17.500c-4 4-4 9 0 13M24 17.500c4 4 4 9 0 13"/></svg>`;
  }
  const seals = n => `<svg class="dial sea" viewBox="0 0 48 48" aria-hidden="true">${[[14, 14], [34, 14], [14, 34], [34, 34]].map(([x, y], i) => `<circle class="${i < n ? 'o' : ''}" cx="${x}" cy="${y}" r="8"/><path class="${i < n ? 'o' : ''}" d="M${x - 3.5} ${y}l2.500 2.800 4.500-5.200"/>`).join('')}</svg>`;
  const medal = (s, p) => { const nx = nextStep(s, p), wait = Sim.precOpen(s).some(x => x[0] === p), f = wait || nx === null ? 1 : Math.min(1, s.pillars[p] / nx), L = 2 * Math.PI * 17; return `<button class="med ${wait ? 'wait' : ''}" data-act="prec" data-val="" data-tip="${p}"><span class="rg"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="17"/><circle class="f" cx="20" cy="20" r="17" stroke-dasharray="${(f * L).toFixed(1)} ${L.toFixed(1)}"/></svg>${ICON[PILLAR_ICON[p]]}</span><span><b>${s.pillars[p]}</b><em>${wait ? T.prec.now : T.pillars[p]}</em></span></button>`; };
  // ---- what the UN keeps for good
  function precedents(st) {
    const s = st.sim, P = T.prec, open = Sim.precOpen(s);
    const col = p => `<div class="pcol"><div class="phd"><i class="orb">${ICON[PILLAR_ICON[p]]}</i><div><h3>${T.pillars[p]}</h3><p>${s.pillars[p]}, ${(q => open.some(x => x[0] === p) ? P.now.toLowerCase() : q === null ? P.all : P.next(q))(nextStep(s, p))}</p></div></div>${PRECEDENTS[p].map((l, i) => { const can = open.some(x => x[0] === p && x[1] === i), got = l.find(k => Sim.set(s, k)); return `<div class="pst ${can ? 'can' : got ? 'got' : 'shut'}"><h4>${can ? P.choose : got ? P.set(T.dates[(s.precAt || {})[got] - 1] || '') : P.at(Sim.stepAt(p, i))}</h4>${l.map(k => { const [n, d, f] = P.of[k], on = got === k; return btn('precedent', k, `<b>${n}</b><em>${d}</em>${on || can ? `<small>${f}</small>` : ''}`, `pc1 ${on ? 'on' : got ? 'no' : ''}`, can ? '' : 'disabled'); }).join('')}</div>`; }).join('')}</div>`;
    return `<div class="sheet prec"><div class="ht"><div><h1>${P.title}</h1><p class="lead">${P.sub}</p></div>${btn('powers', '', T.powers.close, 'link')}</div><div class="pcols">${PILLARS.map(col).join('')}</div></div>`;
  }
  const net = s => Sim.ledger(s).net; // what the treasury gains or loses in a month
  // what may end the game soon: [text, numbers for it]
  function alarms(s) {
    const l = [], n = net(s), A = T.alarm; if (s.broke) l.push([A.broke, tune.broke_months - s.broke, P5.filter(m => s.held[m]).map(m => ({ US: 'the United States', SU: 'the Soviet Union' })[m] || member(m))]); else if (s.budget + n < 0) l.push([A.dry]);
    if (tune.tension_max - s.tension <= 2) l.push([A.war, tune.tension_max - s.tension]); if (s.legit <= 2) l.push([A.legit, s.legit]); return l;
  }
  function top(st) {
    const s = st.play && st.hud ? { ...st.sim, ...st.hud } : st.sim, rec = (k, pic, v, c = '') => `<div class="rec ${c}" data-tip="${k}">${pic}<div><span>${T[k]}</span><b>${v}</b></div></div>`;
    return `<div class="date">${T.dates[s.turn - 1]}<small>${T.turnOf(s.turn, tune.turns)}</small><span class="cal">${Array.from({ length: tune.turns }, (_, i) => `<i class="${(i + 1) % tune.vote_every ? '' : 'v'} ${i + 1 < s.turn ? 'past' : i + 1 === s.turn ? 'now' : ''}"></i>`).join('')}</span></div><div class="recs"><button class="rec money ${st.ledger ? 'on' : ''}" data-act="ledger" data-val="" data-tip="budget"><svg class="dial coi" viewBox="0 0 48 48" aria-hidden="true">${[33, 25, 17].map((y, i) => `<path class="${s.budget > [0, 30, 70][i] ? 'o' : ''}" d="M7 ${y}c0-8 34-8 34 0v6c0 8-34 8-34 0zM7 ${y}c0 8 34 8 34 0"/>`).join('')}</svg><div><span>${T.budget}</span><b>${T.million(s.budget)}${Sim.committed(s) ? ` <small>−${Sim.committed(s)}</small>` : ''}</b><em ${st.play ? 'hidden' : ''} class="${s.broke || s.budget + net(s) < 0 ? 'dn beat' : net(s) < 0 ? 'dn' : 'up'}">${s.broke ? T.alarm.brokeHud(tune.broke_months - s.broke) : s.budget + net(s) < 0 ? T.alarm.dryHud : T.ledger.month(net(s))}</em></div></button>${rec('legit', wreath(s.legit), T.ofTen(s.legit), s.legit <= 2 ? 'hot near' : '')}${rec('tension', midnight(s.tension, tune.tension_max), T.ofTen(s.tension, tune.tension_max), `hot ${tune.tension_max - s.tension <= 2 ? 'near' : ''}`)}${rec('favours', seals(s.favours), s.favours)}</div>
      <div class="pil">${PILLARS.map(p => medal(s, p)).join('')}${vowLine(s)}</div>`;
  }
  // what has just changed: a number floats off its dial, and the hand of the clock moves
  let shown = null;
  function changes(st) {
    const s = st.play && st.hud ? { ...st.sim, ...st.hud } : st.sim, now = { of: st.sim, budget: s.budget, legit: s.legit, tension: s.tension, favours: s.favours, ...s.pillars }, was = shown; shown = now; if (!was || was.of !== now.of) return;
    for (const k of ['budget', 'legit', 'tension', 'favours', ...PILLARS]) { const d = now[k] - was[k]; if (!d) continue; const e = document.querySelector(`#top [data-tip="${k}"]`); if (!e) continue; const c = document.createElement('u'); c.className = `chg ${(k === 'tension' ? d < 0 : d > 0) ? 'up' : 'dn'}`; c.textContent = `${d > 0 ? '+' : '\u2212'}${Math.abs(d)}`; e.appendChild(c); setTimeout(() => c.remove(), 3200); }
    if (now.tension !== was.tension) { const h = document.querySelector('#top .mh'), a = v => `rotate(${-120 * (1 - v / tune.tension_max)}deg)`; if (h) { h.style.transition = 'none'; h.style.transform = a(was.tension); h.getBoundingClientRect(); h.style.transition = ''; h.style.transform = a(now.tension); } }
  }
  function vowLine(s) { const v = Sim.vow(s), O = T.oath; return !v ? '' : `<p class="vow ${v.lost ? 'dn' : v.kept ? 'up' : ''}" data-say="${esc(O[v.k][1](v.of))}">${v.lost ? O.broken : v.kept ? O.kept : O.hud[v.k](v.n, v.of)}</p>`; }
  function agents(st) {
    const s = st.sim; return roster(s).map(a => { const g = s.agents[a], j = g.job; return btn('agent', a, `<span class="ph">${face(a)}<i class="lvl ${g.pts ? 'new' : ''}">${g.pts ? '+' : g.lvl}</i>${hurt(s, a) ? `<i class="cross">${ICON.rest}</i>` : ''}</span><span><b>${T.agents[a].n}</b><em>${j && j.to !== g.at ? T.going(T.places[j.to]) : T.places[g.at]}</em>${hurt(s, a) ? `<em class="ill">${T.file.out(backIn(s))}</em>` : `<em class="${j ? '' : 'free'}"><i class="dot ${j ? '' : 'o'}"></i>${j ? doing(g) : T.act.one}</em>`.replace(/^.*$/, x => s.phase === 'plan' || s.phase === 'brief' ? x : '')}</span>`, `a ${j ? '' : 'll'} ${hurt(s, a) ? 'hurt' : ''} ${st.sel === a ? 'sel' : ''}`, st.sel === a ? '' : `data-say="${esc(T.agents[a].r)}"`); }).join('');
  }
  const traits = a => { const A = T.agents[a]; return `<p><em class="up">${T.file.good}</em> ${A.good}</p><p><em class="dn">${T.file.bad}</em> ${A.bad}</p><p class="perk"><em>${A.perk[0]}.</em> ${A.perk[1]}</p>`; };
  // one person's file, over their card: what they are good at, and what they have learned
  function file(st) {
    const s = st.sim, a = st.sel, g = s.agents[a], F = T.file, need = Sim.nextLevel(g), had = need - (tune.xp_level + (g.lvl - 1) * tune.xp_step);
    return `<div class="fil acc" style="left:${left(st) ? 290 : 0}px"><div class="fp-clip">${face(a)}</div><h3>${T.agents[a].n}</h3><p class="sub">${T.agents[a].r}. ${F.level(g.lvl)}</p>${hurt(s, a) ? `<p class="ill">${F.out(backIn(s))}</p>` : ''}${g.pts ? `<p class="got">${F.pts(g.pts)}</p>` : ''}<div class="sks">${SKILLS.map(k => `<div data-say="${T.skillTip[k]}"><span>${T.skills[k]}</span>${points(g.sk[k])}${g.pts ? g.sk[k] < tune.skill_max ? btn('learn', k, '+1', 'plus', `aria-label="${T.skills[k]} +1"`) : `<em>${F.max}</em>` : ''}</div>`).join('')}</div>${traits(a)}<div class="xp"><i style="width:${Math.round((g.xp - had) / (need - had) * 100)}%"></i></div><p class="sub">${F.next(need - g.xp)}</p></div>`;
  }
  // before the first month: ten people, five places
  // the opening: a line of text over the map, and what the wire has sent
  function intro(st) {
    const i = st.shot, [where, line] = T.intro.shots[i], q = SHOTS[i];
    return `<div class="in-t" data-act="shot" data-val=""><div class="in-b" style="--s:${q.secs}s"></div>${q.pic ? `<figure class="in-p"><img src="assets/fotos/${q.pic}.jpg" alt=""></figure>` : ''}${q.five ? `<div class="in-f">${P5.map((m, i) => `<span style="--i:${i}">${portrait(m)}<b>${member(m)}</b></span>`).join('')}</div>` : ''}<div class="in-l"><p>${where}</p><h1>${line.split(' ').map((w, i) => `<i style="--i:${i}">${w}</i>`).join(' ')}</h1></div><nav>${SHOTS.map((_, j) => `<i class="${j < i ? 'o' : j === i ? 'n' : ''}"></i>`).join('')}${btn('skipintro', '', T.intro.skip, 'link')}</nav></div>`;
  }
  // the file on the desk: whoever you are looking at
  function dial(st) {
    const F = T.team, a = st.look || st.team[st.team.length - 1] || Object.keys(AGENTS)[0], A = T.agents[a], on = st.team.includes(a);
    return `<div class="fp-clip">${portrait(a)}</div><div class="tm-h"><h4>${F.now(T.places[AGENTS[a].at])}</h4><h2>${A.n}</h2><p class="tm-r">${A.r}</p></div><div class="tm-s">${SKILLS.map((k, i) => { const v = AGENTS[a].sk[i]; return `<div class="${v >= 4 ? 'top' : v <= 1 ? 'low' : ''}"><span>${T.skills[k]}</span>${points(v)}</div>`; }).join('')}</div><div class="tm-w"><p><em class="up">${T.file.good}</em> ${A.good}</p><p><em class="dn">${T.file.bad}</em> ${A.bad}</p></div><p class="tm-k"><b>${A.perk[0]}.</b> ${A.perk[1]}</p>${on ? `<p class="tm-q">\u201c${T.calls[a]}\u201d</p>` : ''}${btn('pick', a, on ? F.hang : st.team.length >= 5 ? F.busy : F.call, on ? 'line' : 'gold big', !on && st.team.length >= 5 ? 'disabled' : '')}`;
  }
  // the first night: ten numbers in the card index, and a telephone with five lines
  function team(st) {
    const F = T.team, on = st.team, look = st.look, best = k => on.slice().sort((x, y) => AGENTS[y].sk[SKILLS.indexOf(k)] - AGENTS[x].sk[SKILLS.indexOf(k)])[0], sk = (a, f) => SKILLS.map((k, i) => [T.skills[k], AGENTS[a].sk[i]]).filter(([, v]) => f(v));
    return `<div class="tm ${st.fresh ? 'new' : ''}"><div class="lvls" role="group" aria-label="${T.hard.title}"><span>${T.hard.title}</span><div>${[-1, 0, 1].map(i => btn('hard', i, T.hard.names[i + 1], (st.hard || 0) === i ? 'on' : '', `aria-pressed="${(st.hard || 0) === i}"`)).join('')}</div><em>${T.hard.tips[(st.hard || 0) + 1]}</em></div><h1>${F.title}</h1><p class="lead">${F.sub}</p>
      <div class="tm-g">${Object.keys(AGENTS).map((a, i) => btn('pick', a, `${portrait(a)}<b>${T.agents[a].n}</b><em>${T.agents[a].r}</em><span class="tm-b">${sk(a, v => v >= 4).concat(sk(a, v => v === 3).slice(0, sk(a, v => v >= 4).length ? 0 : 2)).map(([n]) => `<i class="up">+ ${n}</i>`).join('')}${sk(a, v => v <= 1).slice(0, 1).map(([n]) => `<i class="dn">\u2212 ${n}</i>`).join('')}</span>${on.includes(a) ? `<strong>${F.on}</strong>` : ''}`, `tm-c ${on.includes(a) ? 'on' : on.length >= 5 ? 'out' : ''} ${st.just === a ? 'just' : ''} ${look === a ? 'lk' : ''}`, `aria-pressed="${on.includes(a)}" style="--i:${i};--r:${[-1.2, 0.8, -0.5, 1.3, -0.9][i % 5] * (i > 4 ? -1 : 1)}deg"`)).join('')}</div>
      <aside class="fp-note tm-f" id="dial">${dial(st)}</aside>
      <div class="tm-x"><div class="tm-l">${[0, 1, 2, 3, 4].map(i => { const a = on[i]; return `<div class="${a ? 'on' : ''}"><u></u>${a ? `${face(a)}<b>${shortName(a)}</b>` : `<span></span><b>${F.free}</b>`}</div>`; }).join('')}</div><div class="tm-v"><em>${F.cover}</em>${SKILLS.map(k => { const a = best(k), v = a ? AGENTS[a].sk[SKILLS.indexOf(k)] : 0; return `<span class="${!a ? '' : v >= 4 ? 'up' : v <= 2 ? 'dn' : ''}">${T.skills[k]} ${a ? v : '\u2013'}</span>`; }).join('')}</div>${btn('suggest', '', F.suggest, 'line')}${btn('ready', '', F.go, 'gold', on.length === 5 ? '' : 'disabled')}</div></div>`;
  }
  function acts(st) { if (st.sim.phase === 'world') return ''; const n = Sim.left(st.sim), t = roster(st.sim).length; return `<span>${T.act.total}</span><span class="dots">${roster(st.sim).map((_, i) => `<i class="dot ${i < n ? 'o' : ''}"></i>`).join('')}</span><b>${T.act.of(n, t)}</b>`; }
  // ---- the action tree: opens at the destination, a ball for each thing you can choose there
  const P_ = (d, more = '') => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/>${more}</svg>`;
  const ICON = {
    negotiate: P_('M3 4h11v8H8l-3 3v-3H3zM17 9h4v8h-2v3l-3-3h-6v-2'), promise: P_('M5 3h10l4 4v14H5zM15 3v4h4M8 11h8M8 14h5M8 18c2-2 3 1 4 0s2-1 4 0'), press: P_('M12 3v10M8 9l4 4 4-4M4 17h16M4 21h16'),
    votes: P_('M4 12h16v9H4zM8 12V4h8v8M10 8l1.500 1.500L14.500 6M9 15.500h6'), funds: P_('M4 7c0-4 10-4 10 0s-10 4-10 0v5c0 4 10 4 10 0V7M10 16.500c0 4 10 4 10 0v-4c0-3-4-3.500-6-3M10 16.500v-1.500'), address: P_('M5 12h14l-2 9H7zM12 12V7M9.500 5a2.500 2.500 0 0 1 5 0v1h-5z'),
    mediate: P_('M6 7.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM18 7.500a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM3 20v-7c0-4 6-4 6 0v2M21 20v-7c0-4-6-4-6 0v2M7 15h10M12 15v5'), verify: P_('M10 17a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM15 15l6 6M7 10h6M10 7v6'), prepare: P_('M3 15c0-13 18-13 18 0zM2 15h20v2.500H2zM8 17.500c0 4 8 4 8 0'),
    relief: P_('M3 8l9-5 9 5v9l-9 4-9-4zM12 10v7M8.500 13.500h7'), troops: P_('M5 21V3M5 4h13l-3 4 3 4H5'), support: P_('M9 10a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 21v-2c0-8 14-8 14 0v2M19 8v6M16 11h6'), travel: P_('M12 2c1.500 0 1.500 2 1.500 6l8 5v2l-8-2.500v5l2.500 2V21l-4-1-4 1v-1.500l2.500-2v-5L2.500 15v-2l8-5c0-4 0-6 1.500-6z'),
  };
  ICON.office = P_('M4 21V9l8-6 8 6v12zM10 21v-5h4v5M8.500 11.500h2M13.500 11.500h2'); ICON.rest = P_('M9.500 4h5v5.500H20v5h-5.500V20h-5v-5.500H4v-5h5.500z'); ICON.money = ICON.funds; ICON.aid = ICON.relief; ICON.talks = P_('M4 20C4 9 11 4 20 4c0 9-5 16-14 16M4 21L14 10'); ICON.rights = P_('M12 3v18M7 21h10M4 7h16M4 7l-2.500 7h5zM20 7l-2.500 7h5z'); ICON.court = P_('M2 11l4-5 5 1 2-1 5 1 4 4M6 14l4 4 2 1 6-5M11 7l-3 4c1 2 3 1 4 0l1-1 5 4'); ICON.wait = P_('M7 3h10M7 21h10M8 3c0 6 8 6 8 9s-8 3-8 9M16 3c0 6-8 6-8 9s8 3 8 9'); ICON.paper = P_('M6 3h9l4 4v14H6zM15 3v4h4M9 12h7M9 16h7');
  function branches(list, R, spread) { // [{ html, act, val, cls, tip }] around the place, fanned to the right
    const n = list.length, at = i => n === 1 ? 0 : Math.asin(Math.sin(spread * Math.PI / 180) * (2 * i / (n - 1) - 1)) * 180 / Math.PI; let lines = '', balls = '';
    list.forEach((b, i) => { const a = at(i) * Math.PI / 180, x = R * Math.cos(a), y = R * Math.sin(a); lines += `<path style="animation-delay:${i * 45}ms" class="${b.cls || ''}" d="M${(36 * Math.cos(a)).toFixed(1)} ${(36 * Math.sin(a)).toFixed(1)}Q${(x * 0.45).toFixed(1)} ${(y * 0.95).toFixed(1)} ${(x - 32).toFixed(1)} ${y.toFixed(1)}"/>`; balls += btn(b.act, b.val, `<i class="orb">${b.orb}</i><span><b>${b.name}</b><em>${b.tip}</em></span>`, `ball ${b.cls || ''}`, `style="left:${x.toFixed(1)}px;top:${y.toFixed(1)}px;animation-delay:${i * 45}ms"`); });
    return `<svg class="twigs" width="600" height="600" viewBox="-300 -300 600 600" aria-hidden="true">${lines}</svg>${balls}`;
  }
  function card(st) {
    const s = st.sim, a = st.sel, p = st.place; if (s.phase !== 'plan' || !p || talking(st)) return '';
    const m = PLACES[p][2], c = s.crises[p], inC = m && s.seats.includes(m); let info = `<h3>${T.places[p]}</h3>`;
    if (c && c.state === 'open') { const [x, y] = levelOf(c); info += `${pips(x, y)}<p>${levelText(c)}</p>${c.mission ? `<p class="ok">${T.ui.mission}</p>` : ''}`; }
    if (c && c.state === 'open') info += `<p>${btn('inspect', p, T.situation.open, 'link')}</p>`;
    if (inC) { info += `<p>${member(m)}${Sim.isP5(m) ? '. ' + T.relation(s.rel[m]) : ''}</p>`; if (s.draft) { const v = Sim.votes(s)[m].v; info += `<p class="${v}">${T.whyTitle[v]('').trim().replace(/^./, q => q.toUpperCase())}</p>`; } }
    if (a) { if (Sim.knows(AGENTS[a].good, p)) info += `<p class="y">${T.luck.good.replace(/^./, q => q.toUpperCase())}</p>`; if (Sim.knows(AGENTS[a].bad, p)) info += `<p class="v">${T.luck.bad.replace(/^./, q => q.toUpperCase())}</p>`; }
    const nk = Sim.needAt(s, p); if (nk) { const N = NEEDS[nk]; info += `<p class="ask1">${T.needs[nk][0]}</p><p>${T.asking.left(s.needs[nk].left)}. ${N.cost ? T.costs(N.cost) : T.asking.free}</p>`; }
    let core, tree;
    if (a) {
      const j = s.agents[a].job; info += `<p class="hint">${T.act.choose}</p>`; core = face(a);
      const list = choices(st).map((q, i) => { const [t, k] = q.split(':'), [n, d] = T.tasks[t], on = j && j.to === p && j.task === t && (!k || j.crisis === k); if (t === 'answer') { const N = NEEDS[nk], cost = Sim.price(s, { to: p, task: t }, a), poor = s.budget - Sim.committed(s, a) < cost; return { act: 'task', val: q, orb: ICON[N.kind], name: n + chanceOf(s, a, p, t), tip: `<span class="vs">${signs(Sim.gives(s, a, nk))}</span>${N.thanks.filter(x => s.seats.includes(x)).length ? T.asking.thanks(N.thanks.filter(x => s.seats.includes(x)).map(seatName).join(', ')) + '. ' : ''}${cost ? T.costs(cost) + '.' : ''}${poor ? ` <i class="dn">${T.asking.broke}.</i>` : ''}`, cls: `blue ${on ? 'on' : ''} ${st.tasking && st.focus === i ? 'foc' : ''}` }; }
        return { act: 'task', val: q, orb: ICON[t], name: (k ? T.votesOn(k) : n) + (['wait', 'travel', 'office'].includes(t) ? '' : chanceOf(s, a, p, t)), tip: (typeof d === 'function' ? d(a, m, p) : d) + (t === 'office' && !(on || s.budget - Sim.committed(s, a) >= tune.office_cost) ? ` <i class="dn">${T.asking.broke}.</i>` : ''), cls: `${on ? 'on' : ''} ${t === 'wait' ? 'dim' : ''} ${st.tasking && st.focus === i ? 'foc' : ''}` }; });
      tree = branches(list, list.length > 4 ? 200 : list.length > 3 ? 165 : 138, list.length > 4 ? 74 : list.length > 3 ? 64 : 52);
    } else {
      info += `<p class="hint">${st.want ? T.situation.who(T.tasks[st.want][0]) : T.act.who}</p>`; core = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l9 9-9 9-9-9z"/></svg>';
      const main = st.want || (nk ? 'answer' : c && c.state === 'open' ? 'mediate' : inC && Sim.open(s).length ? 'negotiate' : p === 'newyork' ? 'votes' : 'money');
      tree = branches(roster(s).map(k => { const g = s.agents[k]; return { act: 'send', val: k, orb: face(k), name: shortName(k) + (hurt(s, k) ? '' : chanceOf(s, k, p, main)), tip: hurt(s, k) ? `<i class="ill">${T.file.out(backIn(s))}</i>` : (nk && Sim.boosted(s, k, nk) ? `<i class="best">${T.asking.best}.</i> ` : main === 'answer' ? '' : `${T.tasks[main][0]}. `) + (g.job ? `${doing(g)}. ${T.act.busy}` : g.at === p ? T.act.here : Sim.far(s, k, p) ? T.act.later : T.act.now), cls: hurt(s, k) ? 'dim hurt' : g.job || Sim.far(s, k, p) ? 'dim' : '' }; }), 162, 66);
    }
    return `<div class="tree"><div class="shade"></div>${tree}<div class="core">${core}</div><div class="info">${info}</div></div>`;
  }
  // ---- the file of a crisis: on the left what is happening, on the right what you can do about it
  const JOBS = ['mediate', 'verify', 'prepare', 'relief'];
  function best(s, p, t) { // who to send for a job: free and near first, then the best chance
    const rank = a => (s.agents[a].job ? 0 : 2) + (Sim.far(s, a, p) ? 0 : 4) + Sim.chance(s, a, p, t).p; return roster(s).filter(a => !Sim.resting(s, a)).sort((x, y) => rank(y) - rank(x))[0];
  }
  // the press photographs: one of each crisis, and the same place when it is over
  const photo = (k, ok, cls = '') => `<img class="foto ${cls}" src="assets/fotos/${k}${ok ? '_ok' : ''}.jpg" alt="${T.places[k]}">`;
  function dossier(st) {
    const s = st.sim, k = st.dossier, c = s.crises[k], F = T.situation, S = T.story[k], [lo, hi] = levelOf(c), M = c.mission, d = s.drafts[k], v = Sim.votes(s, d), t = tally(s, v), stake = Sim.stakes(), n = Sim.waits(s, c);
    const next = M ? F.blue : Sim.covered(s, k) ? F.held : `${c.fresh ? F.truce(c.fresh) + ' ' : ''}${c.sure && c.level >= 4 ? F.end(n) : F.alone(n, c.sure ? c.level + 1 : 0)}`;
    const past = (c.log || []).slice(-3).map(x => [T.dates[x.turn - 1], x.key === 'vote' ? F.vote(x) : x.key === 'asm' ? F.asm : F[x.key] && typeof F[x.key] === 'string' && x.key !== 'solved' && x.key !== 'lost' ? F[x.key] : newsText({ ...x, crisis: k })]).filter(x => x[1]);
    let h = `<div class="sheet dos"><div class="tabs">${Sim.open(s).map(x => btn('inspect', x, T.topic[x], x === k ? 'on' : '')).join('')}${btn('shut', '', T.dock.close, 'x')}</div><div class="know"><div class="cover">${photo(k)}<div><h1>${crisisName(k)}</h1><div class="lv">${pips(lo, hi)}<b>${levelText(c)}</b></div></div></div><p class="stage">${c.sure ? '' : `<em>${F.unsure}</em> `}${S.stage[Math.max(1, Math.min(4, hi))]}</p><p class="how">${S.how}</p>
      <h4>${F.wants}</h4>${S.wants.map(([a, b]) => `<p class="wt"><b>${a}</b><span>${b}</span></p>`).join('')}
      <h4>${F.past}</h4>${past.length ? past.map(([a, b]) => `<p class="wt"><b>${a}</b><span>${b}</span></p>`).join('') : `<p>${F.none}</p>`}</div><div class="can">`; if (M && st.cmd) return h + command(st) + '</div></div>'; h += `<h3>${F.can}</h3><div class="says">`;
    if (M) h += btn('cmd', 'on', `<i class="orb">${ICON.troops}</i><span><b>${F.cmd}</b><em>${F.cmdTip(F.kind[M.kind], F.order[M.order || 'hold'][0])}. ${F.chance(Sim.odds(Sim.might(s, k), c.level, M.order)).filter(x => x).join(', ')}.</em></span>`, 'ball blue');
    h += JOBS.map(q => { const on = roster(s).filter(a => { const j = s.agents[a].job; return j && !j.far && j.to === k && j.task === q; }), a = on[0] || best(s, k, q), cost = q === 'relief' ? Sim.price(s, { to: k, task: q }, a) : 0, poor = !on.length && cost > s.budget - Sim.committed(s, a), tip = T.tasks[q][1];
      return btn('who', q, `<i class="orb">${ICON[q]}</i><span><b>${T.tasks[q][0]}</b><em>${poor ? `<i class="dn">${F.poor}.</i> ` : ''}${typeof tip === 'function' ? tip(a) : tip}</em></span><span class="by">${face(a)}<span>${on.length ? F.on(shortName(a)) : `${shortName(a)}${chanceOf(s, a, k, q)}`}${!on.length && Sim.far(s, a, k) ? `<em>${F.away}</em>` : ''}</span></span>`, `ball ${on.length ? 'on' : ''}`, poor ? 'disabled' : ''); }).join('');
    const no = s.seats.filter(m => v[m].v === 'v');
    h += btn('text', k, `<i class="orb">${ICON.paper}</i><span><b>${F.write}</b><em>${F.votes(t.yes, tune.votes_needed)} ${no.length ? `<i class="dn">${F.vetoes(no.map(member).join(F.and))}</i> ` : ''}${F.falls(Sim.falls(d))} ${M ? '' : F.force}</em></span>`, 'ball') + '</div>';
    if (no.length) h += `<div class="go">${no.map(m => btn('capital', m, F.talk(T.places[SEAT[m]]), 'link')).join('')}</div>`;
    return h + `<h4>${F.next}</h4><p class="nx ${Sim.danger(s, k) ? 'dn' : ''}">${next}</p>${s.plots.filter(q => q.crisis === k).map(q => `<p class="nx dn">${plotText(q)} ${M ? T.plot.mission + '.' : T.plot.stop.arm}</p>`).join('')}<div class="st"><p>${F.solved}</p><span class="vs">${signs(stake.solved)}</span><p>${F.lost}</p><span class="vs">${signs(stake.lost)}</span></div></div></div>`;
  }
  // the mission of a crisis: its strength, its orders, more soldiers, or home
  function command(st) {
    const s = st.sim, k = st.dossier, c = s.crises[k], M = c.mission, F = T.situation, up = Sim.keepUp(s, k), H = Sim.helper(s, k), n = Sim.might(s, k), no = Sim.canMore(s, k), lose = c.level >= 3 ? tune.leave_legitimacy : 0;
    return `<h3>${F.kind[M.kind]}</h3><p class="how">${M.turns ? F.days(M.turns, up) : F.fresh(up)}</p><div class="pw"><span>${F.str}</span><div>${Array.from({ length: tune.mission_max + tune.mission_help }, (_, i) => `<i class="${i < M.str ? 'o' : i < n ? 'h' : ''}"></i>`).join('')}</div><b>${n}</b></div><p class="hlp">${H ? face(H) : ''}<span>${H ? F.withHelp(T.agents[H].n) : F.noHelp(tune.mission_help_at)}</span></p>
      <h4>${F.orders}</h4><div class="says ord">${ORDERS.map(o => { const [a, b, d] = F.chance(Sim.odds(n, c.level, o)); return btn('order', o, `<i class="orb">${ICON[{ hold: 'troops', push: 'travel', protect: 'relief' }[o]]}</i><span><b>${F.order[o][0]}</b><em>${F.order[o][1]}</em><em class="od"><i class="up">${a}</i>${b ? `<i class="up">${b}</i>` : ''}<i class="dn">${d}</i></em></span>`, `ball blue ${(M.order || 'hold') === o ? 'on' : ''}`); }).join('')}</div>
      <div class="says ord">${btn('reinforce', '', `<i class="orb">${ICON.support}</i><span><b>${F.more}</b><em>${no ? F.moreNo[no] : F.moreTip(Sim.morePrice(M))}</em></span>`, 'ball', no ? 'disabled' : '')}${btn('withdraw', '', `<i class="orb">${ICON.wait}</i><span><b>${F.home}</b><em>${st.leaving ? `<i class="dn">${F.sure}</i>` : F.homeTip(lose, up)}</em></span>`, 'ball')}</div>${btn('cmd', 'off', F.back, 'link')}`;
  }
  const signs = o => Object.keys(o).map(k => { const v = o[k], good = k === 'tension' ? v < 0 : v > 0; return `<i class="${good ? 'up' : 'dn'}">${T.effect[k](v)}</i>`; }).join('');
  function accounts(st) {
    const s = st.sim, L = Sim.ledger(s), C = T.ledger, amt = (n, c) => `<b class="${c || ''}">${n < 0 ? '\u2212' : ''}$${Math.abs(n)}${n ? ' million' : ''}</b>`, row = (a, n, c = '') => `<p class="${c}"><span>${a}</span>${amt(n)}</p>`;
    const payer = x => { const rest = x.p === 'rest', word = rest ? C.legit(s.legit) : T.relation(x.r).toLowerCase(), how = x.how ? C.how[x.how](x.how === 'back' ? x.was : x.owed) : '', inner = `<span>${rest ? C.rest : seatName(x.p)} <em class="${x.how === 'holds' || x.how === 'late' ? 'dn' : x.how ? 'up' : ''}">${how ? `${rest ? '' : word + ', '}${how}` : word}</em></span>${amt(x.n)}`; return rest ? `<p>${inner}</p>` : btn('capital', x.p, inner, 'payer', `data-say="${C.go}"`); };
    const B = s.books, top = Math.max(10, ...B.map(x => x.end)), chart = B.length > 1 ? `<h4>${C.books}</h4><div class="bks">${Array.from({ length: tune.turns }, (_, i) => { const b = B.find(x => x.turn === i + 1); return `<i style="height:${b ? Math.max(2, b.end / top * 28).toFixed(0) : 1}px" class="${b ? 'on' : ''}" data-say="${b ? `${T.dates[i]}: ${T.million(b.end)}` : ''}"></i>`; }).join('')}</div>` : '';
    return `<div class="card acc"><h3>${C.title}${btn('ledger', '', T.dock.close, 'link')}</h3>${row(C.hand, L.hand)}<h4>${C.comes}</h4>${L.rows.map(payer).join('')}${L.raised ? row(C.raised, L.raised) : ''}<h4>${C.goes}</h4>${row(C.running, -L.staff)}${L.offices ? row(C.offices(L.offices / tune.office_keep), -L.offices) : ''}${L.out ? row(C.out, -L.out) : ''}${L.upkeep ? row(C.missions(L.missions.length), -L.upkeep) : ''}${row(C.after(T.dates[s.turn - 1].split(' ')[0]), L.after, 'sum')}${chart}<div class="txt2"><p>${C.uses}</p></div></div>`;
  }
  function asks(st) {
    const s = st.sim, l = Sim.needs(s); if (!l.length) return '';
    return `<div class="asks"><h4>${T.asking.title}</h4>${l.map(k => { const N = NEEDS[k], on = Object.values(s.agents).some(a => a.job && a.job.to === N.at && a.job.task === 'answer'), way = Object.values(s.agents).some(a => a.job && a.job.to === N.at && a.job.far || a.at === N.at); return btn('need', k, `<i class="orb">${ICON[N.kind]}</i><span><b>${T.needs[k][0]}</b><em class="${s.needs[k].left === 1 && !on ? 'hot' : ''}">${on ? T.doing.answer : `${T.places[N.at]}, ${T.asking.left(s.needs[k].left)}`}</em></span>`, `ask ${on ? 'on' : way ? 'way' : ''}`); }).join('')}</div>`;
  }
  // what the powers are planning, and whether somebody is on it
  const plotText = q => T.plots[q.id][0].replace(/\{M\}/g, q.m ? member(q.m) : '');
  function plotSign(s, q) { const P = T.plot, [k, v] = Sim.plotEffect(s, q), good = q.kind === 'help'; return `<i class="${good ? 'up' : 'dn'}">${good ? P.gift[k] : k === 'level' ? P.level : k === 'votes' ? P.votes(member(v)) : T.effect[k](v)}</i>`; }
  function doors(s) {
    if (!s.plots.length) return ''; const P = T.plot;
    return `<div class="asks doors"><h4>${P.title}</h4>${s.plots.map(q => { const by = Sim.against(s, q), help = q.kind === 'help', inner = `${face(q.who, help ? 'g' : 'b')}<span><b>${plotText(q)}</b><em>${plotSign(s, q)}${by ? ` <i class="up">${by === 'mission' ? P.mission : P.on(shortName(by))}</i>` : ''}</em></span>`; return help ? `<div class="ask">${inner}</div>` : btn('capital', q.who, inner, `ask ${by ? 'on' : ''}`, `data-say="${q.kind === 'arm' ? P.stop.arm : q.m ? P.stop.lean(member(q.m)) : P.stop.talk}"`); }).join('')}</div>`;
  }
  function left(st) {
    const s = st.sim; let h = ''; if (s.phase !== 'plan') return ''; if (st.ledger) return accounts(st); if (st.res) return ''; h += doors(s) + asks(st);
    if (s.promises.length) h += `<div class="card thin"><h4>${T.promise.title}</h4>${s.promises.map((q, i) => `<p>${T.promise.open[q.kind](member(q.to), QUIET[q.to] ? T.places[QUIET[q.to]] : '', T.places[SEAT[q.to]])}<em>${T.promise.due(T.dates[q.due - 1] || T.dates[T.dates.length - 1])}</em></p>${q.kind === 'aid' && !q.paid ? btn('pay', i, T.promise.pay(), 'link', s.budget < 1 ? 'disabled' : '') : ''}`).join('')}</div>`;
    return h;
  }
  function chances(s, d) { const c = s.crises[d.crisis]; if (d.force === 'none') return null; let extra = 0; for (const a in s.agents) { const j = s.agents[a].job; if (j && !j.far && j.to === d.crisis && j.task === 'prepare') extra = Math.max(extra, Sim.prepares(a)); } const lv = Math.max(1, levelOf(c)[1] - Sim.falls(d)); return Sim.odds(Sim.strength(s, d.crisis, d.force) + (c.prep ? 0 : extra), lv); }
  function tally(s, v) { const c = Sim.count(v), home = Sim.sgHome(s), u = s.seats.filter(m => v[m].v === 'u' && !Sim.isP5(m)).length; return { yes: c.y + (home ? u : 0), u, home, veto: c.v }; }
  const whenText = s => Sim.session(s) ? T.meetsNow : T.meets(T.dates[Math.min(Sim.nextVote(s), T.dates.length) - 1].split(' ')[0]);
  function dock(st) {
    const s = st.sim, n = Sim.left(s); let h = '';
    if (!st.res && s.draft) {
      const l = Sim.open(s); h += `<div class="res ${Sim.session(s) && !s.tabled.length ? 'call' : ''}">${ICON.paper}<div><b>${l.length > 1 ? T.dock.many : T.dock.open}</b>${l.map(k => { const t = tally(s, Sim.votes(s, s.drafts[k])), ok = t.yes >= tune.votes_needed && !t.veto; return btn('text', k, `<span>${T.topic[k]}${s.tabled.includes(k) ? `<i class="tk" data-say="${T.tabled}"></i>` : ''}</span><em class="${ok ? 'up' : t.veto ? 'dn' : ''}">${T.dock.votes(t.yes, tune.votes_needed)}${t.veto ? ', ' + T.dock.veto(t.veto) : ''}</em>`, 'rl'); }).join('')}<em>${whenText(s)}</em></div></div>`;
    }
    return h + btn('end', '', n ? T.idleLeft(n) : st.sure ? T.noTable : T.endTurn, n ? 'line wait' : 'gold');
  }
  function right(st) {
    const s = st.sim, d = s.draft; if (!st.res) return ''; const meets = Sim.session(s), when = whenText(s); if (!d) return `<h2>${T.ui.drafts}</h2><p class="sub">${T.noDraft}</p>${btn('open', '', T.dock.close, 'link')}`;
    const v = Sim.votes(s), res = {}; for (const m in v) res[m] = v[m].v; const t = tally(s, v), open = Sim.open(s);
    let h = `<h2>${T.draft} ${T.drafts[d.crisis]}</h2>`;
    h += `<div class="tabs">${open.map(k => btn('crisis', k, `${T.topic[k]}${s.tabled.includes(k) ? '<i class="tk"></i>' : ''}`, k === d.crisis ? 'on' : '', s.tabled.includes(k) ? `data-say="${T.tabled}"` : '')).join('')}${btn('open', '', T.dock.close, 'x')}</div>`;
    h += '<div class="rp">' + SLOTS.map((sl, i) => btn('line', sl, `<em>${i + 1}</em><span>${clause(sl, d[sl], d.crisis)}${Sim.bound(s, d.crisis, sl) ? `<small class="bd">${T.trade.held(member(Sim.bound(s, d.crisis, sl).m))}</small>` : ''}</span>`, `cl ${d[sl] === 'none' ? 'nil' : ''} ${st.line === sl ? 'on' : ''}`)).join('') + '</div>';
    if (st.line) {
      const sl = st.line; h += `<div class="pop" style="top:${76 + SLOTS.indexOf(sl) * 44}px">` + OPTIONS[sl].map(o => {
        const ch = o === d[sl] ? null : Sim.compare(s, sl, o), dd = { ...d, [sl]: o }, bits = [], tied = Sim.bound(s, d.crisis, sl); if (tied && o !== tied.to) bits.push(`<i class="dn">${T.trade.breaks(member(tied.m))}</i>`); if (sl === 'fight' || sl === 'troops') { if (DOWN[o]) bits.push(T.ui.falls(DOWN[o])); } if (sl === 'force' && o !== 'none') { bits.push(T.costs(Sim.cost(o))); bits.push(T.odds(chances(s, dd))); }
        const votes = ch === null ? '' : ch.length ? ch.slice(0, 6).map(([m, , n]) => `<i class="${n}">${seatName(m)}: ${T.status[n]}</i>`).join('') : `<i>${T.noChange}</i>`;
        return btn('option', o, `<b>${clause(sl, o, d.crisis)}</b>${bits.map(b => `<em>${b}</em>`).join('')}<span class="vs">${votes}</span>`, `opt ${o === d[sl] ? 'on' : ''}`);
      }).join('') + '</div>';
    }
    const n = Sim.falls(d), o = chances(s, d); h += `<p class="fx">${T.falls(n)}.${o ? ` ${T.odds(o)}. ${T.costs(Sim.cost(d.force))}.` : ''}${Sim.cost(d.force) > s.budget ? ` <i class="dn">${T.tooDear}.</i>` : ''}</p>`;
    h += `<div class="hem">${ring(s.seats, res, 392, 166, 160, 200, st.seat)}<div class="cen"><b class="${t.yes >= tune.votes_needed && !t.veto ? 'up' : ''}">${t.yes}</b><span>${T.count(tune.votes_needed)}</span>${t.u ? `<small>${T.ui.undecided(t.u, t.home)}</small>` : ''}</div></div>`;
    const m = st.seat && v[st.seat] ? st.seat : s.seats.slice().sort((x, y) => (Sim.isP5(y) && v[y].n <= 0) - (Sim.isP5(x) && v[x].n <= 0) || v[x].n - v[y].n)[0], w = v[m].why.slice().sort((x, y) => Math.abs(y[1]) - Math.abs(x[1])).slice(0, 4);
    h += `<div class="pq">${face(m)}<div><b>${T.whyTitle[v[m].v](member(m))}</b>${w.length ? w.map(x => `<p><span>${x[0] === 'clause' ? clause(x[2], x[3], d.crisis) : why(x, m)}</span>${signed(x[1])}</p>`).join('') : `<p><span>${T.why.none()}</span></p>`}${btn('capital', `${m}:${d.crisis}`, T.talkTo(T.places[SEAT[m]]), 'link seeit')}</div></div>`;
    h += `<div class="bts foot"><p class="meet ${meets ? 'now' : ''}">${when}</p>${meets ? btn('table', '', s.tabled.includes(d.crisis) ? T.tabled : T.table, s.tabled.includes(d.crisis) ? 'line done' : 'line') : ''}</div>`; return h;
  }
  const newsText = x => { const f = T.news[x.key] && AGAIN.news[x.key] ? again(x, [T.news[x.key]].concat(AGAIN.news[x.key])) : T.news[x.key]; return f && (x.id || !x.key.startsWith('plot_')) ? f({ ...x, A: x.a ? T.agents[x.a].n : '', P: x.place ? T.places[x.place] : '', M: x.m ? member(x.m) : '', C: x.crisis === 'suez' ? T.topic.suez : x.crisis ? crisisName(x.crisis) : '' }) || '' : ''; };
  // over the map, while the month plays: did it work or not
  function mark(st) {
    const p = st.play, x = p && p.items[p.i], R = T.result; if (!x) return ''; if (x.key === 'solved' || x.key === 'lost') return `<div class="mk last ${x.key === 'solved' ? 'g' : 'b'}" data-i="${p.i}">${photo(x.crisis, x.key === 'solved')}<div><p>${crisisName(x.crisis)}</p><h2>${R[x.key]}</h2></div></div>`; const blue = x.key === 'mission_calms' || x.key === 'mission_slips', ok = blue ? x.key === 'mission_calms' : x.ok; if (!blue && !x.task) return '';
    const wait = p.draw && !p.shown, draw = p.draw ? `<div class="drw" style="--p:${pct(x.p)}%;--r:${(x.r * 100).toFixed(1)}%;--d:${(p.draw * PACE[st.opt.pace]).toFixed(2)}s"><u></u><i></i></div>` : '';
    return `<div class="mk ${wait ? 'dr' : ok ? 'g' : 'b'} ${p.draw && !wait ? 'set' : ''}" data-i="${p.i}">${blue ? `<i class="orb">${ICON.prepare}</i>` : face(x.a)}<div><p><b>${blue ? R.mission : T.agents[x.a].n}</b> ${blue ? '' : T.tasks[x.task][0] + ', '}${T.places[x.crisis || x.place]}${blue || x.p >= 1 ? '' : `, ${R.had(pct(x.p))}`}</p>${draw}<h2>${wait ? '&nbsp;' : ok ? R.ok : R.no}</h2></div>${!blue && x.m && VOICES[x.m] ? `<div class="to">${face(x.m, wait ? '' : ok && x.task !== 'press' ? 'g' : 'b')}<span>${x.m === 'CN' ? 'Lin' : VOICES[x.m].who.split(' ').pop()}</span></div>` : ''}</div>`;
  }
  function caption(st) { const p = st.play; if (!p || p.draw && !p.shown) return ''; const x = p.items[p.i]; return x ? `<div class="cap ${x.good ? 'g' : x.bad ? 'b' : ''} ${x.id ? 'who' : ''}">${x.id ? face(x.m, x.key === 'plot_done' ? 'g' : x.key === 'plot_help' ? 'g' : 'b') : ''}<p>${newsText(x)}</p>${btn('next', '', T.ui.next, 'link')}</div>` : `<div class="cap"><p>${T.ui.atWork}</p>${btn('next', '', T.ui.next, 'link')}</div>`; }
  const effects = l => l.map(([k, a, b]) => k === 'rel' || k === 'xp' || k === 'level' ? [T.effect[k](a, b), b] : [T.effect[k](a), a]).map(([t, v], i) => `<i class="${(l[i][0] === 'tension' || l[i][0] === 'level' ? v < 0 : v > 0) ? 'up' : 'dn'}">${t}</i>`).join('');
  // what a month spent on a country's good will changes
  function court(s, m) {
    const C = T.talk.court, r = s.rel[m]; if (!Sim.warmer(s, m)) return Sim.isP5(m) ? C.full : C.fullSmall; if (!Sim.isP5(m)) return C.small;
    const a = Sim.due(s, m, r), b = Sim.due(s, m, r + 1), w = [T.relation(r), T.relation(r + 1)]; return [w[0] === w[1] ? '' : C.rel(...w), C.pays(a, b), s.owed[m] && b ? C.back(s.owed[m]) : ''].filter(Boolean).join(' ');
  }
  // ---- a talk with an ambassador: who they are, what they think, what you can say
  const APPEAL = { law: 'rights', peace: 'talks', people: 'support', interest: 'funds' };
  function greeting(s, m) { // the last thing that happened between you comes first, once
    const V = VOICES[m], met = s.met[m], p = (s.past[m] || []).slice(-1)[0], mood = Sim.isP5(m) ? s.rel[m] : Sim.feel(s, m) * 2;
    if (p && s.turn - p.turn <= 6 && (!met || met.turn <= p.turn)) return { text: MEMORY[p.key][V.t](T.dates[p.turn - 1].split(' ')[0]), mood: ['kept', 'thanks', 'courted'].includes(p.key) ? 'g' : 'b' };
    const say = LATELY[m], free = t => t && s.turn - t <= 3 && (!met || met.turn < t), at = (text, k, name) => text.replace(/\{P\}/g, name || T.harm[k]); // then what has happened in the world
    if (s.plots.some(q => q.who === m && q.kind !== 'help') && say.caught && (!met || met.turn < s.turn)) return { text: say.caught, mood: '' };
    const ends = Object.keys(s.crises).filter(k => s.crises[k].state !== 'open').map(k => [k, s.crises[k].state, ((s.crises[k].log || []).filter(x => x.key === s.crises[k].state).pop() || s.history.filter(x => x.crisis === k).pop() || {}).turn]).filter(x => free(x[2])).sort((x, y) => y[2] - x[2])[0];
    if (ends && met) return { text: at(ends[1] === 'lost' ? say.burned : say.calm, ends[0]), mood: ends[1] === 'lost' ? '' : 'g' };
    const law = s.history.filter(x => (x.pass || x.asm) && free(x.turn)).pop(); if (law && met && mood > -2) return { text: at(say.passed, law.crisis, T.topic[law.crisis]), mood: '' };
    return mood <= -2 ? { text: V.cold, mood: 'b' } : !met ? { text: V.hello, mood: '' } : mood >= 2 ? { text: V.warm, mood: 'g' } : { text: V.back, mood: '' };
  }
  // what this agent says to this ambassador this month: the same all month, another way the next time
  const linesOf = (s, a, m) => { const n = s.turn * 3 + Object.keys(VOICES).indexOf(m) + Object.keys(LINES).indexOf(a), out = {}; for (const t in LINES[a]) out[t] = Array.isArray(LINES[a][t]) ? LINES[a][t][(n + t.length) % LINES[a][t].length] : LINES[a][t]; return out; };
  const argOf = (s, m, k, x) => ARGS_TO[m] && ARGS_TO[m][k] ? ARGS_TO[m][k][x] : ((s.turn + Object.keys(VOICES).indexOf(m)) % 2 ? ARGS2 : ARGS)[k][x];
  const spoken = (l, slot, o, k) => SPOKEN[l][slot === 'extra' && o !== 'none' ? `${k}_${o}` : slot === 'troops' && o === 'none' ? 't_none' : slot === 'force' && o === 'none' ? 'f_none' : o];
  function dialogue(st) {
    const s = st.sim, a = st.sel, p = st.place, m = PLACES[p][2], k = topic(st), d = s.drafts[k], C = T.talk, V = VOICES[m], v = Sim.votes(s, d)[m], done = st.reply, X = T.trade, of = done || st.arguing ? null : Sim.offer(s, m, k), L = linesOf(s, a, m), ears = s.ears[m] || {}, said = st.said;
    const bad = v.why.filter(x => x[0] === 'clause' && x[1] < 0).sort((x, y) => x[1] - y[1])[0], w = v.v === 'y' ? null : Sim.wish(s, m, k), hi = greeting(s, m);
    const heard = done === 'negotiate' && said ? ears[said.arg] || 0 : done === 'press' ? -1 : done ? 1 : 0, mood = done ? heard > 0 ? 'g' : heard < 0 ? 'b' : '' : v.v === 'v' && !hi.mood ? 'b' : hi.mood;
    const knows = APPEALS.filter(x => ears[x] > 0).map(x => C.ear[x]).concat(APPEALS.filter(x => ears[x] < 0).map(x => C.ear.not(C.ear[x])));
    const M = st.matter, name = M === 'text' || done && !['court', 'answer', 'trade'].includes(done) ? C.of.text(k) : M === 'trade' || done === 'trade' ? C.of.trade(T.topic[k]) : M === 'answer' || done === 'answer' ? T.needs[Sim.needAt(s, p)] ? T.needs[Sim.needAt(s, p)][0] : '' : C.of.bond(member(m));
    const head2 = M || done ? `<div class="mhd">${done ? '' : btn(st.arguing ? 'task' : 'matter', st.arguing ? 'back' : '', `\u2039 ${st.arguing ? C.back : C.other}`, `link ${st.tasking && st.focus === choices(st).length - 1 ? 'foc' : ''}`)}<h2>${name}</h2></div>` : '';
    let h = `<div class="desp" style="background-image:url(assets/sales/d_${OFFICE[m] || 'north'}.jpg)"></div><div class="sheet talk"><div class="amb">${portrait(m, mood)}<h1>${member(m)}</h1><p class="nm">${V.who}</p><p class="ro">${V.r}</p><div class="fx2"><p>${Sim.isP5(m) ? `${T.ui.veto}. ${T.relation(s.rel[m])}.` : T.ui.seat + '.'}</p>${Sim.isP5(m) ? `<p>${s.owed[m] ? T.ledger.owes(s.owed[m]) : T.ledger.pays(Sim.due(s, m, s.rel[m]))}</p>` : ''}<p class="ea"><em>${C.ear.title}</em> ${knows.length ? knows.join('. ') : C.ear.none}</p>${s.plots.filter(q => (M || done) && q.kind !== 'help' && (q.who === m || q.m === m)).map(q => `<p class="plan"><em>${T.plot.title}</em> ${plotText(q)} ${plotSign(s, q)}</p>`).join('')}</div></div><div class="conv">${head2}`;
    const mine = t => `<p class="mine">${face(a)}<span>${t}</span></p>`, says = t => `<p class="quote">\u201c${t}\u201d</p>`, end = btn('done', '', C.done, 'gold big') + '</div></div>';
    const odd = arg => `<p class="odd">${C.ifWorks(pct(Sim.chance(s, a, p, done, arg).p))}</p>`;
    if (done === 'court') return h + mine(L.court) + says(V.court) + odd() + `<p class="now y">${Sim.isP5(m) ? C.court.now(member(m), T.relation(Sim.mood(s, m))) : C.court.nowSmall(member(m))}</p>` + end;
    const sum = () => { const t = tally(s, Sim.votes(s, d)); return `<div class="part"><h3>${C.after}</h3><p>${T.dock.votes(t.yes, tune.votes_needed)}${t.veto ? `, <i class="dn">${T.dock.veto(t.veto)}</i>` : `, <i class="up">${C.noVeto}</i>`}</p></div><div class="rowv">${s.seats.map(x => { const q = Sim.votes(s, d)[x].v; return `<span class="${x === m ? 'me' : ''} ${q}">${face(x)}<em>${seatName(x)}</em></span>`; }).join('')}</div>`; };
    if (done === 'answer') { const n = Sim.needAt(s, p), q = NEEDS[n]; return h + mine(C.aid.mine[q.kind]) + says(C.aid.says[V.t]) + `<p class="odd">${C.ifWorks(pct(Sim.chance(s, a, p, 'answer').p))}</p><p class="now y">${signs(Sim.gives(s, a, n))}</p>` + end; }
    if (done) {
      if (done === 'trade') { const q = (s.deals || []).find(z => z.m === m) || {}; return h + mine(q.j ? X.mine(clause(q.slot, q.to, q.j), T.topic[q.j]) : '') + says(X.say[V.t]) + `<p class="now ${v.v}">${C.now(member(m), v.v, st.was)}</p>` + sum() + end; }
      const x = done === 'negotiate' && said ? said.arg : null; h += mine(x ? argOf(s, m, k, x) : L[done]) + says(x ? [heard > 0 ? V.like : heard < 0 ? V.hate : '', V.neg].filter(Boolean).join(' ') : done === 'promise' ? V.prom : V.press);
      if (x && heard && said.fresh) h += `<p class="found ${heard > 0 ? 'g' : 'b'}"><i class="orb">${ICON[APPEAL[x]]}</i>${heard > 0 ? C.found(V.who, C.ear[x]) : C.foundNot(V.who, C.ear[x])}</p>`;
      return h + odd(x) + `<p class="now ${v.v}">${C.now(member(m), v.v, st.was)}${v.n < 1 ? `<i class="far">${C.away(1 - v.n)}</i>` : ''}</p>` + sum() + end;
    }
    const foot = (task = 'negotiate') => `<div class="mate">${face(a)}<span>${T.agents[a].n}. ${whyOdds(Sim.chance(s, a, p, task))}</span>${st.arguing ? '' : btn('task', 'wait', T.trade.stand, 'link')}${btn('close', '', T.dock.close, 'link')}</div></div></div>`, foc = i => st.tasking && st.focus === i ? 'foc' : '';
    if (!M) { const J = s.agents[a].job, mine2 = J && J.to === p && J.task !== 'wait' ? J : null, isIt = (t, q) => mine2 && (t === 'text' ? ['negotiate', 'promise', 'press'].includes(J.task) && J.crisis === q : t === 'trade' ? J.task === 'trade' && J.crisis === q : t === 'answer' ? J.task === 'answer' : J.task === 'court');
      const pl = s.plots.find(q => q.kind !== 'help' && (q.who === m || q.m === m));
      return h + says(hi.text) + (pl ? `<p class="scheme"><b>${pl.who === m ? C.scheme : C.schemeOn(member(pl.who))}</b> ${plotText(pl)} <em>${plotSign(s, pl)}.</em> <i>${C.schemeStop}</i></p>` : '') + `<h2 class="what">${C.what}</h2><div class="mats ${matters(st).length > 5 ? 'many' : ''}">${matters(st).map((x, i) => { const [t, q] = x.split(':'), w2 = q && Sim.votes(s, s.drafts[q])[m].v, row = (pic, n, sub, end, c = '') => btn('matter', x, `${pic}<span><b>${n}</b><em>${isIt(t, q) ? `<i class="set">${C.set(shortName(a), T.tasks[J.task][0])}</i>` : sub}</em></span><strong class="${c}">${end}</strong>`, foc(i));
      if (t === 'text') return row(photo(q), C.of.text(q), w2 === 'y' ? C.sub.have : `${C.away(1 - Sim.votes(s, s.drafts[q])[m].n)}. ${C.sub.text}`, C.stand[w2], w2 === 'y' ? 'up' : w2 === 'u' ? 'am2' : 'dn');
      if (t === 'trade') { const o = Sim.offer(s, m, q); return row(`<i class="orb">${ICON.support}</i>`, C.of.trade(T.topic[q]), C.sub.trade(T.topic[q], T.topic[o.j]), C.sub.offer, 'am2'); }
      if (t === 'answer') { const n = Sim.needAt(s, p); return row(`<i class="orb hlp">${ICON[NEEDS[n].kind]}</i>`, T.needs[n][0], C.sub.need, T.asking.left ? T.asking.left(s.needs[n].left) : '', 'hlp'); }
      return row(`<i class="orb">${ICON.court}</i>`, C.of.bond(member(m)), C.sub.bond, Sim.isP5(m) ? T.relation(s.rel[m]) : '', s.rel[m] < 0 ? 'dn' : s.rel[m] > 0 ? 'up' : ''); }).join('')}</div>` + foot(); }
    if (M === 'bond') { const off = !Sim.warmer(s, m), f = Sim.isP5(m) ? s.rel[m] : Math.round(Sim.feel(s, m)); return h + says(C.bond[V.t][f > 0 ? 2 : f < 0 ? 0 : 1]) + `<p class="now ${f > 0 ? 'y' : f < 0 ? 'v' : ''}">${Sim.isP5(m) ? `${T.relation(s.rel[m])}. ${s.owed[m] ? T.ledger.owes(s.owed[m]) : T.ledger.pays(Sim.due(s, m, s.rel[m]))}.` : C.bondSmall(f)}</p><div class="part"><h3>${C.win2}</h3><p>${C.action(shortName(a))}</p></div><div class="says">${btn('task', 'court', `<i class="orb">${ICON.court}</i><span><b>${L.court}${off ? '' : chanceOf(s, a, p, 'court')}</b><em><strong>${T.tasks.court[0]}.</strong> ${court(s, m)}</em></span>`, `ball ${foc(0)}`, off ? 'disabled' : '')}</div>` + foot('court'); }
    if (M === 'answer') { const n = Sim.needAt(s, p); if (n) { const cost = Sim.price(s, { to: p, task: 'answer' }, a), poor = s.budget - Sim.committed(s, a) < cost; return h + `<p class="quote">${T.needs[n][1]}</p><div class="part"><h3>${T.tasks.answer[0]}</h3><p>${C.action(shortName(a))}</p></div><div class="says">${btn('task', 'answer', `<i class="orb">${ICON[NEEDS[n].kind]}</i><span><b>${C.aid.mine[NEEDS[n].kind]}${chanceOf(s, a, p, 'answer')}</b><em><span class="vs">${signs(Sim.gives(s, a, n))}</span> ${cost ? T.costs(cost) + '.' : ''} ${poor ? `<i class="dn">${T.asking.broke}.</i>` : ''}</em></span>`, `ball ${foc(0)}`, poor ? 'disabled' : '')}</div>` + foot('answer'); } }
    if (M === 'trade' && of) { const o = s.drafts[of.j], a0 = tally(s, Sim.votes(s, o)), a1 = tally(s, Sim.votes(s, { ...o, [of.slot]: of.to })); return h + says(X.asks[V.t](T.topic[of.j], T.topic[k])) + `<div class="two"><div><h3>${C.get}</h3><p class="ld up">${X.gives(member(m), of.then === 'y')}</p><p>${C.of.text(k)}</p></div><div><h3>${C.give}</h3><p class="ld">${T.topic[of.j]}: \u2018${clause(of.slot, of.to, of.j)}\u2019</p><p class="dn">${X.there(a0.yes, a1.yes, a0.veto, a1.veto, T.topic[of.j], Sim.falls(o), Sim.falls({ ...o, [of.slot]: of.to }))}</p></div></div><div class="part"><h3>${T.tasks.trade[0]}</h3><p>${C.action(shortName(a))}</p></div><div class="says">${btn('task', `trade:${k}`, `<i class="orb">${ICON.support}</i><span><b>${C.shake}</b><em>${C.sure}</em></span>`, `ball ${foc(0)}`)}</div>` + foot(); }
    h += says(`${V.on[k] || ''} ${v.v === 'y' ? V.y : v.v === 'u' ? V.u : V.n}`) + `<p class="now ${v.v}">${member(m)} ${C.stand[v.v]}${v.n < 1 ? `<i class="far">${C.away(1 - v.n)}</i>` : ''}</p>`;
    if (v.v !== 'y' && !st.arguing) {
      const now = tally(s, Sim.votes(s, d)), then = w && tally(s, Sim.votes(s, { ...d, [w.slot]: w.to }));
      if (w || bad) h += `<div class="part"><h3>${C.change1}</h3><p>${C.free}</p></div>`;
      h += `<div class="wish"><p>\u201c${bad ? spoken('hate', bad[2], bad[3], k) + ' ' : ''}${w ? spoken('want', w.slot, w.to, k) || '' : SPOKEN.ok}\u201d</p>${w ? btn('amend', `${k}:${w.slot}:${w.to}`, `${ICON.paper}<span><b>${C.amend(clause(w.slot, w.to, k))}</b><em class="${then.veto < now.veto || then.yes > now.yes ? 'up' : then.veto > now.veto || then.yes < now.yes ? 'dn' : ''}">${C.deal(now.yes, then.yes, now.veto, then.veto)}</em></span>`, 'am') : ''}</div>`;
    }
    if (st.arguing) {
      const told = Sim.told(s, a, m); h += `<p class="hint pk">${told ? C.madeIt : C.pick}</p><div class="says">` + choices(st).map((q, i) => { const [t, , x] = q.split(':'), foc = st.focus === i && st.tasking ? 'foc' : ''; if (t === 'back') return ''; const e = ears[x] || 0, c = pct(Sim.chance(s, a, p, 'negotiate', e ? x : null).p);
        return btn('task', q, `<i class="orb">${ICON[APPEAL[x]]}</i><span><b>${argOf(s, m, k, x)}</b><em><strong>${C.appeal[x]}.</strong> <i class="${e > 0 ? 'up' : e < 0 ? 'dn' : ''}">${e > 0 ? C.want : e < 0 ? C.hates : C.unknown}.</i> <small class="pc ${c >= 70 ? 'hi' : c < 50 ? 'lo' : ''}">${c}%${e ? '' : ' ?'}</small></em></span>`, `ball ${foc}`, told && told !== x ? 'disabled' : ''); }).join('') + '</div>';
    } else {
      const j = s.agents[a].job, short = 1 - v.n > Sim.cap(s) - Sim.talked(v.why); h += `<div class="part"><h3>${v.v === 'y' ? C.sureOf : w || bad ? short ? C.winAnd : C.win : C.winOnly}</h3><p>${v.v === 'y' ? C.sureWhy : short ? `<span class="am3">${C.notEnough(C.steps(Sim.cap(s)).toLowerCase())}</span>` : C.action(shortName(a))}</p></div><div class="says">` + choices(st).map((q, i) => { const [t] = q.split(':'); if (t === 'matter') return ''; let tip = '', off = false; if (t === 'court') { off = !Sim.warmer(s, m); tip = court(s, m); } else if (t !== 'wait') { const n = Sim.preview(s, a, p, t, k), was = j && j.to === p && j.crisis === k; const base = was ? Sim.preview(s, a, p, 'wait', k).n : v.n, g = n.n - base; off = g <= 0; tip = off ? C.spent : `${C.gives(g, member(m), n.v, v.v)}${t === 'promise' ? ' ' + PROMISE_ASK(m) : t === 'press' && !Sim.has(a, 'charm') ? ' ' + C.grudge : ''}`; } return btn('task', q, `<i class="orb">${ICON[t]}</i><span><b>${L[t]}${t === 'wait' || off ? '' : chanceOf(s, a, p, t)}</b><em><strong>${T.tasks[t][0]}.</strong> ${tip}</em></span>`, `ball ${t === 'wait' ? 'dim' : ''} ${st.tasking && st.focus === i ? 'foc' : ''}`, off ? 'disabled' : ''); }).join('') + '</div>';
    }
    return h + foot();
  }
  // ---- the Council chamber: eleven people round a table, and each one says why
  const say = (s, m, r) => { const k = s.vote.draft.crisis; return calledOut(m, r, k, s.history.filter(h => h.crisis === k).length - 1, Math.floor(s.turn / tune.vote_every) + s.vote.n + s.seats.indexOf(m)); };
  function seats(s, res, now) { const R = ROOMS.council; return s.seats.map((m, i) => { const a = (-R.fan + 2 * R.fan * i / (s.seats.length - 1)) * Math.PI / 180, [x, y] = onPicture(R, R.seat * Math.sin(a), R.seat * Math.cos(a), 0.9), r = res[m]; return btn('seat', m, `<span class="pic">${face(m, r === 'y' ? 'g' : r === 'v' || r === 'n' ? 'b' : '')}${r ? `<i>${chair(r)}</i>` : ''}</span><span>${seatName(m)}</span>`, `mb ${r === 'a' ? 'ab' : r || ''} ${now === m ? 'now' : ''} ${Sim.isP5(m) ? 'p5' : ''}`, `style="left:${x.toFixed(0)}px;top:${y.toFixed(0)}px" aria-label="${member(m)}: ${T.status[r || 'a']}"`); }).join(''); }
  function chamber(st) {
    const s = st.sim, V = s.vote, c = st.council, d = V.draft, C = T.chamber, live = Sim.votes(s, d), res = {}, gone = c.order.slice(0, c.shown), done = V.done && c.told, need = tune.votes_needed;
    s.seats.forEach(m => { res[m] = V.done ? (gone.includes(m) ? V.res[m] : '') : live[m].v; });
    const yes = V.done ? gone.filter(m => V.res[m] === 'y').length : tally(s, live).yes, now = V.done && !done ? c.order[c.shown - 1] : null, r = now && V.res[now], stop = gone.some(m => V.res[m] === 'v');
    const pipsY = `<div class="yes">${Array.from({ length: s.seats.length }, (_, i) => `<i class="${i < yes ? 'o' : ''} ${i === need - 1 ? 'nd' : ''}"></i>`).join('')}</div>`;
    const stops = V.done ? [] : s.seats.filter(m => live[m].v === 'v'); // who would veto if the vote opened now
    let mid; if (now) mid = `<div class="spk ${r === 'a' ? 'ab' : r}" data-n="${now}"><div class="who9">${portrait(now, r === 'y' ? 'g' : r === 'a' ? '' : 'b')}<h2>${C.word[r]}</h2></div><p class="quote">\u201c${say(s, now, r)}\u201d</p><p class="by2">${VOICES[now].who}, ${member(now)}</p></div>`;
    else if (done) mid = `<div class="verd ${V.pass ? 'g' : 'b'}">${V.out.some(x => x[0] === 'solved') ? photo(d.crisis, 1) : ''}<h2>${V.pass ? C.passed : V.vetoes.length ? C.vetoed1 : C.short}</h2><p>${V.vetoes.length ? C.vetoed(V.vetoes.map(member).join(T.situation.and)) : C.yes(V.yes)}</p></div>`;
    else mid = `<div class="cnt"><b class="${yes >= need && !tally(s, live).veto ? 'up' : ''}">${yes}</b><span>${T.count(need)}</span>${pipsY}${stops.length ? `<em>${C.would(stops.map(member).join(T.situation.and))}</em>` : ''}</div>`;
    let side; if (!V.done) side = `<h3>${C.corridor}</h3>${V.moves.length ? V.moves.map(([p, m, x]) => `<div class="mv">${face(p)}<p>${C.moved(member(p), member(m), x)}</p></div>`).join('') : `<p>${C.none}</p>`}<p>${Sim.sgHome(s) ? C.home : C.away}</p><p class="hint">${C.favour(s.favours)}</p>`;
    else if (done) side = `<h3>${T.act.after}</h3>${V.out.map(x => `<p>${T.out[x[0]](x[1], x[2])}</p>`).join('')}${V.vetoes.length ? `<p class="hint">${Sim.asmRest(s) ? C.asmRest(Sim.asmRest(s)) : C.assemblyTip}</p>` : ''}`;
    else side = `<h3>${C.calls}</h3>${gone.slice().reverse().slice(0, 9).map(m => `<p class="cl2 ${V.res[m] === 'a' ? 'ab' : V.res[m]}"><span>${member(m)}</span><b>${C.word[V.res[m]]}</b></p>`).join('')}`;
    const foot = !V.done ? btn('vote', '', C.open, 'gold big') : !done ? btn('voice', '', C.nextOne, 'line big') + btn('hurry', '', C.faster, 'link') : (V.vetoes.length && !Sim.asmRest(s) ? btn('assembly', '', C.assembly, 'gold big') : '') + btn('after', '', V.n < V.of && !Sim.lose(s) ? C.nextItem(T.topic[s.agenda[V.n]]) : C.go, V.vetoes.length && !Sim.asmRest(s) ? 'line big' : 'gold big');
    return `<div class="arena cc ${c.shown || c.told ? '' : 'first'} ${done ? V.pass ? 'won' : 'lost' : ''}"><div class="hall0"><img class="pic9" src="assets/sales/council.jpg" alt=""><div class="dim"></div><div class="hd2"><h1>${C.title}</h1><p>${T.draft} ${T.drafts[d.crisis]}${V.of > 1 ? `. ${C.item(V.n, V.of)}` : ''}</p></div><div class="lawt"><div class="law2"><h4>${C.sheet}</h4>${SLOTS.filter(k => d[k] !== 'none').map((k, i) => `<p><em>${i + 1}</em>${clause(k, d[k], d.crisis)}</p>`).join('')}${done ? `<b class="stp ${V.pass ? 'g' : ''}">${C.stamp[V.pass ? 0 : V.vetoes.length ? 1 : 2]}</b>` : ''}</div>${V.done ? `<div class="tl"><b>${yes}</b><span>${T.count(need)}</span>${pipsY}${stop && !done ? `<em>${C.vetoed1}</em>` : ''}</div>` : ''}</div><div class="tab">${seats(s, res, now)}<div class="mid">${mid}</div></div><div class="side">${side}</div><div class="foot2">${foot}</div></div></div>`;
  }
  // ---- the General Assembly: every country in the hall
  // a point of a room, in metres, on the picture of 1600 x 900: x, y and how many pixels a metre is there
  function onPicture(R, x, y, z) {
    const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a.reduce((n, v, i) => n + v * b[i], 0), unit = v => { const l = Math.hypot(...v); return v.map(q => q / l); };
    const f = unit(sub(R.to, R.eye)), r = unit([f[1], -f[0], 0]), u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], p = sub([x, y, z], R.eye), d = dot(p, f), k = R.lens / 36 * 1600 / d;
    return [800 - R.shift * 1600 + dot(p, r) * k, 450 - dot(p, u) * k, k];
  }
  // one lamp for each country on the front of the desks, from left to right: angle, x, y, width, height, turn
  function places(n) {
    const R = ROOMS.assembly, F = R.fan * Math.PI / 180, tot = R.rows.reduce((a, b) => a + b[0], 0), out = []; let left = n;
    R.rows.forEach(([r, z], i) => { const k = i === 4 ? left : Math.round(n * r / tot); left -= k; for (let j = 0; j < k; j++) { const t = -F + 2 * F * (j + 0.5) / k, at = q => onPicture(R, (r - 0.54) * Math.sin(q), (r - 0.54) * Math.cos(q), z + 0.4), [x, y, m] = at(t), a = at(t - 0.02), b = at(t + 0.02), w = Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.04 * 2 * F / k; out.push([t, x, y, w * 0.86, 0.5 * m, Math.atan2(b[1] - a[1], b[0] - a[0])]); } });
    return out.sort((a, b) => a[0] - b[0]);
  }
  const nation = n => T.members[n] || n;
  // the answer from the floor: the power that vetoed, and then the group that could come over
  function debate(s, d, F) {
    const C = T.chamber, H = C.hall, [m, ask] = FLOOR_ASK[F.asks], known = VOICES[m];
    return `<h3>${H.debate}</h3><div class="flo b">${face(F.who, 'b')}<div><p class="quote">\u201c${FLOOR_NO[F.who]}\u201d</p><p class="by2">${VOICES[F.who].who}, ${member(F.who)}</p><p class="dn">${H.pulls(C.blocs[F.hit])}</p></div></div><div class="flo">${known ? face(m) : `<i class="orb">${ICON.address}</i>`}<div><p class="quote">\u201c${ask}\u201d</p><p class="by2">${known ? `${known.who}, ${member(m)}` : m}</p></div></div><div class="spc">${['words', 'money', 'none'].map(k => btn('deal', k, `<i class="orb">${ICON[{ words: 'paper', money: 'funds', none: 'wait' }[k]]}</i><span><b>${H.deals[k][0]}</b><em><strong>${H.about(F[k].y, F[k].n)}</strong> ${H.deals[k][1](F)}</em></span>`, 'ball', k === 'money' && !F.canPay ? 'disabled' : '')).join('')}</div>`;
  }
  function hall(st) {
    const s = st.sim, V = s.vote, q = st.council.asm, C = T.chamber, H = C.hall, A = V.asm, d = V.draft, all = Sim.nations(s), P = places(all.length), early = q.step === 'speech' || q.step === 'floor', F = q.floor, g = q.step === 'floor' ? F.none : Sim.guess(s, d, q.speech, q.favs), n = early ? 0 : q.shown, list = A ? A.list : [], done = q.step === 'done';
    const cur = n ? list[n - 1] : null, cnt = v => list.slice(0, n).filter(x => x.v === v).length, y = cnt('y'), no = cnt('n'), ab = cnt('a'), share = y + no ? y / (y + no) : 0;
    const desks = all.map(([b, m], i) => { const [, x, yy, w, h, turn] = P[i], v = i < n ? list[i].v : ''; return `<i class="dk ${v === 'a' ? 'ab' : v} ${i === n - 1 && !done ? 'now' : ''}" style="left:${x.toFixed(1)}px;top:${yy.toFixed(1)}px;width:${w.toFixed(1)}px;height:${h.toFixed(1)}px;rotate:${turn.toFixed(3)}rad" data-tip="seat:${m}"></i>`; }).join('');
    // the name of each group, outside its part of the hall
    const names = BLOCS.map(b => { const ix = all.map((x, i) => x[0] === b ? i : -1).filter(i => i >= 0), a = (P[ix[0]][0] + P[ix[ix.length - 1]][0]) / 2, [x0, yy] = onPicture(ROOMS.assembly, 24.5 * Math.sin(a), 24.5 * Math.cos(a), 8.3), x = Math.max(92, x0), yb = ix.filter(i => i < n && list[i].v === 'y').length; return btn('bloc', b, `<b>${C.blocs[b]}</b><span>${early ? `${Math.round(g.b[b])} / ${ix.length}${q.favs[b] ? `<em>${H.called}</em>` : ''}` : ix[0] < n ? `${yb} / ${ix.length}` : ''}</span>`, `bn ${q.speech && SPEECH[q.speech].includes(b) && q.step === 'speech' ? 'mv2' : ''} ${cur && cur.b === b && !done || q.step === 'floor' && b === F.asks ? 'on' : ''} ${q.step === 'floor' && b === F.hit ? 'dn2' : ''} ${q.favs[b] ? 'fv' : ''}`, `style="left:${x.toFixed(0)}px;top:${yy.toFixed(0)}px" ${q.step === 'speech' ? '' : 'disabled'}`); }).join('');
    let mid; if (early) mid = `<div class="cnt"><b>${g.y}<small>\u2013${g.n}</small></b><span>${H.guess(q.step === 'floor')}</span></div>`;
    else if (done) mid = `<div class="verd ${A.pass ? 'g' : 'b'}"><h2>${A.pass ? H.pass : H.fail}</h2><p>${A.pass ? H.passSub(A.yes, A.no) : H.failSub(A.yes, A.no)}</p></div>`;
    else mid = cur ? `<div class="nat ${cur.v === 'a' ? 'ab' : cur.v}"><h2>${nation(cur.n)}</h2><p>${{ y: H.yes, n: H.no, a: H.out }[cur.v]}</p></div>` : '';
    const bar = `<div class="scale"><div class="sc y" style="width:${(y + no ? share * 100 : 0).toFixed(1)}%"></div><div class="sc n" style="width:${(y + no ? 100 - share * 100 : 0).toFixed(1)}%"></div><i style="left:${(tune.assembly_share * 100).toFixed(1)}%"><span>${H.line}</span></i></div><div class="nums"><p class="y"><b>${y}</b>${H.yes}</p><p class="n"><b>${no}</b>${H.no}</p><p><b>${ab}</b>${H.out}</p></div>`;
    const side = q.step === 'speech' ? `<h3>${H.floor}</h3><div class="spc">${APPEALS.map(k => btn('speech', k, `<i class="orb">${ICON[APPEAL[k]]}</i><span><b>${ARGS[d.crisis][k]}</b><em>${H.moves(SPEECH[k].map(b => C.blocs[b]).join(T.situation.and))}</em></span>`, `ball ${q.speech === k ? 'on' : ''}`)).join('')}</div><p class="hint">${H.favour(s.favours - Object.values(q.favs).reduce((a, b) => a + b, 0))}</p>` : q.step === 'floor' ? debate(s, d, F) : bar + (done ? `<div class="aft">${V.out.map(x => `<p>${T.out[x[0]](x[1], x[2])}</p>`).join('')}${V.out.some(x => x[0] === 'solved') ? photo(d.crisis, 1) : ''}</div>` : `<p class="said2">\u201c${ARGS[d.crisis][q.speech]}\u201d</p>`);
    const foot = q.step === 'speech' ? btn('callvote', '', H.open, 'gold big', q.speech ? '' : 'disabled') : done ? btn('after', '', V.n < V.of && !Sim.lose(s) ? C.nextItem(T.topic[s.agenda[V.n]]) : C.go, 'gold big') : q.step === 'floor' ? '' : btn('hurry', '', C.faster, 'link');
    return `<div class="arena ga ${q.speech ? '' : 'first'} ${done ? A.pass ? 'won' : 'lost' : ''}"><div class="hall0"><img class="pic9" src="assets/sales/assembly.jpg" alt=""><div class="dim"></div><div class="room">${desks}${names}<div class="mid">${mid}</div></div><div class="hd2"><h1>${H.title}</h1><p>${T.draft} ${T.drafts[d.crisis]}. ${H.sub(all.length)}</p></div><div class="side">${side}</div><div class="foot2">${foot}</div></div></div>`;
  }
  // every delegation of the Council on one page: how they stand with you, what they want, how they would vote
  // the options, over any screen
  function options(st, play) {
    const O = T.options, o = st.opt, row = (k, inner) => `<div class="ln2"><b>${O[k][0]}</b><div>${inner}<p>${O[k][1]}</p></div></div>`, bar = k => `<div class="vol">${[0, 1, 2, 3, 4].map(n => btn('opt', `${k}:${n}`, n ? '' : O.none, `v${n} ${n && n <= o[k] ? 'on' : ''} ${!n && !o[k] ? 'off' : ''}`, `aria-label="${O[k][0]} ${n}"`)).join('')}</div>`, pick = (k, l) => `<div class="seg">${l.map(x => btn('opt', `${k}:${x}`, O.of[x], o[k] === x ? 'on' : '')).join('')}</div>`;
    return `<div class="sheet opts"><div class="ht"><h1>${O.title}</h1>${btn('opts', '', T.powers.close, 'link')}</div>${row('music', bar('music'))}${row('effects', bar('effects'))}${row('pace', pick('pace', ['calm', 'normal', 'quick']))}${row('tips', pick('tips', ['on', 'off']))}<div class="bts">${btn('full', '', O.full, 'line')}${play ? btn('leave', '', O.leave, 'line') : ''}</div>${play ? `<p class="hint">${O.saved}</p>` : ''}</div>`;
  }
  // the handbook: one page for each thing people ask how to do
  function book(st) {
    const B = T.book, k = st.powers.split(':')[1], p = B.pages[k] || B.pages.month;
    return `<div class="sheet book"><div class="ht"><h1>${B.title}</h1>${btn('powers', '', T.powers.close, 'link')}</div><div class="bk"><nav>${Object.keys(B.pages).map(q => btn('book', q, `<i class="orb">${ICON[B.pages[q].icon] || ''}</i>${B.pages[q].name}`, q === k ? 'on' : '')).join('')}</nav><div class="pg"><h2>${p.head}</h2>${p.text().map(([a, b]) => `<div class="ln2"><b>${a}</b><p>${b}</p></div>`).join('')}</div></div></div>`;
  }
  function powers(st) {
    const s = st.sim, W = T.powers, ks = Sim.open(s), votes = {}; for (const k of ks) votes[k] = Sim.votes(s, s.drafts[k]);
    const one = m => { const big = Sim.isP5(m), r = s.rel[m], ears = s.ears[m] || {}, know = APPEALS.filter(x => ears[x] > 0).map(x => `<p class="up">${W.cares(T.talk.ear[x])}</p>`).concat(APPEALS.filter(x => ears[x] < 0).map(x => `<p class="dn">${W.hates(T.talk.ear[x])}</p>`)), plan = s.plots.find(q => q.who === m && q.kind !== 'help');
      const meter = big ? `<div class="rm" data-say="${T.relation(r)}">${[-3, -2, -1, 0, 1, 2, 3].map(i => `<i class="${i === 0 ? 'z' : r < 0 && i < 0 && i >= r ? 'b' : r > 0 && i > 0 && i <= r ? 'g' : ''}"></i>`).join('')}<b>${T.relation(r)}</b></div><p class="mny ${s.owed[m] ? 'dn' : ''}">${s.owed[m] ? T.ledger.owes(s.owed[m]) : T.ledger.pays(Sim.due(s, m, r))}</p>` : '';
      return btn('capital', m + ':', `<div class="hd">${face(m, big ? r >= 2 ? 'g' : r <= -2 ? 'b' : '' : '')}<div><b>${member(m)}</b><em>${VOICES[m].who}</em>${big ? `<em class="vt">${W.veto}</em>` : ''}</div></div>${meter}<div class="vv">${ks.map(k => { const v = votes[k][m].v; return `<p data-about="${k}"><span>${T.topic[k]}</span><b class="${v}">${T.status[v]}</b></p>`; }).join('')}</div>${big || know.length ? `<div class="kn">${know.join('') || `<p>${W.nothing}</p>`}</div>` : ''}${plan ? `<p class="pl">${plotText(plan)}</p>` : ''}`, `po ${big ? 'p5' : ''}`); };
    return `<div class="sheet pows"><div class="ht"><div><h1>${W.title}</h1><p class="lead">${W.sub}</p></div>${btn('powers', '', W.close, 'link')}</div><div class="five">${s.seats.filter(Sim.isP5).map(one).join('')}</div><div class="six">${s.seats.filter(m => !Sim.isP5(m)).map(one).join('')}</div></div>`;
  }
  // ---- the box that explains whatever is under the pointer
  function explain(st, what) {
    const s = st.sim, [k, x, y, t] = what.split(':'), W = T.say, head = (h, v) => `<h5>${h}${v !== undefined ? `<b>${v}</b>` : ''}</h5>`, sign = (n, bad) => `<b class="${n > 0 !== !!bad ? 'up' : 'dn'}">${n > 0 ? '+' : '\u2212'}${Math.abs(n)}</b>`;
    const past = (key, bad) => { const l = ((s.why || {})[key] || []).slice(-6).reverse(); return `<h6>${W.last}</h6>` + (l.length ? l.map(([m, d, c, about]) => `<p class="r"><span>${T.cause[c] ? T.cause[c](about) : T.cause.other()}<em>${T.dates[m - 1]}</em></span>${sign(d, bad)}</p>`).join('') : `<p>${W.none}</p>`); };
    if (k === 'legit') return head(T.legit, T.ofTen(s.legit)) + `<p>${T.tips.legit}</p>${past('legit')}<h6>${W.next}</h6><p>${W.dues(Sim.due(s, 'rest'))} ${W.out(s.legit)}</p>`;
    if (k === 'tension') { const hot = Sim.open(s).filter(q => s.crises[q].level >= 3).length; return head(T.tension, T.ofTen(s.tension, tune.tension_max)) + `<p>${T.tips.tension}</p>${past('tension', true)}<h6>${W.next}</h6><p class="${hot >= Sim.hotAt(s) ? 'dn' : ''}">${(hot >= Sim.hotAt(s) ? W.hotNow : W.hotOne)(Sim.hotAt(s))}</p><p>${W.war(tune.tension_max - s.tension)}</p>`; }
    if (k === 'favours' || k === 'budget') return head(T[k], k === 'budget' ? T.million(s.budget) : s.favours) + `<p>${T.tips[k]}</p>`;
    if (PILLARS.includes(k)) return head(T.pillars[k], s.pillars[k]) + `<p>${W[k]}</p><p class="up">${(q => Sim.precOpen(s).some(z => z[0] === k) ? T.prec.now : q === null ? T.prec.all : T.prec.next(q))(nextStep(s, k)).replace(/^./, z => z.toUpperCase())}.</p>${past(k)}`;
    if (k === 'odds') { const c = Sim.chance(s, x, y, t), sk = tune.chance_step * c.why[0][1], rest = c.why.slice(1).filter(q => q[1]), base = c.p - sk - rest.reduce((n, q) => n + q[1], 0), line = (n, v) => `<p class="r"><span>${n}</span>${sign(pct(v))}</p>`; return head(T.tasks[t] ? T.tasks[t][0] : '', pct(c.p) + '%') + `<p>${T.agents[x].n}, ${T.places[y]}</p><p class="r"><span>${W.base}</span><b>${pct(base)}%</b></p>${line(`${T.skills[c.why[0][0]]} ${c.why[0][1]}`, sk)}${rest.map(q => line(T.luck[q[0]].replace(/^./, z => z.toUpperCase()), q[1])).join('')}`; }
    if (k === 'seat') { const d = s.vote && s.phase === 'council' ? s.vote.draft : s.draft; if (!d) return ''; const v = Sim.votes(s, d)[x]; return head(member(x), T.status[v.v]) + v.why.filter(q => q[1]).map(q => `<p class="r"><span>${q[0] === 'clause' ? clause(q[2], q[3], d.crisis) : why(q, x)}</span>${sign(q[1])}</p>`).join('') + `<p class="m">${VOICES[x].who}. ${Sim.isP5(x) ? T.relation(s.rel[x]) + '.' : ''}</p>`; }
    if (k === 'month') { const p = (course(s) || [])[x - 1]; if (!p) return ''; const of = (key, bad) => ((s.why || {})[key] || []).filter(q => q[0] === +x).map(([, d, c, about]) => `<p class="r"><span>${T.cause[c] ? T.cause[c](about) : T.cause.other()}</span>${sign(d, bad)}</p>`).join(''); return head(T.dates[x - 1]) + `<h6>${T.legit} ${p[0]}</h6>${of('legit') || `<p class="m">${T.end.same}</p>`}<h6>${T.tension} ${p[1]}</h6>${of('tension', true) || `<p class="m">${T.end.same}</p>`}`; }
    if (k === 'city') { const m = PLACES[x][2], seat = m && s.seats.includes(m), who = roster(s).filter(a => s.agents[a].at === x).map(shortName), votes = seat ? Sim.open(s).map(q => { const v = Sim.votes(s, s.drafts[q])[m].v; return `<p class="r"><span>${T.topic[q]}</span><b class="${v === 'y' ? 'up' : v === 'v' ? 'dn' : ''}">${T.status[v]}</b></p>`; }).join('') : '', plan = s.plots.find(q => q.who === m && q.kind !== 'help' && SEAT[m] === x); return head(T.places[x], seat ? member(m) : undefined) + (seat ? `<p>${VOICES[m].who}. ${Sim.isP5(m) ? `${T.relation(s.rel[m])}. ${T.powers.veto}.` : ''}</p>${votes}` : '') + (plan ? `<p class="dn">${plotText(plan)}</p>` : '') + (who.length ? `<p>${W.here(who.join(', '))}</p>` : '') + (Sim.officeAt(s, x) ? `<p class="bl">${T.officeFor(T.places[Sim.officeAt(s, x)], T.region[Sim.region(x)], Math.round(tune.office_chance * 100))}</p>` : '') + `<p class="m">${seat ? W.seat : W.city}</p>`; }
    if (k === 'crisis') { const c = s.crises[x]; if (!c || c.state !== 'open') return ''; return head(T.places[x], levelText(c)) + `<p>${T.born[x]}</p>${Sim.danger(s, x) ? `<p class="dn">${T.warn}</p>` : ''}${c.mission ? `<p class="up">${T.ui.mission}</p>` : ''}<p class="m">${T.situation.open}</p>`; }
    return '';
  }
  // the first of the month: the newspaper on the left, and on the right what has landed on your desk
  function morning(st) {
    const s = st.sim, F = T.front, b = T.briefing, first = s.turn === 1, last = s.turn - 1, dl = s.dilemma, news = [], logged = (c, k) => (c.log || []).some(x => x.key === k && x.turn === last);
    for (const k in s.crises) { const c = s.crises[k]; for (const how of ['lost', 'solved']) if (c.state === how && logged(c, how)) news.push([F[how][k], T[how][k], photo(k, how === 'solved')]); }
    for (const k of first ? ['suez', 'budapest'] : s.news || []) news.push([F.born[k], T.born[k], photo(k)]);
    for (const x of s.history.filter(x => x.turn === last)) { const how = x.asm ? 'asm' : x.pass ? 'pass' : x.vetoes.length ? 'veto' : 'short', c = s.crises[x.crisis]; if (c.state === 'open') news.push([F[how](T.topic[x.crisis], x.vetoes && x.vetoes.map(member)), (f => (Array.isArray(f) ? f[x.turn % f.length] : f[x.crisis])(x.yes, x.vetoes && x.vetoes.map(member).join(T.situation.and).replace(/^./, z => z.toUpperCase())))(F.story[how]), photo(x.crisis, x.pass || x.asm)]); }
    const told = new Set((first ? ['suez', 'budapest'] : s.news || []).concat(s.history.filter(x => x.turn === last).map(x => x.crisis))), moved = Object.keys(s.crises).filter(k => { const c = s.crises[k]; return c.state === 'open' && c.sure && s.before && k in s.before && c.level !== s.before[k] && !told.has(k); }).sort((x, y) => (s.crises[y].level - s.before[y]) - (s.crises[x].level - s.before[x]));
    for (const k of moved) { const up = s.crises[k].level > s.before[k]; news.push([F[up ? 'grew' : 'eased'][k], T.story[k].stage[Math.min(4, s.crises[k].level)], photo(k, !up)]); }
    for (const k of s.notes || []) if (b[k]) news.push([F.notes[k] || '', b[k], '']);
    if (T.papers.of[s.turn]) news.push([T.papers.head[s.turn], T.papers.of[s.turn], '']);
    if (!news.length) news.push([F.quiet[0], F.quiet[1], '']);
    news.sort((x, y) => !!y[2] - !!x[2]); const [h, p, pic] = news[0], rest = news.slice(1, 4);
    const fronts = Object.keys(s.crises).filter(k => s.crises[k].state === 'open'), was = s.before || {}, list = fronts.length ? `<div class="fp-fronts"><h4>${F.fronts}</h4>${fronts.map(k => { const c = s.crises[k], d = c.level - was[k], w = !c.sure ? ['rumour', ''] : !(k in was) ? ['fresh', 'dn'] : d > 0 ? ['worse', 'dn'] : d < 0 ? ['better', 'up'] : ['same', '']; return `<div><b>${T.places[k]}</b>${pips(...levelOf(c))}<em class="${w[1]}">${F[w[0]]}</em></div>`; }).join('')}</div>` : '';
    // a quiet front page also tells what each of the five did
    const seen5 = first ? [] : (s.report || []).filter(x => x.a && x.task && newsText(x)).slice(0, 4), crew = seen5.length && (rest.length < 2 && !pic || !rest.length) ? `<div class="fp-seen"><h4>${F.crew}</h4>${seen5.map(x => `<p class="${x.ok ? '' : 'no'}">${face(x.a)}<span>${newsText(x)}</span></p>`).join('')}</div>` : '';
    const paper = `<article class="fp-page"><header><span>${F.price}</span><h1>${F.name}</h1><span>${F.edition}</span></header><p class="fp-date">${T.dates[last]}<i></i>${T.turnOf(s.turn, tune.turns)}</p><div class="fp-lead ${pic ? '' : 'fp-bare'} ${p.length < 90 ? 'fp-short' : ''}"><h2>${h}</h2>${pic}<div><p>${p}</p>${list}</div></div>${rest.length ? `<div class="fp-cols" style="--n:${rest.length}">${rest.map(([h, p, pic]) => `<section>${pic}<h3>${h}</h3><p>${p}</p></section>`).join('')}</div>` : ''}${crew}</article>`;
    let d = alarms(s).map(([a, ...x]) => `<div class="fp-memo"><h3>${a[0]}</h3><p>${a[1](...x)}</p></div>`).join('');
    d += (s.asks || []).map(k => `<div class="fp-wire"><h4>${F.wire}</h4><h3>${T.needs[k][0]}</h3><p>${T.needs[k][1]}</p><span class="vs">${T.asking.miss}: ${signs(NEEDS[k].miss)}</span></div>`).join('');
    if (s.swing) d += `<div class="fp-memo fp-bank ${s.swing.how === 'late' ? 'fp-late' : ''}"><h3>${T.swing.title}</h3><p>${T.swing[s.swing.how][s.swing.p]}</p></div>`;
    if (dl) { const [t, q, o] = T.dilemmas[dl], w = Sim.whose(dl) || LETTER_FROM[dl], tc = Sim.turning(dl), im = tc ? photo(tc) : w ? portrait(w) : LETTER_PIC.includes(dl) ? `<img class="foto" src="assets/cartes/${dl}.jpg" alt="">` : '';
      d += `<div class="fp-note">${im ? `<div class="fp-clip ${w && !tc ? 'fp-who' : ''}">${im}</div>` : ''}<div>${tc ? `<p class="where">${crisisName(tc)}${pips(...levelOf(s.crises[tc]))}${levelText(s.crises[tc])}</p>` : ''}<h2>${t}</h2><p>${q}</p></div><div class="fp-two">${o.map((x, i) => btn('dilemma', i, `<b>${x}</b><span class="vs">${effects(Sim.DILEMMAS[dl][i])}</span>`, 'opt')).join('')}</div></div>`; }
    else { const n = (tune.vote_every - s.turn % tune.vote_every) % tune.vote_every, m = s.turn === tune.turns ? b.last : F.council(n); d += `<div class="fp-pad"><h4>${F.today}</h4><p>${first ? `${b.first[1]} ` : ''}${m}</p>${btn('work', '', b.read, 'gold big')}</div>`; }
    return `<div class="fp-desk">${paper}<div class="fp-tray">${d}</div></div>`;
  }
  function modal(st) {
    const s = st.sim; if (st.powers === 'opts') return options(st, true); if (s.phase === 'plan') return talking(st) || st.reply ? dialogue(st) : st.dossier ? dossier(st) : st.powers === 'prec' ? precedents(st) : typeof st.powers === 'string' ? book(st) : st.powers ? powers(st) : '';
    if (s.phase === 'brief' && s.turn === 1 && !s.oath && st.swearing) { const O = T.oath, gift = { peace: tune.oath_strength, small: tune.oath_favours, law: tune.oath_justice }; return `<div class="sheet oath"><h1>${O.title}</h1><p class="lead">${O.sub(tune.oath_points)}</p><div class="three">${OATHS.map((k, i) => btn('oath', k, `<i class="orb">${ICON[{ peace: 'negotiate', small: 'talks', law: 'rights' }[k]]}</i><b>${O[k][0]}</b><em>${O[k][1](tune['oath_' + k])}</em><em class="up">${O[k][2](gift[k])}</em>`, `opt ${st.focus === i ? 'foc' : ''}`)).join('')}</div></div>`; }
    if (s.phase === 'brief') {
      return morning(st);
    }
    if (s.phase === 'council') return st.council.asm ? hall(st) : chamber(st);
    return '';
  }
  // the end: the verdict on the left, and on the right what the archive will say, month by month
  function chronicle(s) {
    const E = T.end, l = [], and = x => x.map(member).join(T.situation.and);
    for (const x of s.history) l.push(x.asm ? [x.turn, 2, E.asm(T.topic[x.crisis])] : x.pass ? [x.turn, 2, E.passed(T.topic[x.crisis], x.yes)] : x.vetoes.length ? [x.turn, 1, E.veto(T.topic[x.crisis], and(x.vetoes))] : [x.turn, 0, T.situation.vote(x)]);
    for (const k in s.crises) { const c = s.crises[k], log = c.log || []; if (c.state === 'open') continue; const at = log.filter(x => x.key === c.state).pop() || s.history.filter(x => x.crisis === k).pop() || { turn: s.turn }; l.push([at.turn, 3, T[c.state][k], c.state === 'solved' ? 'up' : 'dn']); }
    for (const [k, i, t] of s.log) if (t && T.dilemmas[k]) l.push([t, 0, T.end.chose(T.dilemmas[k][0], T.dilemmas[k][2][i])]);
    for (const k in s.precAt || {}) l.push([s.precAt[k], 1, T.prec.chose(T.prec.of[k][0])]);
    return l.map((x, i) => [...x.slice(0, 3), x[3] || '', i]).sort((x, y) => y[1] - x[1] || x[4] - y[4]).slice(0, 6).sort((x, y) => x[0] - y[0] || x[1] - y[1]);
  }
  // legitimacy and tension, month by month, on the one scale of ten they share. trail[i] is how month i + 1 ended
  const course = s => s.trail && s.trail.length >= Math.min(s.turn, tune.turns) - 1 ? [...s.trail.slice(0, s.turn - 1), [s.legit, s.tension]] : null;
  function chart(s) {
    const l = course(s); if (!l || l.length < 3) return '';
    const W = 650, H = 158, L = 26, R = 112, top = 12, low = H - 26, M = tune.tension_max, X = i => L + i * (W - L - R) / (l.length - 1), Y = v => low - Math.max(0, Math.min(M, v)) / M * (low - top), line = k => l.map((p, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(p[k]).toFixed(1)}`).join('');
    const end = l[l.length - 1], y = [Y(end[0]), Y(end[1])], gap = 20 - Math.abs(y[0] - y[1]), up = y[0] <= y[1] ? 0 : 1; if (gap > 0) { y[up] -= gap / 2; y[1 - up] += gap / 2; const over = Math.max(...y) - (low + 2), under = top - 2 - Math.min(...y); if (over > 0) { y[0] -= over; y[1] -= over; } if (under > 0) { y[0] += under; y[1] += under; } }
    const step = l.length > 9 ? 3 : l.length > 5 ? 2 : 1, w = (W - L - R) / (l.length - 1);
    return `<svg class="course" viewBox="0 0 ${W} ${H}" role="img" aria-label="${T.end.course}: ${T.legit} ${end[0]}, ${T.tension} ${end[1]}">${[0, M / 2, M].map(v => `<path class="gr" d="M${L} ${Y(v)}H${W - R}"/><text x="${L - 8}" y="${Y(v) + 5}" text-anchor="end">${v}</text>`).join('')}${l.map((p, i) => i % step ? '' : `<text x="${X(i)}" y="${H - 5}" text-anchor="${i ? 'middle' : 'start'}">${T.dates[i].slice(0, 3)}${i === 0 || T.dates[i].startsWith('January') ? ' ' + T.dates[i].slice(-4) : ''}</text>`).join('')}
      <path class="ln k0" d="${line(0)}"/><path class="ln k1" d="${line(1)}"/>${[0, 1].map(k => `<circle class="k${k}" cx="${X(l.length - 1)}" cy="${Y(end[k])}" r="5"/><text class="nm" x="${W - R + 14}" y="${y[k] + 5}">${k ? T.end.short[1] : T.end.short[0]} ${end[k]}</text>`).join('')}
      ${l.map((p, i) => `<g data-tip="month:${i + 1}"><rect x="${X(i) - w / 2}" y="${top}" width="${w}" height="${low - top}"/><path d="M${X(i)} ${top}V${low}"/><circle class="k0" cx="${X(i)}" cy="${Y(p[0])}" r="4.5"/><circle class="k1" cx="${X(i)}" cy="${Y(p[1])}" r="4.5"/></g>`).join('')}</svg>`;
  }
  // a game lost: the three things that weighed most
  function blame(s) {
    const E = T.end, key = { war: 'tension', ignored: 'legit' }[s.over]; if (!key) return ''; const sum = {};
    for (const [m, d, c, about] of (s.why || {})[key] || []) if (key === 'tension' ? d > 0 : d < 0) { const n = T.cause[c] ? T.cause[c](about) : T.cause.other(), q = sum[n] = sum[n] || [0, m]; q[0] += d; q[1] = m; }
    const l = Object.entries(sum).sort((a, b) => Math.abs(b[1][0]) - Math.abs(a[1][0]) || b[1][1] - a[1][1]).slice(0, 4); return l.length ? `<h3>${E.blame}</h3><div class="blm">${l.map(([n, [d, m]]) => `<p><b>${n}</b><em>${T.dates[m - 1]}</em><span>${d > 0 ? '+' : '\u2212'}${Math.abs(d)} ${key === 'tension' ? T.tension.toLowerCase() : T.legit.toLowerCase()}</span></p>`).join('')}</div>` : '';
  }
  function ending(st) {
    const s = st.sim, ver = Sim.verdict(s), E = T.end, [t, p] = s.over ? T.over[s.over] : T.verdict[ver.rank], by = P5.slice().sort((x, y) => s.rel[y] - s.rel[x]), ends = [[by[0], 0], [by[4], 1]].filter(([m, i]) => s.over || (i ? s.rel[m] < 0 : s.rel[m] > 0)), told = chronicle(s), story = s.over ? told.slice(-3) : told;
    const F = T.front, set = Object.keys(s.precAt || {}), signed2 = ver.oath && !s.over;
    const paper = `<article class="fp-page fp-last"><header><span>${F.price}</span><h1>${F.name}</h1><span>${F.edition}</span></header><p class="fp-date">${T.dates[Math.min(s.turn, T.dates.length) - 1]}<i></i>${T.turnOf(Math.min(s.turn, tune.turns), tune.turns)}</p><h2 ${t.length > 20 ? 'class="lo"' : ''}>${t}</h2><p class="fp-sub">${p}</p>
      <ul class="fp-wall" style="--n:${Object.keys(s.crises).length}">${Object.keys(s.crises).map(k => { const c = s.crises[k]; return `<li>${photo(k, c.state === 'solved')}<b>${crisisName(k)}</b><span class="${c.state === 'solved' ? 'up' : c.state === 'lost' ? 'dn' : ''}">${c.state === 'open' ? E.state.open(c.level) : E.state[c.state]}</span></li>`; }).join('')}</ul>
      ${s.over ? blame(s) : ''}${story.length ? `<h3>${E.story}</h3><ol>${story.map(([m, , x, c]) => `<li><b>${T.dates[m - 1]}</b><span class="${c}">${x}</span></li>`).join('')}</ol>` : ''}</article>`;
    const tray = `<div class="fp-pad fp-sum"><div class="four">${PILLARS.map(k => `<div><b>${s.pillars[k]}</b><span>${T.pillars[k]}</span></div>`).join('')}</div>${s.over ? '' : `<p>${E.sum(ver.total - ver.oath, ver.low)}</p>`}${s.oath ? `<p class="${signed2 ? 'up' : 'dn'}">${signed2 ? T.oath.end.kept(ver.oath) : T.oath.end.not}</p>` : ''}${(g => g ? `<h4>${E.course}</h4>${g}` : '')(chart(s))}</div>
      <div class="fp-pad fp-crew"><div class="crew">${Object.keys(s.agents).map(a => `<div>${face(a)}<span>${shortName(a)}<em>${E.learned(s.agents[a].lvl - 1)}</em></span></div>`).join('')}</div>${set.length ? `<h4>${T.prec.title}</h4><p>${set.map(k => T.prec.of[k][0]).join(', ')}</p>` : ''}</div>
      ${ends.slice(0, set.length > 5 ? 1 : 2).map(([m, i]) => `<div class="fp-memo fp-bye ${i ? '' : 'fp-bank'}">${face(m, i ? 'b' : 'g')}<div><p class="quote">\u201c${s.over ? LOST[s.over][m] : FAREWELL[m][i]}\u201d</p><p class="fp-by">${VOICES[m].who}, ${member(m)}</p></div></div>`).join('')}
      <div class="bts">${btn('again', '', T.again, 'gold big')}<span class="hint">${E.restart}</span></div>`;
    return `<div class="desp fin ${s.over ? 'lost' : ''}" style="background-image:url(assets/sales/${s.over || ver.rank === 1 ? 'empty' : 'assembly'}.jpg)"></div><div class="end fp-desk ${s.over ? 'lost' : ''}">${paper}<div class="fp-tray e2">${tray}</div></div>`;
  }
  // the games played before on this computer
  function before() {
    const l = terms(), B = T.before; if (!l.length) return ''; const best = Math.max(...l.map(x => x.total)), show = l.slice(0, 4), top = l.find(x => x.total === best && best > 0); if (top && !show.includes(top)) show[3] = top;
    return `<div class="terms"><h3>${B.title}</h3>${show.map(x => `<p class="${x === top ? 'best' : ''}"><b>${x.over ? T.over[x.over][0] : T.verdict[x.rank][0]}</b><span>${x.over ? B.until(T.dates[x.turn - 1]) : B.points(x.total)}</span><em>${[B.solved(x.solved), T.hard.end[x.hard + 1], x === top ? B.best : ''].filter(Boolean).join('. ')}</em></p>`).join('')}</div>`;
  }
  // the title: the name, one line, and a menu. The keys live in the handbook
  const title = st => before() + `<div class="ttl"><h1>${T.title}</h1><p class="lead">${T.tagline}</p><nav class="menu">${[...(st.saved ? [['resume', '']] : []), ['start', ''], ['trial', 'council'], ['trial', 'assembly'], ['book', ''], ['opts', '']].map(([a, v], i) => { const [n, d] = T.menu[v || a]; return btn(a, v, `<b>${n}</b><span>${d}</span>`, i ? '' : 'first'); }).join('')}</nav>${World.ready ? '' : `<p class="hint">${T.loading}</p>`}</div>`;
  // the map as an answer: by vote on one resolution, or by how they get on with you. With the resolution open it always shows votes
  const mapped = st => st.sim.phase !== 'plan' ? 'land' : st.res && st.sim.draft ? 'votes' : st.map || 'land';
  const mapTopic = st => { const s = st.sim, o = Sim.open(s).filter(k => s.drafts[k]); return st.res && s.draft ? s.draft.crisis : o.includes(st.mapOn) ? st.mapOn : s.draft ? s.draft.crisis : o[0]; };
  const liking = (s, m) => Math.max(-2, Math.min(2, Sim.isP5(m) ? s.rel[m] : Math.round(Sim.feel(s, m))));
  function colours(st) {
    const s = st.sim, mode = mapped(st), out = {}; if (mode === 'land') return null;
    const k = mapTopic(st), v = mode === 'votes' && k ? Sim.votes(s, s.drafts[k]) : null; if (mode === 'votes' && !v) return null;
    for (const m of [...P5, ...s.seats.filter(x => !Sim.isP5(x))]) out[LAND[m]] = v ? PAINT.votes[v[m].v] : PAINT.friends[liking(s, m)];
    return out;
  }
  function modes(st) {
    const s = st.sim, M = T.maps, mode = mapped(st); if (s.phase !== 'plan') return '';
    const row = ['land', 'votes', 'friends'].map(k => `<button data-act="map" data-val="${k}" class="${mode === k ? 'on' : ''}" data-say="${mode === k ? "" : M.tip[k]}">${M[k]}</button>`).join(''); if (mode === 'land') return `<div class="modes">${row}</div>`;
    const by = colours(st) || {}, used = new Set(Object.values(by)), sw = (c, t) => used.has(c) ? `<span><i style="background:${c}"></i>${t}</span>` : '', top = mapTopic(st), o = Sim.open(s).filter(k => s.drafts[k]);
    return `<div class="modes">${row}</div><div class="legend"><p>${mode === 'votes' ? M.about : M.like}</p>${mode === 'votes' ? `<p class="on2">${o.map(k => `<button data-act="mapon" data-val="${k}" class="${k === top ? 'on' : ''}">${T.topic[k]}</button>`).join('')}</p>` : ''}<div>${mode === 'votes' ? ['y', 'u', 'a', 'n', 'v'].map(v => sw(PAINT.votes[v], T.status[v])).join('') : [2, 1, 0, -1, -2].map(v => sw(PAINT.friends[v], T.relation(v))).join('')}</div></div>`;
  }
  const tools = st => modes(st) + (st.sim.phase === 'plan' ? btn('powers', '', T.powers.open, 'pw1') : '') + ['europe', 'hq', 'world'].map(k => btn('view', k, T[k])).join('') + (st.sim.phase === 'plan' ? btn('book', '', T.book.open) : '') + (st.muted ? btn('mute', '', T.soundOff) : '') + btn('opts', '', T.options.title);

  // ---- labels on the map
  function makeLabels() {
    let h = T.countries.map(([n, lo, la, big], i) => `<div class="pa" id="n${i}">${n}</div>`).join(''); for (const k in T.newCountries) h += `<div class="pa" id="n${k}">${T.newCountries[k][0]}</div>`;
    for (const k in PLACES) h += `<button class="ci" id="p-${k}" data-act="visit" data-val="${k}" data-tip="city:${k}"><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M7 1l6 6-6 6-6-6z"/></svg><i class="bu">${ICON.office}</i><span>${T.places[k]}</span><em>${T.act.later}</em></button>`;
    for (const k in CRISES) h += `<button class="et" id="c-${k}" data-act="visit" data-val="${k}" data-tip="crisis:${k}"></button>`; for (const k in NEEDS) h += `<button class="nd ${k === 'refugees' ? 'lf' : ''}" id="d-${k}" data-act="need" data-val="${k}"><span class="orb">${ICON[NEEDS[k].kind]}</span><b>${T.needs[k][0]}</b></button>`; for (const a in AGENTS) h += `<button class="fi" id="a-${a}" data-act="agent" data-val="${a}" aria-label="${T.agents[a].n}">${face(a)}<i></i><span class="badge" style="display:none"></span></button>`;
    $('lab').innerHTML = h;
  }
  let listEnd = 0; // where the list on the left ends: names of the map do not go under it
  const put2 = (id, lo, la, dx, dy, vis) => { const e = labels[id] || (labels[id] = $(id)); if (!e) return; const p = vis && World.project(lo, la), x = p && p[0] / zoom, y = p && p[1] / zoom, H = innerHeight / zoom, on = p && p[2] < 1 && x > 14 && x < innerWidth / zoom - (wide ? id[0] === 'p' ? 530 : 470 : id[0] === 'p' ? 90 : 40) && y + (id[0] === 'c' ? dy : 0) > (x < 980 ? id[0] === 'a' ? 146 : 172 : x > innerWidth / zoom - 270 ? 112 : 62) && y < H - 190 && !(x + dx < (id[0] === 'p' && LEFTY[id.slice(2)] ? 356 : 312) && y + dy < listEnd); e.style.display = on ? '' : 'none'; if (on) e.style.transform = `translate(${(p[0] / zoom + dx).toFixed(1)}px,${(p[1] / zoom + dy).toFixed(1)}px)`; };
  const LEFTY = { cairo: 1, geneva: 1, paris: 1, nicosia: 1, peking: 1, washington: 1, london: 1, vienna: 1 }, CR = { suez: [18, 16], budapest: [20, -20], algiers: [16, 14], nicosia: [-150, -62], damascus: [22, 0] };
  let wide = false; // true while the resolution is open and takes the right of the map
  function place(st, scene) {
    wide = !!(st.res && st.sim.phase === 'plan');
    const s = st.sim, d = World.view.d, play = scene === 'play'; $('lab').style.display = play && World.ready ? '' : 'none'; if (!play || !World.ready) return;
    T.countries.forEach(([, lo, la, big], i) => put2('n' + i, lo, la, 0, 0, big ? d < 240 : d < 130)); const born = { GHA: 3, MYS: 4 }; for (const k in T.newCountries) put2('n' + k, T.newCountries[k][1], T.newCountries[k][2], 0, 0, s.turn >= born[k] && d < 130);
    if (st.place) { const p = World.project(PLACES[st.place][0], PLACES[st.place][1]); $('card').style.transform = `translate(${(p[0] / zoom).toFixed(1)}px,${(p[1] / zoom).toFixed(1)}px)`; } $('lab').className = s.phase !== 'plan' ? '' : st.place ? 'open' : st.sel ? 'pick' : '';
    for (const a in AGENTS) if (!s.agents[a]) $('a-' + a).style.display = 'none';
    const at = {}; for (const a in s.agents) { const g = s.agents[a], k = g.job ? g.job.to : g.at; (at[k] = at[k] || []).push(a); }
    for (const k in PLACES) { const e = labels['p-' + k] || (labels['p-' + k] = $('p-' + k)), m = PLACES[k][2], seat = m && s.seats.includes(m), c = seen(st, k), hot = c && c.state === 'open'; e.className = `ci ${seat ? 'seat' : ''} ${hot ? 'hot' : ''} ${Sim.needAt(s, k) ? 'need' : ''} ${LEFTY[k] ? 'lf' : ''} ${Sim.officeAt(s, k) === k ? 'bur' : ''} ${st.place === k ? 'sel' : ''} ${st.sel && s.phase === 'plan' && Sim.far(s, st.sel, k) ? 'far' : ''} ${d > 150 && !seat && !hot && !at[k] && k !== 'newyork' && Sim.officeAt(s, k) !== k ? 'mini' : ''}`; put2('p-' + k, PLACES[k][0], PLACES[k][1], 0, 0, d < 150 || seat || hot || Sim.needAt(s, k) || at[k] || st.sel || k === 'newyork' || Sim.officeAt(s, k) === k); }
    for (const k in CRISES) { const c = seen(st, k), on = c && c.state === 'open', e = labels['c-' + k] || (labels['c-' + k] = $('c-' + k)); if (on) { const [x, y] = levelOf(c), h = `<b>${crisisName(k)}</b>${pips(x, y)}${Sim.danger(s, k) && s.phase === 'plan' ? `<span class="wr">${T.warn}</span>` : `<span>${levelText(c)}</span>`}${c.fresh && !c.mission ? `<span class="ok">${T.truce}</span>` : ''}${c.mission ? `<span class="ok">${T.ui.mission}</span>` : ''}`; if (last['c' + k] !== h) { e.innerHTML = h; last['c' + k] = h; } } const [dx, dy] = CR[k]; put2('c-' + k, PLACES[k][0], PLACES[k][1], dx, dy, on && d < 175 && st.place !== k); }
    $('lab').dataset.far = d > 150 ? 1 : 0;
    for (const k in NEEDS) { const N = NEEDS[k], on = s.needs[k] && s.needs[k].state === 'open' && s.phase !== 'council'; put2('d-' + k, PLACES[N.at][0], PLACES[N.at][1], 0, 0, on && st.place !== N.at); }
    for (const k in at) at[k].forEach((a, i) => { const e = labels['a-' + a] || (labels['a-' + a] = $('a-' + a)); e.classList.toggle('sel', st.sel === a); e.classList.toggle('hurt', hurt(s, a)); const jb = s.agents[a].job, bg = hurt(s, a) ? ICON.rest : (jb && ICON[jb.task]) || ''; if (last['b' + a] !== bg) { last['b' + a] = bg; const q = e.querySelector('.badge'); q.innerHTML = bg; q.style.display = bg ? '' : 'none'; } { const q = World.project(PLACES[k][0], PLACES[k][1]), x = q[0] / zoom, y = q[1] / zoom; e.classList.toggle('dn', y < (x < 460 ? 215 : x < 980 ? 188 : 134)); } put2('a-' + a, PLACES[k][0], PLACES[k][1], (i - (at[k].length - 1) / 2) * 48, 0, true); });
    for (const k in PLACES) { const e = labels['p-' + k]; if (e) e.classList.toggle('plot', s.phase === 'plan' && s.plots.some(q => q.kind !== 'help' && SEAT[q.who] === k && !Sim.against(s, q))); }
  }
  function figures() { put('modal', `<div class="figs">${World.kinds.map((k, i) => { const [x, y] = World.figureAt(i); return `<span style="left:${x / zoom}px;top:${y / zoom}px">${T.figures[k]}</span>`; }).join('')}</div>`); }
  function size() { zoom = Math.max(0.5, Math.min(innerWidth / 1600, innerHeight / 900)); const u = $('ui'); u.style.zoom = zoom; u.style.width = innerWidth / zoom + 'px'; u.style.height = innerHeight / zoom + 'px'; ver = -1; }
  // the first steps: what to do now, and the thing to click, which glows
  const steps = (st, plan) => plan && st.sim.turn === 1 && st.coach >= 0 && st.coach < T.coach.length && !(st.nag && st.sel === st.nag);
  function glow(st, on) {
    const [a, b] = guides(st.sim), s = st.sim, want = []; if (on && !st.reply) {
      if (st.coach === 0) want.push(st.sel === a ? '#p-paris' : `#agents [data-val="${a}"]`);
      if (st.coach === 1 && talking(st) && !st.matter) want.push('.mats button:first-child'); else if (st.coach === 1 && st.matter === 'text' && !st.arguing) want.push('.says .ball:first-child');
      if (st.coach === 2) want.push(!st.res ? '#dock .res' : st.line === 'troops' ? '#right .opt:not(.on)' : '#right [data-act="line"][data-val="troops"]');
      if (st.coach === 3 && !st.place) { if (st.dossier) want.push('.dos [data-act="who"][data-val="verify"]'); if (st.res) want.push('#right .x'); else if (!st.dossier) want.push('#c-budapest'); }
      if (st.coach === 3 && st.place === 'budapest') want.push(st.sel ? '#card [data-val^="verify"]' : `#card [data-act="send"][data-val="${b}"]`);
      if (st.coach === 4) { const l = roster(s).filter(x => !s.agents[x].job && !hurt(s, x)); if (!l.length) want.push('#dock [data-act="end"]'); else if (!st.sel) want.push(...l.map(x => `#agents [data-val="${x}"]`)); else if (!st.place && !s.agents[st.sel].job) { const hot = k => CRISES[k] && s.crises[k] && s.crises[k].state === 'open', worth = k => hot(k) ? 0 : Sim.needAt(s, k) ? 1 : s.agents[st.sel].at === k ? 2 : s.seats.includes(PLACES[k][2]) ? 3 : 9; want.push(...Object.keys(PLACES).filter(k => worth(k) < 9 && !Sim.far(s, st.sel, k) && Sim.tasks(s, st.sel, k).some(t => t !== 'wait')).sort((a, b) => worth(a) - worth(b)).slice(0, 3).map(k => (hot(k) ? '#c-' : '#p-') + k)); } }
    }
    const l = new Set(want.length ? document.querySelectorAll(want.join()) : []); document.querySelectorAll('[data-glow]').forEach(e => l.has(e) || e.removeAttribute('data-glow')); l.forEach(e => e.setAttribute('data-glow', ''));
  }
  // money left over: where an office would help most
  const OFFICE_CITY = { eu: 'vienna', me: 'cairo', af: 'accra', as: 'delhi', am: 'mexico' };
  const officeTip = s => { if (s.budget - Sim.committed(s) < tune.office_cost * 2) return ''; const k = Sim.open(s).filter(x => !Sim.officeAt(s, x)).sort((a, b) => s.crises[b].level - s.crises[a].level)[0]; if (!k || Object.values(s.agents).some(g => g.job && g.job.task === 'office')) return ''; const g = Sim.region(k); return T.officeTip(T.places[OFFICE_CITY[g]], T.region[g]); };
  function render(st, scene) {
    World.colour(scene === 'play' ? colours(st) : null);
    document.body.dataset.scene = scene; document.body.dataset.talk = scene === 'play' && st.sim.phase === 'plan' && (st.reply || st.dossier || st.powers || talking(st)) ? 1 : 0; document.body.dataset.phase = scene === 'play' ? st.sim.phase : ''; const play = scene === 'play', plan = play && st.sim.phase === 'plan';
    put('top', play ? top(st) : ''); if (play) changes(st); else shown = null; put('agents', play ? agents(st) : ''); put('left', play ? left(st) : ''); put('card', play ? card(st) : ''); put('right', plan ? right(st) : ''); document.body.dataset.tree = plan && st.place ? 1 : 0; put('dock', plan ? dock(st) : ''); document.body.dataset.res = plan && st.res ? 1 : 0; put('caption', play ? caption(st) : ''); put('mark', play ? mark(st) : ''); put('tools', play && !(plan && st.res) ? tools(st) : '');
    const first = play && steps(st, plan), tip = first && st.coach === 1 && st.place && !st.reply ? talking(st) && !st.matter ? T.coachMatter : T.coach[1] : !plan || st.place ? '' : st.nag && st.sel === st.nag ? T.idleTip(shortName(st.nag)) : first ? (typeof T.coach[st.coach] === 'function' ? T.coach[st.coach](...guides(st.sim).map(shortName), st) : T.coach[st.coach]) : st.sel ? hurt(st.sim, st.sel) ? T.file.hurt(shortName(st.sel), backIn(st.sim)) : T.ui.pickPlace : roster(st.sim).some(a => st.sim.agents[a].pts) ? T.file.tip(shortName(roster(st.sim).find(a => st.sim.agents[a].pts))) : Sim.precOpen(st.sim).length ? T.prec.tip(T.pillars[Sim.precOpen(st.sim)[0][0]]) + '\u0001' : Sim.session(st.sim) && !st.sim.tabled.length && st.sim.turn <= tune.vote_every && st.sim.draft ? T.voteTip : officeTip(st.sim);
    put('acts', play ? acts(st) : ''); put('file', plan && st.sel && !st.place && !st.ledger ? file(st) : ''); $('coach').className = first && tip ? st.place || st.dossier ? 'step over' : st.sel ? 'step over low' : 'step' : ''; const pre = tip && tip.endsWith('\u0001'); put('coach', tip && !st.ledger ? `${first ? `<b>${T.coachStep(st.coach + 1, T.coach.length)}</b>` : ''}<p>${pre ? tip.slice(0, -1) : tip}</p>${pre ? btn('prec', '', T.prec.now, 'link') : st.sel && st.sim.agents[st.sel].job && !hurt(st.sim, st.sel) ? btn('recall', st.sel, T.recall, 'link') : st.sim.turn === 1 && st.coach >= 0 ? btn('skip', '', T.coachSkip, 'link') : ''}` : '');
    if (scene === 'figures') figures(); else put('modal', play ? modal(st) : st.powers === 'opts' ? options(st) : scene === 'title' ? typeof st.powers === 'string' ? book(st) : title(st) : scene === 'intro' ? intro(st) : scene === 'team' ? team(st) : ending(st)); listEnd = plan && !st.place && !st.res && $('left').offsetHeight ? 196 + $('left').offsetHeight : 0; if (play) glow(st, first); const desk = document.querySelector('.fp-desk'); if (desk && !desk.style.zoom) desk.style.zoom = Math.min(1, 850 / desk.offsetHeight).toFixed(3); ver = -1;
  }
  function follow(st, scene) { if (World.view.ver !== ver) { ver = World.view.ver; place(st, scene); } }
  return { dial, say, article, explain, render, follow, size, makeLabels, guides, choices, pickable, talking, topic, newsText, get zoom() { return zoom; } };
})();
