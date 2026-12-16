(function () {
  'use strict';
  const scenes = {
    body: {count:4, kicker:'The whole body', images:['/assets/skeleton-full.webp','/assets/anatomy-brain.webp','/assets/anatomy-stomach.webp','/assets/skeleton-full.webp'], names:['One connected body','Brain & nerves','Digestive health','Spine & movement'], positions:['50% 46%','50% 50%','50% 50%','50% 30%'], scales:[1,1.08,1.06,1.55]},
    gastro: {count:6, kicker:'The digestive system', images:['/assets/gastro-hero.webp','/assets/anatomy-stomach.webp','/assets/gastro-hero.webp','/assets/gastro-hero.webp','/assets/gastro-hero.webp','/assets/gastro-hero.webp'], names:['Food pipe','Stomach','Liver & gallbladder','Pancreas','Small intestine','Large intestine'], positions:['74% 14%','50% 45%','74% 45%','74% 45%','74% 66%','74% 66%'], scales:[1.18,1.08,1,1,1.12,1.05]},
    neuro: {count:6, kicker:'The brain', images:Array(6).fill('/assets/anatomy-brain.webp'), names:['Brain & nerve signals','Frontal lobe','Parietal lobe','Temporal lobe','Occipital lobe','Cerebellum & brainstem'], positions:['50% 50%','30% 42%','53% 28%','53% 60%','76% 46%','69% 76%'], scales:[1,1.18,1.18,1.15,1.18,1.2]},
    spine: {count:5, kicker:'The spine', images:Array(5).fill('/assets/skeleton-full.webp'), names:['The whole column','Cervical spine','Thoracic spine','Lumbar spine','Nerves to the legs'], positions:['50% 38%','50% 13%','50% 29%','50% 40%','50% 52%'], scales:[1.05,2.05,1.65,2,1.5]}
  };
  window.createAnatomyStory = function (stage, type) {
    const data=scenes[type]; if (!stage || !data) return null;
    stage.classList.add('anatomy-scene','anatomy-scene--'+type);
    const previous = stage.querySelector('.anatomy-scene__panel'); if (previous) previous.remove();
    const panel=document.createElement('div'); panel.className='anatomy-scene__panel';
    const image=document.createElement('img'); image.className='anatomy-scene__image'; image.alt=''; image.decoding='async';
    const shade=document.createElement('div'); shade.className='anatomy-scene__shade';
    const top=document.createElement('div'); top.className='anatomy-scene__top'; top.textContent=data.kicker;
    const bottom=document.createElement('div'); bottom.className='anatomy-scene__bottom';
    const label=document.createElement('strong'); const caption=document.createElement('span'); caption.textContent='Anatomical illustration · scroll to explore'; bottom.append(label,caption);
    panel.append(image,shade,top,bottom); stage.append(panel);
    let last=-1;
    function update(_progress,index) {
      index=Math.max(0,Math.min(data.count-1,index)); if(index===last)return; last=index;
      if(image.getAttribute('src')!==data.images[index]) image.src=data.images[index];
      image.style.setProperty('--focus',data.positions[index]); image.style.setProperty('--zoom',data.scales[index]);
      label.textContent=data.names[index]; caption.textContent = type === 'gastro' && (index === 2 || index === 3) ? 'Digestive system overview · scroll to explore' : 'Anatomical illustration · scroll to explore'; stage.dataset.anatomyStep=String(index);
    }
    update(0,0); return {n:data.count,rest:.01,update:update};
  };
})();

