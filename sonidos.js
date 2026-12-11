/* =====================================================================
   SONIDOS — sintetizados en vivo con Web Audio (sin archivos ni música)
   ---------------------------------------------------------------------
   Arrancan APAGADOS. Se activan con el botón "Sonido" de la barra superior.
   Para ajustar el volumen general, cambiá  VOLUMEN  (0 a 1).
   ===================================================================== */

window.SONIDOS = (function () {
  const VOLUMEN = 0.35;
  let ctx = null, master = null, activo = false;

  function iniciar() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = VOLUMEN;
    master.connect(ctx.destination);
    return true;
  }

  /* Un tono corto con envolvente */
  function tono(freq, { tipo = 'sine', dur = .15, vol = .3, cuando = 0, hasta = null } = {}) {
    const t = ctx.currentTime + cuando;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo;
    o.frequency.setValueAtTime(freq, t);
    if (hasta) o.frequency.exponentialRampToValueAtTime(hasta, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + dur + .02);
  }

  /* Ruido filtrado: clic del estuche */
  function clic(cuando = 0, vol = .4) {
    const t = ctx.currentTime + cuando, n = ctx.sampleRate * .05;
    const buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3);
    const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
    f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 1.2;
    g.gain.value = vol;
    s.buffer = buf; s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }

  const efectos = {
    hover()  { tono(1320, { dur: .07, vol: .12, hasta: 1760 }); },
    expulsar() { clic(0); tono(180, { tipo: 'sawtooth', dur: .45, vol: .08, hasta: 900 }); },
    abrir()  { [659.25, 830.61, 987.77, 1318.5].forEach((f, i) => tono(f, { tipo: 'triangle', dur: .35, vol: .16, cuando: i * .07 })); },
    cerrar() { clic(0, .3); [987.77, 783.99, 587.33].forEach((f, i) => tono(f, { tipo: 'triangle', dur: .25, vol: .12, cuando: .03 + i * .06 })); },
    pasar()  { tono(880, { dur: .1, vol: .12 }); tono(1174.7, { dur: .14, vol: .12, cuando: .06 }); },
    tecla()  { tono(2093, { dur: .04, vol: .06 }); }
  };

  /* -------------------------------------------------------------------
     MÚSICA 8-BIT — un tema instrumental ORIGINAL por CD (loop de 4 compases)
     Cada tema: tempo, acordes [nota raíz MIDI, menor?] y melodía en corcheas
     (números = notas MIDI, 0 = silencio). Podés editar las notas acá.
     ------------------------------------------------------------------- */
  const VOL_MUSICA = 0.11;
  const TEMAS = {
    tp1:          { titulo: 'Aqua Loop',        bpm: 96,  acordes: [[48,0],[45,1],[41,0],[43,0]],
                    mel: [72,0,76,0,79,0,76,0, 74,0,72,0,69,0,0,0, 65,0,69,0,72,0,69,0, 71,0,74,0,72,0,0,0] },
    tp2:          { titulo: 'Bubblegum Beat',   bpm: 110, acordes: [[41,0],[38,1],[46,0],[48,0]],
                    mel: [77,77,0,81,0,79,77,0, 74,0,76,77,0,0,72,0, 70,0,74,0,77,0,74,72, 72,0,74,0,76,0,0,0] },
    tp3:          { titulo: 'Lilac Butterfly',  bpm: 88,  acordes: [[45,1],[41,0],[48,0],[43,0]],
                    mel: [69,0,72,0,76,0,74,72, 72,0,69,0,65,0,0,0, 67,0,72,0,76,0,79,0, 74,0,71,0,67,0,0,0] },
    herramientas: { titulo: 'Silver Window',    bpm: 100, acordes: [[38,1],[46,0],[41,0],[48,0]],
                    mel: [74,0,0,77,0,0,81,0, 79,0,0,77,0,74,0,0, 70,0,0,74,0,0,77,0, 76,0,72,0,0,0,0,0] },
    referentes:   { titulo: 'Photocard Wall',   bpm: 104, acordes: [[43,0],[40,1],[48,0],[50,0]],
                    mel: [79,0,78,0,79,0,74,0, 76,0,0,0,71,0,0,0, 72,0,76,0,79,0,76,0, 74,0,0,78,0,0,0,0] },
    perfil:       { titulo: 'Bonus Sunshine',   bpm: 112, acordes: [[45,0],[42,1],[38,0],[40,0]],
                    mel: [76,0,78,0,81,0,78,76, 73,0,0,76,0,0,74,0, 74,0,78,0,81,0,83,0, 81,0,78,0,76,0,0,0] },
    reflexion:    { titulo: 'Holo Moon',        bpm: 76,  acordes: [[39,0],[36,1],[44,0],[46,0]],
                    mel: [75,0,0,0,79,0,82,0, 84,0,0,0,79,0,0,0, 80,0,0,0,77,0,75,0, 74,0,0,0,70,0,0,0] }
  };
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let musGain = null, timer = 0, tema = null, paso = 0, proxima = 0, pedido = null;

  function nota(m, t, dur, tipo, vol) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = tipo; o.frequency.setValueAtTime(hz(m), t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + .012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(musGain); o.start(t); o.stop(t + dur + .02);
  }
  function programar() {
    const corchea = 60 / tema.bpm / 2;
    while (proxima < ctx.currentTime + .15) {
      const i = paso % 32, [raiz, menor] = tema.acordes[Math.floor(i / 8)];
      const m = tema.mel[i];
      if (m) nota(m, proxima, corchea * 1.6, 'square', .35);
      const arp = [0, menor ? 3 : 4, 7, 12][i % 4];
      nota(raiz + 24 + arp, proxima, corchea * .9, 'triangle', .22);
      if (i % 4 === 0) nota(raiz, proxima, corchea * 3.5, 'triangle', .5);
      if (i % 2 === 1) nota(96, proxima, .03, 'square', .04);   // hi-hat suave
      proxima += corchea; paso++;
    }
  }
  function sonar(id) {
    detener();
    tema = TEMAS[id]; if (!tema || !ctx) return;
    if (!musGain) {
      musGain = ctx.createGain();
      const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 2600;
      musGain.connect(f); f.connect(master);
    }
    musGain.gain.cancelScheduledValues(ctx.currentTime);
    musGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    musGain.gain.exponentialRampToValueAtTime(VOL_MUSICA, ctx.currentTime + 1.2);
    paso = 0; proxima = ctx.currentTime + .1;
    programar(); timer = setInterval(programar, 30);
  }
  function detener() {
    clearInterval(timer); timer = 0;
    if (musGain && ctx) { musGain.gain.cancelScheduledValues(ctx.currentTime); musGain.gain.setTargetAtTime(0.0001, ctx.currentTime, .15); }
  }

  /* Audio propio (archivo cargado en contenido.js) */
  const VOL_ARCHIVO = 0.35;
  let pista = null, pistaSrc = '';
  function sonarArchivo(src) {
    detener();
    if (!pista || pistaSrc !== src) {
      if (pista) pista.pause();
      pista = new Audio(src); pista.loop = true; pistaSrc = src;
    }
    pista.volume = 0;
    const p = pista.play();
    if (p && p.catch) p.catch(() => {});
    let v = 0; const sube = setInterval(() => { v = Math.min(VOL_ARCHIVO, v + .02); if (pista) pista.volume = v; if (v >= VOL_ARCHIVO) clearInterval(sube); }, 60);
  }
  function detenerArchivo() { if (pista) pista.pause(); }

  return {
    /* id del CD que debería sonar (o null) y, opcional, un archivo de audio propio */
    musica(id, src) {
      pedido = id ? { id, src } : null;
      if (!activo || !id) { detener(); detenerArchivo(); return; }
      if (src) { sonarArchivo(src); } else { detenerArchivo(); sonar(id); }
    },
    titulo(id) { return TEMAS[id] ? TEMAS[id].titulo : ''; },
    get activo() { return activo; },
    alternar() {
      if (!activo) {
        if (!iniciar()) return false;
        ctx.resume();
        activo = true;
        efectos.abrir();
        if (pedido) this.musica(pedido.id, pedido.src);
      } else {
        activo = false;
        detener(); detenerArchivo();
      }
      return activo;
    },
    tocar(nombre) {
      if (!activo || !ctx || !efectos[nombre]) return;
      try { efectos[nombre](); } catch (e) { /* el navegador bloqueó el audio: se ignora */ }
    }
  };
})();
