/* =====================================================================
   PORTADAS — arte de cada CD, dibujado con SVG (sin imágenes externas)
   ---------------------------------------------------------------------
   Cada portada usa el valor  portada  de contenido.js:
   aqua · chicle · lila · plata · photocard · holo
   Los degradados compartidos (#g-cromo, #g-holo, etc.) están en index.html.
   ===================================================================== */

window.PORTADAS = (function () {

  const estrella4 = (x, y, r, fill) =>
    `<path d="M${x},${y - r} C${x + r * .12},${y - r * .12} ${x + r * .12},${y - r * .12} ${x + r},${y} C${x + r * .12},${y + r * .12} ${x + r * .12},${y + r * .12} ${x},${y + r} C${x - r * .12},${y + r * .12} ${x - r * .12},${y + r * .12} ${x - r},${y} C${x - r * .12},${y - r * .12} ${x - r * .12},${y - r * .12} ${x},${y - r}Z" fill="${fill}"/>`;
  const corazon = (x, y, s, fill, stroke) =>
    `<path transform="translate(${x} ${y}) scale(${s})" d="M0,3 C-6,-4 -12,2 0,11 C12,2 6,-4 0,3Z" fill="${fill}" ${stroke ? `stroke="${stroke}" stroke-width="${1 / s}"` : ''}/>`;

  const cursor = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0,0V15L4,11L7,18L9.5,17L6.5,10H12Z" fill="#fff" stroke="#2E3463" stroke-width="${1.1 / s}" stroke-linejoin="round"/>`;
  const destello = (x, y, r, o = 1) => `<g opacity="${o}">${estrella4(x, y, r, '#fff')}</g>`;
  const brillo = `<rect width="100" height="100" fill="url(#g-cv-brillo)"/>`;
  const defs = `<defs>
      <linearGradient id="g-cv-brillo" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".28"/><stop offset=".76" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <radialGradient id="g-cv-aqua" cx=".2" cy=".9" r="1"><stop offset="0" stop-color="#EAF4FF"/><stop offset=".55" stop-color="#A8C3DF"/><stop offset="1" stop-color="#7E9FD0"/></radialGradient>
      <radialGradient id="g-cv-chicle" cx=".8" cy=".2" r="1"><stop offset="0" stop-color="#FFD3E6"/><stop offset=".6" stop-color="#F7E6E4"/><stop offset="1" stop-color="#FBD0DC"/></radialGradient>
      <linearGradient id="g-cv-lila" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#DCEAF4"/><stop offset=".55" stop-color="#C9D6FA"/><stop offset="1" stop-color="#D9C6FF"/></linearGradient>
      <linearGradient id="g-cv-fucsia" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0559A"/><stop offset="1" stop-color="#D42A72"/></linearGradient>
      <pattern id="p-cv-trama" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><circle cx="1.6" cy="1.6" r=".55" fill="#fff"/></pattern>
    </defs>`;

  const ARTE = {
    /* CD 01 — celeste: ondas de sonido que salen de un clic */
    aqua: `${defs}
      <rect width="100" height="100" fill="url(#g-cv-aqua)"/>
      ${[14, 26, 38, 50, 62, 74, 86].map((r, i) => `<circle cx="22" cy="78" r="${r}" fill="none" stroke="#fff" stroke-width="${i % 2 ? .5 : 1.2}" opacity="${.75 - i * .08}"/>`).join('')}
      <rect width="100" height="100" fill="url(#p-cv-trama)" opacity=".18"/>
      <text x="96" y="94" text-anchor="end" style="font:400 62px 'Cormorant Garamond',Georgia,serif;fill:#2E3463;opacity:.9">I</text>
      <text x="30" y="70" style="font:italic 400 15px 'Cormorant Garamond',Georgia,serif;fill:#1F2430">práctico</text>
      ${cursor(18, 72, .55)}${destello(80, 20, 6)}${destello(68, 30, 2.5, .8)}${brillo}`,

    /* CD 02 — rosa: acuarela + corazón cromado gigante */
    chicle: `${defs}
      <rect width="100" height="100" fill="url(#g-cv-chicle)"/>
      <g filter="url(#f-suave)" opacity=".9"><path d="M58,6 C86,0 100,28 88,50 C78,64 60,54 56,38 C52,24 48,12 58,6Z" fill="#F08DA3"/><ellipse cx="16" cy="82" rx="18" ry="12" fill="#F4A9B8"/><path d="M62,54 C76,62 80,80 66,92 C58,86 56,66 62,54Z" fill="#EE7F99"/></g>
      <rect y="55" width="100" height="45" fill="url(#p-cv-trama)" opacity=".35"/>
      <path transform="translate(62 38) scale(2.4)" d="M0,3 C-6,-4 -12,2 0,11 C12,2 6,-4 0,3Z" fill="url(#g-cromo-rosa)" stroke="#fff" stroke-width=".35"/>
      <text x="40" y="74" style="font:italic 400 22px 'Cormorant Garamond',Georgia,serif;fill:#fff">dos</text>
      ${destello(30, 20, 5)}${destello(86, 72, 3.5, .9)}${brillo}`,

    /* CD 03 — celeste/lila: mariposa holográfica */
    lila: `${defs}
      <rect width="100" height="100" fill="url(#g-cv-lila)"/>
      <g filter="url(#f-suave)" opacity=".55" transform="translate(60 60) rotate(-18) scale(.95)"><path d="M0,0C-14,-34 -46,-30 -38,-2C-32,14 -10,10 0,0Z" fill="#3E5468"/><path d="M0,0C10,-28 34,-24 28,-2C24,10 8,8 0,0Z" fill="#3E5468"/></g>
      <g transform="translate(56 54) rotate(-18) scale(.8)"><path d="M0,0C-14,-34 -46,-30 -38,-2C-32,14 -10,10 0,0Z" fill="url(#g-holo)" stroke="#fff" stroke-width=".8"/><path d="M0,0C10,-28 34,-24 28,-2C24,10 8,8 0,0Z" fill="url(#g-holo)" stroke="#fff" stroke-width=".8"/><path d="M0,0C-6,12 -18,26 -10,30C-2,32 -1,14 0,0Z" fill="url(#g-holo)" stroke="#fff" stroke-width=".8"/><path d="M0,0C4,10 14,22 8,26C2,28 1,12 0,0Z" fill="url(#g-holo)" stroke="#fff" stroke-width=".8"/><rect x="-1" y="-10" width="2" height="24" rx="1" fill="#2E3463"/></g>
      <rect width="100" height="100" fill="url(#p-cv-trama)" opacity=".15"/>
      <text x="58" y="92" style="font:italic 400 15px 'Cormorant Garamond',Georgia,serif;fill:#2E4A63">tres</text>
      ${destello(20, 30, 4)}${destello(86, 20, 6)}${destello(30, 84, 2.5, .8)}${brillo}`,

    /* CD 04 — espejo: herramientas como stickers */
    plata: `${defs}
      <rect width="100" height="100" fill="url(#g-espejo)"/>
      <rect x="-10" y="38" width="120" height="22" fill="url(#g-arcoiris)" transform="rotate(-24 50 50)" opacity=".9"/>
      ${[20, 40, 60, 80].map(v => `<path d="M${v},0V100M0,${v}H100" stroke="#fff" stroke-width=".3" opacity=".6"/>`).join('')}
      <g transform="translate(52 40) rotate(-6)"><rect width="26" height="16" rx="2" fill="#D9DCE3" stroke="#fff" stroke-width="1.2"/><rect x="3" y="3" width="8" height="6" rx="1" fill="#5B6273"/><circle cx="18" cy="8" r="4.4" fill="#3A3F4B" stroke="#C9CCD5"/></g>
      <g transform="translate(74 70)"><circle r="7" fill="#FFF1A8" stroke="#fff"/><circle cx="-2.2" cy="-1.6" r="1" fill="#2A2540"/><circle cx="2.2" cy="-1.6" r="1" fill="#2A2540"/><path d="M-2.8,1.8Q0,4.4 2.8,1.8" fill="none" stroke="#2A2540" stroke-width="1"/></g>
      ${estrella4(20, 66, 8, 'url(#g-cromo)')}${cursor(40, 58, .6)}
      <path transform="translate(44 76) scale(.8)" d="M0,3C-6,-4 -12,2 0,11C12,2 6,-4 0,3Z" fill="#FF9FCD" stroke="#fff"/>
      <g transform="translate(26 82) rotate(-3)"><rect width="46" height="8.5" fill="rgba(255,210,230,.95)"/><text x="23" y="6" text-anchor="middle" style="font:800 4.8px 'DM Sans',Arial,sans-serif;fill:#14131a">HERRAMIENTAS</text></g>${brillo}`,

    /* CD 05 — muro de photocards en miniatura */
    photocard: `${defs}
      <rect width="100" height="100" fill="#F5E9EE"/>
      <rect width="100" height="100" fill="url(#p-cv-trama)" opacity=".5"/>
      ${[[40, 12, -8, '#B9C3F2'], [64, 20, 6, '#F7B9D3'], [46, 40, 4, '#BFE8D6'], [72, 48, -6, '#FFE7A8'], [30, 62, -4, '#CDB8FF'], [56, 68, 8, '#A9D8FF'], [80, 76, -10, '#F7B9D3']].map(([x, y, r, c]) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-1.5" y="-1.5" width="17" height="23" rx="1.6" fill="#fff"/><rect width="14" height="16" rx="1" fill="${c}"/><circle cx="7" cy="6.5" r="3" fill="#fff" opacity=".7"/><path d="M1.5,16 Q7,9 12.5,16Z" fill="#fff" opacity=".7"/></g>`).join('')}
      ${destello(24, 30, 5)}${destello(90, 40, 3)}${brillo}`,

    /* CD 06 — fucsia: rayos + corazón gigante */
    holo: `${defs}
      <rect width="100" height="100" fill="url(#g-cv-fucsia)"/>
      ${Array.from({ length: 16 }, (_, i) => `<path d="M70,78 L${70 + Math.cos(i * Math.PI / 8) * 160},${78 + Math.sin(i * Math.PI / 8) * 160} L${70 + Math.cos(i * Math.PI / 8 + .12) * 160},${78 + Math.sin(i * Math.PI / 8 + .12) * 160}Z" fill="#F47AAF" opacity=".55"/>`).join('')}
      <rect width="100" height="100" fill="url(#p-cv-trama)" opacity=".2"/>
      <path transform="translate(70 66) scale(2.6)" d="M0,3C-6,-4 -12,2 0,11C12,2 6,-4 0,3Z" fill="url(#g-cromo-rosa)" stroke="#fff" stroke-width=".4"/>
      <text x="26" y="72" style="font:italic 400 24px 'Cormorant Garamond',Georgia,serif;fill:#fff">fin.</text>
      ${destello(24, 26, 6)}${destello(40, 86, 3, .9)}${brillo}`,

    /* CD 07 — bonus: cintas rosas */
    bonus: `${defs}
      <rect width="100" height="100" fill="#93A9EC"/>
      <rect width="100" height="100" fill="url(#p-cv-trama)" opacity=".25"/>
      ${[[18, 22], [-30, 60], [64, 46], [-6, 82]].map(([a, y]) => `<g transform="rotate(${a} 50 50)"><rect x="-30" y="${y}" width="160" height="9" fill="#F2A9D2"/><text x="-28" y="${y + 6.6}" style="font:800 5.6px 'DM Sans',Arial,sans-serif;fill:#fff;letter-spacing:.4px">SOBRE MÍ ✦ BONUS TRACK ✦ SOBRE MÍ ✦ BONUS TRACK ✦ SOBRE MÍ ✦</text></g>`).join('')}
      ${destello(80, 18, 6)}${destello(20, 50, 3.5)}${brillo}`
  };

  /* Devuelve el HTML completo de la portada de un disco */
  function portada(d) {
    const arte = ARTE[d.portada] || ARTE.holo;
    return `
      <span class="cover cover--${d.portada}">
        <svg class="cover-art" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${arte}</svg>
        <span class="cv-num">${d.numero}</span>
        <span class="cv-name">${d.nombre}</span>
        <span class="cv-top">MULTIMEDIA MIXTAPE</span>
        <span class="cv-obi"><span class="cv-kr">${d.coreano || ''}</span><span class="cv-obi-txt">MULTIMEDIA MIXTAPE · CD ${d.numero}</span></span>
      </span>`;
  }

  return { portada };
})();