;
{
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const hasG = !!(window.gsap && window.ScrollTrigger);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const live = hasG && !calm;
  const clamp = v => Math.min(1, Math.max(0, v));
  const ease = t => 1 - Math.pow(1 - t, 3);
  if (hasG) { gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true }); }
  if (live) root.classList.add('anim');

  let stops = [];   /* what to switch off when a page is left */
  /* the doctors' photographs: put each file's address here (or a data: address) and the card shows it */
  const PHOTOS = { naresh: '', nikhil: '' };
  $$('img[data-photo]').forEach(img => { const src = PHOTOS[img.dataset.photo]; if (!src) return; img.src = src; img.hidden = false; const box = img.parentElement; $$('.dcard__ph, .dcard__note', box).forEach(el => { el.hidden = true; }); });
  /* three.js draws the body, the gut and the brain where the browser has WebGL; the flat drawings stay as the fallback */
  const GL = !!(window.Anatomy && window.Anatomy.ok());
  function three(kind, stage, opt) {
    if (!GL || !stage || !$('canvas.gl', stage)) return null;
    stage.classList.add('is-gl');
    try { const api = window.Anatomy[kind]($('canvas.gl', stage), live, opt); stops.push(api.dispose); return api; }
    catch (e) { stage.classList.remove('is-gl'); if (window.console) console.warn('3D off: ' + e.message); return null; }
  }

  /* ---------- the gut: a meal travels the tract, each organ lights as it arrives ---------- */
  function gut(svg) {
    const legs = [['oeso', 0, 1], ['stomc', 0, 1], ['duo', 0, .55], ['duo', .55, 1], ['small', 0, 1], ['large', 0, 1]].map(([k, a, b]) => ({ p: $('.t-' + k, svg), a, b }));
    const parts = $$('[data-s]', svg), bolus = $('.bolus', svg);
    let last = -1;
    return { n: 6, rest: .26, update(p, i) {
      const leg = legs[i], f = clamp(p * 6 - i);
      try { const L = leg.p.getTotalLength(), pt = leg.p.getPointAtLength(L * (leg.a + (leg.b - leg.a) * f)); bolus.setAttribute('transform', 'translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')'); } catch (e) { /* not drawn yet */ }
      if (i !== last) { last = i; parts.forEach(o => { const s = +o.dataset.s; o.classList.toggle('is-on', s === i); o.classList.toggle('is-done', s < i); }); }
    } };
  }

  /* ---------- the brain: a network of cells that wires up, lobe by lobe ---------- */
  function brain(cv) {
    const c = cv.getContext('2d'), W = 400, H = 330;
    const shapes = ['M60 172C40 112 80 52 150 42C200 27 270 32 310 72C350 102 360 152 340 187C330 207 300 217 275 214C260 237 220 242 200 227C170 237 120 232 100 212C75 207 62 192 60 172Z',
      'M250 232C262 209 318 209 332 232C340 254 312 270 288 266C266 266 244 254 250 232Z', 'M222 236L250 240L262 306L238 306Z'].map(d => new Path2D(d));
    const probe = document.createElement('canvas').getContext('2d');
    const cen = [[104, 130], [214, 76], [186, 194], [318, 144]];
    let seed = 11; const R = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const nodes = [];
    const fill = (pi, count, minD) => { let tries = 0, made = 0;
      while (made < count && tries++ < 8000) { const x = 30 + R() * 350, y = 20 + R() * 300;
        if (!probe.isPointInPath(shapes[pi], x, y) || nodes.some(n => (n.x - x) ** 2 + (n.y - y) ** 2 < minD * minD)) continue;
        let r = pi + 3; if (pi === 0) { let best = 1e9; cen.forEach((q, k) => { const d = (q[0] - x) ** 2 + (q[1] - y) ** 2; if (d < best) { best = d; r = k; } }); }
        nodes.push({ x, y, px: x, py: y, r, g: 0, ph: R() * 6.28, sz: 1.5 + R() * 1.5 }); made++; } };
    fill(0, 150, 15); fill(1, 24, 12); fill(2, 9, 11);
    const edges = [], seen = new Set();
    nodes.forEach((a, i) => nodes.map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 })).filter(o => o.j !== i && o.d < 2900).sort((p, q) => p.d - q.d).slice(0, 3)
      .forEach(o => { const k = i < o.j ? i + '-' + o.j : o.j + '-' + i; if (!seen.has(k)) { seen.add(k); edges.push({ a: nodes[i], b: nodes[o.j] }); } }));
    edges.sort((p, q) => Math.min(p.a.x, p.b.x) - Math.min(q.a.x, q.b.x));
    let step = 0, reveal = 1, on = false, vis = true, raf = 0, mouse = null, pulses = [], k = 1, ox = 0, oy = 0;
    const active = r => step === 0 || (step === 5 ? r >= 4 : r === step - 1);
    function draw(t) {
      const dpr = Math.min(2, window.devicePixelRatio || 1), w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return;
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) { cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); }
      k = Math.min(cv.width / W, cv.height / H) * .94; ox = (cv.width - W * k) / 2; oy = (cv.height - H * k) / 2;
      c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height); c.setTransform(k, 0, 0, k, ox, oy);
      c.lineWidth = 1.2; c.strokeStyle = 'rgba(255,255,255,.17)'; shapes.forEach(p => c.stroke(p));
      nodes.forEach(n => { n.g += ((active(n.r) ? 1 : 0) - n.g) * (on ? .09 : 1); n.px = n.x + Math.sin(t * .0012 + n.ph) * 1.5; n.py = n.y + Math.cos(t * .001 + n.ph) * 1.5; });
      const shown = Math.ceil(edges.length * reveal);
      c.lineWidth = .8; c.strokeStyle = 'rgba(255,255,255,.13)'; c.beginPath();
      for (let i = 0; i < shown; i++) { const e = edges[i]; c.moveTo(e.a.px, e.a.py); c.lineTo(e.b.px, e.b.py); } c.stroke();
      c.lineWidth = 1.2;
      for (let i = 0; i < shown; i++) { const e = edges[i], g = Math.min(e.a.g, e.b.g); if (g < .05) continue; c.strokeStyle = 'rgba(79,227,193,' + (.12 + .55 * g).toFixed(2) + ')'; c.beginPath(); c.moveTo(e.a.px, e.a.py); c.lineTo(e.b.px, e.b.py); c.stroke(); }
      if (on && shown && pulses.length < 46 && Math.random() < .4) { let e = edges[Math.floor(Math.random() * shown)]; for (let q = 0; q < 4 && Math.min(e.a.g, e.b.g) < .5; q++) e = edges[Math.floor(Math.random() * shown)]; pulses.push({ e, t: 0, v: .014 + Math.random() * .02, back: Math.random() < .5 }); }
      pulses = pulses.filter(p => (p.t += p.v) < 1);
      pulses.forEach(p => { const u = p.back ? 1 - p.t : p.t, x = p.e.a.px + (p.e.b.px - p.e.a.px) * u, y = p.e.a.py + (p.e.b.py - p.e.a.py) * u;
        c.fillStyle = 'rgba(79,227,193,.25)'; c.beginPath(); c.arc(x, y, 5.5, 0, 6.3); c.fill(); c.fillStyle = '#d9fff4'; c.beginPath(); c.arc(x, y, 2, 0, 6.3); c.fill(); });
      nodes.forEach(n => { let g = n.g, near = 0;
        if (mouse) { const d = Math.hypot(n.px - mouse.x, n.py - mouse.y); if (d < 52) { near = 1 - d / 52; c.strokeStyle = 'rgba(255,255,255,' + (near * .5).toFixed(2) + ')'; c.lineWidth = .8; c.beginPath(); c.moveTo(n.px, n.py); c.lineTo(mouse.x, mouse.y); c.stroke(); } }
        g = Math.max(g, near);
        if (g > .05) { c.fillStyle = 'rgba(79,227,193,' + (.18 * g).toFixed(2) + ')'; c.beginPath(); c.arc(n.px, n.py, n.sz * 3.2, 0, 6.3); c.fill(); }
        c.fillStyle = g > .05 ? 'rgba(' + Math.round(255 - 150 * g) + ',' + Math.round(255 - 20 * g) + ',' + Math.round(255 - 50 * g) + ',1)' : 'rgba(255,255,255,.6)';
        c.beginPath(); c.arc(n.px, n.py, n.sz * (1 + .45 * g), 0, 6.3); c.fill(); });
    }
    const loop = t => { if (!on) return; if (vis) draw(t); raf = requestAnimationFrame(loop); };
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { vis = es[0].isIntersecting; }) : null;
    cv.onpointermove = e => { const b = cv.getBoundingClientRect(), d = cv.width / (b.width || 1); mouse = { x: ((e.clientX - b.left) * d - ox) / k, y: ((e.clientY - b.top) * d - oy) / k }; };
    cv.onpointerleave = () => { mouse = null; };
    return { n: 6, rest: .5,
      update(p, i) { step = i; reveal = i === 0 ? clamp(.06 + p * 6 * 1.15) : 1; if (!on) draw(0); },
      start() { if (!live || on) return; on = true; if (io) io.observe(cv); raf = requestAnimationFrame(loop); },
      stop() { on = false; cancelAnimationFrame(raf); if (io) io.disconnect(); } };
  }

  /* ---------- the hero's quiet field of points ---------- */
  function drift(cv) {
    const c = cv.getContext('2d'); let pts = [], on = true, vis = true, raf = 0, d = 1;
    const size = () => { d = Math.min(2, window.devicePixelRatio || 1); const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; cv.width = w * d; cv.height = h * d;
      pts = Array.from({ length: Math.min(64, Math.round(w * h / 17000)) }, () => ({ x: Math.random() * cv.width, y: Math.random() * cv.height, vx: (Math.random() - .5) * .3 * d, vy: (Math.random() - .5) * .3 * d })); };
    const loop = () => { if (!on) return; raf = requestAnimationFrame(loop); if (!vis) return;
      c.clearRect(0, 0, cv.width, cv.height); const far = 130 * d;
      pts.forEach(p => { p.x += p.vx; p.y += p.vy; if (p.x < 0 || p.x > cv.width) p.vx *= -1; if (p.y < 0 || p.y > cv.height) p.vy *= -1; });
      c.lineWidth = d * .7;
      for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) { const a = pts[i], b = pts[j], q = Math.hypot(a.x - b.x, a.y - b.y); if (q < far) { c.strokeStyle = 'rgba(79,227,193,' + ((1 - q / far) * .22).toFixed(3) + ')'; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); } }
      c.fillStyle = 'rgba(255,255,255,.45)'; pts.forEach(p => { c.beginPath(); c.arc(p.x, p.y, 1.4 * d, 0, 6.3); c.fill(); }); };
    const ro = 'ResizeObserver' in window ? new ResizeObserver(size) : null; if (ro) ro.observe(cv); size();
    const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => { vis = es[0].isIntersecting; }) : null; if (io) io.observe(cv);
    raf = requestAnimationFrame(loop);
    return () => { on = false; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); };
  }

  /* ---------- the spine: 24 bones, the sacrum and the tailbone, built along one curve ---------- */
  function spine(svg) {
    const NS = 'http://www.w3.org/2000/svg';
    const mk = (n, a, p) => { const e = document.createElementNS(NS, n); for (const key in a) e.setAttribute(key, a[key]); if (p) p.appendChild(e); return e; };
    const n2 = v => v.toFixed(1);
    svg.textContent = '';
    const cam = mk('g', {}, svg);
    const curve = mk('path', { d: 'M160 26C130 78 134 128 158 176C204 256 208 366 172 452C142 524 134 584 162 640C176 668 190 690 196 722', fill: 'none' }, cam);
    const L = curve.getTotalLength();
    const spec = [];
    for (let i = 0; i < 7; i++) spec.push({ r: 'c', w: 30 + i * 1.3, h: 12.5, gap: 5 });
    for (let i = 0; i < 12; i++) spec.push({ r: 't', w: 39 + i * 1.1, h: 17 + i * .3, gap: 5.5 });
    for (let i = 0; i < 5; i++) spec.push({ r: 'l', w: 54 + i, h: 24, gap: 8.5 });
    const k = L * .8 / spec.reduce((s, v) => s + v.h + v.gap, 0);
    const gDiscs = mk('g', {}, cam), gBones = mk('g', {}, cam);
    const verts = [], discs = [], cordPts = [], ys = { c: [], t: [], l: [] };
    const at = s => { const p = curve.getPointAtLength(s), q = curve.getPointAtLength(s + 1); return { x: p.x, y: p.y, th: Math.atan2(q.y - p.y, q.x - p.x) }; };
    const place = (parent, o) => mk('g', { transform: 'translate(' + n2(o.x) + ' ' + n2(o.y) + ') rotate(' + n2(o.th * 180 / Math.PI - 90) + ')' }, parent);
    let s = 3;
    spec.forEach((v, j) => {
      const h = v.h * k, w = v.w * k, gap = v.gap * k; s += h / 2;
      const o = at(s), g = mk('g', { class: 'vert r-' + v.r }, place(gBones, o)), a = w / 2 + 8, pl = w * .62;
      mk('rect', { x: n2(-w / 2), y: n2(-h / 2), width: n2(w), height: n2(h), rx: n2(Math.min(6, h * .3)) }, g);
      mk('path', { d: 'M' + n2(a) + ' ' + n2(-h * .28) + 'L' + n2(a + pl) + ' ' + n2(h * .3) + 'Q' + n2(a + pl + 4) + ' ' + n2(h * .62) + ' ' + n2(a + pl - 5) + ' ' + n2(h * .62) + 'L' + n2(a) + ' ' + n2(h * .3) + 'Z' }, g);
      cordPts.push([o.x + (w / 2 + 4) * Math.sin(o.th), o.y - (w / 2 + 4) * Math.cos(o.th)]); ys[v.r].push(o.y); verts.push({ g, dir: j % 2 ? 1 : -1 });
      s += h / 2 + gap / 2;
      discs.push(mk('rect', { class: 'disc', x: n2(-w * .46), y: n2(-gap * .42), width: n2(w * .92), height: n2(gap * .84), rx: n2(gap * .4) }, place(gDiscs, at(s))));
      s += gap / 2;
    });
    const rest = L - s - 20;
    for (let i = 0; i < 7; i++) { const tail = i > 4, h = tail ? 8 : rest / 5, w = (tail ? 15 - (i - 5) * 4 : 50 - i * 6.5) * k; s += h / 2;
      const o = at(Math.min(s, L - 1.5)), g = mk('g', { class: 'vert r-s' }, place(gBones, o));
      mk('rect', { x: n2(-w / 2), y: n2(-h / 2 + .6), width: n2(w), height: n2(h - 1.2), rx: 3.5 }, g);
      if (i < 2) cordPts.push([o.x + (w / 2 + 3) * Math.sin(o.th), o.y - (w / 2 + 3) * Math.cos(o.th)]);
      verts.push({ g, dir: i % 2 ? 1 : -1 }); s += h / 2; }
    const hurt = cordPts[22], hx = (hurt[0] + cordPts[23][0]) / 2, hy = (hurt[1] + cordPts[23][1]) / 2;
    const nerve = mk('path', { class: 'nerve', d: 'M' + n2(hx) + ' ' + n2(hy) + 'C' + n2(hx + 34) + ' ' + n2(hy + 50) + ' ' + n2(hx + 58) + ' ' + n2(hy + 120) + ' ' + n2(hx + 44) + ' ' + n2(hy + 260) }, cam);
    const cord = mk('path', { class: 'cord', d: 'M' + cordPts.map(p => n2(p[0]) + ' ' + n2(p[1])).join('L') }, cam);
    const pain = mk('circle', { class: 'pain', cx: n2(hx), cy: n2(hy), r: 11 }, cam);
    const sigh = mk('circle', { class: 'sigh', r: 10 }, cam), sig = mk('circle', { class: 'sig', r: 4.6 }, cam);
    const cordLen = cord.getTotalLength(), slip = discs[22];
    const mean = a => a.reduce((x, y) => x + y, 0) / a.length, span = a => Math.max(...a) - Math.min(...a) + 46;
    const view = { s: 1, cy: 380 };
    const apply = () => cam.setAttribute('transform', 'translate(150 380) scale(' + view.s.toFixed(3) + ') translate(-150 ' + (-view.cy).toFixed(1) + ')');
    const target = i => { const b = svg.getBoundingClientRect(), u = Math.min(b.width / 300, b.height / 760) || 1;
      const fit = (hr, cy) => ({ s: Math.max(1, Math.min(.84 * b.height / (hr * u), .96 * b.width / (190 * u), 3.4)), cy });
      return [{ s: 1, cy: 380 }, fit(span(ys.c), mean(ys.c)), fit(span(ys.t), mean(ys.t)), fit(span(ys.l), mean(ys.l)), fit(span(ys.l) + 110, mean(ys.l) + 62)][i]; };
    const place2 = t => { const p = cord.getPointAtLength(cordLen * t); sig.setAttribute('cx', n2(p.x)); sig.setAttribute('cy', n2(p.y)); sigh.setAttribute('cx', n2(p.x)); sigh.setAttribute('cy', n2(p.y)); };
    place2(.4); apply();
    if (live) { const run = { t: 0 }; gsap.to(run, { t: 1, duration: 2.6, ease: 'none', repeat: -1, onUpdate: () => place2(run.t) }); }
    let lastAsm = -1, lastStep = -1;
    return { n: 5, rest: .199, update(p, i) {
      const f = clamp(p * 5 - i), asm = i === 0 ? f : 1;
      if (asm !== lastAsm) { lastAsm = asm;
        verts.forEach((v, j) => { const t = ease(clamp((asm - j / verts.length * .6) / .36)); if (t >= 1) v.g.removeAttribute('transform'); else v.g.setAttribute('transform', 'translate(' + n2((1 - t) * v.dir * 150) + ' 0) rotate(' + n2((1 - t) * v.dir * 32) + ')'); v.g.style.opacity = t; });
        const late = clamp((asm - .72) / .24); gDiscs.style.opacity = late; cord.style.opacity = late; sig.style.opacity = late; sigh.style.opacity = late; }
      if (i !== lastStep) { lastStep = i; svg.dataset.step = i; const to = target(i);
        if (live) gsap.to(view, { s: to.s, cy: to.cy, duration: .95, ease: 'power2.inOut', overwrite: true, onUpdate: apply }); else { view.s = to.s; view.cy = to.cy; apply(); } }
      const bulge = i === 3 ? ease(clamp(f / .7)) : i === 4 ? 1 : 0;
      slip.setAttribute('transform', 'translate(' + n2(bulge * 8) + ' 0) scale(' + (1 + bulge * .2).toFixed(2) + ' 1)'); slip.classList.toggle('is-hurt', bulge > .35); pain.style.opacity = bulge;
    } };
  }

  /* ---------- a story pinned to the screen while the page scrolls through its steps ---------- */
  function flowStory(sec, api) { if (!sec || !api) return; const steps = $$('.step', sec); let frame = 0, previous = -1; const update = () => { frame = 0; if (!steps.length) return; const focus = innerHeight * .44; let index = 0, distance = Infinity; steps.forEach((step, i) => { const r = step.getBoundingClientRect(), d = Math.abs((r.top + r.bottom) / 2 - focus); if (d < distance) { distance = d; index = i; } }); if (index !== previous) { previous = index; steps.forEach((step, i) => step.classList.toggle('is-on', i === index)); api.update(Math.min(.999, (index + .15) / api.n), index); } }; const schedule = () => { if (!frame) frame = requestAnimationFrame(update); }; window.addEventListener('scroll', schedule, { passive: true }); window.addEventListener('resize', schedule); schedule(); stops.push(() => { window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if (frame) cancelAnimationFrame(frame); }); }
  function pinStory(sec, api) {
    const steps = $$('.step', sec), pips = $$('.pip', sec), box = $('.steps', sec); let cur = -1;
    if (live && box) { box.style.height = ''; const need = Math.max(...steps.map(s => s.offsetHeight)); if (need > box.clientHeight) box.style.height = need + 'px'; }
    const set = p => { const i = Math.min(api.n - 1, Math.floor(p * api.n)); if (i !== cur) { cur = i; steps.forEach((el, n) => { const on = n === i; el.classList.toggle('is-on', on); $$('button', el).forEach(b => { b.tabIndex = on ? 0 : -1; }); }); /* only the step on screen can be clicked or reached with the keyboard */ pips.forEach((el, n) => el.classList.toggle('is-on', n <= i)); } api.update(p, i); };
    if (!live) { api.update(api.rest, Math.floor(api.rest * api.n)); if (api.start && api.dispose) api.start(); return; }
    const o = { p: 0 }; set(0);
    gsap.to(o, { p: 1, ease: 'none', onUpdate: () => set(o.p), scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + Math.round(window.innerHeight * api.n * .8), pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true } });
  }
  /* the whole body at the top of a specialty's page, with that specialty's system lit */
  function figure(view, focus) { const box = $('.phero .stagebox', view), f = box && three('figure', $('.stage', box), focus); if (box) box.classList.toggle('is-gl', !!f); if (f) f.start(); }

  /* ---------- what every page shares: blocks rise once as they come into view ---------- */
  function common(view) {
    if (!live) return;
    const els = $$('.rise', view); if (!els.length) return;
    gsap.set(els, { opacity: 0, y: 36 }); /* faded, never hidden: keyboards and screen readers still reach every block */
    ScrollTrigger.batch(els, { start: 'top 92%', once: true, onEnter: b => {
      /* after a fast scroll many blocks arrive together: those already scrolled past appear at once, and the rest share half a second of stagger */
      const gone = b.filter(x => x.getBoundingClientRect().bottom < 0), show = b.filter(x => !gone.includes(x));
      if (gone.length) gsap.set(gone, { opacity: 1, y: 0 });
      if (show.length) gsap.to(show, { opacity: 1, y: 0, duration: .85, ease: 'power3.out', stagger: Math.min(.08, .5 / show.length), overwrite: true });
    } });
  }

  /* a block reached with the keyboard shows at once, even before it has scrolled into view */
  document.addEventListener('focusin', e => { if (!live || !hasG) return; const r = e.target.closest && e.target.closest('.rise'); if (r && +getComputedStyle(r).opacity < .99) gsap.to(r, { opacity: 1, y: 0, duration: .3, overwrite: true }); });

  const inits = {
    home(view) {
      const hero = $('.hero', view), art = $('.hero__art', view);
      stops.push(drift($('.hero__bg', view)));
      if (live) {
        gsap.timeline({ defaults: { ease: 'power3.out' } })
          .from($$('.ln > span', hero), { yPercent: 115, duration: 1.05, stagger: .12 })
          .from($$('.eyebrow, .hero__lead, .btns, .stats', hero), { autoAlpha: 0, y: 26, duration: .8, stagger: .1 }, '-=.65')
          .from($('.plate', hero), { scale: .5, autoAlpha: 0, duration: 1.1, ease: 'back.out(1.4)' }, .15)
          .from($$('.lobe', hero), { scale: .3, autoAlpha: 0, rotation: -30, duration: 1, ease: 'back.out(1.7)', stagger: .14 }, .45)
          .from($$('.chip', hero), { autoAlpha: 0, scale: .6, duration: .6, ease: 'back.out(2)', stagger: .12 }, 1.1);
        $$('.lobe__f', hero).forEach((g, i) => gsap.to(g, { y: i % 2 ? 6 : -6, duration: 2.4 + i * .5, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
        gsap.to($('.orbit', hero), { rotation: 360, duration: 38, ease: 'none', repeat: -1 });
        gsap.to(art, { yPercent: -14, scale: .9, ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
        gsap.to($('.hero__copy', hero), { yPercent: -8, autoAlpha: .25, ease: 'none', scrollTrigger: { trigger: hero, start: '35% top', end: 'bottom top', scrub: true } });
        $$('[data-count]', hero).forEach(el => { const o = { v: 0 }, to = +el.dataset.count; gsap.to(o, { v: to, duration: 1.4, delay: .7, ease: 'power2.out', onUpdate: () => { el.textContent = Math.round(o.v); } }); });
        const move = gsap.quickTo ? [gsap.quickTo($('.mark', hero), 'x', { duration: .7, ease: 'power3' }), gsap.quickTo($('.mark', hero), 'y', { duration: .7, ease: 'power3' })] : null;
        hero.onpointermove = e => { if (!move || e.pointerType === 'touch') return; const b = hero.getBoundingClientRect(); move[0]((e.clientX - b.left - b.width / 2) / b.width * 22); move[1]((e.clientY - b.top - b.height / 2) / b.height * 22); };
        const say = $('[data-words]', view);
        if (say) { if (!say.dataset.done) { say.innerHTML = say.textContent.trim().split(/\s+/).map(w => '<span class="w">' + w.replace(/[&<>]/g, '') + '</span>').join(' '); say.dataset.done = '1'; }
          gsap.fromTo($$('.w', say), { opacity: .14 }, { opacity: 1, stagger: .08, ease: 'none', scrollTrigger: { trigger: say, start: 'top 82%', end: 'bottom 48%', scrub: true } }); }
        const line = $('.visit__line i', view);
        if (line) gsap.to(line, { scaleX: 1, scaleY: 1, ease: 'none', scrollTrigger: { trigger: $('.visit', view), start: 'top 78%', end: 'bottom 55%', scrub: true } });
        gsap.to($('.cta__rings', view), { rotation: 90, ease: 'none', scrollTrigger: { trigger: $('.cta', view), start: 'top bottom', end: 'bottom top', scrub: true } });
      }

      const bodySec = $('[data-story="body"]', view), b3 = three('body', $('.stage', bodySec));
      bodySec.hidden = !b3; if (b3) { pinStory(bodySec, b3); b3.start(); }

    },
    /* each specialty: the body at the top, then the same scroll story as the home page, right below it */
    gastro(view) { const sec = $('[data-story="gastro"]', view); flowStory(sec, window.createAnatomyStory($('.stage', sec), 'gastro')); },
    neuro(view) { const sec = $('[data-story="neuro"]', view), stage = sec && $('.stage', sec); const model = three('brain', stage); if (model) { model.start(); flowStory(sec, model); } else { flowStory(sec, window.createAnatomyStory(stage, 'neuro')); } },
    spine(view) { const sec = $('[data-story="spinecare"]', view), stage = sec && $('.stage', sec); if (!stage) return; const model = three('spine', stage); const api = model || window.createAnatomyStory(stage, 'spine'); if (!api) return; if (model) model.start(); const names = ['The whole spine', 'Cervical spine · C1–C7', 'Thoracic spine · T1–T12', 'Lumbar spine · L1–L5', 'Spinal nerves']; const label = document.createElement('span'); label.className = 'spine-step-label'; label.textContent = names[0]; stage.appendChild(label); stops.push(() => label.remove()); const update = api.update.bind(api); api.update = (progress, index) => { label.textContent = names[index] || names[0]; update(progress, index); }; flowStory(sec, api); },
    reference() {}, about() {}, dinesh() {}, missing() {}, naresh() {}, nikhil() {}, reviews() {}, insurance() {}, locations() {},
    /* the Surgeries page always opens fresh: everything closed, then the operation a link asked for is opened */
    surgeries(view) { $$('details.op', view).forEach(d => { d.open = false; d.classList.remove('is-target'); }); $$('[data-openall]', view).forEach(b => { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Open all ' + $$('details.op[data-d="' + b.dataset.openall + '"]', view).length; }); },
    book() {}
  };

  /* ---------- the pages: one shown at a time, by the address's #name ---------- */
  let cur = null, ctx = null;
  const leave = () => { stops.forEach(f => { try { f(); } catch (e) { /* already off */ } }); stops = []; if (ctx) { ctx.revert(); ctx = null; } };
  const enter = name => { const view = $('#v-' + name), make = () => { common(view); inits[name](view); };
    try { if (hasG) ctx = gsap.context(make, view); else make(); } catch (e) { root.classList.remove('anim'); if (window.console) console.warn('animation off: ' + e.message); } };
  /* short trips glide; long ones go straight there, so a glide never outlives the click that started it */
  const far = d => Math.abs(d) > window.innerHeight * 1.5;
  /* after a jump, blocks already on screen or passed show at once, instead of waiting their turn in the fade-in queue */
  const reveal = () => { if (!live || !hasG || !cur) return; $$('#v-' + cur + ' .rise').forEach(x => { if (x.getBoundingClientRect().top < window.innerHeight) gsap.set(x, { opacity: 1, y: 0 }); }); };
  const jump = id => { const el = document.getElementById(id); if (!el) return; const now = calm || far(el.getBoundingClientRect().top); el.scrollIntoView({ behavior: now ? 'auto' : 'smooth', block: 'start' }); if (now) reveal(); };
  let trips = 0;   /* where each page was left, so that Back returns to the same place */
  const surgery = h => { const m = /^surgery-(spine|gastro|neuro)(?:-(\d\d))?$/.exec(h); return m ? (m[2] ? 'op-' + m[1] + '-' + m[2] : 'surg-' + m[1]) : null; };
  /* arrive on one operation, opened and outlined, or on one department's list, on the Surgeries page */
  function land(id) {
    const el = document.getElementById(id); if (!el) { window.scrollTo(0, 0); onScroll(); return; }   /* an address for an operation that does not exist: the top of the page */
    const op = el.tagName === 'DETAILS';
    $$('.op.is-target').forEach(x => x.classList.remove('is-target'));
    if (op) { el.open = true; if (hasG) gsap.set(el, { opacity: 1, y: 0 }); }
    else if (hasG) $$('.rise', el).slice(0, 2).forEach(x => gsap.set(x, { opacity: 1, y: 0 }));   /* the department's picture and bar show at once */
    el.scrollIntoView({ block: 'start' }); reveal();
    const t = op ? $('summary', el) : $('h2', el);
    if (op) { el.classList.remove('is-target'); void el.offsetWidth; el.classList.add('is-target'); document.title = $('summary b', el).textContent + ' \u00b7 ' + 'GastroNeuroSpine Clinic'; }
    else t.setAttribute('tabindex', '-1');
    try { t.focus({ preventScroll: true }); } catch (e) { /* older browsers */ }
    onScroll();
  }
  function route() {
    const h = document.body.dataset.page || 'home', raw = (location.hash || '').slice(1);
    const target = h === 'surgeries' ? surgery(raw) : null, to = raw === 'doctors' ? 'sec-doctors' : raw && !target && document.getElementById(raw) ? raw : null;
    if (h !== cur) {
      cur = h;
      $$('[data-r]').forEach(a => { const on = a.dataset.r.split(' ').includes(h); a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      enter(h); if (hasG) ScrollTrigger.refresh();
      if (h === 'book') try { const s = JSON.parse(sessionStorage.getItem('gnsBook') || 'null'); sessionStorage.removeItem('gnsBook'); if (s) { $('#f-doctor').selectedIndex = s.doctor || 0; [['name', 'f-name'], ['phone', 'f-phone'], ['day', 'f-day'], ['problem', 'f-problem']].forEach(([k, id]) => { const f = document.getElementById(id); if (f && s[k]) f.value = s[k]; }); } } catch (e) { /* the form starts empty */ }
    }
    const trip = ++trips;   /* a later click cancels a jump that is still waiting */
    if (target) setTimeout(() => { if (trip === trips) land(target); }, 60);
    else if (to) setTimeout(() => { if (trip === trips) jump(to); }, 60);
    else onScroll();
  }
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-scroll]'); if (b) { e.preventDefault(); const to = document.getElementById(b.dataset.scroll); if (to && to.tagName === 'DETAILS') to.open = true; if (to && hasG && to.classList.contains('rise')) gsap.set(to, { autoAlpha: 1, y: 0 }); /* land on it where it will stay, not where it starts its rise */ jump(to && to.hidden ? 'sec-gut' : b.dataset.scroll); return; } /* without WebGL the body story is hidden: go to the next one */
    const a = e.target.closest && e.target.closest('a[href*="#"]'); if (!a || a.origin !== location.origin || a.pathname !== location.pathname) return;
    if (a.hash && a.hash === location.hash) { e.preventDefault(); route(); }   /* the same link again: go there again */
  });
  const bar = $('.hd__bar i'); let queued = false;
  function onScroll() { queued = false; const max = root.scrollHeight - window.innerHeight; if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? clamp(window.scrollY / max) : 0) + ')'; }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener('hashchange', route);
  let lastW = window.innerWidth;
  addEventListener('resize', () => { if (hasG && Math.abs(window.innerWidth - lastW) > 40) { lastW = window.innerWidth; const keep = cur; leave(); enter(keep); ScrollTrigger.refresh(); } });

  /* ---------- the appointment request: written out to copy or send; never reported as sent ---------- */
  const form = $('#request-form');
  if (form) {
    const ready = $('#request-ready'), say = $('#request-say'), text = $('#request-text'), send = $('#request-send'), status = $('[data-form-status]', form), day = $('#f-day');
    const written = say.textContent;
    try { const now = new Date(); day.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10); } catch (e) { /* the field works without a first day */ }
    const value = n => (form.elements[n].value || '').trim();
    const longDay = iso => { try { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return iso; } };
    const fields = [...form.elements].filter(el => el.matches('input, select'));
    const check = el => { const err = document.getElementById(el.getAttribute('aria-describedby') || ''), ok = el.checkValidity(); if (ok) el.removeAttribute('aria-invalid'); else el.setAttribute('aria-invalid', 'true'); if (err) err.hidden = ok; return ok; };
    fields.forEach(el => el.addEventListener(el.matches('select') ? 'change' : 'input', () => { if (el.getAttribute('aria-invalid') === 'true') check(el); }));
    const request = () => {
      const bad = fields.filter(el => !check(el));
      if (bad.length) { status.textContent = bad.length === 1 ? '1 field to fix.' : bad.length + ' fields to fix.'; bad[0].focus(); return; }
      status.textContent = '';
      const lines = ['Appointment request, GastroNeuroSpine Clinic', 'Name: ' + value('name'), 'Phone: ' + value('phone'), 'Doctor: ' + value('doctor'), 'Preferred day: ' + longDay(value('day'))];
      if (value('time')) lines.push('Preferred time: ' + value('time'));
      if (value('problem')) lines.push('Problem: ' + value('problem')); 
      text.textContent = lines.join('\n');
      const number = (form.dataset.whatsapp || '').replace(/\D/g, '');
      const isDinesh = value('doctor').startsWith('Dr. B Dinesh Kumar');
      send.hidden = !isDinesh && !number;
      if (isDinesh) { send.href = 'tel:+917013894934'; send.textContent = 'Call Dr. Dinesh'; send.removeAttribute('target'); say.textContent = 'Call Dr. Dinesh to request a consultation. Your details are below for reference.'; }
      else { if (number) send.href = 'https://wa.me/' + number + '?text=' + encodeURIComponent(lines.join('\n')); send.textContent = 'Send on WhatsApp'; send.target = '_blank'; say.textContent = number ? 'Your request is written out. Send it to the clinic on WhatsApp.' : written; }
      form.hidden = true; ready.hidden = false; say.focus();
    };
    $('#request-go').addEventListener('click', request);
    form.addEventListener('submit', e => { e.preventDefault(); request(); });
    form.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input')) { e.preventDefault(); request(); } });
    $('#request-copy').addEventListener('click', () => {
      const done = () => { say.textContent = 'Copied. Paste it into a message to the clinic.'; };
      const pick = () => { const range = document.createRange(); range.selectNodeContents(text); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range); say.textContent = 'The request is selected. Copy it with your keyboard or a long press.'; };
      let allowed = !!navigator.clipboard && window.isSecureContext;
      try { if (allowed && document.featurePolicy) allowed = document.featurePolicy.allowsFeature('clipboard-write'); } catch (e) { /* asked only where the browser can say */ }
      if (!allowed) { pick(); return; }
      try { navigator.clipboard.writeText(text.textContent).then(done, pick); } catch (e) { pick(); }
    });
    $('#request-edit').addEventListener('click', () => { ready.hidden = true; form.hidden = false; say.textContent = written; $('#f-name').focus(); });
  }
  route();
}

/* Version 5: the moving rows of reviews and the chat helper. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const moving = document.documentElement.classList.contains('anim');

  /* Reviews: with motion allowed each row glides by itself and stops under the pointer or a finger; otherwise it is a row to swipe. */
  $$('.rv__row').forEach(row => {
    if (!moving) return;
    const list = $('ul', row), copy = list.cloneNode(true), track = document.createElement('div');
    copy.setAttribute('aria-hidden', 'true'); $$('button', copy).forEach(b => { b.tabIndex = -1; }); track.className = 'rv__track'; row.insertBefore(track, list); track.append(list, copy);
    row.classList.add('is-run'); row.setAttribute('aria-label', 'Patient reviews. The row moves by itself and stops while you point at it, hold it or focus it.');
    const pace = () => { const w = list.scrollWidth; if (w) track.style.setProperty('--t', Math.max(30, Math.round(w / 38)) + 's'); };
    pace(); window.addEventListener('resize', pace); window.addEventListener('hashchange', () => requestAnimationFrame(pace));
    let timer = 0;
    const hold = () => { clearTimeout(timer); row.classList.add('is-hold'); }, free = () => { clearTimeout(timer); timer = setTimeout(() => row.classList.remove('is-hold'), 1600); };
    row.addEventListener('pointerdown', hold); ['pointerup', 'pointercancel', 'pointerleave'].forEach(n => row.addEventListener(n, free));
  });

  /* Chat: ready answers written here; anything else goes to the clinic on WhatsApp. It is not a person and says so. */
  const chat = $('.chat'); if (!chat) return;
  const fab = $('.chat__fab', chat), panel = $('.chat__panel', chat), log = $('.chat__log', chat), form = $('.chat__form', chat), input = $('input', form);
  const number = chat.dataset.wa, tel = chat.dataset.tel, phone = chat.dataset.phone;
  const onWhatsApp = text => 'https://wa.me/' + number + '?text=' + encodeURIComponent(text);
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const FLOW = {
    start: { say: 'Hello. This is the clinic’s automatic helper with ready answers. What do you need?',
      opts: [['book', 'Book an appointment'], ['gastro', 'Stomach, liver or bowel'], ['neuro', 'Headache, seizure or nerves'], ['spine', 'Back or neck pain'], ['ops', 'Ask about an operation'], ['emg', 'It is an emergency'], ['person', 'Talk to the clinic']] },
    ops: { say: 'The clinic lists surgical procedures: 12 in spine surgery, 12 in surgical gastroenterology and 12 in neurosurgery. Each one is explained on the Surgeries page.',
      acts: [['go', 'See surgical care', '/surgeries/'], ['wa', 'Ask on WhatsApp', 'Hello, I would like to ask about an operation at GastroNeuroSpine Clinic.']] },
    book: { say: 'Send your name, phone number, the doctor and the day you would like. The clinic confirms the time; the appointment is fixed only then.',
      acts: [['go', 'Open the request form', '/book-appointment/'], ['wa', 'Book on WhatsApp', 'Hello, I would like to book an appointment at GastroNeuroSpine Clinic.']] },
    gastro: { say: 'Problems of the food pipe, stomach, liver, gallbladder, pancreas and bowel are seen by Dr. Naresh Veludandi.',
      acts: [['go', 'About gastroenterology', '/gastroenterology/'], ['go', 'About Dr. Naresh', '/dr-naresh-veludandi/'], ['wa', 'Ask on WhatsApp', 'Hello, I have a digestive problem and would like to see Dr. Naresh Veludandi.']] },
    neuro: { say: 'For neurology, contact Dr. B Dinesh Kumar. Dr. Nikhil Naresh Veludandi provides neurosurgical care.',
      acts: [['go', 'About neurology', '/neurology-neurosurgery/'], ['go', 'About Dr. Nikhil', '/dr-nikhil-veludandi/'], ['wa', 'Ask on WhatsApp', 'Hello, I have a brain or nerve problem and would like to see Dr. Nikhil Naresh Veludandi.']] },
    spine: { say: 'Neck and back pain, slipped discs and sciatica are seen by Dr. Nikhil Naresh Veludandi. Most are treated without surgery.',
      acts: [['go', 'About spine care', '/spine-care/'], ['go', 'About Dr. Nikhil', '/dr-nikhil-veludandi/'], ['wa', 'Ask on WhatsApp', 'Hello, I have a back or neck problem and would like to see Dr. Nikhil Naresh Veludandi.']] },
    emg: { say: 'For urgent symptoms, go to your nearest hospital emergency department without waiting. To see a doctor, book a consultation.', acts: [['go', 'Book a consultation', '/book-appointment/']] },
    person: { say: 'Type your message below, or open WhatsApp now. A person at the clinic replies there.', acts: [['wa', 'Open WhatsApp', 'Hello, I have a question for GastroNeuroSpine Clinic.']] }
  };
  const close = () => { panel.hidden = true; fab.setAttribute('aria-expanded', 'false'); };
  const say = (text, mine) => log.appendChild(make('p', 'msg' + (mine ? ' msg--me' : ''), text));
  const bottom = () => { log.scrollTop = log.scrollHeight; };
  const show = key => {
    const node = FLOW[key], box = make('div', 'opts');
    $$('.opts button', log).forEach(b => { b.disabled = true; });
    say(node.say);
    (node.opts || []).forEach(([to, label]) => { const b = make('button', '', label); b.type = 'button'; b.addEventListener('click', () => { say(label, true); show(to); }); box.appendChild(b); });
    (node.acts || []).forEach(([kind, label, value]) => {
      const a = make('a', kind === 'wa' ? 'is-wa' : kind === 'tel' ? 'is-emg' : '', label);
      if (kind === 'wa') { a.href = onWhatsApp(value); a.target = '_blank'; a.rel = 'noopener'; } else if (kind === 'tel') a.href = 'tel:' + tel; else { a.href = value; a.addEventListener('click', close); }
      box.appendChild(a);
    });
    if (key !== 'start') { const b = make('button', '', 'Start again'); b.type = 'button'; b.addEventListener('click', () => show('start')); box.appendChild(b); }
    log.appendChild(box); bottom();
    const first = $('button:not([disabled]), a', box); if (first && !panel.hidden) first.focus({ preventScroll: true });
  };
  let started = false;
  const open = () => {
    panel.hidden = false; fab.setAttribute('aria-expanded', 'true');
    if (!started) { started = true; show('start'); } else { const first = $$('.opts', log).pop(); const el = first && $('button:not([disabled]), a', first); (el || input).focus({ preventScroll: true }); }
  };
  fab.addEventListener('click', () => { if (panel.hidden) open(); else close(); });
  $('.chat__x', chat).addEventListener('click', () => { close(); fab.focus(); });
  chat.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) { close(); fab.focus(); } });
  form.addEventListener('submit', e => {
    e.preventDefault(); const text = input.value.trim(); if (!text) { input.focus(); return; }
    $$('.opts button', log).forEach(b => { b.disabled = true; });
    say(text, true); input.value = ''; say('Send this to the clinic on WhatsApp. A person replies there.');
    const box = make('div', 'opts'), a = make('a', 'is-wa', 'Send on WhatsApp'), again = make('button', '', 'Start again');
    a.href = onWhatsApp(text); a.target = '_blank'; a.rel = 'noopener'; again.type = 'button'; again.addEventListener('click', () => show('start'));
    box.append(a, again); log.appendChild(box); bottom(); a.focus({ preventScroll: true });
  });
})();

