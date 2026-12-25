// THE LIVING MAP. Built once, then updateMap() changes it to match the state of the game.
// Outline: Natural Earth, public domain.
const LAND = 'M22 126L29 123L31 116L46 116L47 113L50 115L55 110L59 111L66 106L65 101L73 98L73 95L89 90L97 83L107 81L116 73L125 73L129 67L137 74L139 70L143 70L144 75L147 76L174 78L176 90L182 96L202 100L217 97L223 101L238 101L244 107L247 106L253 100L265 95L269 79L263 75L258 63L261 51L263 47L268 45L271 38L278 35L284 24L296 31L303 32L308 37L322 38L342 47L347 46L360 50L364 77L377 86L384 87L392 92L406 92L434 81L449 83L457 87L468 86L481 98L497 99L497 108L513 121L528 120L563 127L578 120L605 113L612 114L618 111L621 104L627 99L646 88L658 89L674 101L681 101L691 97L696 98L704 103L684 146L683 158L677 162L677 168L685 177L693 171L700 172L710 172L721 178L731 166L739 165L749 168L751 173L761 178L766 187L776 196L780 206L779 212L775 215L763 214L755 209L752 212L742 211L733 214L729 218L722 215L719 223L708 222L701 226L696 232L693 245L675 256L654 257L651 263L631 279L607 273L603 268L591 268L584 276L579 292L592 311L592 315L570 328L556 347L530 359L500 359L473 363L448 374L427 388L425 386L416 386L416 378L397 383L382 374L356 367L350 358L345 355L312 351L297 354L244 347L224 349L222 342L212 330L204 306L199 303L200 295L193 296L185 293L173 282L165 280L156 272L111 268L100 263L94 263L89 250L97 234L95 224L98 216L94 203L90 201L86 194L81 178L72 170L69 173L67 172L61 165L52 167L42 161L38 153L26 147L27 141L20 136L23 133Z';
// Where each project stands on the map: [x, y, size] for the first and the second one.
const PLACES = {
  cashmere: [[274, 184, 97], [196, 214, 84]],
  copper: [[364, 261, 100], [302, 271, 79]],
  meat: [[608, 152, 92], [682, 161, 77]],
  wind: [[536, 182, 105], [108, 170, 90]],
  solar: [[440, 196, 80], [520, 255, 64]],
  pasture: [[372, 196, 72], [585, 104, 62]],
  schools: [[499, 90, 84], [330, 106, 74]],
  tourism: [[230, 81, 79], [157, 102, 72]],
};
const goat = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0h8v5H6V3H2v2H0z" fill="#fff"/><path d="M7-2l4 1-1 3H7z" fill="#5c4a36"/></g>`;
const ger = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 12V6q0-2 2-3l6-3 6 3q2 1 2 3v6z" fill="#fff"/><path d="M8 0l6 3q2 1 2 3v6h-5z" fill="#d8d0c2"/><path class="wrap" d="M-1 6.500q9-3 18 0V12H-1z"/><path d="M6 6h4v6H6z" fill="#b4511e"/></g>`;
const puff = (x, y, d) => `<g class="puff" style="animation-delay:${d}s"><circle cx="${x}" cy="${y}" r="5"/><circle cx="${x + 5}" cy="${y - 6}" r="6.500"/><circle cx="${x + 1}" cy="${y - 14}" r="8"/></g>`;
const tower = (x, y, w, h, c, c2) => {
  let win = '';
  for (let i = 0; i < Math.floor((h - 6) / 9); i++) for (let j = 0; j < Math.floor((w - 3) / 7); j++) win += `<rect class="win" x="${x + 3.5 + j * 7}" y="${y - h + 5 + i * 9}" width="3.600" height="4.600"/>`;
  return `<g class="tower"><path d="M${x} ${y}v-${h}h${w}v${h}z" fill="${c}"/><path d="M${x + w * 0.72} ${y}v-${h}h${w * 0.28}v${h}z" fill="${c2}"/>${win}</g>`;
};
function mapSvg() {
  const spots = Object.entries(PLACES).map(([id, list]) => list.map(([x, y, s], i) =>
    `<g class="spot off" id="spot-${id}-${i + 1}" transform="translate(${x} ${y})"><ellipse cx="${s / 2}" cy="${s * 0.9}" rx="${s * 0.5}" ry="${s * 0.09}" fill="#14222b" opacity=".22"/><g class="pop"><svg class="done" width="${s}" height="${s}" viewBox="0 0 60 60" overflow="visible">${ART[id]}</svg><svg class="site" width="${s}" height="${s}" viewBox="0 0 60 60"><path d="M10 54V24h36v30M10 34h36M10 44h36M22 24v30M34 24v30" stroke="#7a5b3a" stroke-width="2.600" fill="none"/><path d="M40 24V6h16M40 6l-10 6M54 6v9" stroke="#f2a33a" stroke-width="3" fill="none"/><path d="M50 15h8v6h-8z" fill="#b4511e"/></svg></g></g>`).join('')).join('');
  const train = (cls) => `<g class="${cls}"><path d="M-17-5h13v8h-13zM-2-5h13v8H-2z" fill="#b4511e"/><path d="M13-5h9l6 5v3H13z" fill="#1f5f8f"/><path d="M-17-5h13v2h-13zM-2-5h13v2H-2z" fill="#8f3c12"/></g>`;
  return `<svg id="map" viewBox="0 0 800 410" role="img"><defs>
<clipPath id="land"><path d="${LAND}"/></clipPath>
<linearGradient id="gobi" x1="0" y1="0" x2="0" y2="1"><stop offset=".5" stop-color="#e3b36a" stop-opacity="0"/><stop offset=".85" stop-color="#e3b36a" stop-opacity=".95"/></linearGradient></defs>
<path d="${LAND}" transform="translate(0 11)" fill="#0f3e63" opacity=".55"/>
<path class="grassland" d="${LAND}"/>
<g clip-path="url(#land)">
<path d="${LAND}" fill="url(#gobi)"/>
<path class="forest" d="M200 0h330v110q-40 22-80 8t-90 14-100-6-60-10z"/>
<g class="hills" opacity=".5"><path d="M330 175q40-26 84 0t70 26-70 14-84-10zM560 130q50-26 100-4t70 18-90 18-80-8z" fill="#fff" opacity=".22"/></g>
<path d="M18 176l34-56 20 30 22-38 30 52 24-34 40 66 28-30 40 58 30-16 44 44-30 8-60-26-60-6-70-10z" fill="#71809a"/>
<path d="M52 120l20 30-10 26-22-4zM94 112l30 52-14 18-20-14zM148 130l40 66-20 4-26-24zM216 166l40 58-24 2z" fill="#5a6780"/>
<path d="M52 120l12 18-9-3-5 6-9-3zM94 112l14 24-10-4-5 7-9-10zM148 130l14 23-9-3-6 6-9-13z" fill="#fff"/>
<path d="M314 50q8-10 14 2t2 34-10 8-6-20z" fill="#3a8fc4"/><path d="M326 58q6 14 2 30-5 7-9 2 6-14 7-32z" fill="#2b78ab"/>
</g>
<path class="stitch" d="${LAND}"/>
<g class="oldrail"><path id="r0" d="M456 92Q440 120 462 172T548 278L589 312"/></g>
<g class="newrail" id="rail-1"><path class="bed" id="r1" d="M492 345Q560 330 590 262T706 218"/><path class="ties" d="M492 345Q560 330 590 262T706 218"/></g>
<g class="newrail" id="rail-2"><path class="bed" id="r2" d="M452 176Q370 206 290 184T130 176"/><path class="ties" d="M452 176Q370 206 290 184T130 176"/></g>
<g class="trains">${train('t0')}${train('t1')}${train('t2')}</g>
<g id="mine"><ellipse cx="474" cy="341" rx="42" ry="16" fill="#b8683a"/><ellipse cx="474" cy="343" rx="33" ry="12" fill="#97502a"/><ellipse cx="474" cy="345" rx="23" ry="8" fill="#74391b"/><ellipse cx="474" cy="347" rx="12" ry="4" fill="#4f2410"/><g class="truck"><path d="M494 332h11v6h-11z" fill="#f2c14e"/><path d="M505 334h5v4h-5z" fill="#2c3a42"/><circle cx="497" cy="339" r="2" fill="#2c3a42"/><circle cx="507" cy="339" r="2" fill="#2c3a42"/></g></g>
<g id="goats">${[[268, 288], [250, 276], [288, 280], [232, 292], [212, 300], [196, 212], [184, 224], [340, 262], [358, 250], [330, 246], [232, 306], [262, 304]].map((p) => goat(...p)).join('')}</g>
<g id="city">${tower(428, 178, 17, 34, '#e8e2d6', '#c2b9a7')}${tower(447, 180, 18, 52, '#5d7f96', '#42606f')}${tower(467, 182, 21, 40, '#f3f1ec', '#cfc7b8')}${tower(490, 181, 17, 60, '#38566a', '#28414f')}${tower(509, 180, 15, 30, '#d98c55', '#b4683a')}
<g class="extra e1">${tower(414, 180, 14, 46, '#7f9cad', '#5d7f96')}</g><g class="extra e2">${tower(525, 181, 18, 50, '#f3f1ec', '#cfc7b8')}</g></g>
<g id="homes">${ger(392, 180)}${ger(412, 190)}${ger(434, 186)}${ger(456, 192)}${ger(500, 190)}${ger(480, 188)}</g>
<g id="smoke">${puff(400, 176, 0)}${puff(442, 182, 0.7)}${puff(464, 188, 1.3)}${puff(508, 186, 0.4)}${puff(420, 186, 1.8)}</g>
${spots}
<g id="smog"><path d="M352 160q-6-34 34-34 12-26 48-18 26-24 58-4 40-8 48 22 34 6 24 36-10 26-52 20-22 18-54 8-34 14-62-4-38 6-44-26z"/><path d="M382 176q6-22 40-18 22-16 48-4 34-10 50 12 22 6 12 20-44 16-88 10-52 6-62-20z"/></g>
</svg>`;
}
const mix = (a, b, t) => 'rgb(' + a.map((v, i) => Math.round(v + (b[i] - v) * t)).join(' ') + ')';
function updateMap(s, engine) {
  const root = document.getElementById('map'), $ = (q) => root.querySelector(q);
  const g = Math.max(0, Math.min(1, (s.m.grass - 15) / 65)), dirty = Math.max(0, Math.min(1, (75 - s.m.air) / 65));
  $('.grassland').style.fill = g < 0.5 ? mix([176, 122, 70], [186, 176, 92], g * 2) : mix([186, 176, 92], [96, 168, 72], g * 2 - 1);
  $('.forest').style.fill = mix([150, 112, 66], [44, 120, 72], g);
  $('#smog').style.opacity = dirty * 0.82;
  $('#smoke').style.opacity = dirty > 0.12 ? 0.35 + dirty * 0.65 : 0;
  const built = (id, n) => (s.level[id] || 0) >= n ? 'on' : engine.total(s, id) >= n ? 'site-on' : 'off';
  for (const id in PLACES) for (const n of [1, 2]) document.getElementById(`spot-${id}-${n}`).setAttribute('class', 'spot ' + built(id, n));
  for (const n of [1, 2]) document.getElementById('rail-' + n).setAttribute('class', 'newrail ' + built('rail', n));
  for (const n of [1, 2]) $('.t' + n).style.display = built('rail', n) === 'on' ? '' : 'none';
  // Insulated homes wear a green coat: half of them, then all of them.
  root.querySelectorAll('#homes .wrap').forEach((x, i) => { x.style.display = i % 2 < (s.level.insulation || 0) ? '' : 'none'; });
  const wins = root.querySelectorAll('.win'), lit = Math.min(1, Math.log(s.m.income / 5000) / 2);
  wins.forEach((w, i) => w.classList.toggle('lit', ((i * 37) % 100) / 100 < lit));
  root.classList.toggle('e1', s.m.income > 12000);
  root.classList.toggle('e2', s.m.income > 20000);
  const goats = 4 + (s.level.cashmere || 0) * 4;
  [...document.getElementById('goats').children].forEach((x, i) => { x.style.display = i < goats ? '' : 'none'; });
}
