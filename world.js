'use strict';
// PROTOTYPE - NOT FOR PRODUCTION. The living map: night relief of the 1956 world, crises as embers,
// ships, tanks, UN posts and the agents' planes. It reads the rules' state and never changes it.
const World = (() => {
  const D = 180 / Math.PI, my = p => Math.asinh(Math.tan(p / D)) * 1.245, // stretched north to south, against the tilt of the camera
    wrap = lo => lo < -168 ? lo + 360 : lo;
  const P = (lo, la, y = 0) => new THREE.Vector3(wrap(lo), y, -my(la) * D); // one unit is one degree of longitude
  const canvasOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const noise = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), s | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; // looks only
  const load = s => new Promise((r, x) => { const i = new Image(); i.onload = () => r(i); i.onerror = x; i.src = s; });
  const breathe = () => new Promise(r => setTimeout(r, 0));
  const COL = { o: '#5d8fd0', e: '#d2452f', a: '#d9a441', c: '#8d7f9f', n: '#8fa39a' };
  // the two maps: the whole world, and Europe with the Near East in finer detail on top of it
  const AREAS = { world: { lo0: -168, lo1: 192, la0: 74, la1: -56 }, europe: { lo0: -16, lo1: 64, la0: 63, la1: 10 } };
  for (const k in AREAS) { const a = AREAS[k]; a.z0 = -my(a.la0) * D; a.z1 = -my(a.la1) * D; a.w = a.lo1 - a.lo0; a.h = a.z1 - a.z0; }
  let re, sc, cam, ec, bloom, cheap, U, light, ready = false, canvas, figScene, figCam, figures = [];
  const view = { x: 24, z: P(0, 39.3).z, d: 80, tx: 24, tz: P(0, 39.3).z, td: 80, ver: 0 };
  let time = 0, shift = 0, shiftTo = 0;
  const crisis = Array.from({ length: 5 }, () => ({ value: 0, x: 0, z: 0, goal: 0 }));

  function path(g, geo, a) {
    const W = g.canvas.width, H = g.canvas.height, run = r => r.forEach((p, i) => { const seam = i === 0 ? (r.west = r.some(q => q[0] < -60)) : r.west, x = ((seam && p[0] > 180 ? p[0] - 360 : p[0]) - a.lo0) / a.w * W, y = (-my(Math.max(-85, Math.min(85, p[1]))) * D - a.z0) / a.h * H; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.beginPath(); if (!geo) return; const t = geo.type, c = geo.coordinates;
    if (t === 'Polygon') c.forEach(run); else if (t === 'MultiPolygon') c.forEach(q => q.forEach(run)); else if (t === 'LineString') run(c); else if (t === 'MultiLineString') c.forEach(run);
  }
  const lakes = m => (m.llacs.features || m.llacs.geometries.map(g => ({ geometry: g })));
  async function paint(M, a, W, k) { // k: line widths against the Europe map
    const H = Math.round(W * a.h / a.w), at = (lo, la) => [(lo - a.lo0) / a.w * W, (-my(la) * D - a.z0) / a.h * H];
    const land = canvasOf(W, H), g = land.getContext('2d'); g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 1.5 * k;
    for (const f of M.paisos.features) { path(g, f.geometry, a); g.fill(); g.stroke(); }
    g.globalCompositeOperation = 'destination-out'; for (const l of lakes(M)) { path(g, l.geometry, a); g.fill(); }
    await breathe();
    const pol = canvasOf(W >> 1, H >> 1), p = pol.getContext('2d');
    for (const f of M.paisos.features) { const c = COL[f.properties.b]; p.save(); path(p, f.geometry, a); p.clip(); p.globalAlpha = 0.2; p.fillStyle = p.strokeStyle = c; p.fill(); for (const [w, o] of [[34, 0.16], [20, 0.2], [10, 0.3], [4, 0.6]]) { p.globalAlpha = o; p.lineWidth = w * k; p.stroke(); } p.restore(); }
    await breathe();
    const line = canvasOf(W, H), f = line.getContext('2d'); f.fillStyle = '#000'; f.fillRect(0, 0, W, H); f.lineJoin = 'round'; f.globalCompositeOperation = 'lighter';
    f.strokeStyle = '#f00'; f.lineWidth = Math.max(1, 2 * k); for (const c of M.paisos.features) { path(f, c.geometry, a); f.stroke(); }
    f.strokeStyle = '#0f0'; for (const r of M.rius.features) { f.lineWidth = Math.max(0.7, (r.properties.r < 3 ? 2.6 : 1.5) * k); path(f, r.geometry, a); f.stroke(); }
    const R = noise(7), dot = (x, y, o, s = Math.max(0.9, 1.7 * k)) => { f.fillStyle = `rgba(0,0,255,${o})`; f.fillRect(x, y, s, s); };
    for (const [lo, la, n] of M.ciutats) {
      const [x, y] = at(wrap(lo), la), q = Math.min(1.7, Math.sqrt(n / 1e6)) * (lo > 34 && lo < 36.5 && la < 34 && la > 29 ? 0.45 : 1), s = (4 + q * 9) * k;
      const gr = f.createRadialGradient(x, y, 0, x, y, s * 2.4); gr.addColorStop(0, `rgba(0,0,255,${Math.min(0.85, 0.3 + q * 0.22)})`); gr.addColorStop(0.25, 'rgba(0,0,255,.22)'); gr.addColorStop(1, 'rgba(0,0,255,0)'); f.fillStyle = gr; f.fillRect(x - s * 3, y - s * 3, s * 6, s * 6);
      for (let i = 0; i < 20 + q * 46; i++) { const t = R() * 6.28, e = s * (0.3 + R() * R() * 7); dot(x + Math.cos(t) * e, y + Math.sin(t) * e * 0.9, 0.25 + R() * 0.6); }
    }
    const glow = (n, cx, cy, rx, ry) => { for (let i = 0; i < n; i++) { const t = R() * 6.28, r = Math.sqrt(-2 * Math.log(1 - R() * 0.99)); const [x, y] = at(cx + Math.cos(t) * r * rx * 0.6, cy + Math.sin(t) * r * ry * 0.6); dot(x, y, 0.15 + R() * 0.45); } };
    glow(3000, 9, 49.5, 12, 4.5); glow(1400, -80, 40.5, 9, 4); glow(700, 137, 35.5, 4, 2);
    for (let i = 0; i < 900; i++) { const la = 24 + R() * 7.4, lo = la > 30 ? 31 + (R() - 0.5) * 2.2 * (la - 29.8) : 32.8 - Math.abs(la - 26) * 0.35 + (R() - 0.5) * 0.25, [x, y] = at(lo, la); dot(x, y, 0.2 + R() * 0.6); }
    await breathe();
    const coast = canvasOf(W >> 2, H >> 2), q = coast.getContext('2d'); q.filter = `blur(${Math.max(3, 9 * k)}px)`; q.drawImage(land, 0, 0, coast.width, coast.height);
    return { land, pol, line, coast };
  }
  function climate() { // R desert, G jungle, B ice
    const c = canvasOf(720, 449), g = c.getContext('2d'), a = AREAS.world; g.fillStyle = '#000'; g.fillRect(0, 0, 720, 449); g.globalCompositeOperation = 'lighter';
    const blob = (col, lo, la, rx, ry) => { g.save(); g.translate((lo - a.lo0) * 2, (-my(la) * D - a.z0) * 2); g.scale(rx * 2, ry * 2.7); const r = g.createRadialGradient(0, 0, 0.35, 0, 0, 1.25); r.addColorStop(0, `rgba(${col},1)`); r.addColorStop(1, `rgba(${col},0)`); g.fillStyle = r; g.fillRect(-2, -2, 4, 4); g.restore(); };
    const de = '255,0,0', ju = '0,255,0', ic = '0,0,255';
    [[0, 23, 19, 10], [22, 23, 16, 10], [47, 24, 13, 11], [58, 30, 11, 7], [71, 27, 5, 5], [100, 42, 14, 5], [83, 39, 9, 4], [62, 43, 11, 5], [132, -25, 16, 8], [21, -24, 7, 7], [-111, 34, 8, 7], [-69, -24, 4, 9], [-69, -42, 4, 9], [46, 8, 5, 6]].forEach(b => blob(de, ...b));
    [[-62, -4, 14, 10], [22, 0, 11, 7], [-3, 6, 11, 3], [103, 2, 9, 9], [114, 0, 7, 7], [140, -5, 9, 5], [105, 15, 6, 7], [-86, 13, 6, 5]].forEach(b => blob(ju, ...b));
    [[-42, 72, 22, 14], [-100, 74, 34, 9], [100, 76, 60, 9], [20, 77, 30, 5]].forEach(b => blob(ic, ...b)); return c;
  }
  // cloudy noise that repeats every 64 units, drawn once: working it out for each pixel of each frame costs four times more than the rest of the map
  function grain() {
    const N = 1024, R = noise(31), out = new Float32Array(N * N); let amp = 0.5;
    for (let o = 0, per = 64; o < 5; o++, per *= 2, amp /= 2) {
      const l = new Float32Array(per * per).map(R), k = per / N, wt = Array.from({ length: N }, (_, x) => { const q = x * k, i = Math.floor(q), f = q - i; return [i, (i + 1) % per, f * f * (3 - 2 * f)]; });
      for (let y = 0; y < N; y++) { const [a, b, v] = wt[y]; for (let x = 0; x < N; x++) { const [c, d, u] = wt[x], p = l[a * per + c], q = l[b * per + c], m = p + (l[a * per + d] - p) * u, n = q + (l[b * per + d] - q) * u; out[y * N + x] += amp * (m + (n - m) * v); } }
    }
    const t = new THREE.DataTexture(Uint8Array.from(out, v => v * 255), N, N, THREE.RedFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = cheap ? 1 : 4; t.needsUpdate = true; return t;
  }
  const texture = (s, srgb) => { const t = s instanceof HTMLCanvasElement ? new THREE.CanvasTexture(s) : Object.assign(new THREE.Texture(s), { needsUpdate: true }); t.anisotropy = cheap ? 1 : 16; t.flipY = false; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t; };

  const VERT = `uniform sampler2D tA;uniform float fine;varying vec2 vU;varying vec3 vP;varying float vE;
  void main(){vU=uv;vec4 a=texture2D(tA,uv);float h=(a.r*65280.+a.g*255.)/65535.;vec3 p=position;p.y+=pow(h,.8)*3.6;
   vec2 e=fine>.5?uv:vec2((p.x+16.)/80.,(p.z+101.778)/89.264);vec2 m=min(e,1.-e);vE=smoothstep(0.,.045,min(m.x,m.y));if(fine<.5)p.y-=vE*1.4;
   vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
  const FRAG = `uniform sampler2D tN,tH,tT,tP,tF,tC,tS,tV,tG;uniform float vm;uniform vec4 cr[5];uniform float t,dist,fine;uniform vec4 wb;varying vec2 vU;varying vec3 vP;varying float vE;
  float fb(vec2 p){return texture2D(tG,p/64.).r;}
  void main(){if(fine<.5&&vE>.9999){gl_FragColor=vec4(0.,0.,0.,1.);return;} // Europe's own map covers this
   vec3 n=normalize(texture2D(tN,vU).rgb*2.-1.);n=vec3(n.x,n.z,-n.y);n=normalize(vec3(n.x*1.5,n.y,n.z*1.5));
   vec2 hd=texture2D(tH,vU).rg;float T=texture2D(tT,vU).a;vec3 F=texture2D(tF,vU).rgb;vec4 pc=texture2D(tP,vU);float co=texture2D(tC,vU).a;
   vec2 wu=(vP.xz-wb.xy)/wb.zw;vec3 S=texture2D(tS,wu).rgb;
   vec3 V=normalize(cameraPosition-vP);vec3 L=normalize(vec3(-.72,.42,-.5));
   float sec=smoothstep(.12,.62,S.r+(fb(vP.xz*.22)-.5)*.35);
   vec3 verd=mix(vec3(.055,.085,.088),vec3(.03,.10,.062),S.g),sorra=vec3(.20,.155,.115),roca=vec3(.15,.155,.17);
   vec3 al=mix(verd*(.75+.7*fb(vP.xz*2.4)),sorra*(.75+.5*fb(vP.xz*1.3)),sec);al=mix(al,roca,smoothstep(.38,.62,hd.r));al=mix(al,vec3(.55,.6,.68),max(smoothstep(.62,.8,hd.r+fb(vP.xz*3.)*.12-.06)*(1.-sec*.75),S.b*.6));
   float d=max(dot(n,L),0.);vec3 llum=vec3(.62,.78,1.05)*d*2.5+vec3(.10,.15,.24)*(.45+.55*n.y)+vec3(.5,.28,.12)*max(dot(n,normalize(vec3(.8,.25,.5))),0.)*.3;
   vec3 c=al*llum;vec3 pol=pc.a>0.?pc.rgb:vec3(0.);c=c*mix(vec3(1.),pol*2.4+.35,pc.a*.55)+pol*pc.a*.05;
   if(vm>.004){vec4 v=texture2D(tV,wu);float g=dot(c,vec3(.3,.55,.15));vec3 w=mix(vec3(g*.62,g*.68,g*.8),v.rgb*(.13+g*2.6),v.a);c=mix(c,w,vm);}
   c+=vec3(.95,.86,.66)*F.r*(.11+vm*.12);c=mix(c,vec3(.02,.06,.11),F.g*.7);
   float nit=.55+.45*fb(vP.xz*3.);c+=vec3(1.,.58,.22)*F.b*F.b*2.3*nit+vec3(1.,.9,.7)*pow(F.b,5.)*2.;
   vec2 s1=mat2(.8,.6,-.6,.8)*vP.xz,s2=mat2(.47,-.88,.88,.47)*vP.xz; // the sea looks at the noise from two angles, so that no grid shows
   float w1=.5+(fb(s1*5.+3.+t*.25)+fb(s2*3.1+7.-t*.13)-1.)*.72,w2=.5+(fb(s2*5.+19.-t*.2)+fb(s1*3.3+41.+t*.11)-1.)*.72;vec3 sn=normalize(vec3((w1-.5)*.16,1.,(w2-.5)*.16));float sp=pow(max(dot(reflect(-L,sn),V),0.),38.);
   vec3 mar=mix(vec3(.018,.062,.098),vec3(.004,.014,.03),smoothstep(.08,.75,hd.g));mar+=vec3(.05,.12,.16)*pow(clamp(co*1.9,0.,1.),2.2)*.55;mar+=vec3(.5,.65,.85)*sp*.5+vec3(.02,.035,.05)*(.5+(fb(s1*.83)+fb(s2*.37+9.)-1.)*.8);
   c=mix(mar,c,T);
   for(int i=0;i<5;i++){float lv=cr[i].z;if(lv<.05)continue;float r=distance(vP.xz,cr[i].xy),k=1.1+lv*.42;if(r>k*2.2)continue;float f=fb(vP.xz*2.2+vec2(t,-t)*.4+float(i)*9.);float e=smoothstep(k,0.,r+(f-.5)*2.6);
    float vn=smoothstep(.075,.0,abs(f-.5))*e,g=min(1.,lv*.3);c+=(vec3(1.,.16,.05)*(e*e*.55+vn*1.5)*(.35+.65*T)+vec3(1.,.5,.15)*pow(e,6.)*1.3)*g;
    float q=k*(1.25+.12*cr[i].w*sin(t*2.6));c+=vec3(1.,.25,.12)*smoothstep(.05*max(1.,dist/80.),.0,abs(r-q))*(.5+.6*cr[i].w);}
   float bo=smoothstep(.74*dist,1.43*dist,distance(cameraPosition,vP));c=mix(c,vec3(.012,.022,.038),bo*.9);
   vec2 em=min(wu,1.-wu);c=mix(vec3(.0012,.002,.0035),c,smoothstep(0.,.05,min(em.x*1.4,em.y)));
   gl_FragColor=vec4(c,fine>.5?vE:1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`;

  function mesh(area, tex, img, segs, fine, shared) {
    const a = AREAS[area], geo = new THREE.PlaneGeometry(a.w, a.h, segs, Math.round(segs * a.h / a.w)); geo.rotateX(-Math.PI / 2); geo.translate(a.lo0 + a.w / 2, 0, a.z0 + a.h / 2);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, 1 - uv.getY(i)); // textures are not flipped
    const tA = texture(img.h); tA.minFilter = tA.magFilter = THREE.NearestFilter; tA.generateMipmaps = false;
    const m = new THREE.ShaderMaterial({ transparent: !!fine, uniforms: { ...shared, fine: { value: fine }, tA: { value: tA }, tN: { value: texture(img.n) }, tH: { value: texture(img.d) }, tT: { value: texture(tex.land) }, tP: { value: texture(tex.pol, true) }, tF: { value: texture(tex.line) }, tC: { value: texture(tex.coast) } }, vertexShader: VERT, fragmentShader: FRAG });
    if (fine) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -2; }
    const o = new THREE.Mesh(geo, m); o.renderOrder = fine ? 1 : 0; o.frustumCulled = false; return o;
  }

  // ---- figures: each kind with its own outline
  const matOf = (c, o = {}) => new THREE.MeshLambertMaterial({ color: c, flatShading: true, ...o });
  const box = (w, h, d, x, y, z, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
  const flat = (pts, m) => { const g = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.computeVertexNormals(); return new THREE.Mesh(g, m); };
  const cyl = (r1, r2, h, n, x, y, z, m) => { const c = new THREE.Mesh(new THREE.CylinderGeometry(r1, r2, h, n), m); c.position.set(x, y, z); return c; };
  // steel and paint: dark enough to sit in the night, with small lamps that the bloom picks up
  const steel = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.62, metalness: 0.25, flatShading: true, ...o });
  const lamp = (c, k = 2.2) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k) });
  let blob = null; // the soft shadow each figure stands on
  const shade = (w, d) => { if (!blob) { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 4, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.8)'); g.addColorStop(0.55, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); blob = new THREE.CanvasTexture(c); } const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.012; return m; };
  function build(kind) {
    const g = new THREE.Group(), iv = matOf('#b9b3a4'), dk = matOf('#6d7176'), re_ = matOf('#c23f2a', { side: 2, emissive: '#3a0d06' }), bl = matOf('#5f9fdc', { side: 2, emissive: '#0d2a45' }), br = matOf('#e0b768', { emissive: '#4a3310' });
    if (kind === 'fleet') { // a destroyer, bow towards -z
      const hull = steel('#a4b0bc'), deck = steel('#6b665d', { metalness: 0 }), house = steel('#c6ced5'), gun = steel('#59636d'), lit = lamp('#ffd9a0');
      const S = (k, d, m, y) => { const p = new THREE.Shape([[0, 1.12], [0.09, 0.86], [0.16, 0.45], [0.175, -0.55], [0.13, -0.92], [-0.13, -0.92], [-0.175, -0.55], [-0.16, 0.45], [-0.09, 0.86]].map(q => new THREE.Vector2(q[0] * k, q[1] * (0.96 + 0.04 * k)))), h = new THREE.Mesh(new THREE.ExtrudeGeometry(p, { depth: d, bevelEnabled: false }), m); h.rotation.x = -Math.PI / 2; h.position.y = y; return h; };
      g.add(S(0.92, 0.05, steel('#7a2f26'), 0), S(1, 0.13, hull, 0.045), S(0.9, 0.012, deck, 0.172));
      g.add(box(0.2, 0.1, 0.44, 0, 0.235, -0.12, house), box(0.17, 0.09, 0.2, 0, 0.33, -0.22, house), box(0.21, 0.025, 0.1, 0, 0.385, -0.28, hull), box(0.15, 0.018, 0.012, 0, 0.345, -0.326, lit), box(0.17, 0.09, 0.3, 0, 0.23, 0.36, house));
      for (const z of [0.02, 0.24]) { const f = cyl(0.045, 0.06, 0.2, 10, 0, 0.36, z, hull); f.rotation.x = 0.16; g.add(f, cyl(0.047, 0.047, 0.03, 10, 0, 0.465, z + 0.016, steel('#1d2226'))); }
      for (const [z, d, y] of [[-0.56, -1, 0.21], [-0.4, -1, 0.26], [0.62, 1, 0.21]]) { g.add(cyl(0.055, 0.07, 0.07, 8, 0, y, z, gun)); for (const x of [-0.02, 0.02]) g.add(box(0.014, 0.014, 0.17, x, y + 0.02, z + d * 0.12, gun)); }
      g.add(box(0.014, 0.42, 0.014, 0, 0.58, -0.14, hull), box(0.16, 0.012, 0.012, 0, 0.68, -0.14, hull), box(0.09, 0.05, 0.012, 0, 0.6, -0.14, house), box(0.03, 0.03, 0.03, 0, 0.8, -0.14, lamp('#ffb070', 3)), box(0.018, 0.018, 0.018, 0, 0.25, 0.88, lit));
      const w = flat([0, 0.01, 0.6, 0.3, 0.01, 3.2, -0.3, 0.01, 3.2, 0, 0.012, -1, 0.42, 0.012, 0.6, -0.42, 0.012, 0.6], new THREE.MeshBasicMaterial({ color: '#8fb4d6', transparent: true, opacity: 0.22, side: 2, depthWrite: false })); w.name = 'wake'; g.add(w);
    } else if (kind === 'tanks') { // low, with a round turret and a long gun, towards -z
      const ol = steel('#a3a67c'), od = steel('#7b7e5c'), tr = steel('#33342f'), wh = steel('#6d715b');
      g.add(shade(1.5, 1.9)); for (const x of [-0.31, 0.31]) { g.add(box(0.16, 0.17, 1.0, x, 0.12, 0, tr), box(0.2, 0.03, 1.08, x, 0.225, 0, od)); for (let i = 0; i < 5; i++) { const q = cyl(0.082, 0.082, 0.175, 10, x * 1.02, 0.1, -0.38 + i * 0.19, wh); q.rotation.z = Math.PI / 2; g.add(q); } }
      const n = box(0.46, 0.14, 0.3, 0, 0.2, -0.45, ol); n.rotation.x = 0.55; g.add(box(0.46, 0.17, 0.92, 0, 0.21, 0.04, ol), n);
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 7, 0, Math.PI * 2, 0, Math.PI / 2), ol); t.scale.set(1, 0.72, 1.12); t.position.set(0, 0.29, -0.04); g.add(t);
      const c = cyl(0.026, 0.034, 0.78, 8, 0, 0.385, -0.66, od); c.rotation.x = Math.PI / 2 + 0.05; const b = cyl(0.042, 0.042, 0.09, 8, 0, 0.405, -1.04, od); b.rotation.x = Math.PI / 2 + 0.05; g.add(c, b, cyl(0.075, 0.08, 0.05, 8, 0.1, 0.47, 0.02, od), box(0.008, 0.36, 0.008, -0.14, 0.6, 0.14, od));
      for (const x of [-0.17, 0.17]) { const q = cyl(0.05, 0.05, 0.2, 8, x, 0.31, 0.44, od); q.rotation.z = Math.PI / 2; g.add(q); } g.add(box(0.05, 0.03, 0.02, -0.17, 0.26, -0.6, lamp('#ffe2b0', 2.6)), box(0.05, 0.03, 0.02, 0.17, 0.26, -0.6, lamp('#ffe2b0', 2.6)));
    } else if (kind === 'barricade') { // beams, sandbags, a flag, and something still burning
      const wood = steel('#6a4a30', { metalness: 0 }), iron = steel('#53585d'), bag = steel('#8f7f60', { metalness: 0, roughness: 1 }); g.add(shade(2.1, 1.5));
      for (const x of [-0.46, 0.5]) { const h = new THREE.Group(); for (const [a, b] of [[0.7, 0.4], [-0.7, 0.4], [0.2, -0.9]]) { const k = box(0.065, 0.95, 0.065, 0, 0, 0, iron); k.rotation.set(b, 0, a); h.add(k); } h.position.set(x, 0.32, x * 0.2 - 0.06); g.add(h); }
      for (const [x, a, l] of [[-0.12, 1.2, 1], [0.1, -1.05, 0.9], [0.02, 1.45, 1.1]]) { const k = box(0.07, l, 0.1, x, 0.24, -0.08 + x, wood); k.rotation.set(0.25, x * 3, a); g.add(k); }
      const sack = new THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.075, 0.12, 2, 7) : new THREE.BoxGeometry(0.15, 0.28, 0.15); for (let i = 0; i < 11; i++) { const r = i < 6 ? 0 : 1, k = new THREE.Mesh(sack, bag); k.position.set(-0.62 + (r ? (i - 6) * 0.25 + 0.12 : i * 0.25), 0.07 + r * 0.115, 0.34 + (i % 3) * 0.015); k.rotation.set(0, (i % 4) * 0.09 - 0.12, Math.PI / 2); k.scale.set(0.8, 1, 1.15); g.add(k); }
      g.add(box(0.022, 0.95, 0.022, 0.24, 0.6, 0.08, wood)); const f = flat([0, 0, 0, 0.42, -0.03, 0.05, 0.42, 0.2, 0.05, 0, 0, 0, 0.42, 0.2, 0.05, 0, 0.23, 0], re_); f.position.set(0.25, 0.83, 0.08); g.add(f, box(0.1, 0.05, 0.1, -0.14, 0.06, 0.06, lamp('#ff7a30', 2.6)), box(0.05, 0.09, 0.05, -0.12, 0.1, 0.04, lamp('#ffc060', 2.4)));
    } else if (kind === 'post') { // two tents, a white jeep and the flag
      const cloth = steel('#a9a48f', { metalness: 0, side: 2 }), blue = steel('#3f86c8', { metalness: 0, side: 2 }), white = steel('#b9bcbc', { metalness: 0.05 }), tyre = steel('#26282a'), pole = steel('#a5a196');
      const tent = (w, h, d, x, z, m) => { const t = new THREE.Group(), a = w / 2, b = d / 2, e = h * 0.42; t.add(flat([-a, e, -b, -a, e, b, 0, h, b, -a, e, -b, 0, h, b, 0, h, -b, a, e, b, a, e, -b, 0, h, -b, a, e, b, 0, h, -b, 0, h, b], m), flat([-a, 0, b, a, 0, b, a, e, b, -a, 0, b, a, e, b, -a, e, b, -a, e, b, a, e, b, 0, h, b, a, 0, -b, -a, 0, -b, -a, e, -b, a, 0, -b, -a, e, -b, a, e, -b, a, e, -b, -a, e, -b, 0, h, -b, -a, 0, -b, -a, 0, b, -a, e, b, -a, 0, -b, -a, e, b, -a, e, -b, a, 0, b, a, 0, -b, a, e, -b, a, 0, b, a, e, -b, a, e, b], cloth), box(w * 0.26, e * 0.95, 0.01, 0, e * 0.48, b + 0.006, lamp('#ffcf8a', 1.1))); t.position.set(x, 0, z); return t; };
      g.add(shade(2.2, 1.9), tent(0.62, 0.5, 0.74, -0.32, -0.12, blue), tent(0.5, 0.42, 0.56, 0.36, -0.3, blue));
      const J = new THREE.Group(); J.add(box(0.2, 0.09, 0.44, 0, 0.11, 0, white), box(0.18, 0.1, 0.2, 0, 0.2, 0.08, white), box(0.17, 0.07, 0.012, 0, 0.19, -0.03, steel('#33414d')), box(0.035, 0.025, 0.012, -0.065, 0.12, -0.226, lamp('#ffe2b0', 2.6)), box(0.035, 0.025, 0.012, 0.065, 0.12, -0.226, lamp('#ffe2b0', 2.6))); for (const x of [-0.1, 0.1]) for (const z of [-0.14, 0.14]) { const q = cyl(0.055, 0.055, 0.04, 10, x, 0.055, z, tyre); q.rotation.z = Math.PI / 2; J.add(q); } J.position.set(0.32, 0, 0.42); J.rotation.y = 0.7; g.add(J);
      const f = flat([0, 0, 0, 0.28, -0.03, 0.05, 0.28, 0.32, 0.05, 0, 0, 0, 0.28, 0.32, 0.05, 0, 0.35, 0, 0.28, -0.03, 0.05, 0.56, 0, -0.02, 0.56, 0.35, -0.02, 0.28, -0.03, 0.05, 0.56, 0.35, -0.02, 0.28, 0.32, 0.05], bl); f.position.set(0.02, 0.98, 0.24); const e = cyl(0.075, 0.075, 0.012, 14, 0.3, 1.145, 0.3, iv); e.rotation.x = Math.PI / 2; const e2 = e.clone(); e2.position.z = 0.27; g.add(box(0.026, 1.35, 0.026, 0, 0.67, 0.24, pole), f, e, e2);
    } else { // an airliner with four propellers, nose towards -z
      const gold = o => matOf('#d9ab58', { side: 2, emissive: '#4e3512', ...o }), m = gold(), dark = gold({ color: '#a87f3c' }), nose = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), m); nose.rotation.x = -Math.PI / 2; nose.scale.y = 1.7; nose.position.z = -0.5;
      const body = cyl(0.075, 0.075, 0.72, 10, 0, 0, -0.14, m); body.rotation.x = Math.PI / 2; const tail = cyl(0.075, 0.018, 0.42, 10, 0, 0.018, 0.42, m); tail.rotation.x = -Math.PI / 2 - 0.04; g.add(nose, body, tail);
      const wing = (sp, z0, z1, t0, t1, y, up, mm) => { for (const q of [-1, 1]) g.add(flat([0, y, z0, q * sp, y + up, t0, q * sp, y + up, t1, 0, y, z0, q * sp, y + up, t1, 0, y, z1], mm)); }; wing(0.92, -0.26, 0.06, -0.04, 0.06, -0.03, 0.07, m); wing(0.33, 0.44, 0.62, 0.53, 0.62, 0.03, 0.02, m);
      g.add(flat([0, 0.04, 0.36, 0, 0.33, 0.56, 0, 0.33, 0.66, 0, 0.04, 0.36, 0, 0.33, 0.66, 0, 0.03, 0.64], m));
      for (const x of [-0.58, -0.3, 0.3, 0.58]) { const n = cyl(0.028, 0.036, 0.22, 8, x, 0.02 - 0.03 + Math.abs(x) * 0.05, -0.2, dark); n.rotation.x = -Math.PI / 2; const d = new THREE.Mesh(new THREE.CircleGeometry(0.1, 16), new THREE.MeshBasicMaterial({ color: '#ffe9bd', transparent: true, opacity: 0.22, side: 2, depthWrite: false })); d.position.set(x, n.position.y, -0.325); g.add(n, d); }
      g.add(box(0.02, 0.02, 0.02, -0.92, 0.045, 0, lamp('#ff5a40', 3)), box(0.02, 0.02, 0.02, 0.92, 0.045, 0, lamp('#7dffa0', 2)));
    }
    return g;
  }
  // where each crisis keeps its figures: [lon, lat, heading in radians], strongest last
  const SPOTS = {
    suez: [[31.2, 32.6, 2.75], [32.6, 32.9, 2.9], [29.7, 33.0, 2.6], [31.6, 34.1, 2.8], [28.6, 34.2, 2.6]], budapest: [[18.4, 49, -2.8], [21, 45.6, 0.5], [21.3, 49.3, 2.5], [17, 45.9, -0.9], [23.2, 45.9, 0.9]],
    algiers: [[4.6, 35.9, 0.3], [2, 35.5, -0.4], [5.6, 34.9, 0.6], [0.6, 34.7, 0], [3.4, 34.4, 0.2]], nicosia: [[32.8, 34.5, 0.2], [34.5, 35.6, 0.5], [32.2, 35.3, -0.4], [33.9, 34.4, 0.1], [35.2, 34.9, 0]], damascus: [[37, 37.1, 3.1], [38.8, 37.2, 3.1], [35.6, 37.6, 3], [40.5, 37.4, 3.2], [37.9, 38.3, 3.1]],
  };
  const POSTS = { suez: [[33.7, 30.2], [33.4, 28.9]], budapest: [[19.1, 46.2], [17.8, 47.7]], algiers: [[3.2, 35.9], [1.4, 36]], nicosia: [[33.4, 35.9], [33, 34.8]], damascus: [[37.1, 35.7], [39, 35.6]] };
  const troops = {}; // crisis id: {units: [{o, on}], posts}
  const ground = (lo, la) => { if (!relief) return 0; const v = P(lo, la), a = AREAS.europe, x = Math.floor((v.x - a.lo0) / a.w * relief.width), y = Math.floor((v.z - a.z0) / a.h * relief.height); if (x < 0 || y < 0 || x >= relief.width || y >= relief.height) return 0; const i = (y * relief.width + x) * 4; return Math.pow((relief.data[i] * 256 + relief.data[i + 1]) / 65535, 0.8) * 3.6; };
  let relief = null; const planes = [], arcs = [];

  async function init(c, isCheap, only) {
    canvas = c; cheap = isCheap; re = new THREE.WebGLRenderer({ canvas, antialias: !cheap, powerPreference: 'high-performance' });
    re.toneMapping = THREE.ACESFilmicToneMapping; re.toneMappingExposure = 1.15; re.setPixelRatio(cheap ? 0.5 : Math.min(devicePixelRatio || 1, 1.5));
    sc = new THREE.Scene(); sc.background = new THREE.Color('#010204'); cam = new THREE.PerspectiveCamera(30, 1, 1, 900);
    light = new THREE.DirectionalLight('#cfe0ff', 4.4); light.position.set(-7, 6, -2); const warm = new THREE.DirectionalLight('#ffc98a', 0.9); warm.position.set(6, 5, 8); const sky = new THREE.HemisphereLight('#9fb6d8', '#2b2118', 1.9); sc.add(light, warm, sky);
    figScene = new THREE.Scene(); figScene.background = new THREE.Color('#0a1421'); { const a = light.clone(), b = warm.clone(), c = sky.clone(); a.intensity = 7; b.intensity = 5; c.intensity = 3.4; a.position.set(-5, 7, 5); figScene.add(a, b, c); } figCam = new THREE.PerspectiveCamera(24, 1, 0.1, 100); figCam.position.set(0, 5.4, 11.5); figCam.lookAt(0, 0.1, 0);
    ['fleet', 'tanks', 'barricade', 'post', 'plane'].forEach((k, i) => { const o = build(k); const w = o.getObjectByName('wake'); if (w) o.remove(w); o.position.set((i - 2) * 1.75, k === 'plane' ? 0.35 : 0, 0); o.rotation.y = 0.75; o.scale.setScalar(k === 'plane' ? 1 : 1.05); figScene.add(o); figures.push({ kind: k, o }); });
    if (!cheap) { ec = new THREE.EffectComposer(re); ec.addPass(new THREE.RenderPass(sc, cam)); bloom = new THREE.UnrealBloomPass(new THREE.Vector2(2, 2), 0.42, 0.6, 0.55); ec.addPass(bloom); }
    size(); if (only) { view.ver++; return; } await breathe();
    const [n, h, d, nw, hw, dw] = await Promise.all([IMG.normal, IMG.altura, IMG.hipso, IMG.normalw, IMG.alturaw, IMG.hipsow].map(load));
    const rc = canvasOf(h.width, h.height), rg = rc.getContext('2d', { willReadFrequently: true }); rg.drawImage(h, 0, 0); relief = rg.getImageData(0, 0, h.width, h.height);
    const a = AREAS.world; U = { t: { value: 0 }, dist: { value: 80 }, wb: { value: new THREE.Vector4(a.lo0, a.z0, a.w, a.h) }, tS: { value: texture(climate()) }, cr: { value: crisis.map(() => new THREE.Vector4()) }, vm: { value: 0 }, tV: { value: null }, tG: { value: grain() } };
    ask = canvasOf(cheap ? 1536 : 4096, 0); ask.height = Math.round(ask.width * a.h / a.w); U.tV.value = texture(ask, true);
    const W1 = cheap ? 2048 : 4096, W2 = cheap ? 1200 : 3263, wt = await paint(MON, a, W1, W1 / 4096 * 0.5), et = await paint(MAPA, AREAS.europe, W2, W2 / 3263);
    sc.add(mesh('world', wt, { n: nw, h: hw, d: dw }, cheap ? 300 : 1000, 0, U)); await breathe(); sc.add(mesh('europe', et, { n, h, d }, cheap ? 200 : 900, 1, U));
    for (const k in SPOTS) { const u = SPOTS[k].map(([lo, la, r]) => { const o = build(CRISES[k].unit); o.position.copy(P(lo, la, CRISES[k].unit === 'fleet' ? 0.05 : ground(lo, la) + 0.03)); o.rotation.y = r; o.scale.setScalar(0.001); sc.add(o); return { o, on: 0, base: o.position.clone(), seed: o.position.x * 3 }; }), p = POSTS[k].map(([lo, la]) => { const o = build('post'); o.position.copy(P(lo, la, ground(lo, la) + 0.03)); o.scale.setScalar(0.001); sc.add(o); return { o, on: 0 }; }); troops[k] = { units: u, posts: p }; }
    sail(); ready = true; view.ver++;
  }
  // the map answers a question: each country that has something to say takes a colour, the rest goes grey. null: the land as it is
  let ask = null, asked = '', asking = 0;
  function colour(by) {
    asking = by ? 1 : 0; if (!by || !ready) return; const now = JSON.stringify(by); if (now === asked) return; asked = now;
    const g = ask.getContext('2d'); g.clearRect(0, 0, ask.width, ask.height); g.lineJoin = 'round';
    for (const f of MON.paisos.features) { const c = by[f.properties.id]; if (!c) continue; path(g, f.geometry, AREAS.world); g.fillStyle = g.strokeStyle = c; g.lineWidth = ask.width / 2048; g.fill(); g.stroke(); }
    U.tV.value.needsUpdate = true;
  }
  function size() { if (!re) return; const w = innerWidth, h = innerHeight; re.setSize(w, h, false); if (ec) { ec.setPixelRatio(re.getPixelRatio()); ec.setSize(w, h); } cam.aspect = figCam.aspect = w / h; figCam.updateProjectionMatrix(); place(); }
  const DIR = [-1 / 80.7, 55 / 80.7, 59 / 80.7];
  function place() { cam.position.set(view.x + DIR[0] * view.d, DIR[1] * view.d, view.z + DIR[2] * view.d); cam.lookAt(view.x, 0, view.z); cam.setViewOffset(innerWidth, innerHeight, innerWidth * shift, -innerHeight * 0.012, innerWidth, innerHeight); cam.updateMatrixWorld(); view.ver++; }
  const lim = (v, a, b) => Math.max(a, Math.min(b, v));
  function clampView() { view.td = lim(view.td, 34, 235); view.tx = lim(view.tx, -135, 165); view.tz = lim(view.tz, -105, 60); }
  function fly(lo, la, d) { const p = P(lo, la); view.tx = p.x; view.tz = p.z; if (d) view.td = d; clampView(); }
  const ray = () => new THREE.Raycaster(), plane0 = () => new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  function ground0(x, y) { const r = ray(); r.setFromCamera(new THREE.Vector2(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), cam); return r.ray.intersectPlane(plane0(), new THREE.Vector3()); }
  function pan(x0, y0, x1, y1) { const a = ground0(x0, y0), b = ground0(x1, y1); if (!a || !b) return; view.tx = view.x = lim(view.x + a.x - b.x, -135, 165); view.tz = view.z = lim(view.z + a.z - b.z, -105, 60); place(); }
  function move(dx, dz) { view.tx = view.x = lim(view.x + dx, -135, 165); view.tz = view.z = lim(view.z + dz, -105, 60); if (cam) place(); } // W A S D
  function zoom(k, x, y) { const a = ground0(x, y), old = view.td; view.td = lim(view.td * k, 34, 235); const f = 1 - view.td / old; if (a) { view.tx += (a.x - view.tx) * f; view.tz += (a.z - view.tz) * f; } clampView(); }
  function nudge(x0, y0, x1, y1) { const a = ground0(x0, y0), b = ground0(x1, y1); if (a && b) { view.tx = view.x + a.x - b.x; view.tz = view.z + a.z - b.z; clampView(); } } // glide so that what is at the first point ends at the second
  const spot = new THREE.Vector3();
  function project(lo, la, y) { if (!cam) return null; spot.copy(P(lo, la, y === undefined ? ground(lo, la) : y)).project(cam); return [(spot.x + 1) / 2 * innerWidth, (1 - spot.y) / 2 * innerHeight, spot.z]; }

  // ---- merchant ships at night: a light each, always moving. If Suez burns they go round Africa
  let fleet = null, open = 1, openTo = 1;
  function sail() {
    const all = [], R = noise(56); LANES.forEach((l, i) => { const c = new THREE.CatmullRomCurve3(l.way.map(p => P(p[0], p[1], 0.06)), false, 'centripetal'), pts = c.getSpacedPoints(260), len = c.getLength(); for (let k = 0; k < l.n; k++) all.push({ l, pts, len, u: (k + R() * 0.8) / l.n, back: R() < 0.5 ? -1 : 1, v: 0.5 + R() * 0.35, b: 0.55 + R() * 0.45, first: k < l.n * 0.4 }); });
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(all.length * 3), 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(all.length * 3), 3));
    const d = canvasOf(32, 32), q = d.getContext('2d'), r = q.createRadialGradient(16, 16, 0, 16, 16, 16); r.addColorStop(0, '#fff'); r.addColorStop(0.22, 'rgba(255,255,255,.8)'); r.addColorStop(0.45, 'rgba(255,255,255,.18)'); r.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = r; q.fillRect(0, 0, 32, 32);
    const m = new THREE.Points(g, new THREE.PointsMaterial({ size: tune.ship_size, sizeAttenuation: false, map: new THREE.CanvasTexture(d), vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 3; sc.add(m); fleet = { all, g, m };
  }
  function voyage(dt) {
    open += (openTo - open) * Math.min(1, dt * 0.5); const p = fleet.g.attributes.position.array, c = fleet.g.attributes.color.array;
    fleet.all.forEach((s, i) => {
      s.u = (s.u + dt * s.v * tune.ship_speed / s.len) % 1; const e = s.back > 0 ? s.u : 1 - s.u, f = e * 260, j = Math.min(259, Math.floor(f)), k = f - j, a = s.pts[j], b = s.pts[j + 1], dx = b.x - a.x, dz = b.z - a.z, n = Math.hypot(dx, dz) || 1, o = s.back * 0.16;
      p[i * 3] = a.x + dx * k - dz / n * o; p[i * 3 + 1] = 0.32; p[i * 3 + 2] = a.z + dz * k + dx / n * o;
      const on = s.l.canal ? open : s.l.cape ? (s.first ? 1 : 1 - open) : 1, l = s.b * on * Math.min(1, Math.min(s.u, 1 - s.u) * 14); c[i * 3] = l; c[i * 3 + 1] = l * 0.68; c[i * 3 + 2] = l * 0.3;
    });
    fleet.g.attributes.position.needsUpdate = fleet.g.attributes.color.needsUpdate = true;
  }

  // what the rules say now: levels, pulses, missions
  function sync(s) {
    { const c = s && s.crises.suez; openTo = !c || c.state === 'solved' || (c.state === 'open' && c.level < 3) ? 1 : 0; }
    Object.keys(CRISES).forEach((k, i) => { const c = s && s.crises[k], live = c && c.state === 'open', l = !c ? 0 : c.state === 'lost' ? 5 : live ? (c.sure ? c.level : c.rep + 0.5) : 0, p = P(PLACES[k][0], PLACES[k][1]); Object.assign(crisis[i], { x: p.x, z: p.z, goal: l, w: live && l >= 3.5 ? 1 : 0 }); if (!troops[k]) return; troops[k].units.forEach((u, j) => u.goal = live && j < Math.max(1, Math.round(l)) ? 1 : 0); troops[k].posts.forEach(u => u.goal = live && c.mission ? 1 : 0); });
  }
  const curve = (a, b) => { const p = P(a[0], a[1], 0.25), q = P(b[0], b[1], 0.25), m = p.clone().lerp(q, 0.5); m.y += Math.min(26, 1.5 + p.distanceTo(q) * 0.22); return new THREE.QuadraticBezierCurve3(p, m, q); };
  // an arc per trip that is planned; the planes fly along them when the quarter ends
  function trips(list) { for (const a of arcs.splice(0)) { sc.remove(a.m); a.m.geometry.dispose(); a.m.material.dispose(); } if (!ready) return; for (const [from, to] of list) { const c = curve(PLACES[from], PLACES[to]), m = new THREE.Mesh(new THREE.TubeGeometry(c, 90, 0.035 * Math.max(1, view.td / 90), 6), new THREE.MeshBasicMaterial({ color: new THREE.Color('#f0c878').multiplyScalar(1.3), transparent: true, opacity: 0.85 })); sc.add(m); arcs.push({ m }); } }
  function launch(list, secs) { if (!ready) return; for (const [from, to] of list) { const o = build('plane'); o.scale.setScalar(1.1 * Math.max(1, view.td / 90)); sc.add(o); planes.push({ o, c: curve(PLACES[from], PLACES[to]), t: 0, secs }); } }
  function land() { for (const p of planes.splice(0)) sc.remove(p.o); }

  function update(dt) {
    time += dt; const k = 1 - Math.exp(-dt * 3.6), dx = view.tx - view.x, dz = view.tz - view.z, dd = view.td - view.d;
    const ds = shiftTo - shift; if (Math.abs(ds) > 0.0004) shift += ds * Math.min(1, dt * 7); else shift = shiftTo;
    if (cam && Math.abs(dx) + Math.abs(dz) + Math.abs(dd) + Math.abs(ds) > 0.002) { view.x += dx * k; view.z += dz * k; view.d += dd * k; place(); }
    crisis.forEach(c => c.value += (c.goal - c.value) * Math.min(1, dt * 1.6)); if (!ready) return;
    { const v = U.vm; v.value += (asking - v.value) * Math.min(1, dt * 7); if (Math.abs(asking - v.value) < 0.003) v.value = asking; }
    for (const id in troops) { const T = troops[id], big = 1.6 * lim(view.d / 80, 0.62, 2); for (const u of T.units.concat(T.posts)) { u.on += ((u.goal || 0) - u.on) * Math.min(1, dt * 2.2); u.o.visible = u.on > 0.02; u.o.scale.setScalar(Math.max(0.001, u.on * big)); if (u.base && CRISES[id].unit === 'fleet') { const l = crisis[0].value, f = lim((l - 3) * 0.7, 0, 0.9); u.o.position.set(u.base.x + Math.sin(time * 0.35 + u.seed) * 0.12, 0.05 + Math.sin(time * 0.9 + u.seed) * 0.015, u.base.z + f); u.o.rotation.z = Math.sin(time * 0.8 + u.seed) * 0.04; } } }
    voyage(dt);
    for (const p of planes) { p.t = Math.min(1, p.t + dt / p.secs); const e = p.t * p.t * (3 - 2 * p.t), a = p.c.getPoint(e), b = p.c.getPoint(Math.min(1, e + 0.01)); p.o.position.copy(a); if (e < 0.985) p.o.lookAt(a.clone().multiplyScalar(2).sub(b)); }
  }
  function draw(scene) {
    if (!re) return; if (scene === 'figures') { figures.forEach(f => f.o.rotation.y = 0.75 + Math.sin(time * 0.5) * 0.25); re.render(figScene, figCam); return; }
    if (!ready) return; U.t.value = time; U.dist.value = view.d; crisis.forEach((c, i) => U.cr.value[i].set(c.x, c.z, c.value, c.w || 0));
    if (ec) ec.render(); else re.render(sc, cam);
  }
  function lighter() { const r = re && re.getPixelRatio(); if (!r || cheap || r <= 0.75) return false; re.setPixelRatio(Math.max(0.75, r - 0.25)); size(); return true; } // slow computer: fewer pixels
  const figureAt = i => { const v = figures[i].o.position.clone(); v.y = -0.75; v.project(figCam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  return { colour, init, size, update, draw, sync, trips, launch, land, fly, pan, move, nudge, zoom, project, lighter, figureAt, view, setShift(v, now) { shiftTo = v; if (now && cam) { shift = v; place(); } }, get ready() { return ready; }, get kinds() { return figures.map(f => f.kind); } };
})();