/* Pop-ups (one dialog for a whole review, a doctor's quick view and the emergency card), medical words explained in place, and a small prompt beside the chat button. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

  const pop = $('#pop');
  if (pop) {
    const title = $('#pop-t'), body = $('.pop__body', pop), modal = typeof pop.showModal === 'function'; let opener = null;
    const done = () => { const o = opener; opener = null; if (o && o.isConnected) o.focus({ preventScroll: true }); };
    const shut = keep => { if (!keep) opener = null; if (modal) { if (pop.open) pop.close(); } else { pop.removeAttribute('open'); done(); } };
    const show = (heading, node, from) => {
      opener = from || document.activeElement; title.textContent = heading; body.replaceChildren(node);
      $$('img[data-img]', body).forEach(i => { const src = $('.view img[data-img="' + i.dataset.img + '"]'); if (src) i.src = src.src; });
      if (modal) { if (!pop.open) pop.showModal(); } else pop.setAttribute('open', '');
      body.scrollTop = 0;
    };
    const template = (id, from) => { const t = document.getElementById('pop-' + id); if (!t) return false; show(t.dataset.title, t.content.cloneNode(true), from); return true; };
    const full = document.getElementById('rv-full'), whole = full ? $$('.rcard--full', full.content) : $$('#v-reviews .rcard--full');
    const review = (i, from, focus) => {
      const n = whole.length, at = ((i % n) + n) % n, box = document.createElement('div'), card = whole[at].cloneNode(true), nav = document.createElement('div');
      card.className = 'rcard rcard--full rcard--pop'; card.removeAttribute('style'); nav.className = 'rvpop__nav';
      const step = (label, to, k) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn--ghost'; b.textContent = label; b.addEventListener('click', () => review(to, opener, k)); return b; };
      const count = document.createElement('span'), all = document.createElement('a'); count.textContent = (at + 1) + ' of ' + n; all.className = 'link'; all.href = '/reviews/'; all.textContent = 'See all reviews';
      nav.append(step('Previous', at - 1, 0), count, step('Next', at + 1, 1)); box.append(card, nav, all);
      show('Google review', box, from);
      if (focus !== undefined) $$('.rvpop__nav button', body)[focus].focus();
    };
    pop.addEventListener('close', done);
    pop.addEventListener('click', e => { if (e.target === pop) shut(true); else if (e.target.closest('a[href^="#"]')) shut(false); });
    $('.pop__x', pop).addEventListener('click', () => shut(true));
    window.addEventListener('hashchange', () => { if (pop.hasAttribute('open')) shut(false); });
    document.addEventListener('click', e => {
      const b = e.target.closest('[data-pop]'); if (b) { template(b.dataset.pop, b); return; }
      const call = e.target.closest('.hd__emg'); if (call) { if (template('emg', call)) e.preventDefault(); return; }
      const card = e.target.closest('.rv .rcard'); if (card && whole.length) review(+card.dataset.i, card.closest('[aria-hidden]') ? card.closest('.rv__row') : ($('.rcard__more', card) || card));
    });
  }

  /* On the Surgeries page, one button opens or closes all 12 operations of a department. */
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('[data-openall]'); if (!b) return;
  const all = [...(b.closest('section') || document).querySelectorAll('details.op[data-d="' + b.dataset.openall + '"]')], open = !all.every(d => d.open);
  all.forEach(d => { d.open = open; }); b.setAttribute('aria-pressed', String(open)); b.textContent = (open ? 'Close all ' : 'Open all ') + all.length;
});

  /* Medical words: the first time a word from the glossary appears on a page it becomes a button that opens its meaning. */
  const tip = $('#tip'), words = new Map();
  $$('.gloss > div').forEach(d => { const t = $('dt', d), m = $('dd', d); if (t && m) words.set(t.textContent.trim().toLowerCase(), [t.textContent.trim(), m.textContent.trim()]); });
  if (tip && words.size) {
    const alias = { mri: 'mri scan', ct: 'ct scan', 'irritable bowel syndrome': 'ibs', vertebrae: 'vertebra', laparoscopic: 'laparoscopy', endoscopic: 'endoscopy', seizures: 'seizure', discs: 'disc', ulcers: 'ulcer', hernias: 'hernia' };
    const keys = [...words.keys(), ...Object.keys(alias)].sort((a, b) => b.length - a.length).map(k => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const find = new RegExp('\\b(' + keys.join('|') + ')\\b', 'gi');
    const skip = 'a,button,summary,h1,h2,h3,h4,label,dt,blockquote,[data-words],.hero,.rcard,.gloss,.tags,.key,.eyebrow,.crumb,.note,.stage,.ticker,.btns,.sub,.lede';
    $$('.view').forEach(view => {
      if (/^v-(reference|book|reviews)$/.test(view.id)) return;
      const seen = new Set(), walk = document.createTreeWalker(view, NodeFilter.SHOW_TEXT), nodes = [];
      while (walk.nextNode()) nodes.push(walk.currentNode);
      nodes.forEach(node => {
        const el = node.parentElement; if (!el || !el.closest('p,li,dd,td') || el.closest(skip)) return;
        find.lastIndex = 0; let m, key;
        while ((m = find.exec(node.nodeValue))) { key = alias[m[1].toLowerCase()] || m[1].toLowerCase(); if (words.has(key) && !seen.has(key)) break; }
        if (!m) return; seen.add(key);
        const word = node.splitText(m.index); word.splitText(m[1].length);
        const b = document.createElement('button'); b.type = 'button'; b.className = 'term'; b.dataset.term = key; b.setAttribute('aria-expanded', 'false'); b.textContent = word.nodeValue; word.replaceWith(b);
        if (document.documentElement.classList.contains('anim') && b.closest('.step') && !b.closest('.step.is-on')) b.tabIndex = -1; /* a word in a story step that is not on screen waits its turn */
      });
    });
    let cur = null, at = 0;
    const hide = () => { if (!cur) return; cur.setAttribute('aria-expanded', 'false'); cur = null; tip.hidden = true; };
    const place = () => {
      const r = cur.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight, vw = document.documentElement.clientWidth, vh = window.innerHeight;
      tip.style.left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, vw - w - 12)) + 'px';
      tip.style.top = (r.bottom + 10 + h < vh - 76 ? r.bottom + 10 : Math.max(12, r.top - h - 10)) + 'px';
    };
    document.addEventListener('click', e => {
      const b = e.target.closest('.term');
      if (b) { const same = cur === b; hide(); if (same) return; const w = words.get(b.dataset.term); cur = b; b.setAttribute('aria-expanded', 'true'); $('b', tip).textContent = w[0]; $('p', tip).textContent = w[1]; tip.hidden = false; at = window.scrollY; place(); return; }
      if (cur && (!e.target.closest('#tip') || e.target.closest('#tip a'))) hide();
    });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && cur) { const b = cur; hide(); b.focus(); } });
    /* a small drift of the page moves the card with its word; a real scroll puts it away */
    window.addEventListener('scroll', () => { if (!cur) return; if (Math.abs(window.scrollY - at) > 80) hide(); else place(); }, { passive: true }); window.addEventListener('resize', hide); window.addEventListener('hashchange', hide);
  }

  /* After a while, one quiet prompt beside the chat button. It shows once in a visit and never covers the page. */
  const chat = $('.chat'), fab = chat && $('.chat__fab', chat);
  if (fab) {
    let off = false; try { off = sessionStorage.getItem('gns-nudge') === '1'; } catch (e) { /* storage may be closed */ }
    const stop = () => { off = true; try { sessionStorage.setItem('gns-nudge', '1'); } catch (e) { /* same */ } const n = $('.nudge', chat); if (n) n.remove(); };
    fab.addEventListener('click', stop);
    /* never while a scroll story fills the screen, where it would cover the text; it also leaves by itself */
    const busy = () => $$('.view.is-on .story').some(el => { const r = el.getBoundingClientRect(); return r.top < innerHeight * .6 && r.bottom > innerHeight * .4; });
    const show = () => {
      if (off || !$('.chat__panel', chat).hidden) return;
      if (busy()) { setTimeout(show, 8000); return; }
      const n = document.createElement('div'), go = document.createElement('button'), x = document.createElement('button');
      n.className = 'nudge'; n.setAttribute('role', 'status');
      go.type = 'button'; go.className = 'nudge__go'; go.textContent = 'Not sure which doctor to see? Ask here.'; go.addEventListener('click', () => fab.click());
      x.type = 'button'; x.className = 'nudge__x'; x.setAttribute('aria-label', 'Dismiss'); x.textContent = '×'; x.addEventListener('click', stop);
      n.append(go, x); chat.appendChild(n); off = true; try { sessionStorage.setItem('gns-nudge', '1'); } catch (e) { /* storage may be closed */ }
      const away = () => { window.removeEventListener('scroll', watch); if (n.isConnected) n.remove(); }, watch = () => { if (busy()) away(); };
      window.addEventListener('scroll', watch, { passive: true }); window.addEventListener('hashchange', away, { once: true }); setTimeout(away, 14000); /* it steps aside as soon as a scroll story comes up */
    };
    if (!off) setTimeout(show, 25000);
  }
})();


