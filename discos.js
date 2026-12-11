/* =====================================================================
   DISCOS — impresión de cada CD (SVG). Lo usan la página y el laboratorio.
   ===================================================================== */
window.DISCO = (function () {
const M = window.MIXTAPE;
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Impresión de cada disco (inspirada en discos de álbumes reales) */
const est4 = (x, y, r) => `M${x},${y - r}C${x + r * .12},${y - r * .12} ${x + r * .12},${y - r * .12} ${x + r},${y}C${x + r * .12},${y + r * .12} ${x + r * .12},${y + r * .12} ${x},${y + r}C${x - r * .12},${y + r * .12} ${x - r * .12},${y + r * .12} ${x - r},${y}C${x - r * .12},${y - r * .12} ${x - r * .12},${y - r * .12} ${x},${y - r}Z`;
const IMPRESION = {
  /* 07 · bonus: celeste lavanda con cintas rosas */
  bonus: { base: '#93A9EC', tinta: '#fff', sinNombre: true, arte: `
    <rect width="200" height="200" fill="#A9B8F2" opacity=".5"/>
    ${[[22, 46], [-38, 120], [74, 92], [-8, 160], [52, 30]].map(([a, y]) => `<g transform="rotate(${a} 100 100)"><rect x="-60" y="${y}" width="320" height="17" fill="#F2A9D2" stroke="#E487BC" stroke-width=".6"/><text x="-56" y="${y + 12.2}" class="dbold" style="font-size:10.5px;fill:#fff;letter-spacing:1px">SOBRE MÍ ✦ BONUS TRACK ✦ SOBRE MÍ ✦ BONUS TRACK ✦ SOBRE MÍ ✦</text></g>`).join('')}` },
  /* 01 · celeste liso con tipografía serif */
  aqua: { base: '#A8C3DF', tinta: '#1F2430', sinNombre: true, arte: `
    <text x="100" y="72" text-anchor="middle" class="dserif">Trabajo</text>
    <text x="100" y="146" text-anchor="middle" class="dserif" style="font-size:24px;font-style:italic">práctico</text>
    <text x="160" y="112" text-anchor="middle" class="dserif" style="font-size:26px">I</text>
    ${[0, 1, 2].map(i => `<rect x="62" y="${166 + i * 5}" width="${76 - i * 18}" height="1.6" fill="#1F2430" opacity=".45"/>`).join('')}` },
  /* 02 · rosa acuarela con pétalos difusos */
  chicle: { base: '#F7E6E4', tinta: '#8C4B5B', arte: `
    <g filter="url(#f-acuarela)" opacity=".85"><path d="M118,20 C160,10 190,50 170,90 C150,120 120,100 112,70 C106,48 100,28 118,20Z" fill="#F08DA3"/><ellipse cx="40" cy="150" rx="26" ry="18" fill="#F4A9B8"/><path d="M120,95 C140,110 150,140 130,160 C118,150 112,120 120,95Z" fill="#EE7F99"/></g>
    <text x="100" y="58" text-anchor="middle" class="dserif" style="font-size:24px;fill:#fff;font-style:italic">dos</text>` },
  /* 03 · celeste con sombra de mariposa difusa */
  lila: { base: '#DCEAF4', tinta: '#2E4A63', arte: `
    <rect width="200" height="200" fill="url(#g-aqua)" opacity=".7"/>
    <g filter="url(#f-suave)" opacity=".75" transform="translate(56 92) rotate(-18)"><path d="M0,0C-14,-34 -46,-30 -38,-2C-32,14 -10,10 0,0Z" fill="#3E5468"/><path d="M0,0C10,-28 34,-24 28,-2C24,10 8,8 0,0Z" fill="#3E5468"/><path d="M0,0C-6,12 -18,26 -10,30C-2,32 -1,14 0,0Z" fill="#3E5468"/></g>
    <g filter="url(#f-acuarela)" opacity=".5"><ellipse cx="160" cy="70" rx="26" ry="14" fill="#fff"/><ellipse cx="120" cy="170" rx="30" ry="10" fill="#3E5468"/></g>
    <text x="150" y="132" text-anchor="middle" class="dserif" style="font-size:26px;fill:#2E4A63;font-style:italic">tres</text>` },
  /* 04 · plateado espejado con stickers pegados */
  plata: { base: 'url(#g-espejo)', tinta: '#4D4766', sinNombre: true, arte: `
    <rect x="-10" y="70" width="220" height="40" fill="url(#g-arcoiris)" transform="rotate(-24 100 100)"/>
    <text x="150" y="56" class="dbold" style="font-size:26px">4</text>
    <g transform="translate(78 20) rotate(-4)"><rect width="44" height="26" rx="3" fill="#D9DCE3" stroke="#fff" stroke-width="2"/><rect x="5" y="6" width="14" height="10" rx="2" fill="#5B6273"/><circle cx="30" cy="14" r="7" fill="#3A3F4B" stroke="#C9CCD5" stroke-width="2"/></g>
    <g transform="translate(38 74)"><circle r="12" fill="#FFF1A8" stroke="#fff" stroke-width="2"/><circle cx="-4" cy="-3" r="1.6" fill="#2A2540"/><circle cx="4" cy="-3" r="1.6" fill="#2A2540"/><path d="M-5,3Q0,8 5,3" fill="none" stroke="#2A2540" stroke-width="1.6"/></g>
    <path transform="translate(52 150) scale(1.1)" d="${est4(0, 0, 13)}" fill="url(#g-cromo)" stroke="#fff" stroke-width="1.5"/>
    <path transform="translate(156 150)" d="${est4(0, 0, 12)}" fill="none" stroke="#C3C8D4" stroke-width="3"/>
    <path transform="translate(150 104) scale(1.6)" d="M0,3C-6,-4 -12,2 0,11C12,2 6,-4 0,3Z" fill="#FF9FCD" stroke="#fff" stroke-width="1.2"/>
    <g transform="translate(64 162) rotate(-3)"><rect width="74" height="18" fill="rgba(255,210,230,.85)"/><text x="37" y="12.5" text-anchor="middle" class="dbold" style="font-size:8.5px">HERRAMIENTAS</text></g>` },
  /* 05 · rosa pálido con cuadraditos de colores */
  photocard: { base: '#F5E9EE', tinta: '#7A6C80', arte: [[60,24,'#6C74C9'],[40,58,'#5DB25F'],[86,64,'#F07A2E'],[118,74,'#EF85A8'],[146,86,'#3F72C9'],[50,98,'#7BA6D9'],[176,102,'#F07A2E'],[30,140,'#3F72C9'],[72,140,'#EF85A8'],[128,150,'#E7457C'],[162,140,'#F07A2E'],[56,176,'#6C74C9'],[98,172,'#5DB25F'],[150,52,'#5DB25F'],[170,170,'#EF85A8']].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="10" height="10" fill="${c}"/>`).join('') + `<circle cx="100" cy="100" r="99" fill="none" stroke="#3A3440" stroke-width="3"/>` },
  /* 06 · fucsia con rayas y corazón */
  holo: { base: '#E8337F', tinta: '#fff', arte: `
    ${[0, 1, 2, 3, 4, 5, 6].map(i => `<rect x="${-40 + i * 44}" y="-20" width="16" height="260" fill="#F47AAF" transform="rotate(30 100 100)"/>`).join('')}
    <text x="100" y="62" text-anchor="middle" class="dserif" style="font-size:30px;fill:#fff;font-style:italic">fin.</text>
    <path transform="translate(150 120) scale(1.5)" d="M0,3C-6,-4 -12,2 0,11C12,2 6,-4 0,3Z" fill="#fff"/>` }
};
function disco(d) {
  const u = d.id + '-' + Math.random().toString(36).slice(2, 7), p = IMPRESION[d.portada] || IMPRESION.holo;
  const txt = `MULTIMEDIA MIXTAPE ✦ TRACK ${d.numero} ✦ ${M.materia.toUpperCase()} ✦ `;
  return `<span class="disco" aria-hidden="true"><svg class="disco-print" viewBox="0 0 200 200">
    <defs><mask id="m-${u}"><rect width="200" height="200" fill="#fff"/><circle cx="100" cy="100" r="8.5" fill="#000"/></mask>
      <clipPath id="c-${u}"><circle cx="100" cy="100" r="99"/></clipPath>
      <path id="a-${u}" d="M100,100 m-84,0 a84,84 0 1,1 168,0 a84,84 0 1,1 -168,0"/></defs>
    <g mask="url(#m-${u})">
      <circle cx="100" cy="100" r="99.5" fill="${p.base}"/>
      <g clip-path="url(#c-${u})">${p.arte}</g>
      <text class="dt" fill="${p.tinta}"><textPath href="#a-${u}">${esc(txt)}</textPath></text>
      ${p.sinNombre ? '' : `<text class="dn" x="100" y="${d.portada === 'chicle' ? 146 : 146}" text-anchor="middle" fill="${p.tinta}">${esc(d.nombre.toUpperCase())}</text>`}
      <circle cx="100" cy="100" r="24" fill="rgba(255,255,255,.38)" stroke="rgba(255,255,255,.95)" stroke-width=".8"/>
      <circle cx="100" cy="100" r="21.5" fill="none" stroke="rgba(42,37,64,.14)" stroke-width=".6"/>
      <circle cx="100" cy="100" r="16" fill="url(#g-espejo)" stroke="rgba(255,255,255,.95)" stroke-width=".7"/>
      <circle cx="100" cy="100" r="12.2" fill="rgba(255,255,255,.6)" stroke="rgba(42,37,64,.12)" stroke-width=".5"/>
      <circle cx="100" cy="100" r="98.7" fill="none" stroke="rgba(255,255,255,.8)" stroke-width="2.2"/>
      <circle cx="100" cy="100" r="97.2" fill="none" stroke="rgba(42,37,64,.12)" stroke-width=".5"/>
    </g></svg><span class="disco-brillo"></span></span>`;
}
return disco;
})();
