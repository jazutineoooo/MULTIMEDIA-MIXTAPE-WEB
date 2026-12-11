/* =====================================================================
   MULTIMEDIA MIXTAPE — FUNCIONAMIENTO
   ---------------------------------------------------------------------
   1. Utilidades
   2. Armado del porta-CDs y la tracklist
   3. Abrir y cerrar un CD (animación del disco)
   4. Contenido del booklet según el tipo de sección
   5. Navegación: botones, teclado y dirección (#tp1, #tp2…)
   6. Sonido y scroll
   No hace falta tocar este archivo para cambiar textos: usá contenido.js.
   ===================================================================== */
{
'use strict';

/* ---------- 1. Utilidades ---------- */
const M = window.MIXTAPE;
const DISCOS = M.discos;
const $ = s => document.querySelector(s);
const REDUCIR = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const parrafos = t => esc(t).split(/\n\s*\n/).map(p => `<p>${p.replace(/\n/g, '<br>')}</p>`).join('');

/* Color de cada sección (se usa en tracklist, disco y booklet) */
const COLOR = { bonus: '#93A9EC', aqua: '#A8C3DF', chicle: '#F4B8C8', lila: '#BFD8EC', plata: '#D9DDE6', photocard: '#F3D9E4', holo: '#E8337F' };
const colorDe = d => COLOR[d.portada] || '#CDB8FF';

const disco = window.DISCO;
const portada = d => window.PORTADAS.portada({ ...d, nombre: esc(d.nombre), coreano: esc(d.coreano) });

/* ---------- 2. Porta-CDs y tracklist ---------- */
const estante = $('#estante'), tracklist = $('#tracklist');
estante.insertAdjacentHTML('beforeend', DISCOS.map((d, i) => `
  <div class="flow-item" data-cd="${d.id}" data-i="${i}" role="button" aria-label="CD ${d.numero}: ${esc(d.nombre)}">
    <span class="arc-num">${d.numero}</span><div class="flow-caso">${disco(d)}<span class="estuche"><span class="canto"></span>${portada(d)}<span class="bisagra"></span><span class="nudillo n1"></span><span class="nudillo n2"></span><span class="pestana p1"></span><span class="pestana p2"></span><span class="labio"></span><span class="brillo"></span></span></div>
  </div>`).join(''));

tracklist.innerHTML = DISCOS.map(d => `
  <li data-id="${d.id}"><button data-id="${d.id}">
    <span class="n">${d.numero}</span><span class="dot" style="background:${colorDe(d)}"></span>${esc(d.nombre)}${d.bonus ? '<span class="bonus">BONUS</span>' : ''}<span class="dur">▶</span>
  </button></li>`).join('');

$('#mini').innerHTML = DISCOS.map(d => `<li><button data-id="${d.id}" aria-label="Ir a ${esc(d.nombre)}"><i style="background:${colorDe(d)}"></i>${d.numero}</button></li>`).join('');

/* la portada se pinta después de aplicar las ediciones guardadas (ver pintarPortada) */

/* ---------- 3. Abrir y cerrar ---------- */
const visor = $('#visor'), booklet = $('#booklet'), playerDisco = $('#playerDisco'), caja = $('#caja');
let actual = null;          // id del CD abierto
let ultimoBoton = null;     // para devolver el foco al cerrar
let ocupado = false;

function abrir(id, { animar = true } = {}) {
  const d = DISCOS.find(x => x.id === id);
  if (!d || ocupado) return;
  if (actual) { mostrar(d, 1); return; }   // ya está abierto: solo cambia de CD
  ocupado = true;
  const cd = document.querySelector(`[data-cd="${id}"]`);
  ultimoBoton = cd;
  SONIDOS.tocar('expulsar');
  if (animar && !REDUCIR && cd) {
    cd.classList.add('expulsando');
    setTimeout(() => volar(cd, d), 430);
  } else {
    mostrar(d, 0); abrirVisor(null); ocupado = false;
  }
}

/* El disco sale del estuche y vuela hasta el reproductor */
function volar(cd, d) {
  const origen = cd.querySelector('.disco').getBoundingClientRect();
  mostrar(d, 0);
  abrirVisor(origen);
  cd.classList.remove('expulsando');
  ocupado = false;
}

function abrirVisor(origen) {
  visor.hidden = false;
  document.body.classList.add('visor-abierto');
  requestAnimationFrame(() => {
    visor.classList.add('abierto');
    if (origen && !REDUCIR) {
      const destino = playerDisco.getBoundingClientRect();
      const v = document.createElement('div');
      v.className = 'volador';
      v.innerHTML = playerDisco.innerHTML;
      Object.assign(v.style, { left: destino.left + 'px', top: destino.top + 'px', width: destino.width + 'px', height: destino.height + 'px' });
      document.body.appendChild(v);
      playerDisco.style.visibility = 'hidden';
      const dx = origen.left - destino.left, dy = origen.top - destino.top, s = origen.width / destino.width;
      const a = v.animate([
        { transform: `translate(${dx}px,${dy}px) scale(${s}) rotate(0deg)` },
        { transform: `translate(${dx * .4}px,${dy * .4 - 60}px) scale(${(s + 1) / 2}) rotate(360deg)`, offset: .55 },
        { transform: 'translate(0,0) scale(1) rotate(720deg)' }
      ], { duration: 850, easing: 'cubic-bezier(.3,.7,.2,1)' });
      a.onfinish = () => { v.remove(); playerDisco.style.visibility = ''; caja.classList.add('sonando'); musica(); };
    }
    if (!origen || REDUCIR) { caja.classList.add('sonando'); musica(); }
    SONIDOS.tocar('abrir');
    booklet.focus({ preventScroll: true });
  });
}

function cerrar() {
  if (!actual) return;
  SONIDOS.tocar('cerrar');
  visor.classList.remove('abierto');
  caja.classList.remove('sonando');
  document.body.classList.remove('visor-abierto');
  const volverA = document.querySelector(`[data-cd="${actual}"]`) || ultimoBoton;
  actual = null;
  musica();
  setTimeout(() => { if (!actual) visor.hidden = true; }, REDUCIR ? 0 : 450);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  marcarTrack(null);
  if (volverA) {
    $('#flow').scrollIntoView({ block: 'center', behavior: REDUCIR ? 'auto' : 'smooth' });
    estante.focus({ preventScroll: true });
  }
}

/* Completa el reproductor y el booklet de un CD */
function mostrar(d, direccion) {
  if (typeof flowIr === 'function') { flowIr(DISCOS.indexOf(d)); }
  if (actual !== d.id) { pcAbierta = -1; pcVuelta = false; }
  actual = d.id;
  if (location.hash.slice(1) !== d.id) history.replaceState(null, '', '#' + d.id);
  const i = DISCOS.indexOf(d);
  playerDisco.innerHTML = disco(d);
  $('#ledNum').textContent = d.numero;
  $('#lcdTrack').textContent = `TRACK ${d.numero}/${String(DISCOS.length).padStart(2, '0')}`;
  actualizarCancion();
  musica();
  document.querySelectorAll('#mini button').forEach(b => b.setAttribute('aria-current', b.dataset.id === d.id));
  booklet.style.setProperty('--sec', colorDe(d));
  booklet.innerHTML = (editando ? barraEdicion(d) : '') + cabecera(d) + (RENDER[d.tipo] || (() => ''))(d) + pieBooklet(i);
  booklet.scrollTop = 0;
  enlazarBooklet(d);
  marcarTrack(d.id);
  if (direccion && !REDUCIR) booklet.animate([{ opacity: 0, transform: `translateX(${direccion * 24}px)` }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'ease-out' });
}

/* ---------- 4. Contenido del booklet ---------- */
const etiquetaPrueba = d => d.prueba ? '<span class="prueba">✎ CONTENIDO DE PRUEBA</span>' : '';
const imagen = (src, alt, aviso = 'IMAGEN DE PRUEBA') => src
  ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy">`
  : `<div class="ph-img" role="img" aria-label="${esc(aviso)}">${esc(aviso)}<br>✎ Editar → Subir imagen</div>`;

/* Campos editables: data-campo indica qué dato de contenido.js representa */
const campo = (ruta, html, tag = 'div', clase = '') => `<${tag} class="campo ${clase}" data-campo="${ruta}">${html}</${tag}>`;
const IMGS = {};   // imágenes subidas desde el modo edición (clave → url)
const claveImg = (d, ruta) => `img:${d.id}:${ruta}`;
const fuenteImg = (d, ruta, src) => IMGS[claveImg(d, ruta)] || src;
const botonesImg = (d, ruta) => `<span class="subir" role="button" tabindex="0" data-img="${claveImg(d, ruta)}">⬆ Subir imagen</span>${IMGS[claveImg(d, ruta)] ? `<span class="subir quitar" role="button" tabindex="0" data-quitar="${claveImg(d, ruta)}">✕</span>` : ''}`;

function cabecera(d) {
  return `<header class="bk-cab">
    <div class="bk-portada">${portada(d)}</div>
    <div>
      <div class="bk-meta"><span>CD ${d.numero} / ${String(DISCOS.length).padStart(2, '0')}</span><span>${esc(d.coreano)}</span>${etiquetaPrueba(d)}</div>
      <h2 class="bk-titulo" id="bkTitulo">${esc(d.nombre)}</h2>
      ${campo('bajada', esc(d.bajada), 'p', 'bk-bajada')}
    </div>
  </header>`;
}

function barraEdicion(d) {
  return `<div class="barra-ed" role="region" aria-label="Modo edición">
    <div><b>✎ Modo edición</b><span>Hacé clic en cualquier texto con borde punteado y escribí. Las imágenes se suben con “Subir imagen”. Todo se guarda en este navegador.</span></div>
    <label class="chk"><input type="checkbox" id="chkTerminado" ${d.prueba ? '' : 'checked'}> Sección terminada (quita la etiqueta de prueba)</label>
    <div class="row-ed"><button class="btn-chico" id="btnZip">⬇ Descargar todo para GitHub (.zip)</button><button class="btn-chico" id="btnExportar">Copiar contenido.js</button><button class="btn-chico" id="btnDeshacer">Deshacer cambios de este CD</button></div>
  </div>`;
}

function pieBooklet(i) {
  const ant = DISCOS[(i - 1 + DISCOS.length) % DISCOS.length], sig = DISCOS[(i + 1) % DISCOS.length];
  return `<footer class="bk-pie">
    <button class="sec" data-ir="${ant.id}">⏮ ${esc(ant.nombre)}</button>
    <button data-ir="${sig.id}">${esc(sig.nombre)} ⏭</button>
  </footer>`;
}

const lista = (d, ruta, items, clase = '') => `<ul class="${clase}">${(items || []).map((x, j) => (x || editando) ? campo(`${ruta}.${j}`, esc(x), 'li') : '').join('')}</ul>${editando ? `<span class="agregar" role="button" tabindex="0" data-agregar="${ruta}">+ agregar</span>` : ''}`;
const agregarObj = (ruta, plantilla, texto) => editando ? `<span class="agregar" role="button" tabindex="0" data-agregar="${ruta}" data-plantilla='${esc(JSON.stringify(plantilla))}'>+ ${texto}</span>` : '';

/* Links de p5.js: convierte el link del editor en la versión pantalla completa */
function urlJugable(u) {
  u = (u || '').trim();
  const m = u.match(/editor\.p5js\.org\/([^/]+)\/(?:sketches|full|present)\/([^/?#]+)/);
  return m ? `https://editor.p5js.org/${m[1]}/full/${m[2]}` : u;
}
/* ¿Se pueden embeber sitios externos acá? En la página publicada en Claude no; en tu compu o en GitHub Pages sí */
const PUEDE_EMBEBER = location.protocol === 'file:' || /(^|\.)github\.io$|^localhost$|^127\.0\.0\.1$|netlify\.app$|vercel\.app$/.test(location.hostname);
const esExterno = u => /^https?:\/\//i.test(u) && !u.startsWith(location.origin);
/* Reproductor de juegos / sketches */
function consola(d, ruta, j) {
  const vKey = claveImg(d, `${ruta}.video`);
  const vsrc = IMGS[vKey] || j.video || '';
  const url = urlJugable(j.url);
  const esVideo = !!vsrc || /\.(mp4|webm|mov)$/i.test(url);
  const videoSrc = vsrc || (esVideo ? url : '');
  const bloqueado = !vsrc && url && !esVideo && esExterno(url) && !PUEDE_EMBEBER;
  return `<div class="consola">
    <div class="consola-bar"><span class="consola-luz"></span>${campo(`${ruta}.titulo`, esc(j.titulo), 'span', 'consola-tit')}
      <span class="consola-acc">${!vsrc && url ? `${bloqueado || esVideo ? '' : '<button class="btn-chico" data-reiniciar>↻ Reiniciar</button>'}<a class="btn-chico" href="${esc(url)}" target="_blank" rel="noopener">Abrir en ventana nueva ↗</a>` : ''}</span></div>
    <div class="consola-pantalla">${videoSrc
      ? `<video src="${esc(videoSrc)}" controls playsinline preload="metadata"></video>`
      : bloqueado
      ? `<div class="consola-inicio"><span class="ci-k">PROYECTO</span><b>${esc(j.titulo)}</b><a class="ci-play" href="${esc(url)}" target="_blank" rel="noopener">▶ Abrir proyecto</a><small>Se abre en una pestaña nueva. Desde tu compu o GitHub Pages se ve acá adentro.</small></div>`
      : url
      ? `<iframe src="${esc(url)}" title="${esc(j.titulo)}" loading="lazy" allow="camera; microphone; fullscreen; autoplay" allowfullscreen></iframe>`
      : `<div class="consola-vacia"><b>PROYECTO DE PRUEBA</b><span>Con ✎ Editar podés pegar el link de tu sketch de p5.js o subir un video.</span></div>`}
      ${editando ? `<span class="subir sube-video" role="button" tabindex="0" data-img="${vKey}" data-tipo="video">⬆ ${IMGS[vKey] ? 'Cambiar' : 'Subir'} video</span>${IMGS[vKey] ? `<span class="subir quitar" role="button" tabindex="0" data-quitar="${vKey}">✕ Quitar video</span>` : ''}` : ''}
    </div>
    ${editando ? `<div class="consola-url"><b>LINK DEL PROYECTO</b>${campo(`${ruta}.url`, esc(j.url), 'span')}</div>` : ''}
  </div>`;
}
const enlacesBar = d => {
  const e = (d.enlaces || []).filter(x => x.url || editando);
  if (!e.length) return '';
  return `<nav class="enlaces" aria-label="Enlaces del proyecto">${(d.enlaces || []).map((x, k) => x.url && !editando
    ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.texto)} ↗</a>`
    : editando ? `<span class="enl-ed">${campo(`enlaces.${k}.texto`, esc(x.texto), 'span')}: ${campo(`enlaces.${k}.url`, esc(x.url), 'span')}</span>` : '').join('')}</nav>`;
};
const ficha = (d, ruta, f, etiquetas) => `<dl class="ficha">${Object.keys(etiquetas).map(k => `<div><dt>${etiquetas[k]}</dt>${campo(`${ruta}.${k}`, esc(f[k]), 'dd')}</div>`).join('')}</dl>`;

let pcAbierta = -1, pcVuelta = false;   // photocard abierta en el CD 05

const RENDER = {
  /* Trabajos prácticos */
  tp: d => `
    ${enlacesBar(d)}
    <section class="bk-sec"><h3><span class="num">A</span>Concepto</h3>
      ${campo('concepto', parrafos(d.concepto), 'div', 'concepto')}
      ${ficha(d, 'ficha', d.ficha || {}, { formato: 'FORMATO', herramientas: 'HERRAMIENTAS', fecha: 'FECHA', modalidad: 'MODALIDAD' })}
    </section>
    <section class="bk-sec"><h3><span class="num">B</span>Proyecto</h3>${consola(d, 'jugable', d.jugable || {})}</section>
    <section class="bk-sec"><h3><span class="num">C</span>El trabajo, en tres tiempos</h3>
      <div class="tres">
        <article class="bloque"><span class="eti">ANTES</span><h4>Qué buscaba</h4>${campo('buscaba', parrafos(d.buscaba))}</article>
        <article class="bloque"><span class="eti">DURANTE</span><h4>Qué resolví</h4>${campo('resolvi', parrafos(d.resolvi))}</article>
        <article class="bloque"><span class="eti">DESPUÉS</span><h4>Qué cambiaría hoy</h4>${campo('cambiaria', parrafos(d.cambiaria))}</article>
      </div>
    </section>
    <section class="bk-sec"><h3><span class="num">D</span>${(d.companeros || []).length > 1 ? 'Mis compañeros' : 'Mi compañero/a'}</h3>
      <p class="nota">${esc((d.ficha || {}).modalidad || '')}</p>
      <div class="equipo">${(d.companeros || []).map((c, k) => `<article class="integrante"><span class="int-tps">COMPAÑERO/A ${String(k + 1).padStart(2, '0')}</span>${campo(`companeros.${k}.nombre`, esc(c.nombre), 'h4')}${campo(`companeros.${k}.rol`, esc(c.rol), 'span', 'int-rol')}${campo(`companeros.${k}.aporte`, parrafos(c.aporte), 'div', 'int-aporte')}</article>`).join('')}</div>
    </section>
    <section class="bk-sec"><h3><span class="num">E</span>Imágenes y proceso</h3>
      <p class="nota">Clic en una imagen para ampliarla.</p>
      <div class="galeria">${(d.imagenes || []).map((im, k) => `<figure><span class="joya">${imagen(fuenteImg(d, `imagenes.${k}.src`, im.src), im.pie, 'IMAGEN DE PRUEBA ' + (k + 1))}<span class="bisagra"></span><span class="brillo"></span>${campo(`imagenes.${k}.tipo`, esc(im.tipo || 'IMAGEN'), 'span', 'tipo-img')}${botonesImg(d, `imagenes.${k}.src`)}</span>${campo(`imagenes.${k}.pie`, esc(im.pie), 'figcaption')}</figure>`).join('')}</div>
      ${agregarObj('imagenes', { src: '', tipo: 'FOTO', pie: '[Pie de imagen]' }, 'agregar imagen')}
    </section>`,

  /* Herramientas */
  herramientas: d => `
    <section class="bk-sec"><h3><span class="num">A</span>Cómo funcionan</h3>
      ${(d.herramientas || []).map((h, k) => {
        const r = `herramientas.${k}`, ri = `${r}.imagen`, src = fuenteImg(d, ri, h.imagen);
        return `
        <article class="herr">
          <div class="herr-cab"><span class="funda" aria-hidden="true">${disco({ ...d, numero: String(k + 1).padStart(2, '0') })}</span><div><span>HERRAMIENTA ${String(k + 1).padStart(2, '0')} · ${campo(`${r}.tps`, esc(h.tps), 'span')}</span>${campo(`${r}.nombre`, esc(h.nombre), 'h4')}</div></div>
          ${(src || editando) ? `<div class="herr-img">${imagen(src, h.nombre)}${botonesImg(d, ri)}</div>` : ''}
          <div class="preguntas">
            <div><b>¿QUÉ ES?</b>${campo(`${r}.queEs`, esc(h.queEs), 'p')}</div>
            <div><b>¿PARA QUÉ SIRVE?</b>${campo(`${r}.paraQue`, esc(h.paraQue), 'p')}</div>
            <div><b>¿EN QUÉ LA USÉ?</b>${campo(`${r}.usoEn`, esc(h.usoEn), 'p')}</div>
          </div>
          <div class="ipo">
            <div class="ipo-paso" style="--bg:#E4F3FF"><b>ENTRADA</b>${campo(`${r}.entrada`, esc(h.entrada), 'p')}</div><div class="ipo-flecha" aria-hidden="true">→</div>
            <div class="ipo-paso" style="--bg:#EFE8FF"><b>PROCESO</b>${campo(`${r}.proceso`, esc(h.proceso), 'p')}</div><div class="ipo-flecha" aria-hidden="true">→</div>
            <div class="ipo-paso" style="--bg:#FFE6F2"><b>SALIDA</b>${campo(`${r}.salida`, esc(h.salida), 'p')}</div>
          </div>
          <div class="exp-herr">
            <div class="exp-uso"><b>MI EXPERIENCIA USÁNDOLA</b>${campo(`${r}.experiencia`, parrafos(h.experiencia || '[¿Cómo fue trabajar con esta herramienta? ¿Qué te gustó y qué descubriste?]'), 'div')}</div>
            <div class="exp-costo"><b>LO QUE MÁS ME COSTÓ</b>${campo(`${r}.dificultad`, parrafos(h.dificultad || '[¿Qué fue lo más difícil y cómo lo resolviste?]'), 'div')}</div>
            <div class="exp-pos"><b>POSIBILIDADES QUE ME ABRIÓ</b>${campo(`${r}.posibilidades`, parrafos(h.posibilidades || '[¿Qué posibilidades te abrió?]'), 'div')}</div>
            <div class="exp-cuando"><b>CUÁNDO LA ELEGIRÍA</b>${campo(`${r}.cuando`, parrafos(h.cuando || '[¿En qué casos la elegirías antes que otra?]'), 'div')}</div>
          </div>
        </article>`; }).join('')}
      ${agregarObj('herramientas', { nombre: '[Nueva herramienta]', imagen: '', queEs: '[¿Qué es?]', paraQue: '[¿Para qué sirve?]', usoEn: '[¿En qué la usé?]', tps: '[TP]', entrada: '[Entrada]', proceso: '[Proceso]', salida: '[Salida]', experiencia: '[Mi experiencia]', dificultad: '[Lo que más me costó]', posibilidades: '[Posibilidades]', cuando: '[Cuándo la elegiría]' }, 'agregar herramienta')}
    </section>`,

  /* Referentes: muro de photocards; al tocar una se agranda y se da vuelta */
  referentes: d => {
    const R = d.referentes || [];
    const muro = `
    <section class="bk-sec"><h3><span class="num">A</span>Colección de photocards</h3>
      <p class="nota">Tocá una photocard para abrirla y tocala de nuevo para darla vuelta.</p>
      <div class="cards">${R.map((x, k) => {
        const s2 = fuenteImg(d, `referentes.${k}.imagen`, x.imagen);
        return `<div class="pcard" role="button" tabindex="0" data-ref="${k}" style="--r:${[-3, 2, -1.5, 3, -2.5][k % 5]}deg" aria-label="Abrir la photocard de ${esc(x.nombre)}">
          <span class="pcard-in"><span class="pcard-cara frente"><span class="cinta"></span>
            <span class="foto">${s2 ? `<img src="${esc(s2)}" alt="">` : 'IMAGEN DE PRUEBA'}</span>
            <span class="num">${String(k + 1).padStart(2, '0')}</span>
            <span class="nom">${esc(x.nombre)}</span><span class="tip">${esc(x.tipo)} · ${esc(x.anio)}</span>
            <span class="holo-capa"></span>
          </span></span></div>`; }).join('')}</div>
      ${agregarObj('referentes', { nombre: '[Nuevo referente]', tipo: '[Tipo]', anio: '[Año]', imagen: '', enlace: '', caracteriza: '[...]', obras: ['[Obra]'], porque: '[...]', relacion: '[...]', vinculo: '[TP]', cita: '[Cita]' }, 'agregar referente')}
    </section>`;
    if (pcAbierta < 0 || !R[pcAbierta]) return muro;
    const k = pcAbierta, r = R[k], ru = `referentes.${k}`, src = fuenteImg(d, `${ru}.imagen`, r.imagen);
    return muro + `
    <div class="pc-velo" role="dialog" aria-modal="true" aria-label="Photocard de ${esc(r.nombre)}">
      <div class="pc-grande${pcVuelta ? ' vuelta' : ''}" id="pcGrande" tabindex="0" aria-label="Dar vuelta la photocard">
        <div class="pc-in">
          <div class="pc-cara pc-frente">
            ${src ? `<img src="${esc(src)}" alt="${esc(r.nombre)}">` : '<div class="pc-vacia">IMAGEN DE PRUEBA</div>'}
            <div class="pc-holo"></div>
            <span class="pc-num">${String(k + 1).padStart(2, '0')} / ${String(R.length).padStart(2, '0')}</span>
            <div class="pc-nombre">${campo(`${ru}.nombre`, esc(r.nombre), 'b')}<span>${campo(`${ru}.tipo`, esc(r.tipo), 'span')} · ${campo(`${ru}.anio`, esc(r.anio), 'span')}</span></div>
            ${botonesImg(d, `${ru}.imagen`)}
          </div>
          <div class="pc-cara pc-dorso">
            <div class="pc-holo"></div>
            <div class="pc-ficha">
              <span class="pc-k">MULTIMEDIA MIXTAPE · PHOTOCARD ${String(k + 1).padStart(2, '0')}</span>
              <h4>${esc(r.nombre)}</h4>
              <dl>
                <div><dt>QUÉ CARACTERIZA SU TRABAJO</dt>${campo(`${ru}.caracteriza`, esc(r.caracteriza), 'dd')}</div>
                <div><dt>OBRAS CLAVE</dt><dd>${lista(d, `${ru}.obras`, r.obras)}</dd></div>
                <div><dt>POR QUÉ LO ELEGÍ</dt>${campo(`${ru}.porque`, esc(r.porque), 'dd')}</div>
                <div><dt>RELACIÓN CON LA MATERIA</dt>${campo(`${ru}.relacion`, esc(r.relacion), 'dd')}</div>
                <div><dt>SE CONECTA CON</dt>${campo(`${ru}.vinculo`, esc(r.vinculo), 'dd')}</div>
              </dl>
              ${campo(`${ru}.cita`, esc(r.cita), 'blockquote', 'cita')}
              ${r.enlace && !editando ? `<a class="exp-link" href="${esc(r.enlace)}" target="_blank" rel="noopener">Ver referencia ↗</a>` : ''}
              ${editando ? `<p class="exp-tipo"><b>ENLACE:</b> ${campo(`${ru}.enlace`, esc(r.enlace), 'span')}</p>` : ''}
            </div>
          </div>
        </div>
      </div>
      <div class="pc-btns">
        <button class="btn-chico" data-pcpaso="-1">← Anterior</button>
        <button class="btn-chico pc-girar" id="pcGirar">↻ Dar vuelta</button>
        <button class="btn-chico" data-pcpaso="1">Siguiente →</button>
        <button class="btn-chico" id="pcCerrar">Cerrar ×</button>
      </div>
    </div>`; },

  /* Reflexión */
  reflexion: d => `
    <section class="bk-sec">
      <div class="hoja">
        <div class="hoja-cab"><span class="hoja-k">BITÁCORA PERSONAL · AUTOR: ${campo('autor', esc(M.autor), 'span', 'g-autor')}</span>${campo('tituloTexto', esc(d.tituloTexto), 'h4')}</div>
        ${editando
          ? `<label for="reflexion" style="position:absolute;left:-9999px">Texto de la reflexión</label>
        <textarea id="reflexion" spellcheck="true" placeholder="Escribí acá tu reflexión. Separá los párrafos con una línea en blanco.">${esc(d.texto || '')}</textarea>
        <p class="cuenta-ed" id="cuentaEd" aria-live="polite"></p>`
          : `<div class="hoja-texto">${d.texto ? parrafos(d.texto) : '<p class="hoja-vacia">[La reflexión todavía no está cargada. Escribila con ✎ Editar.]</p>'}</div>`}
      </div>
    </section>`,

  /* Bonus: perfil */
  perfil: d => {
    const p = d.perfil || {}, fsrc = fuenteImg(d, 'perfil.foto', p.foto);
    return `
    <section class="bk-sec perfil-card">
      <div class="pf-foto">${fsrc ? `<img src="${esc(fsrc)}" alt="Foto de perfil">` : '<div class="ph-img">TU FOTO</div>'}${botonesImg(d, 'perfil.foto')}</div>
      <div class="pf-txt">
        <span class="exp-num">CREDENCIAL · ${esc(M.materia.toUpperCase())}</span>
        ${campo('perfil.nombre', esc(p.nombre), 'h4')}
        ${campo('perfil.subtitulo', esc(p.subtitulo), 'p', 'exp-tipo')}
        ${campo('perfil.bio', parrafos(p.bio), 'div', 'pf-bio')}
        ${lista(d, 'perfil.etiquetas', p.etiquetas, 'chips-pf')}
        ${(p.contacto || editando) ? `<p class="exp-tipo"><b>CONTACTO:</b> ${campo('perfil.contacto', esc(p.contacto), 'span')}</p>` : ''}
      </div>
    </section>`; }
};

/* Interacciones dentro del booklet */
function enlazarBooklet(d) {
  booklet.querySelectorAll('[data-ir]').forEach(b => b.onclick = () => irA(b.dataset.ir));
  booklet.querySelectorAll('.consola video').forEach(v => { v.onplay = () => SONIDOS.musica(null); v.onpause = v.onended = () => { ultimaMusica = ''; musica(); }; });
  booklet.querySelectorAll('[data-reiniciar]').forEach(b => b.onclick = () => { const f = b.closest('.consola').querySelector('iframe,video'); if (f) { if (f.tagName === 'VIDEO') { f.currentTime = 0; f.play(); } else f.src = f.src; } });
  booklet.querySelectorAll('.pcard[data-ref]').forEach(c => {
    const abrirPC = () => { pcAbierta = +c.dataset.ref; pcVuelta = false; SONIDOS.tocar('abrir'); redibujar(); const g = $('#pcGrande'); if (g) g.focus({ preventScroll: true }); };
    c.onclick = e => { if (e.target.closest('.subir')) return; abrirPC(); };
    c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrirPC(); } };
    c.onpointermove = e => { const r = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%'); c.style.setProperty('--my', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%'); };
  });
  const pg = $('#pcGrande');
  if (pg) {
    const girar = () => { pcVuelta = !pcVuelta; pg.classList.toggle('vuelta', pcVuelta); SONIDOS.tocar('pasar'); };
    pg.onclick = e => { if (editando) return; if (e.target.closest('.subir,a,.agregar')) return; girar(); };
    pg.onkeydown = e => { if (!editando && e.target === pg && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); girar(); } };
    $('#pcGirar').onclick = girar;
    pg.onpointermove = e => {
      if (REDUCIR || editando) return;
      const r = pg.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      pg.style.setProperty('--ry', ((x - .5) * 18).toFixed(1) + 'deg'); pg.style.setProperty('--rx', ((.5 - y) * 14).toFixed(1) + 'deg');
      pg.style.setProperty('--mx', (x * 100).toFixed(1) + '%'); pg.style.setProperty('--my', (y * 100).toFixed(1) + '%');
    };
    pg.onpointerleave = () => { pg.style.setProperty('--rx', '0deg'); pg.style.setProperty('--ry', '0deg'); };
    $('#pcCerrar').onclick = cerrarPC;
    booklet.querySelector('.pc-velo').onclick = e => { if (e.target.classList.contains('pc-velo')) cerrarPC(); };
    booklet.querySelectorAll('[data-pcpaso]').forEach(b => b.onclick = () => { const n = (d.referentes || []).length; pcAbierta = (pcAbierta + +b.dataset.pcpaso + n) % n; pcVuelta = false; SONIDOS.tocar('pasar'); redibujar(); $('#pcGrande').focus({ preventScroll: true }); });
  }
  booklet.querySelectorAll('.joya img').forEach(im => { im.style.cursor = 'zoom-in'; im.onclick = () => ampliar(im.src, im.alt); });
  if (editando) prepararEdicion(d);
  if (d.tipo === 'reflexion' && editando) {
    const ta = $('#reflexion');
    const contar = () => { const n = (ta.value.trim().match(/\S+/g) || []).length, ok = n >= 300 && n <= 500;
      $('#cuentaEd').innerHTML = `<b>${n}</b> palabras · la consigna pide entre 300 y 500 ${ok ? '✓' : n < 300 ? `(faltan ${300 - n})` : `(sobran ${n - 500})`} <span>· esto lo ves solo vos, en modo edición</span>`;
      $('#cuentaEd').classList.toggle('ok', ok); };
    contar();
    ta.addEventListener('input', () => { editar(d.id, 'texto', ta.value); contar(); });
  }
}

/* Canciones elegidas desde la página: se guardan en este navegador (IndexedDB) */
const PROPIAS = {};   // id → { url, nombre }
const BD = (() => {
  let db = null;
  const abrirBD = () => new Promise((ok, mal) => {
    if (db) return ok(db);
    try {
      const r = indexedDB.open('mixtape-canciones', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('c');
      r.onsuccess = () => { db = r.result; ok(db); };
      r.onerror = () => mal(r.error);
    } catch (e) { mal(e); }
  });
  const op = (modo, fn) => abrirBD().then(d => new Promise((ok, mal) => { const t = d.transaction('c', modo), r = fn(t.objectStore('c')); t.oncomplete = () => ok(r && r.result); t.onerror = () => mal(t.error); }));
  return {
    guardar: (id, archivo) => op('readwrite', s => s.put({ blob: archivo, nombre: archivo.name }, id)),
    borrar: id => op('readwrite', s => s.delete(id)),
    todas: () => op('readonly', s => s.getAll()).then(() => abrirBD()).then(d => new Promise(ok => {
      const res = {}, c = d.transaction('c').objectStore('c').openCursor();
      c.onsuccess = () => { const k = c.result; if (k) { res[k.key] = k.value; k.continue(); } else ok(res); };
      c.onerror = () => ok(res);
    }))
  };
})();
const limpiarNombre = n => n.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
BD.todas().then(t => {
  for (const id in t) {
    const u = URL.createObjectURL(t[id].blob);
    if (id.startsWith('img:')) IMGS[id] = u; else PROPIAS[id] = { url: u, nombre: limpiarNombre(t[id].nombre) };
  }
  if (actual) { redibujar(); actualizarCancion(); musica(); }
}).catch(() => {});

function actualizarCancion() {
  const d = DISCOS.find(x => x.id === actual); if (!d) return;
  const p = PROPIAS[d.id];
  $('#btnQuitarCancion').hidden = !p;
  $('.btn-cancion').textContent = p ? '♪ Cambiar canción' : '♪ Elegir canción para este CD';
  $('#cancionNota').textContent = p ? 'Archivo: ' + p.nombre + ' · queda fijo para este CD' : 'Solo vos ves este botón. La canción queda fija para este CD.';
  const tb = $('#cancionTitBox'), tt = $('#cancionTit');
  tb.hidden = !(p || d.audio);
  if (document.activeElement !== tt) tt.textContent = d.audioTitulo || (p ? p.nombre : 'Mi canción');
  if (editando) tt.setAttribute('contenteditable', 'plaintext-only'); else tt.removeAttribute('contenteditable');
  $('#lcdNombre').textContent = d.nombre.toUpperCase() + ' ✦ ' + (d.coreano || '') + ' ✦ ♪ ' + tituloTema(d) + (SONIDOS.activo ? '' : ' (activá el sonido arriba)');
}
$('#archivoCancion').addEventListener('change', e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f || !actual) return;
  if (PROPIAS[actual]) URL.revokeObjectURL(PROPIAS[actual].url);
  PROPIAS[actual] = { url: URL.createObjectURL(f), nombre: limpiarNombre(f.name) };
  editar(actual, 'audioTitulo', '');
  BD.guardar(actual, f).catch(() => { $('#cancionNota').textContent = 'Suena ahora, pero este navegador no permite guardarla.'; });
  if (!SONIDOS.activo) $('#btnSonido').click();
  caja.classList.remove('pausa');
  actualizarCancion(); musica();
});
$('#btnQuitarCancion').onclick = () => {
  if (!actual || !PROPIAS[actual]) return;
  URL.revokeObjectURL(PROPIAS[actual].url); delete PROPIAS[actual];
  BD.borrar(actual).catch(() => {});
  actualizarCancion(); musica();
};

const tituloTema = d => PROPIAS[d.id] ? (d.audioTitulo || PROPIAS[d.id].nombre) : d.audio ? (d.audioTitulo || 'Mi canción') : SONIDOS.titulo(d.id) + ' (8-bit original)';
/* Música: suena el tema del CD abierto mientras el brazo está sobre el disco */
/* Suena el CD abierto o, en la portada, el CD que está en el centro del carrusel */
let ultimaMusica = '';
function musica() {
  let d, suena;
  if (actual) { d = DISCOS.find(x => x.id === actual); suena = !caja.classList.contains('pausa'); }
  else { d = DISCOS[typeof fLabel === 'number' && fLabel >= 0 ? fLabel : 0]; suena = true; }
  const src = d && (PROPIAS[d.id] ? PROPIAS[d.id].url : d.audio);
  const clave = d && suena ? d.id + '|' + (src || '') : '';
  if (clave === ultimaMusica) return;
  ultimaMusica = clave;
  SONIDOS.musica(clave ? d.id : null, src);
}
let esperaMusica = 0;
const musicaPronto = () => { clearTimeout(esperaMusica); esperaMusica = setTimeout(musica, 380); };

function cerrarPC() {
  const v = pcAbierta; pcAbierta = -1; pcVuelta = false; redibujar();
  const c = booklet.querySelector(`.pcard[data-ref="${v}"]`); if (c) c.focus({ preventScroll: true });
}
/* Ampliar imágenes */
const caja2 = document.createElement('div');
caja2.className = 'lupa'; caja2.hidden = true; caja2.setAttribute('role', 'dialog'); caja2.setAttribute('aria-label', 'Imagen ampliada');
caja2.innerHTML = '<button class="lupa-x" aria-label="Cerrar">×</button><img alt="">';
document.body.appendChild(caja2);
function ampliar(src, alt) { const i = caja2.querySelector('img'); i.src = src; i.alt = alt || ''; caja2.hidden = false; caja2.querySelector('.lupa-x').focus(); }
caja2.onclick = () => { caja2.hidden = true; };

/* ---------- Modo edición ---------- */
let editando = false;
const CLAVE_ED = 'mixtape-ediciones';
let ediciones = {};
try { ediciones = JSON.parse(localStorage.getItem(CLAVE_ED) || '{}') || {}; } catch (e) { ediciones = {}; }
/* ---------- Descargar todo: arma un .zip con la web completa + tus textos + tus imágenes y videos ----------
   Las canciones elegidas desde la página NO se incluyen (se quedan solo en este navegador). */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = t[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }; })();
function armarZip(archivos) {           // zip sin compresión (alcanza para imágenes y videos)
  const enc = new TextEncoder(), partes = [], central = []; let pos = 0;
  for (const { nombre, datos } of archivos) {
    const nb = enc.encode(nombre), crc = CRC(datos), h = new DataView(new ArrayBuffer(30));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint32(14, crc, true); h.setUint32(18, datos.length, true); h.setUint32(22, datos.length, true); h.setUint16(26, nb.length, true);
    partes.push(h.buffer, nb, datos);
    const c = new DataView(new ArrayBuffer(46));
    c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint32(16, crc, true); c.setUint32(20, datos.length, true); c.setUint32(24, datos.length, true); c.setUint16(28, nb.length, true); c.setUint32(42, pos, true);
    central.push(c.buffer, nb); pos += 30 + nb.length + datos.length;
  }
  const tam = central.reduce((a, b) => a + (b.byteLength || b.length), 0), f = new DataView(new ArrayBuffer(22));
  f.setUint32(0, 0x06054b50, true); f.setUint16(8, archivos.length, true); f.setUint16(10, archivos.length, true); f.setUint32(12, tam, true); f.setUint32(16, pos, true);
  return new Blob([...partes, ...central, f.buffer], { type: 'application/zip' });
}
/* Texto de contenido.js con tus ediciones + la lista de imágenes y videos subidos (con su nombre original) */
async function textoExportado() {
  const copia = JSON.parse(JSON.stringify(M)), lista = [];
  const guardados = await BD.todas().catch(() => ({}));
  const limpio = t => t.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
  for (const k in guardados) {
    if (!k.startsWith('img:')) continue;
    const [, id, ...r] = k.split(':'), ruta = r.join(':'), disco = copia.discos.find(x => x.id === id); if (!disco) continue;
    const v = guardados[k], ext = ((v.nombre || '').match(/\.[a-z0-9]+$/i) || [(v.blob.type || '').startsWith('video') ? '.mp4' : '.jpg'])[0].toLowerCase();
    const carpeta = ruta.endsWith('.video') || (v.blob.type || '').startsWith('video') ? 'videos' : 'img';
    const nombre = `${carpeta}/${limpio(id + '-' + ruta)}${ext}`;
    setRuta(disco, ruta, nombre); lista.push(`   ${nombre}  ←  archivo original: "${v.nombre || 'sin nombre'}"`);
  }
  copia.discos.forEach(x => { if (!x.audio) x.audioTitulo = ''; });
  return `/* MULTIMEDIA MIXTAPE — contenido exportado desde el modo edición.\n` +
    (lista.length ? `   Imágenes y videos subidos (${lista.length}):\n${lista.join('\n')}\n` : '   No hay imágenes ni videos subidos.\n') + `*/\n\nwindow.MIXTAPE = ${JSON.stringify(copia, null, 2)};\n`;
}
function mostrarTexto(txt) {
  const v = document.createElement('div');
  v.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(46,52,99,.45);display:grid;place-items:center;padding:20px';
  v.innerHTML = `<div style="background:#fff;border-radius:18px;padding:18px;width:min(720px,100%);font:14px DM Sans,sans-serif;color:#2E3463"><b>Seleccioná todo (Ctrl+A / Cmd+A), copialo y pegalo en el chat</b><textarea readonly style="width:100%;height:50vh;margin:10px 0;font:12px monospace">${esc(txt)}</textarea><button style="border:0;background:#F58BBD;color:#fff;border-radius:999px;padding:10px 18px;font-weight:700">Cerrar</button></div>`;
  document.body.appendChild(v); const ta = v.querySelector('textarea'); ta.focus(); ta.select();
  v.querySelector('button').onclick = () => v.remove();
}
async function exportarTodo(b) {
  const txt0 = b.textContent; b.textContent = 'Armando el .zip…'; b.disabled = true;
  try {
    const copia = JSON.parse(JSON.stringify(M)), archivos = [], enc = new TextEncoder();
    const guardados = await BD.todas().catch(() => ({}));
    const limpio = t => t.replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').toLowerCase();
    for (const k in guardados) {
      if (!k.startsWith('img:')) continue;                       // las canciones no se exportan
      const [, id, ...r] = k.split(':'), ruta = r.join(':'), disco = copia.discos.find(x => x.id === id); if (!disco) continue;
      const v = guardados[k], ext = ((v.nombre || '').match(/\.[a-z0-9]+$/i) || [v.blob.type.includes('video') ? '.mp4' : '.jpg'])[0].toLowerCase();
      const carpeta = ruta.endsWith('.video') || (v.blob.type || '').startsWith('video') ? 'videos' : 'img';
      const nombre = `${carpeta}/${limpio(id + '-' + ruta)}${ext}`;
      archivos.push({ nombre, datos: new Uint8Array(await v.blob.arrayBuffer()) });
      setRuta(disco, ruta, nombre);
    }
    copia.discos.forEach(x => { if (!x.audio) x.audioTitulo = ''; });   // sin canción propia suena el tema 8-bit original
    archivos.push({ nombre: 'js/contenido.js', datos: enc.encode(`/* MULTIMEDIA MIXTAPE — contenido exportado desde el modo edición. */\n\nwindow.MIXTAPE = ${JSON.stringify(copia, null, 2)};\n`) });
    for (const f of ['index.html', 'css/estilos.css', 'js/portadas.js', 'js/discos.js', 'js/sonidos.js', 'js/app.js']) {
      try { const r = await fetch(f, { cache: 'no-store' }); if (r.ok) archivos.push({ nombre: f, datos: new Uint8Array(await r.arrayBuffer()) }); } catch (_) {}
    }
    const a = document.createElement('a'); a.href = URL.createObjectURL(armarZip(archivos)); a.download = 'multimedia-mixtape-github.zip';
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    b.textContent = `Listo ✓ (${archivos.length} archivos)`;
  } catch (err) { console.warn(err); b.textContent = 'No se pudo armar el .zip'; }
  setTimeout(() => { b.textContent = txt0; b.disabled = false; }, 3500);
}

function setRuta(obj, ruta, valor) {
  const p = ruta.split('.');
  let o = obj;
  for (let i = 0; i < p.length - 1; i++) {
    if (o[p[i]] == null) o[p[i]] = /^\d+$/.test(p[i + 1]) ? [] : {};
    o = o[p[i]];
  }
  o[p[p.length - 1]] = valor;
}
function guardarEd() { try { localStorage.setItem(CLAVE_ED, JSON.stringify(ediciones)); } catch (e) {} }
function editar(id, ruta, valor) {
  (ediciones[id] = ediciones[id] || {})[ruta] = valor;
  if (id === '_global') setRuta(M, ruta, valor); else setRuta(DISCOS.find(x => x.id === id), ruta, valor);
  guardarEd();
}
/* la reflexión escrita antes se guardaba aparte: se pasa a las ediciones */
try { const viejo = localStorage.getItem('mixtape-reflexion'); if (viejo && !(ediciones.reflexion && ediciones.reflexion.texto)) { (ediciones.reflexion = ediciones.reflexion || {}).texto = viejo; localStorage.setItem(CLAVE_ED, JSON.stringify(ediciones)); } } catch (e) {}
/* aplicar lo guardado al cargar */
for (const id in ediciones) for (const ruta in ediciones[id]) {
  if (id === '_global') setRuta(M, ruta, ediciones[id][ruta]);
  else { const d = DISCOS.find(x => x.id === id); if (d && !(/url$/.test(ruta) && !ediciones[id][ruta])) setRuta(d, ruta, ediciones[id][ruta]); }
}
function pintarPie() {
  $('#pieDatos').innerHTML = `<span class="campo" data-global="autor">${esc(M.autor)}</span> · ${esc(M.materia)} · ${esc(M.instancia)} · <span class="campo" data-global="fecha">${esc(M.fecha)}</span>`;
  if (editando) document.querySelectorAll('#pieDatos .campo').forEach(c => c.setAttribute('contenteditable', 'plaintext-only'));
}
pintarPie();
function pintarPortada() {
  const g = (k, txt, tag = 'span', cls = '') => `<${tag} class="campo ${cls}" data-global="${k}">${esc(txt)}</${tag}>`;
  $('#kicker').innerHTML = `${g('materia', M.materia)} · ${g('instancia', M.instancia)}`;
  $('.titulo').innerHTML = `${g('titulo1', M.titulo1 || 'Multimedia')}${g('titulo2', M.titulo2 || 'Mixtape')}`;
  $('.lead').innerHTML = g('lead', M.lead || $('.lead').textContent, 'span');
  $('#recorrido').innerHTML = (M.recorrido || []).map((r, i) => `<li><b>${i + 1}</b>${g('recorrido.' + i, r)}</li>`).join('');
  marcarGlobales();
}
function marcarGlobales() {
  document.querySelectorAll('[data-global]').forEach(c => { if (editando) c.setAttribute('contenteditable', 'plaintext-only'); else c.removeAttribute('contenteditable'); });
}
pintarPortada();

function redibujar() {
  const d = DISCOS.find(x => x.id === actual); if (!d) return;
  const y = booklet.scrollTop;
  booklet.innerHTML = (editando ? barraEdicion(d) : '') + cabecera(d) + (RENDER[d.tipo] || (() => ''))(d) + pieBooklet(DISCOS.indexOf(d));
  enlazarBooklet(d);
  booklet.scrollTop = y;
}
function prepararEdicion(d) {
  booklet.querySelectorAll('.campo').forEach(c => c.setAttribute('contenteditable', 'plaintext-only'));
  const chk = $('#chkTerminado');
  if (chk) chk.onchange = () => { editar(d.id, 'prueba', !chk.checked); redibujar(); };
  $('#btnExportar').onclick = async e => {
    const b = e.currentTarget, txt = await textoExportado();
    let ok = false; try { await navigator.clipboard.writeText(txt); ok = true; } catch (err) {}
    if (!ok) { try { const ta = Object.assign(document.createElement('textarea'), { value: txt }); ta.style.cssText = 'position:fixed;left:-9999px'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (err) {} }
    if (!ok) mostrarTexto(txt);
    b.textContent = ok ? 'Copiado ✓ — pegalo en el chat' : 'Copialo de la ventanita';
    setTimeout(() => b.textContent = 'Copiar contenido.js', 3000);
  };
  $('#btnDeshacer').onclick = () => { delete ediciones[d.id]; guardarEd(); location.reload(); };
  $('#btnZip').onclick = e => exportarTodo(e.currentTarget);
  if (!/github\.io|localhost|127\.0\.0\.1|netlify|vercel/.test(location.hostname)) $('#btnZip').hidden = true;   // en Claude no se permiten descargas
}
/* escribir en un campo */
document.addEventListener('input', e => {
  const c = e.target.closest && e.target.closest('.campo'); if (!c || !editando) return;
  const valor = c.innerText.replace(/\n{3,}/g, '\n\n').trim();
  if (c.dataset.global) {
    editar('_global', c.dataset.global, valor);
    if (!c.closest('#pieDatos') && ['autor', 'fecha', 'materia', 'instancia'].includes(c.dataset.global)) pintarPie();
    if (c.closest('#pieDatos') || c.closest('.intro')) document.querySelectorAll(`[data-global="${c.dataset.global}"]`).forEach(o => { if (o !== c) o.textContent = valor; });
  }
  else if (c.classList.contains('g-autor')) { editar('_global', 'autor', valor); pintarPie(); }
  else if (actual) {
    editar(actual, c.dataset.campo, valor);
    if (c.id === 'cancionTit') { const d = DISCOS.find(x => x.id === actual); $('#lcdNombre').textContent = d.nombre.toUpperCase() + ' ✦ ' + (d.coreano || '') + ' ✦ ♪ ' + tituloTema(d); if (fLabel >= 0) pintarFlowLabel(); }
  }
});
/* al terminar de escribir un link, se actualiza el proyecto embebido */
document.addEventListener('focusout', e => {
  const c = e.target.closest && e.target.closest('.campo');
  if (c && editando && actual && /url$/.test(c.dataset.campo || '')) redibujar();
});
document.addEventListener('keydown', e => {
  const c = e.target.closest && e.target.closest('.campo');
  if (c && /url$/.test(c.dataset.campo || '') && e.key === 'Enter') { e.preventDefault(); c.blur(); }
});
/* subir / quitar imágenes y agregar ítems de lista */
const inputImg = document.createElement('input');
inputImg.type = 'file'; inputImg.accept = 'image/*'; inputImg.hidden = true; document.body.appendChild(inputImg);
let claveEsperando = null;
inputImg.addEventListener('change', () => {
  const f = inputImg.files[0]; inputImg.value = '';
  if (!f || !claveEsperando) return;
  if (IMGS[claveEsperando]) URL.revokeObjectURL(IMGS[claveEsperando]);
  IMGS[claveEsperando] = URL.createObjectURL(f);
  BD.guardar(claveEsperando, f).catch(() => {});
  redibujar();
});
booklet.addEventListener('click', e => {
  const sub = e.target.closest('.subir');
  if (sub) {
    e.stopPropagation();
    if (sub.dataset.quitar) { const k = sub.dataset.quitar; URL.revokeObjectURL(IMGS[k]); delete IMGS[k]; BD.borrar(k).catch(() => {}); redibujar(); return; }
    claveEsperando = sub.dataset.img; inputImg.accept = sub.dataset.tipo === 'video' ? 'video/*' : 'image/*'; inputImg.click(); return;
  }
  const ag = e.target.closest('.agregar');
  if (ag) {
    const d = DISCOS.find(x => x.id === actual), ruta = ag.dataset.agregar;
    const arr = ruta.split('.').reduce((o, k) => (o[k] = o[k] || []), d);
    editar(d.id, `${ruta}.${arr.length}`, ag.dataset.plantilla ? JSON.parse(ag.dataset.plantilla) : '[Nuevo ítem]');
    redibujar();
  }
}, true);
booklet.addEventListener('keydown', e => {
  const b = e.target.closest('.subir,.agregar');
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); b.click(); }
});
/* El botón Editar es solo para la autora: aparece únicamente si la dirección termina en ?editar */
if (/[?&#]editar\b/.test(location.href)) $('#btnEditar').hidden = false;
$('#btnEditar').onclick = e => {
  editando = !editando;
  document.body.classList.toggle('editando', editando);
  e.currentTarget.setAttribute('aria-pressed', editando);
  $('#txtEditar').textContent = editando ? 'Editando ✓' : '✎ Editar';
  pintarPie(); marcarGlobales();
  if (actual) { redibujar(); actualizarCancion(); }
  $('#avisoEd').hidden = !editando;
};

/* ---------- 5. Navegación ---------- */
function irA(id) {
  const d = DISCOS.find(x => x.id === id); if (!d) return;
  const dir = actual ? Math.sign(DISCOS.indexOf(d) - DISCOS.findIndex(x => x.id === actual)) || 1 : 0;
  SONIDOS.tocar('pasar');
  mostrar(d, dir);
}
function paso(n) {
  const i = DISCOS.findIndex(x => x.id === actual);
  irA(DISCOS[(i + n + DISCOS.length) % DISCOS.length].id);
}

tracklist.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const i = DISCOS.findIndex(x => x.id === b.dataset.id);
  $('#flow').scrollIntoView({ block: 'center', behavior: REDUCIR ? 'auto' : 'smooth' });
  flowIr(i);
  setTimeout(() => abrir(b.dataset.id), REDUCIR ? 0 : 700);
});
$('#mini').addEventListener('click', e => { const b = e.target.closest('button'); if (b) irA(b.dataset.id); });
$('#btnPrev').onclick = () => paso(-1);
$('#btnNext').onclick = () => paso(1);
$('#btnCerrar').onclick = cerrar;
$('#visorFondo').onclick = cerrar;
$('#btnPausa').onclick = e => {
  const p = caja.classList.toggle('pausa');
  document.querySelector('.lcd').classList.toggle('pausa-eq', p);
  e.currentTarget.textContent = p ? '▶' : '⏸';
  e.currentTarget.setAttribute('aria-label', p ? 'Reproducir el disco' : 'Pausar el disco');
  musica();
};

document.addEventListener('keydown', e => {
  if (!caja2.hidden && e.key === 'Escape') { caja2.hidden = true; return; }
  if (pcAbierta >= 0 && e.key === 'Escape') { e.preventDefault(); cerrarPC(); return; }
  if (!actual) return;
  const escribiendo = /INPUT|TEXTAREA/.test(e.target.tagName);
  if (e.key === 'Escape') { e.preventDefault(); cerrar(); return; }
  if (escribiendo) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); paso(1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); paso(-1); }
  if (e.key === 'Tab') {   // mantiene el foco dentro del visor
    const f = [...visor.querySelectorAll('button,a[href],textarea,[tabindex="0"]')].filter(x => x.offsetParent !== null);
    if (!f.length) return;
    if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
  }
});

/* Dirección: abrir directamente con #tp1, #herramientas, etc. */
function segunHash() {
  const id = location.hash.slice(1);
  if (DISCOS.some(d => d.id === id)) { if (id !== actual) abrir(id, { animar: false }); }
  else if (actual) cerrar();
}
addEventListener('hashchange', segunHash);

/* ---------- 6. Sonido y scroll ---------- */
$('#btnSonido').onclick = e => {
  const on = SONIDOS.alternar(); setTimeout(() => { try { pintarFlowLabel(); } catch (_) {} });
  e.currentTarget.setAttribute('aria-pressed', on);
  $('#txtSonido').textContent = on ? 'Sonido: encendido' : 'Sonido: apagado';
  if (actual) actualizarCancion();
  if (fLabel >= 0) pintarFlowLabel();
  ultimaMusica = '';
  musica();
};

/* Marca en la tracklist el CD que está a la vista en el porta-CDs */
function marcarTrack(id) {
  tracklist.querySelectorAll('li').forEach(li => li.classList.toggle('actual', li.dataset.id === id));
  const d = DISCOS.find(x => x.id === id);
  if (d) $('#enVista').textContent = `CD ${d.numero} / ${String(DISCOS.length).padStart(2, '0')}`;
}
/* ---------- Cover Flow del porta-CDs ---------- */
const flowItems = [...estante.querySelectorAll('.flow-item')];
let mapaPendiente = true;
let fPos = 0, fObj = 0, fGiro = 0, fHover = -1, fLabel = -1, fDrag = null, fUlt = performance.now();
function flowIr(i) { fObj = Math.min(DISCOS.length - 1, Math.max(0, Math.round(i))); }
function flowFrame(t) {
  const dt = Math.min(.05, (t - fUlt) / 1000); fUlt = t;
  if (actual) mapaPendiente = true; else if (mapaPendiente) { mapaPendiente = false; try { pintarMapa(); } catch (e) { console.warn(e); } }
  if (!document.hidden && !actual) {
    fPos += (fObj - fPos) * (REDUCIR ? 1 : 1 - Math.exp(-dt * 5.5));   // frenado suave, sin rebote
    fGiro += dt * 28;
    const horiz = innerWidth >= 900;
    document.querySelector('.hero2').classList.toggle('horiz', horiz);
    const W = estante.clientWidth, n = DISCOS.length;
    // Cover Flow grande: los CDs pegaditos de costado; el del centro mira de frente y saca su disco por arriba
    const Hdisp = horiz ? innerHeight - 140 : innerHeight * .55;
    const cd = Math.round(Math.max(160, Math.min(horiz ? W * .42 : W * .6, Hdisp * .66, 520)));
    const H = Math.round(horiz ? Math.max(460, Hdisp) : cd * 1.62);
    if (estante._cd !== cd || estante._H !== H) {
      estante._cd = cd; estante._H = H;
      $('#flow').style.setProperty('--cd', cd + 'px'); estante.style.setProperty('--cd', cd + 'px');
      estante.style.height = H + 'px';
    }
    const cx = W / 2 - cd / 2, cy = H * (horiz ? .6 : .62) - cd / 2, k = cd / 270;
    flowItems.forEach((el, i) => {
      const off = i - fPos, ao = Math.abs(off), s = Math.sign(off), c = Math.min(1, ao);
      const ease = c * c * (3 - 2 * c);
      const x = off * cd * .28 + s * ease * cd * .36;
      const ry = -Math.max(-1, Math.min(1, off)) * 38;
      const z = (-ease * 110 - ao * 18) * k;
      el.style.transformOrigin = '50% 50%';
      el.style.transform = `translate3d(${(cx + x).toFixed(2)}px,${cy.toFixed(2)}px,${z.toFixed(2)}px) rotateY(${ry.toFixed(2)}deg)`;
      el.style.zIndex = 100 - Math.round(ao * 10);
      el.style.opacity = (1 - Math.max(0, Math.min(1, ao - 3.2))).toFixed(3);
      const foco = Math.max(0, 1 - ao * 1.6), f = foco * foco * (3 - 2 * foco);
      const exp = el.classList.contains('expulsando') ? 1 : 0;
      const sube = f * (.44 + (fHover === i ? .06 : 0)) + exp * .5 + (fHover === i && f < .5 ? .14 : 0);
      const dsc = el.querySelector('.disco');
      dsc.style.transform = `translate3d(0,${(-sube * cd).toFixed(2)}px,${(-cd * .034).toFixed(2)}px) rotate(${(fGiro * (.3 + f * 1.2) + exp * 360).toFixed(2)}deg)`;
      dsc.style.opacity = 1;
      el.classList.toggle('foco', foco > .6);
      el.classList.remove('chica');
    });
    const i = Math.round(Math.max(0, Math.min(DISCOS.length - 1, fPos)));
    if (fLabel !== i) {
      fLabel = i; const d = DISCOS[i];
      pintarFlowLabel();
      marcarTrack(d.id); musicaPronto();
    }
    $('#flowPrev').disabled = fObj === 0; $('#flowNext').disabled = fObj === DISCOS.length - 1;
  }
  requestAnimationFrame(flowFrame);
}
function pintarFlowLabel() {
  const d = DISCOS[Math.max(0, fLabel)]; try { pintarBarra(); } catch (_) {}
  $('#flowLabel').innerHTML = `<small>CD ${d.numero} / ${String(DISCOS.length).padStart(2, '0')}${d.bonus ? ' · BONUS' : ''}</small><b>${esc(d.nombre)}</b><span class="flow-musica">♪ ${esc(tituloTema(d))}${SONIDOS.activo ? '' : ''}</span>`;
}
(function () {
  const menu = $('#heroMenu');
  const corto = d => d.tipo === 'tp' ? 'tp' + Number(d.numero) : d.nombre.toLowerCase();
  menu.innerHTML = DISCOS.map((d, i) => `<button data-i="${i}">${esc(corto(d))}</button>`).join('');
  menu.onclick = e => { const b = e.target.closest('button'); if (b) flowIr(+b.dataset.i); };
  $('#pieAnt').onclick = () => flowIr(fObj - 1);
  $('#pieSig').onclick = () => flowIr(fObj + 1);
  $('#piePlay').onclick = () => $('#btnSonido').click();
  const lista = $('#mangaLista');
  lista.innerHTML = DISCOS.map((d, i) => `<li><button data-i="${i}"><span class="ml-n">${d.numero}</span><span class="ml-t">${esc(d.nombre)}</span>${d.bonus ? '<span class="ml-b">BONUS</span>' : ''}</button></li>`).join('');
  lista.onclick = e => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.i; if (i === fObj) abrir(DISCOS[i].id); else flowIr(i); };
  document.querySelectorAll('#pieOndas i').forEach((b, i) => b.style.setProperty('--h', (.25 + Math.abs(Math.sin(i * 1.7)) * .75).toFixed(2)));
})();
function pintarBarra() {
  const d = DISCOS[Math.max(0, fLabel)];
  document.querySelectorAll('#heroMenu button').forEach((b, i) => b.classList.toggle('on', i === Math.max(0, fLabel)));
  $('#pieMini').innerHTML = PORTADAS.portada(d);
  document.querySelectorAll('#mangaLista button').forEach((b, i) => b.classList.toggle('on', i === Math.max(0, fLabel)));
  $('#piePlay').textContent = SONIDOS.activo ? '❚❚' : '▶';
  document.body.classList.toggle('suena', !!SONIDOS.activo);
}
$('#flowPrev').onclick = () => flowIr(fObj - 1);
$('#flowNext').onclick = () => flowIr(fObj + 1);
$('#flowAbrir').onclick = () => abrir(DISCOS[fObj].id);
estante.addEventListener('pointerdown', e => { if (e.button !== 0) return; fDrag = { x: e.clientX, p: fObj, t: performance.now(), mov: false, id: e.pointerId }; });
estante.addEventListener('pointermove', e => {
  const it = e.target.closest && e.target.closest('.flow-item'); fHover = it ? +it.dataset.i : -1;
  if (!fDrag) return; const dx = e.clientX - fDrag.x;
  if (!fDrag.mov && Math.abs(dx) > 8) { fDrag.mov = true; try { estante.setPointerCapture(fDrag.id); } catch (_) {} estante.classList.add('arrastrando'); }
  if (fDrag.mov) fObj = Math.max(-.3, Math.min(DISCOS.length - .7, fDrag.p - dx / 190));

});
estante.addEventListener('pointerup', e => {
  if (!fDrag) return; const d0 = fDrag; fDrag = null; estante.classList.remove('arrastrando');
  if (d0.mov) { const v = (e.clientX - d0.x) / Math.max(120, performance.now() - d0.t); flowIr(fObj - Math.max(-1, Math.min(1, v * 1.2))); return; }
  const it = e.target.closest('.flow-item'); if (!it) return;
  const i = +it.dataset.i; if (i === fObj) abrir(it.dataset.cd); else flowIr(i);
});
estante.addEventListener('pointercancel', () => { fDrag = null; estante.classList.remove('arrastrando'); });
estante.addEventListener('pointerleave', () => { fHover = -1; });
estante.addEventListener('keydown', e => {
  if (actual) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); flowIr(fObj + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); flowIr(fObj - 1); }
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(DISCOS[fObj].id); }
});
requestAnimationFrame(flowFrame);
/* al abrir un CD desde otro lado, el carrusel queda en ese CD */

segunHash();

/* ---------- Mapa de relaciones (cartografía del recorrido) ----------
   Lee los textos que escribiste y une nodos cuando un texto menciona «TP1», «TP2», «TP3»
   o el nombre de una herramienta. Pasá el mouse para ver las conexiones; tocá para abrir. */
const q = sel => document.querySelector(sel);
const CAT = {
  tp:   { color: '#2E3463', nombre: 'Trabajos prácticos' },
  herr: { color: '#7FA8D8', nombre: 'Herramientas' },
  ref:  { color: '#B79BEF', nombre: 'Referentes' },
  con:  { color: '#F58BBD', nombre: 'Conceptos' },
  hab:  { color: '#5FC9A3', nombre: 'Habilidades' }
};
const limpio = t => String(t || '').replace(/\s*·\s*dónde:.*$/i, '').trim();
const esPrueba = t => /^\s*\[/.test(String(t || ''));
function pintarMapa() {
  const svg = q('#mapaSvg'); if (!svg) return;
  const por = t => DISCOS.find(x => x.tipo === t) || {};
  const tps = DISCOS.filter(x => x.tipo === 'tp'), H = por('herramientas'), R = por('referentes'), P = por('perfil').perfil || {};
  const nodos = [];
  tps.forEach(d => nodos.push({ cat: 'tp', label: 'TP' + Number(d.numero), sub: d.nombre, abre: d.id, textos: [d.ficha && d.ficha.herramientas, d.concepto], claves: ['tp' + Number(d.numero), d.nombre] }));
  (H.herramientas || []).forEach((h, k) => nodos.push({ cat: 'herr', label: limpio(h.nombre), abre: H.id, textos: [h.tps, h.usoEn], claves: [h.nombre] }));
  (R.referentes || []).forEach((r, k) => nodos.push({ cat: 'ref', label: limpio(r.nombre), abre: R.id, pc: k, textos: [r.vinculo, r.relacion, r.porque] }));
  (P.conceptos || []).forEach(t => nodos.push({ cat: 'con', label: limpio(t), abre: por('perfil').id, textos: [t] }));
  (P.habilidades || []).forEach(t => nodos.push({ cat: 'hab', label: limpio(t), abre: por('perfil').id, textos: [t] }));
  // conexiones
  const norm = t => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const menciona = (txt, n) => {
    if (esPrueba(txt)) return false; const T = norm(txt); if (!T) return false;
    if (n.cat === 'tp') { const k = n.label.slice(2); return new RegExp(`\\btp\\s*0?${k}\\b|trabajo practico\\s*0?${k}\\b`).test(T); }
    const c = norm(limpio(n.label)); return c.length > 2 && !esPrueba(n.label) && T.includes(c);
  };
  const lazos = []; const ya = new Set();
  nodos.forEach((a, i) => (a.textos || []).forEach(txt => nodos.forEach((b, j) => {
    if (i === j || !(b.cat === 'tp' || b.cat === 'herr')) return;
    if (menciona(txt, b)) { const k = i < j ? i + '-' + j : j + '-' + i; if (!ya.has(k)) { ya.add(k); lazos.push([i, j]); } }
  })));
  // ubicación: TPs al centro, cada categoría en su sector del anillo
  const W = 1000, Hh = 640, cx = W / 2, cy = Hh / 2;
  const sectores = { herr: [-160, -20], ref: [20, 160], con: [165, 245], hab: [295, 375] };
  const grupos = {}; nodos.forEach(n => (grupos[n.cat] = grupos[n.cat] || []).push(n));
  (grupos.tp || []).forEach((n, i, a) => { const ang = (-90 + i * 360 / a.length) * Math.PI / 180; n.x = cx + Math.cos(ang) * 78; n.y = cy + Math.sin(ang) * 66; });
  Object.entries(sectores).forEach(([c, [a0, a1]]) => (grupos[c] || []).forEach((n, i, a) => {
    const t = a.length === 1 ? .5 : i / (a.length - 1), ang = (a0 + (a1 - a0) * t) * Math.PI / 180, rr = 1 + (i % 2) * .12;
    n.x = cx + Math.cos(ang) * 390 * rr; n.y = cy + Math.sin(ang) * 235 * rr;
  }));
  const corta = t => t.length > 26 ? t.slice(0, 25) + '…' : t;
  svg.innerHTML = `
    <g class="m-lazos">${lazos.map(([i, j]) => { const a = nodos[i], b = nodos[j], mx = (a.x + b.x) / 2 + (cy - (a.y + b.y) / 2) * .12, my = (a.y + b.y) / 2 + ((a.x + b.x) / 2 - cx) * .08;
      return `<path data-a="${i}" data-b="${j}" d="M${a.x.toFixed(1)},${a.y.toFixed(1)} Q${mx.toFixed(1)},${my.toFixed(1)} ${b.x.toFixed(1)},${b.y.toFixed(1)}"/>`; }).join('')}</g>
    <g class="m-nodos">${nodos.map((n, i) => `<g class="m-nodo cat-${n.cat}${esPrueba(n.label) ? ' prueba' : ''}" data-i="${i}" tabindex="0" role="button" aria-label="${esc(CAT[n.cat].nombre)}: ${esc(n.label)}" transform="translate(${n.x.toFixed(1)},${n.y.toFixed(1)})">
      <circle r="${n.cat === 'tp' ? 30 : 9}" fill="${CAT[n.cat].color}"/>${n.cat === 'tp' ? `<circle r="8" fill="#fff"/><text class="m-tp" y="50">${esc(n.label)}</text>` : `<text class="m-lbl" x="${n.x < cx ? -15 : 15}" y="4" text-anchor="${n.x < cx ? 'end' : 'start'}">${esc(corta(n.label))}</text>`}
    </g>`).join('')}</g>`;
  q('#mapaLeyenda').innerHTML = Object.entries(CAT).map(([k, c]) => `<span><i style="background:${c.color}"></i>${c.nombre}</span>`).join('') + `<span class="m-cuenta">${lazos.length} conexiones</span>`;
  const g = [...svg.querySelectorAll('.m-nodo')], ps = [...svg.querySelectorAll('.m-lazos path')];
  const vecinos = i => { const s = new Set([i]); lazos.forEach(([a, b]) => { if (a === i) s.add(b); if (b === i) s.add(a); }); return s; };
  const marcar = i => {
    svg.classList.toggle('enfoque', i != null);
    if (i == null) { g.forEach(e => e.classList.remove('on')); ps.forEach(p => p.classList.remove('on')); q('#mapaInfo').textContent = 'Pasá el mouse por un punto para ver con qué se conecta.'; return; }
    const v = vecinos(i); g.forEach((e, k) => e.classList.toggle('on', v.has(k)));
    ps.forEach(p => p.classList.toggle('on', +p.dataset.a === i || +p.dataset.b === i));
    const n = nodos[i], otros = [...v].filter(k => k !== i).map(k => nodos[k].label);
    q('#mapaInfo').innerHTML = `<b style="color:${CAT[n.cat].color}">${esc(n.label)}</b> · ${esc(CAT[n.cat].nombre.toLowerCase())}${otros.length ? ' → se conecta con ' + otros.map(esc).join(', ') : ' → todavía sin conexiones (nombrá un TP o una herramienta en su texto)'} · tocá para abrir`;
    try { SONIDOS.tocar('hover'); } catch (_) {}
  };
  g.forEach((e, i) => {
    e.onmouseenter = e.onfocus = () => marcar(i);
    e.onmouseleave = e.onblur = () => marcar(null);
    const ir = () => { const n = nodos[i]; abrir(n.abre); if (n.pc != null) setTimeout(() => { pcAbierta = n.pc; pcVuelta = false; redibujar(); }, 900); };
    e.onclick = ir; e.onkeydown = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); ir(); } };
  });
  marcar(null);
  // respiración generativa + los nodos se corren un poco del mouse
  nodos.forEach((n, i) => { n.ph = i * 1.7; });
  svg._nodos = nodos; svg._lazos = lazos;
  if (!svg._anim) {
    svg._anim = true; let mx = -999, my = -999;
    svg.addEventListener('pointermove', ev => { const r = svg.getBoundingClientRect(); mx = (ev.clientX - r.left) / r.width * 1000; my = (ev.clientY - r.top) / r.height * 640; });
    svg.addEventListener('pointerleave', () => { mx = my = -999; });
    const paso = t => {
      const N = svg._nodos, L = svg._lazos;
      if (N && !REDUCIR && !document.hidden && !actual) {
        const pos = N.map(n => { let dx = Math.sin(t / 1600 + n.ph) * 4, dy = Math.cos(t / 1900 + n.ph) * 4;
          const ex = n.x - mx, ey = n.y - my, d2 = ex * ex + ey * ey; if (d2 < 14000) { const f = (1 - d2 / 14000) * 18 / Math.sqrt(d2 + 1); dx += ex * f; dy += ey * f; }
          return [n.x + dx, n.y + dy]; });
        svg.querySelectorAll('.m-nodo').forEach((e, i) => e.setAttribute('transform', `translate(${pos[i][0].toFixed(1)},${pos[i][1].toFixed(1)})`));
        svg.querySelectorAll('.m-lazos path').forEach((p, k) => { const [a, b] = L[k], A = pos[a], B = pos[b];
          const qx = (A[0] + B[0]) / 2 + (320 - (A[1] + B[1]) / 2) * .12, qy = (A[1] + B[1]) / 2 + ((A[0] + B[0]) / 2 - 500) * .08;
          p.setAttribute('d', `M${A[0].toFixed(1)},${A[1].toFixed(1)} Q${qx.toFixed(1)},${qy.toFixed(1)} ${B[0].toFixed(1)},${B[1].toFixed(1)}`); });
      }
      requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
}

}