;document.addEventListener('click',function(e){const control=e.target.closest('[data-scroll]');if(!control)return;const target=document.getElementById(control.dataset.scroll);if(!target)return;const group=target.closest('details.specialty-more');if(group&&!group.open){group.open=true;if(window.ScrollTrigger)ScrollTrigger.refresh();}},true);document.querySelectorAll('details.specialty-more').forEach(function(group){group.addEventListener('toggle',function(){if(window.ScrollTrigger)requestAnimationFrame(function(){ScrollTrigger.refresh()})})});
;document.addEventListener('click',function(e){var menu=document.querySelector('.top-menu');if(!menu)return;if(e.target.closest('.top-menu__panel a')||(!menu.contains(e.target)&&menu.open))menu.open=false});document.addEventListener('keydown',function(e){if(e.key==='Escape'){var menu=document.querySelector('.top-menu');if(menu&&menu.open){menu.open=false;menu.querySelector('summary').focus()}}});
;(function(){const configs={'doctor-neuro-team-hero.webp':[[380,464,68],[832,464,68]],'doctor-neuro-team-mobile.webp':[[400,480,76],[825,480,76]],'doctor-nikhil-hero.webp':[[517,462,82]],'doctor-naresh-hero.webp':[[570,496,94]],'doctor-nikhil-hero-mobile.webp':[[610,510,90]],'doctor-naresh-hero-mobile.webp':[[625,540,95]]};function refresh(){document.querySelectorAll('.hero-full .doctor-hero__image').forEach(function(box){const img=box.querySelector('img');if(!img||!img.naturalWidth)return;const name=decodeURIComponent(img.currentSrc.split('/').pop().split('?')[0]),points=configs[name]||[],w=img.clientWidth,h=img.clientHeight;if(!w||!h)return;while(box.querySelectorAll('.hero-logo-stamp').length<points.length){const mark=document.createElementNS('http://www.w3.org/2000/svg','svg');mark.setAttribute('viewBox','6 6 336 318');mark.setAttribute('class','hero-logo-stamp');mark.setAttribute('aria-hidden','true');['lb-gut','lb-spine','lb-brain'].forEach(function(id){const u=document.createElementNS('http://www.w3.org/2000/svg','use');u.setAttribute('href','#'+id);mark.appendChild(u)});box.appendChild(mark)}let scale=Math.max(w/img.naturalWidth,h/img.naturalHeight),dx=(w-img.naturalWidth*scale)/2,dy=0;box.querySelectorAll('.hero-logo-stamp').forEach(function(mark,i){let v=points[i];if(!v){mark.style.display='none';return}let size=v[2]*scale;mark.style.width=size+'px';mark.style.height=size+'px';mark.style.left=(dx+v[0]*scale-size/2)+'px';mark.style.top=(dy+v[1]*scale-size/2)+'px';mark.style.display='block'})})}document.querySelectorAll('.hero-full .doctor-hero__image img').forEach(function(img){img.addEventListener('load',refresh)});window.addEventListener('resize',refresh);window.addEventListener('hashchange',function(){requestAnimationFrame(refresh)});window.addEventListener('load',refresh);requestAnimationFrame(refresh)})()
;(() => {
  'use strict';
  const dialog=document.getElementById('consult-dialog'),form=document.getElementById('consult-form');
  if(!dialog||!form)return;
  const result=document.getElementById('consult-result'),doctor=document.getElementById('consult-doctor'),day=document.getElementById('consult-day');
  const specialties=[...dialog.querySelectorAll('[data-specialty]')];
  const data={'':{name:'Your care, your choice',detail:'Select a specialty or doctor to get started.'},'1':{name:'Dr. Naresh Veludandi',detail:'Surgical gastroenterology · General and laparoscopic surgery',request:'Dr. Naresh Veludandi, gastroenterology'},'2':{name:'Dr. Nikhil Veludandi',detail:'Consultant endoscopic brain and spine surgeon',request:'Dr. Nikhil Veludandi, brain and neurosurgery'},'3':{name:'Dr. Nikhil Veludandi',detail:'Consultant endoscopic brain and spine surgeon',request:'Dr. Nikhil Veludandi, spine care'},'dinesh':{name:'Dr. B Dinesh Kumar',detail:'Neurologist · Assistant Professor, Gandhi Medical College',request:'Dr. B Dinesh Kumar, neurology'},'unsure':{name:'Help choosing a doctor',detail:'The clinic can guide you to a specialist.',request:'Please help me choose a doctor'}};
  let previousFocus;
  const today=()=>{const now=new Date();return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10)};
  function updateDoctor(){const d=data[doctor.value]||data[''];document.getElementById('consult-doctor-name').textContent=d.name;document.getElementById('consult-doctor-detail').textContent=d.detail;specialties.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.specialty===(doctor.value==='dinesh'?'2':doctor.value))))}
  function openConsult(source){previousFocus=source||document.activeElement;const view=source&&source.closest('.view');const route=view?view.id.replace('v-',''):(document.body.dataset.page||'home');doctor.value=source&&source.dataset.doctor==='5'?'dinesh':source&&['1','2','3'].includes(source.dataset.doctor)?source.dataset.doctor:({gastro:'1',neuro:'2',spine:'3',naresh:'1',nikhil:'2',dinesh:'dinesh'}[route]||'');day.min=today();form.hidden=false;result.hidden=true;updateDoctor();if(!dialog.open&&typeof dialog.showModal==='function'){dialog.showModal();doctor.focus()}}
  specialties.forEach(button=>button.addEventListener('click',()=>{doctor.value=button.dataset.specialty;updateDoctor()}));
  doctor.addEventListener('change',updateDoctor);
  document.addEventListener('click',e=>{const link=e.target.closest('a[href="/book-appointment/"]');if(!link||link.hasAttribute('data-full-book')||typeof dialog.showModal!=='function')return;e.preventDefault();e.stopImmediatePropagation();const existing=document.getElementById('pop');if(existing&&existing.open)existing.close();const anatomy=document.getElementById('anatomy-dialog');if(anatomy&&anatomy.open)anatomy.close();openConsult(link)},true);
  dialog.querySelector('.booking-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
  dialog.addEventListener('close',()=>{if(previousFocus&&previousFocus.isConnected)previousFocus.focus()});
  dialog.querySelector('[data-full-book]').addEventListener('click',()=>{try{const v=id=>(document.getElementById(id)||{}).value||'';sessionStorage.setItem('gnsBook',JSON.stringify({doctor:({1:1,2:2,3:3,unsure:4,dinesh:5}[doctor.value]||0),name:v('consult-name'),phone:v('consult-phone'),day:v('consult-day'),problem:previousFocus&&previousFocus.dataset?previousFocus.dataset.problem||'':''}))}catch(_){/* the full form opens empty */}dialog.close()});
  form.addEventListener('submit',e=>{e.preventDefault();if(!form.reportValidity())return;const fields=new FormData(form),selected=data[fields.get('doctor')];if(!selected||!selected.request)return;const [year,month,date]=fields.get('day').split('-').map(Number),formatted=new Date(year,month-1,date).toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});const lines=['Consultation request, GastroNeuroSpine Clinic','Name: '+fields.get('name').trim(),'Phone: '+fields.get('phone').trim(),'Doctor: '+selected.request,'Preferred date: '+formatted];const send=document.getElementById('consult-send'),title=document.getElementById('consult-result-title');if(fields.get('doctor')==='dinesh'){send.href='tel:+917013894934';send.removeAttribute('target');send.textContent='Call Dr. Dinesh';title.textContent='Call Dr. Dinesh to request an appointment. The clinic will confirm the time.'}else{send.href='https://wa.me/917330936703?text='+encodeURIComponent(lines.join('\n'));send.target='_blank';send.textContent='Send request';title.textContent='Your request is ready. Send it to the clinic on WhatsApp so the team can confirm the appointment time.'}form.hidden=true;result.hidden=false;title.focus()});
  document.getElementById('consult-edit').addEventListener('click',()=>{result.hidden=true;form.hidden=false;document.getElementById('consult-name').focus()});
  try{if(!sessionStorage.getItem('consultPromptSeen')&&(document.body.dataset.page==='home'&&!location.hash))setTimeout(()=>{if((document.body.dataset.page==='home'&&!location.hash)&&!document.querySelector('dialog[open]')&&!document.querySelector('.chat__panel:not([hidden])')){sessionStorage.setItem('consultPromptSeen','1');openConsult(null)}},8000)}catch(_){/* Booking links remain available without storage. */}
})();

