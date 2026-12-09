// Motor de video de アルタモ (vertical 1080×1920). Todo el cuadro sale del segundo t de la edición:
// el reproductor del navegador y el render cuadro por cuadro llaman a la misma función.
// Capas: #cam (cuadros de la toma + toques; se mueve con la cámara) y #ui (efectos de pantalla).
(() => {
  const W = 1080, H = 1920;
  const CAPTURA = new URLSearchParams(location.search).has('capture');
  const LINEA = window.LINEA || { segmentos: [], finVoz: 0, duracion: 10 };
  const TOMA = window.TOMA || null;

  // ---------- Utilidades de tiempo ----------
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const seg = (t, a, b) => (b <= a ? (t >= b ? 1 : 0) : clamp((t - a) / (b - a), 0, 1));
  const inw = (t, a, b) => t >= a && t < b;
  const eio = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  const eout = (x) => 1 - Math.pow(1 - x, 3);
  const eback = (x) => { const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const elastic = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin((x * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1);
  const CURVAS = { suave: eio, golpe: eback, rapida: eout, elastica: elastic, lineal: (x) => x };
  const fade = (t, a, b, entra = 0.2, sale = 0.2) => Math.min(seg(t, a, a + entra), 1 - seg(t, b - sale, b));
  const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
  const ruido = (t, k) => Math.sin(t * 91.7 + k * 13.1) * 0.6 + Math.sin(t * 57.3 + k * 7.7) * 0.4;

  // ---------- Sincronía con la voz y con la toma ----------
  function S(id) {
    const s = LINEA.segmentos.find((x) => x.id === id);
    if (!s) throw new Error(`No existe el segmento ${id} (¿corriste voz.mjs?)`);
    return s;
  }
  function P(id, palabra, n = 1) {
    const k = norm(palabra);
    let c = 0;
    for (const w of S(id).palabras) if (norm(w.w).startsWith(k) && ++c === n) return w.t;
    throw new Error(`"${palabra}" no está ${n > 1 ? `${n} veces ` : ''}en ${id}`);
  }
  function M(nombre) {
    const m = TOMA?.marcas?.[nombre];
    if (m == null) throw new Error(`La toma no tiene la marca "${nombre}" (marcas: ${Object.keys(TOMA?.marcas || {}).join(', ')})`);
    return m;
  }

  // ---------- DOM (solo escribe si cambió) ----------
  const show = (el, o) => { const v = String(Math.round(o * 1000) / 1000); if (el.style.opacity !== v) el.style.opacity = v; const d = o <= 0.001 ? 'none' : ''; if (el.style.display !== d) el.style.display = d; };
  const css = (el, k, v) => { if (el.style[k] !== v) el.style[k] = v; };
  const html = (el, h) => { if (el.__h !== h) { el.__h = h; el.innerHTML = h; } };
  const cls = (el, c, on) => el.classList.toggle(c, !!on);
  const nuevo = (tag, clase, padre, h) => { const el = document.createElement(tag); if (clase) el.className = clase; if (h != null) el.innerHTML = h; padre?.append(el); return el; };

  const Motor = { seg, inw, fade, eio, eout, eback, elastic, clamp, show, css, html, cls, S, P, M, LINEA, TOMA, W, H };
  window.Motor = Motor;
  window.S = S; window.P = P; window.M = M;

  Motor.iniciar = function (cfg) {
    try { iniciar(cfg); } catch (e) { window.__error = e.stack || String(e); console.error(e); mostrarError(window.__error); }
  };

  function mostrarError(msg) {
    const el = nuevo('pre', 'error-motor', document.body);
    el.textContent = msg;
  }

  function iniciar(cfg) {
    const stage = document.getElementById('stage');
    const cam = nuevo('div', 'cam', stage);
    const img = nuevo('img', 'toma', cam);
    img.decoding = 'sync';
    const fx = nuevo('div', 'fx', cam);
    const ui = document.getElementById('ui') || nuevo('div', '', stage);
    ui.id = 'ui';
    const flash = nuevo('div', 'flash', stage);
    const DUR = cfg.duracion ?? LINEA.duracion;
    Motor.duracion = DUR;

    // ----- Clips: [en, desde, hasta, vel] → qué cuadro de la toma se ve en cada segundo -----
    if (!TOMA) throw new Error('No hay toma (corre captura.mjs): falta toma/toma.js.');
    const clips = (cfg.clips || [[0, 0, TOMA.duracion]]).map((c) => (Array.isArray(c) ? { en: c[0], desde: c[1], hasta: c[2], vel: c[3] ?? 1 } : { vel: 1, ...c }))
      .sort((a, b) => a.en - b.en);
    clips.forEach((c, i) => {
      if (c.hasta <= c.desde) throw new Error(`Clip ${i}: "hasta" (${c.hasta}) debe ser mayor que "desde" (${c.desde}).`);
      c.fin = clips[i + 1]?.en ?? DUR; // hasta cuándo se ve en la edición
      c.hastaVisto = Math.min(c.hasta, c.desde + (c.fin - c.en) * c.vel); // lo que alcanza a verse de la toma
    });
    function tomaEn(t) {
      let c = clips[0];
      for (const x of clips) if (x.en <= t) c = x;
      return clamp(c.desde + Math.max(0, t - c.en) * c.vel, c.desde, c.hasta);
    }
    /** Segundos de la edición en que se ve el segundo tq de la toma (puede haber varios) */
    function enEdicion(tq) {
      return clips.filter((c) => tq >= c.desde && tq <= c.hastaVisto).map((c) => ({ t: c.en + (tq - c.desde) / c.vel, clip: c }));
    }
    Motor.tomaEn = tomaEn; Motor.enEdicion = enEdicion;
    const frames = TOMA.frames;
    const archivoFrame = (tq) => {
      let lo = 0, hi = frames.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (frames[mid] <= tq) lo = mid; else hi = mid - 1; }
      return `toma/frames/${String(lo + 1).padStart(6, '0')}.jpg`;
    };

    // ----- Cámara: [t, {x, y, s}, dur = 0.45, curva = 'golpe'] en px del cuadro -----
    const camKeys = (cfg.camara || []).map((k) => ({ t: k[0], to: { x: W / 2, y: H / 2, s: 1, r: 0, ...k[1] }, dur: k[2] ?? 0.45, curva: CURVAS[k[3] || 'golpe'] || eback }))
      .sort((a, b) => a.t - b.t);
    function camEn(t) {
      let c = { x: W / 2, y: H / 2, s: 1, r: 0 };
      for (const k of camKeys) {
        if (t < k.t) break;
        const p = k.curva(seg(t, k.t, k.t + k.dur));
        c = { x: c.x + (k.to.x - c.x) * p, y: c.y + (k.to.y - c.y) * p, s: c.s + (k.to.s - c.s) * p, r: c.r + (k.to.r - c.r) * p };
      }
      return c;
    }
    // Sacudidas: [t, fuerza 0..1]. Trauma que decae en 0.45 s; el movimiento va con el cuadrado
    const sacudidas = (cfg.sacudidas || []).map((s) => ({ t: s[0], f: s[1] ?? 0.5 }));
    function sacudida(t) {
      let tr = 0;
      for (const s of sacudidas) if (t >= s.t) tr = Math.max(tr, s.f * (1 - seg(t, s.t, s.t + 0.45)));
      const k = tr * tr;
      return { x: k * 38 * ruido(t, 1), y: k * 38 * ruido(t, 2), r: k * 2.2 * ruido(t, 3) };
    }

    // ----- Toques (de la toma, o extra en cfg.toques: [t, x, y]) -----
    const toques = [];
    if (cfg.dedo !== false) for (const q of TOMA.toques || []) for (const e of enEdicion(q.t)) toques.push({ t: e.t, x: q.x, y: q.y });
    for (const q of cfg.toques || []) toques.push({ t: q[0], x: q[1], y: q[2] });
    const dedos = toques.map(() => {
      const d = nuevo('div', 'dedo', fx);
      nuevo('div', 'dedo-onda', d); nuevo('div', 'dedo-punto', d);
      return d;
    });

    // ----- Subtítulos karaoke, automáticos desde la voz -----
    const sub = cfg.subtitulos === false ? null : { maxPalabras: 3, maxLetras: 18, y: 1150, ocultar: [], posiciones: [], ...(cfg.subtitulos || {}) };
    const grupos = [];
    if (sub) for (const s of LINEA.segmentos) {
      if (s.subtitulos === false) continue;
      let g = [];
      const cerrar = () => { if (g.length) grupos.push({ seg: s.id, palabras: g }); g = []; };
      s.palabras.forEach((w) => {
        const letras = g.reduce((n, x) => n + x.w.length + 1, 0) + w.w.length;
        if (g.length >= sub.maxPalabras || (g.length && letras > sub.maxLetras)) cerrar();
        g.push(w);
        if (/[.!?¡¿,;:…。！？、]$/.test(w.w)) cerrar();
      });
      cerrar();
      const gs = grupos.filter((x) => x.seg === s.id);
      gs.forEach((x, i) => { x.a = x.palabras[0].t - 0.05; x.b = gs[i + 1] ? gs[i + 1].palabras[0].t - 0.05 : s.fin + 0.25; });
    }
    const subEl = sub ? nuevo('div', 'sub', ui) : null;
    const subPos = (t) => {
      for (const p of sub.posiciones) if (inw(t, p[0], p[1])) return typeof p[2] === 'number' ? p[2] : { arriba: 360, centro: 860, abajo: 1150 }[p[2]] ?? sub.y;
      return sub.y;
    };

    // ----- Stickers / textos que saltan: [t, html, {x, y, rot, dur, estilo, sfx}] -----
    const pops = (cfg.pops || []).map((p) => {
      const o = { t: p[0], dur: 1.6, x: W / 2, y: 700, rot: -4, estilo: 'sticker', sfx: 'pop', ...(p[2] || {}) };
      o.el = nuevo('div', `pop pop-${o.estilo}`, ui, p[1]);
      return o;
    });

    // ----- Título gancho y cierre -----
    let tit = null;
    if (cfg.titulo) {
      tit = { desde: 0.05, hasta: 2.4, y: 300, ...cfg.titulo };
      tit.el = nuevo('div', 'titulo', ui, tit.html || tit.texto);
    }
    let cierre = null;
    if (cfg.cierre) {
      cierre = { desde: LINEA.finVoz + 0.3, ...cfg.cierre };
      cierre.el = nuevo('div', 'cierre', stage, `<div class="cierre-caja">${cierre.html}</div>`);
    }

    // ----- Transiciones entre clips -----
    const transicion = cfg.transicion ?? 'flash';
    const cortes = clips.slice(1).map((c) => c.en);

    // ----- Sonidos: automáticos + extra [t, nombre, volumen] -----
    const sfx = [];
    if (cfg.sfxToques !== false) toques.forEach((q) => sfx.push({ t: q.t - 0.02, nombre: 'tap', vol: 0.55 }));
    pops.forEach((p) => p.sfx && sfx.push({ t: p.t, nombre: p.sfx, vol: 0.7 }));
    if (transicion !== 'ninguna') cortes.forEach((t) => sfx.push({ t: t - 0.12, nombre: 'whoosh', vol: 0.45 }));
    if (tit) sfx.push({ t: tit.desde, nombre: 'golpe', vol: 0.7 });
    if (cierre) sfx.push({ t: cierre.desde, nombre: 'ding', vol: 0.7 });
    for (const s of cfg.sonidos || []) sfx.push({ t: s[0], nombre: s[1], vol: s[2] ?? 0.7 });

    // Audio de la app (voz del avatar, sonidos): solo en clips a velocidad 1
    const audiosApp = [];
    for (const a of TOMA.audios || []) {
      for (const c of clips) {
        if (c.vel !== 1 || a.fin <= c.desde || a.t >= c.hastaVisto) continue;
        const ini = Math.max(a.t, c.desde);
        const fin = Math.min(a.fin, c.hastaVisto);
        audiosApp.push({ archivo: `toma/${a.archivo}`, t: +(c.en + (ini - c.desde)).toFixed(3), desde: +(a.desde + ini - a.t).toFixed(3), dur: +(fin - ini).toFixed(3), vol: cfg.volumenApp ?? 1 });
      }
    }

    // ----- Un cuadro -----
    let ultimoSrc = '';
    function escena(t) {
      // Toma
      const src = archivoFrame(tomaEn(t));
      if (src !== ultimoSrc) { ultimoSrc = src; img.src = src; }

      // Cámara + sacudida + pequeño empujón en cada corte
      const c = camEn(t);
      const sh = sacudida(t);
      let kick = 0;
      if (transicion !== 'ninguna') for (const k of cortes) if (inw(t, k, k + 0.3)) kick = 0.06 * (1 - eout(seg(t, k, k + 0.3)));
      const s = c.s * (1 + kick);
      let x = c.x, y = c.y;
      if (s >= 1) { x = clamp(x, W / (2 * s), W - W / (2 * s)); y = clamp(y, H / (2 * s), H - H / (2 * s)); } else { x = W / 2; y = H / 2; }
      css(cam, 'transform', `translate(${(W / 2 - x * s + sh.x).toFixed(2)}px, ${(H / 2 - y * s + sh.y).toFixed(2)}px) rotate(${(c.r + sh.r).toFixed(3)}deg) scale(${s.toFixed(4)})`);

      // Flash en los cortes
      let fl = 0;
      if (transicion === 'flash') for (const k of cortes) if (inw(t, k, k + 0.14)) fl = Math.max(fl, 1 - seg(t, k, k + 0.14));
      show(flash, fl * 0.85);

      // Dedos
      toques.forEach((q, i) => {
        const d = dedos[i];
        const a = q.t - 0.32, b = q.t + 0.55;
        if (!inw(t, a, b)) return show(d, 0);
        const entra = eback(seg(t, a, q.t - 0.05));
        const presion = inw(t, q.t - 0.05, q.t + 0.12) ? 0.82 : 1;
        show(d, Math.min(seg(t, a, a + 0.12), 1 - seg(t, b - 0.2, b)));
        css(d, 'transform', `translate(${q.x}px, ${q.y}px) scale(${((0.6 + 0.4 * entra) * presion).toFixed(3)})`);
        const onda = d.firstChild;
        const p = seg(t, q.t, q.t + 0.5);
        show(onda, p > 0 ? 1 - p : 0);
        css(onda, 'transform', `scale(${(0.6 + 1.6 * eout(p)).toFixed(3)})`);
      });

      // Subtítulos
      if (sub) {
        const oculto = sub.ocultar.some((r) => inw(t, r[0], r[1])) || (cierre && t >= cierre.desde);
        const g = oculto ? null : grupos.find((x) => inw(t, x.a, x.b));
        if (!g) show(subEl, 0);
        else {
          show(subEl, 1);
          html(subEl, g.palabras.map((w, i) => `<span data-i="${i}">${w.w}</span>`).join(' '));
          [...subEl.children].forEach((sp, i) => {
            const w = g.palabras[i];
            const sig = g.palabras[i + 1]?.t ?? g.b;
            cls(sp, 'dicha', t >= w.t);
            cls(sp, 'ahora', inw(t, w.t, sig));
          });
          const e = eback(seg(t, g.a, g.a + 0.18));
          css(subEl, 'transform', `translate(-50%, -50%) translateY(${subPos(t)}px) scale(${(0.7 + 0.3 * e).toFixed(3)})`);
        }
      }

      // Pops
      for (const p of pops) {
        const b = p.t + p.dur;
        if (!inw(t, p.t, b)) { show(p.el, 0); continue; }
        const e = eback(seg(t, p.t, p.t + 0.28));
        const sale = seg(t, b - 0.18, b);
        const bamboleo = Math.sin((t - p.t) * 7) * 2 * (1 - seg(t, p.t, p.t + 1));
        show(p.el, 1 - sale);
        css(p.el, 'transform', `translate(-50%, -50%) translate(${p.x}px, ${p.y}px) rotate(${(p.rot + bamboleo).toFixed(2)}deg) scale(${(e * (1 - 0.3 * sale)).toFixed(3)})`);
      }

      // Título
      if (tit) {
        const o = fade(t, tit.desde, tit.hasta, 0.01, 0.2);
        show(tit.el, o);
        if (o > 0) {
          const e = eback(seg(t, tit.desde, tit.desde + 0.32));
          css(tit.el, 'transform', `translate(-50%, -50%) translateY(${tit.y}px) rotate(-3deg) scale(${(1.6 - 0.6 * e).toFixed(3)})`);
        }
      }

      // Cierre
      if (cierre) {
        const o = seg(t, cierre.desde, cierre.desde + 0.3);
        show(cierre.el, o);
        if (o > 0) css(cierre.el.firstChild, 'transform', `scale(${(0.5 + 0.5 * eback(seg(t, cierre.desde, cierre.desde + 0.45))).toFixed(3)})`);
      }

      cfg.escena?.(t, { cam: c });
      tiempo = t;
    }

    // ----- Reproductor (fuera del render) -----
    let tiempo = 0;
    if (!CAPTURA) reproductor(DUR, escena, () => tiempo);
    else document.documentElement.classList.add('captura');

    window.__dur = DUR;
    window.__seek = async (t) => {
      escena(t);
      if (!img.complete) await new Promise((r) => { img.onload = img.onerror = r; });
      await img.decode().catch(() => {});
    };
    window.__mezcla = () => ({ duracion: DUR, sfx: sfx.filter((s) => s.t >= 0 && s.t < DUR), app: audiosApp, musica: cfg.musica || null });
    window.__revisar = () => [...new Set([0.3, ...cortes.map((k) => k + 0.35), ...pops.map((p) => p.t + 0.4), ...grupos.map((g) => (g.a + g.b) / 2), ...(cfg.revisar || []), cierre ? cierre.desde + 1 : DUR - 0.5])]
      .filter((x) => x >= 0 && x < DUR).sort((a, b) => a - b);
    escena(0);
    document.fonts.ready.then(() => { window.__ready = true; });
  }

  function reproductor(DUR, escena, ahora) {
    const stage = document.getElementById('stage');
    const ajustar = () => {
      const k = Math.min((innerHeight - 70) / H, innerWidth / W);
      stage.style.transform = `scale(${k})`;
      document.body.style.setProperty('--k', k);
    };
    addEventListener('resize', ajustar); ajustar();
    const barra = nuevo('div', 'controles', document.body,
      '<button class="play">▶</button><input type="range" min="0" step="0.01"><span class="reloj"></span><span class="aviso">G: zonas seguras · Solo narración (la voz del avatar y los efectos de sonido se mezclan al grabar)</span>');
    const audio = nuevo('audio', '', document.body);
    audio.src = 'narracion.m4a';
    const [btn, rango, reloj] = barra.children;
    rango.max = DUR;
    let tocando = false, t = 0, base = 0, inicio = 0;
    const pintar = () => { escena(t); rango.value = t; reloj.textContent = `${t.toFixed(2)} / ${DUR.toFixed(1)} s`; };
    const loop = (now) => {
      if (!tocando) return;
      t = audio.duration && !audio.paused && audio.currentTime < audio.duration ? audio.currentTime : base + (now - inicio) / 1000;
      if (t >= DUR) { t = DUR; tocando = false; btn.textContent = '▶'; audio.pause(); }
      pintar();
      requestAnimationFrame(loop);
    };
    const play = () => { if (t >= DUR) t = 0; tocando = true; btn.textContent = '❚❚'; base = t; inicio = performance.now(); audio.currentTime = t; audio.play().catch(() => {}); requestAnimationFrame(loop); };
    const pausa = () => { tocando = false; btn.textContent = '▶'; audio.pause(); };
    btn.onclick = () => (tocando ? pausa() : play());
    rango.oninput = () => { t = Number(rango.value); audio.currentTime = t; base = t; inicio = performance.now(); pintar(); };
    addEventListener('keydown', (e) => {
      if (e.code === 'KeyG') document.documentElement.classList.toggle('guias');
      if (e.code === 'Space') { e.preventDefault(); tocando ? pausa() : play(); }
      if (e.code === 'ArrowRight' || e.code === 'ArrowLeft') { t = clamp(t + (e.code === 'ArrowRight' ? 1 : -1) * (e.shiftKey ? 0.1 : 1), 0, DUR); audio.currentTime = t; base = t; inicio = performance.now(); pintar(); }
    });
    const q = new URLSearchParams(location.search).get('t');
    if (q) t = Number(q);
    setTimeout(pintar, 0);
  }
})();