;(() => {
  'use strict';
  const dialog = document.getElementById('anatomy-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const content = document.getElementById('anatomy-content');
  let opener = null;
  const bubbles = Array.from({length:7}, (_, i) => `<i class="acid-bubble" style="--x:${44 + (i * 7 % 25)}%;--y:${63 + (i % 3)*3}%;--size:${5+(i%3)*3}px;--delay:${i*.43}s"></i>`).join('');
  const neurons = `<svg class="art-layer" viewBox="0 0 500 550" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><g class="neuron-lines"><path d="M107 224 L153 186 L210 205 L250 158 L309 196 L351 178 L395 230"/><path d="M135 280 L183 248 L230 273 L275 230 L322 250 L363 218"/><path d="M180 328 L220 291 L267 310 L302 269 L350 294"/><path d="M153 186 L177 145 M210 205 L190 248 M250 158 L259 123 M309 196 L323 145 M351 178 L375 145 M183 248 L162 300 M275 230 L267 310 M322 250 L350 294"/></g><g><circle class="neuron-dot" cx="153" cy="186" r="4"/><circle class="neuron-dot" cx="210" cy="205" r="4"/><circle class="neuron-dot" cx="250" cy="158" r="4"/><circle class="neuron-dot" cx="309" cy="196" r="4"/><circle class="neuron-dot" cx="351" cy="178" r="4"/><circle class="neuron-dot" cx="183" cy="248" r="4"/><circle class="neuron-dot" cx="230" cy="273" r="4"/><circle class="neuron-dot" cx="275" cy="230" r="4"/><circle class="neuron-dot" cx="322" cy="250" r="4"/><circle class="neuron-dot" cx="267" cy="310" r="4"/></g></svg>`;
  const bones = Array.from({length:17}, (_, i) => {
    const y=50+i*24, width=21+Math.min(i,11)*.75, shift=Math.sin(i/16*Math.PI)*25, turn=Math.sin(i/16*Math.PI)*6;
    return `<g style="--shift:${shift.toFixed(1)}px;--turn:${turn.toFixed(1)}deg;--delay:${i*.015}s"><rect class="spine-bone" x="${250-width/2}" y="${y}" rx="7" width="${width}" height="17"/><rect class="spine-disc" x="${250-width/2+2}" y="${y+18}" rx="2" width="${width-4}" height="4"/></g>`;
  }).join('');
  const spine = `<svg class="art-layer" viewBox="0 0 500 550" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><defs><linearGradient id="bone-gradient" x2="1" y2="1"><stop stop-color="#fff9e9"/><stop offset="1" stop-color="#afc7c4"/></linearGradient></defs><path class="spine-line" d="M250 47 C250 140 250 270 250 470"/>${bones}</svg>`;
  const items = {
    gastro:{tag:'Digestive health',title:'A closer look at your stomach.',intro:'Your stomach uses acid and movement to help break down food. When acid flows back into the food pipe, it can cause a burning sensation.',facts:['Explore acidity, reflux and other digestive concerns.','Speak with Dr. Naresh Veludandi about your symptoms.'],image:'/assets/anatomy-stomach.webp',alt:'Illustration of the stomach with a warm glow representing digestive acid',art:'<div class="acid-glow"></div>'+bubbles,caption:'An illustrated view of stomach acid',url:'/gastroenterology/',doctor:'1'},
    neuro:{tag:'Brain & nerve care',title:'The signals that connect us.',intro:'The brain and nervous system communicate through electrical signals. These connections help us move, feel, think and respond.',facts:['Explore care for headaches, seizures and nerve concerns.','Discuss neurosurgical concerns with Dr. Nikhil Veludandi.'],image:'/assets/anatomy-brain.webp',alt:'Illustration of a human brain',art:'',caption:'An illustration of the brain',url:'/neurology-neurosurgery/',doctor:'2'},
    spine:{tag:'Spine & movement',title:'A flexible foundation for movement.',intro:'The spine’s bones, discs and nerves work together as the body moves. The spine supports the body while allowing movement.',facts:['Explore care for neck pain, back pain and sciatica.','Discuss your symptoms with Dr. Nikhil Veludandi.'],image:'/assets/skeleton-full.webp',alt:'Illustration of the skeleton and spine',art:'',caption:'An illustration of the skeleton and spine',url:'/spine-care/',doctor:'3'}
  };
  function open(type, from) {
    const d=items[type]; if (!d) return;
    opener=from;
    content.innerHTML=`<div class="anatomy-layout"><div class="anatomy-art anatomy-art--${type==='neuro'?'brain':type}"><img src="${d.image}" alt="${d.alt}"><span class="anatomy-art__tag">${d.tag}</span>${d.art}<span class="anatomy-art__caption">${d.caption}</span></div><div class="anatomy-copy"><button class="anatomy-close" type="button" aria-label="Close illustration">×</button><p class="anatomy-kicker">Explore your health</p><h2 id="anatomy-title">${d.title}</h2><p>${d.intro}</p><ul class="anatomy-facts">${d.facts.map(f=>`<li>${f}</li>`).join('')}</ul><div class="anatomy-actions"><a class="anatomy-book" href="/book-appointment/" data-doctor="${d.doctor}">Book a consultation</a><a class="anatomy-page" href="${d.url}">Explore ${d.tag.toLowerCase()}</a></div><p class="anatomy-note">Illustration for education; not a diagnosis or a prediction of treatment results.</p><button class="motion-toggle" type="button" aria-pressed="false">Pause animation</button></div></div>`;
    dialog.classList.remove('is-paused');
    dialog.showModal();
    content.querySelector('.anatomy-close').focus();
  }
  document.addEventListener('click', e => {const button=e.target.closest('[data-anatomy]'); if(button) open(button.dataset.anatomy,button)});
  dialog.addEventListener('click', e => {
    if(e.target===dialog || e.target.closest('.anatomy-close')) dialog.close();
    const toggle=e.target.closest('.motion-toggle');
    if(toggle){const paused=dialog.classList.toggle('is-paused');toggle.setAttribute('aria-pressed',String(paused));toggle.textContent=paused?'Play animation':'Pause animation'}
    const page=e.target.closest('.anatomy-page'); if(page) dialog.close();
  });
  dialog.addEventListener('close',()=>{if(opener && opener.isConnected) opener.focus()});
})();

;
(function(){
  'use strict';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---- experience counters: years are worked out from the start year, so they stay correct ---- */
  function startCounters(){
    var els = document.querySelectorAll('[data-years-since]');
    var yr = new Date().getFullYear();
    els.forEach(function(el){
      var target = Math.max(0, yr - parseInt(el.getAttribute('data-years-since'), 10));
      el.setAttribute('data-target', target);
      el.textContent = target + '+';
    });
    if (reduce || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function(es){
      es.forEach(function(e){
        if (!e.isIntersecting) return; io.unobserve(e.target);
        var el = e.target, target = +el.getAttribute('data-target'), t0 = performance.now();
        (function tick(now){
          var p = Math.min(1, (now - t0) / 1200), eased = 1 - Math.pow(1 - p, 3);
          el.textContent = Math.round(target * eased) + '+';
          if (p < 1) requestAnimationFrame(tick);
        })(t0);
      });
    }, {threshold: .4});
    els.forEach(function(el){ io.observe(el); });
  }
  startCounters();

  /* ---- site search ---- */
  var dlg = document.getElementById('site-search'); if (!dlg) return;
  var input = document.getElementById('ss-input'), list = document.getElementById('ss-list');
  var index = null;
  function clean(s){ return (s || '').replace(/\s+/g, ' ').trim(); }
  var SEL = 'h1,h2,h3,h4,summary,dt,.tags li,blockquote,.cv-tl strong,.cv-awards strong,.cv-stats span', FILE = '/assets/search.json?v=25ee5f4a', busy = false;
  function load(){ if (index || busy) return; busy = true; fetch(FILE).then(function(r){ if (!r.ok) throw new Error(r.status); return r.json(); }).then(function(d){ index = d.map(function(x){ return {url: x[0], label: x[1], title: x[2], ctx: x[3], key: x[4], w: x[5], hay: (x[2] + ' ' + x[3] + ' ' + x[1]).toLowerCase()}; }); render(); }).catch(function(){ busy = false; list.innerHTML = '<li class="ss__empty">Search could not load. Check your connection and try again.</li>'; }); }
  function esc(s){ return s.replace(/[&<>"]/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]; }); }
  function hl(s, toks){
    var out = esc(s);
    toks.forEach(function(tk){ if (!tk) return; out = out.replace(new RegExp('(' + tk.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig'), '<mark>$1</mark>'); });
    return out;
  }
  function search(q){
    if (!index) return [];
    var toks = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!toks.length) return [];
    var res = [];
    index.forEach(function(it){
      var score = 0;
      for (var i = 0; i < toks.length; i++){
        var p = it.hay.indexOf(toks[i]); if (p < 0) return;
        score += it.title.toLowerCase().indexOf(toks[i]) >= 0 ? 10 : 3;
        if (p === 0) score += 4;
      }
      res.push({it: it, score: score + it.w});
    });
    res.sort(function(a, b){ return b.score - a.score; });
    return res.slice(0, 30).map(function(r){ return r.it; });
  }
  var active = -1;
  function render(){
    var q = clean(input.value);
    if (!q){ list.innerHTML = '<li class="ss__empty">Type a doctor, condition, surgery or any word on this website.</li>'; active = -1; return; }
    if (!index){ list.innerHTML = '<li class="ss__empty">Loading the search\u2026</li>'; load(); return; }
    var res = search(q), toks = q.toLowerCase().split(/\s+/);
    if (!res.length){ list.innerHTML = '<li class="ss__empty">No results for \u201c' + esc(q) + '\u201d. Try another word.</li>'; active = -1; return; }
    list.innerHTML = res.map(function(r, i){
      return '<li style="animation-delay:' + (i * 25) + 'ms"><a href="' + r.url + '" role="option" data-key="' + esc(r.key) + '"><em>' + esc(r.label) + '</em><b>' + hl(r.title, toks) + '</b>' + (r.ctx ? '<small>' + hl(r.ctx, toks) + '</small>' : '') + '</a></li>';
    }).join('');
    active = -1;
  }
  function open(){ if (!dlg.open) dlg.showModal(); input.value = ''; render(); load(); setTimeout(function(){ input.focus(); }, 30); }
  function close(){ if (dlg.open) dlg.close(); }
  function show(key){
    var el = [].filter.call(document.querySelectorAll('.view :is(' + SEL + ')'), function(x){ return clean(x.textContent).slice(0, 80) === key && x.getClientRects().length; })[0]; if (!el) return;
    el.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'center'});
    el.classList.remove('ss-flash'); void el.offsetWidth; el.classList.add('ss-flash');
  }
  function go(a){
    var key = a.getAttribute('data-key'), url = a.getAttribute('href'); close();
    if (location.pathname === url) { setTimeout(function(){ show(key); }, 120); return; }
    try { sessionStorage.setItem('gnsFind', key); } catch (e) { /* opens at the top of the page */ }
    location.href = url;
  }
  try { var found = sessionStorage.getItem('gnsFind'); if (found) { sessionStorage.removeItem('gnsFind'); setTimeout(function(){ show(found); }, 700); } } catch (e) { /* nothing to find */ }
  document.addEventListener('click', function(e){
    if (e.target.closest('[data-search-open]')) { e.preventDefault(); open(); return; }
    if (e.target.closest('[data-search-close]')) { close(); return; }
    var a = e.target.closest('#ss-list a'); if (a){ e.preventDefault(); go(a); return; }
    if (e.target === dlg) close();
  });
  document.addEventListener('keydown', function(e){
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target.tagName || '')) || e.target.isContentEditable;
    if ((e.key === '/' && !typing && !dlg.open) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')){ e.preventDefault(); open(); return; }
    if (!dlg.open) return;
    var items = list.querySelectorAll('a'); if (!items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp'){
      e.preventDefault(); active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach(function(a, i){ a.setAttribute('aria-selected', i === active ? 'true' : 'false'); });
      items[active].scrollIntoView({block: 'nearest'});
    } else if (e.key === 'Enter' && document.activeElement === input){
      e.preventDefault(); go(items[active >= 0 ? active : 0]);
    }
  });
  input.addEventListener('input', render);
})();
