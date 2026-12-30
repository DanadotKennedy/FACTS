/* =========================================================================
   fGOATS placeholder pictures. Simple drawings with fire and smoke on top,
   so a scenario can be played before any photos exist. A real photo listed
   in tactics.js replaces the drawing for that angle and stage.
   FGOATS_SCENES.render(angle, look, base) returns an SVG string.
   ========================================================================= */
(function () {
  'use strict';
  let uid = 0;

  // Same picture every time: a small seeded random.
  function rng(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
  const rect = (x, y, w, h, fill, more) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" ${more || ''}/>`;
  const poly = (pts, fill, more) => `<polygon points="${pts}" fill="${fill}" ${more || ''}/>`;

  // ---- fire, smoke, steam -------------------------------------------------
  function tongue(cx, by, w, h, lean) {
    const l = cx - w / 2, r = cx + w / 2, t = by - h;
    return `M${l} ${by}C${l - w * .15} ${by - h * .45} ${cx - w * .1 + lean} ${by - h * .5} ${cx + lean} ${t}` +
           `C${cx + w * .12 + lean} ${by - h * .55} ${r + w * .2} ${by - h * .4} ${r} ${by}Z`;
  }
  function flames(x, by, w, h, seed) {
    const n = Math.max(3, Math.round(w / 42)), layers = [['#e2410c', 1, 1], ['#fb923c', .72, .72], ['#fde68a', .42, .45]];
    let out = `<ellipse cx="${x + w / 2}" cy="${by - h * .4}" rx="${w * .75}" ry="${h * .9}" fill="#f97316" opacity=".28" filter="url(#BLUR)"/>`;
    layers.forEach(([color, hs, ws], li) => {
      const r = rng(seed || 7);
      let d = '';
      for (let i = 0; i < n; i++) {
        const cx = x + (i + .5) * w / n, k = .6 + r() * .4;
        d += tongue(cx, by, (w / n) * 1.5 * ws, h * k * hs, (r() - .5) * w / n * .6);
      }
      out += `<path class="fl fl${li}" d="${d}" fill="${color}" opacity=".95"/>`;
    });
    return `<g>${out}</g>`;
  }
  // A plume that rises from (x, y) and spreads. dark: black smoke, else steam.
  function plume(x, y, size, height, o) {
    o = o || {};
    const r = rng(o.seed || 11), n = o.n || 16, lean = o.lean || 0;
    const cols = o.steam ? ['#e5e7eb', '#cbd5e1', '#f1f5f9'] : ['#17181b', '#26272b', '#36373c'];
    let c = '';
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1), rad = size * (.45 + t * 1.1) * (.8 + r() * .4);
      c += `<circle cx="${(x + lean * t + (r() - .5) * size * (.5 + t)).toFixed(0)}" cy="${(y - height * t).toFixed(0)}" r="${rad.toFixed(0)}" fill="${cols[i % 3]}" opacity="${((o.op || .85) * (1 - t * .5)).toFixed(2)}"/>`;
    }
    return `<g class="sm" filter="url(#SOFT)">${c}</g>`;
  }
  // Smoke layer hanging from the ceiling of a room. level 1 to 3.
  function ceilingSmoke(level, H, steam) {
    if (!level && !steam) return '';
    const depth = [0, .3, .56, .84][level || 1] * H, r = rng(5);
    const col = steam ? '#aab2bd' : '#0c0c0e', op = steam ? .55 : [0, .72, .88, .95][level];
    let b = '';
    for (let i = 0; i < 11; i++) b += `<ellipse cx="${i * 160}" cy="${depth - 26 + r() * 46}" rx="${120 + r() * 60}" ry="${46 + r() * 30}" fill="${col}" opacity="${op}"/>`;
    return `<g class="sm" filter="url(#SOFT)">${rect(-60, -60, 1720, depth + 40, col, `opacity="${op}"`)}${b}</g>`;
  }

  // ---- outside pieces -----------------------------------------------------
  const sky = () => rect(0, 0, 1600, 900, '#9aa6b2') +
    Array.from({ length: 17 }, (_, i) => `<ellipse cx="${i * 104 - 20}" cy="${330 + (i * 37) % 70}" rx="${95 + (i * 23) % 40}" ry="${210 + (i * 53) % 90}" fill="${i % 2 ? '#4c5f49' : '#57694f'}"/>`).join('');
  const win = (x, y, w, h) => rect(x - 7, y - 7, w + 14, h + 14, '#eef0ec') + rect(x, y, w, h, '#33414f') +
    rect(x + w / 2 - 2, y, 4, h, '#eef0ec') + rect(x, y + h / 2 - 2, w, 4, '#eef0ec');
  const siding = (x, y, w, h) => { let s = rect(x, y, w, h, '#c9a24e'); for (let i = y + 20; i < y + h; i += 20) s += rect(x, i, w, 2, '#ab8740'); return s; };
  const soot = (x, y, w, h) => `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${w * .7}" ry="${h * .75}" fill="#14110f" opacity=".72" filter="url(#SOFT)"/>`;
  const corner = (x, txt, anchor) => `<text x="${x}" y="868" font-size="27" font-weight="700" fill="#fff" opacity=".85" text-anchor="${anchor}" font-family="system-ui,sans-serif">${txt}</text>`;

  const SCENES = {
    // Rear of the house. Seen from behind, D is on the left and B on the right.
    sideC(k) {
      let s = sky() + rect(0, 740, 1600, 160, '#5b7a45');
      s += poly('300,215 420,70 1180,70 1300,215', '#565b61');
      s += siding(350, 210, 900, 350) + rect(350, 560, 900, 200, '#8c8478');
      // solar array over the deck
      s += poly('585,190 640,92 1010,92 1000,190', '#17294a');
      for (let i = 1; i < 6; i++) s += `<line x1="${585 + i * 69}" y1="190" x2="${640 + i * 61.6}" y2="92" stroke="#7f95b8" stroke-width="3"/>`;
      s += `<line x1="612" y1="141" x2="1005" y2="141" stroke="#7f95b8" stroke-width="3"/>`;
      [410, 600, 830, 1080].forEach(x => { s += win(x, 252, 84, 92); });
      s += win(410, 416, 84, 100) + win(660, 400, 170, 156) + win(1080, 416, 84, 100);
      // walkout level
      s += win(420, 615, 90, 80) + rect(673, 593, 184, 167, '#eef0ec') + rect(682, 602, 166, 158, k.burned ? '#0a0a0a' : '#1d232b') + rect(762, 602, 6, 158, '#eef0ec') + win(960, 615, 130, 80);
      if (k.burned) s += soot(670, 545, 210, 110) + soot(950, 560, 150, 90);
      if (k.fire) s += flames(688, 758, 154, 90 + k.fire * 45, 3) + (k.fire > 1 ? flames(962, 696, 126, 60 + k.fire * 30, 9) : '');
      // deck
      [480, 640, 905, 1140].forEach(x => { s += rect(x, 575, 16, 185, '#6d4c31'); });
      s += rect(465, 556, 705, 24, k.burned ? '#2e2119' : '#7f5a3b') + rect(465, 494, 705, 9, '#8a6342');
      for (let x = 470; x < 1170; x += 24) s += rect(x, 500, 5, 58, '#8a6342');
      s += poly('1170,556 1330,760 1296,760 1152,580', '#6d4c31');
      if (k.wall) s += soot(640, 330, 220, 200) + flames(662, 556, 166, 90 + k.wall * 40, 5) + (k.wall > 1 ? flames(600, 214, 330, 50 + k.wall * 22, 13) : '');
      if (k.deck) s += flames(478, 558, [0, 190, 430, 680][k.deck], 70 + k.deck * 32, 21);
      if (k.smoke) s += plume(k.wall ? 770 : 640, k.wall ? 250 : 470, 46 + k.smoke * 24, 560, { n: 12 + k.smoke * 4, lean: 190, op: .45 + k.smoke * .15, steam: k.steam && !k.wall });
      if (k.steam) s += plume(765, 640, 60, 330, { steam: 1, op: .65, lean: 90, n: 12 });
      return s + corner(150, '◂ Side D', 'start') + corner(1450, 'Side B ▸', 'end');
    },

    // Downhill side. Street is to the right, the back of the house is left.
    sideB(k) {
      let s = sky() + poly('0,770 420,760 1180,600 1600,585 1600,900 0,900', '#5b7a45');
      s += poly('420,215 740,60 1060,215', '#565b61') + siding(450, 210, 580, 390) + poly('450,560 1030,560 1030,640 450,756', '#8c8478');
      s += rect(1030, 420, 150, 14, '#565b61') + rect(1164, 430, 12, 172, '#eef0ec');
      s += win(560, 260, 84, 92) + win(830, 260, 84, 92) + win(560, 420, 84, 92) + win(830, 420, 84, 92) + win(530, 610, 96, 66);
      s += rect(230, 556, 225, 22, '#7f5a3b') + rect(230, 494, 225, 8, '#8a6342') + rect(240, 575, 14, 190, '#6d4c31');
      for (let x = 234; x < 450; x += 22) s += rect(x, 500, 5, 58, '#8a6342');
      if (k.steam && !k.fire) s += soot(400, 540, 100, 190);
      if (k.fire) s += flames(340, 762, 112, 100 + k.fire * 45, 3) + (k.fire > 1 ? flames(534, 676, 88, 40 + k.fire * 20, 8) : '');
      if (k.deck) s += flames(238, 556, 70 * k.deck, 60 + k.deck * 30, 21);
      if (k.wall) s += flames(424, 510, 50, 190, 5) + flames(425, 218, 100, 90, 13);
      if (k.smoke) s += plume(350, k.wall ? 330 : 520, 44 + k.smoke * 22, 620, { n: 12 + k.smoke * 4, lean: 170, op: .45 + k.smoke * .15, steam: k.steam && !k.wall });
      if (k.steam) s += plume(400, 650, 55, 320, { steam: 1, op: .6, n: 10 });
      return s + corner(150, '◂ Side C (back)', 'start') + corner(1450, 'Side A (street) ▸', 'end');
    },

    // Garage side. Street is to the left, the back of the house is right.
    sideD(k) {
      let s = sky();
      if (k.smoke) s += plume(1230, 480, 60 + k.smoke * 32, 520, { n: 14 + k.smoke * 3, lean: -160, op: .45 + k.smoke * .15, steam: k.steam });
      s += poly('0,640 900,650 1600,760 1600,900 0,900', '#5b7a45');
      s += poly('700,205 940,60 1180,205', '#565b61') + siding(720, 200, 440, 470);
      s += poly('330,400 570,250 860,400', '#4d5257') + rect(360, 398, 480, 262, '#8f8069');
      for (let y = 410, n = 0; y < 650; y += 32, n++) for (let x = 364 + (n % 2) * 26; x < 820; x += 54) s += rect(x, y, 48, 26, (x + y) % 3 ? '#a2937a' : '#7d705c', 'rx="6"');
      s += win(520, 460, 110, 100) + win(880, 260, 84, 92) + win(1030, 420, 84, 92);
      // meter, inverter, disconnect
      s += rect(882, 505, 46, 66, '#b9c0c7') + `<circle cx="905" cy="530" r="17" fill="#e8edf1" stroke="#59636d" stroke-width="4"/>` + rect(902, 571, 6, 92, '#7d8790') +
        rect(942, 498, 58, 82, '#dfe4e8') + rect(950, 508, 42, 14, '#c62828') + rect(928, 535, 14, 6, '#7d8790');
      s += rect(1160, 556, 190, 22, '#7f5a3b') + rect(1160, 494, 190, 8, '#8a6342') + rect(1332, 575, 14, 160, '#6d4c31');
      return s + corner(150, '◂ Side A (street)', 'start') + corner(1450, 'Side C (back) ▸', 'end');
    },

    // Standing on the porch, looking in. Stairs down are on the left.
    door(k) {
      let s = rect(0, 0, 1600, 900, '#c9a24e');
      for (let y = 22; y < 900; y += 26) s += rect(0, y, 1600, 3, '#ab8740');
      s += rect(440, 40, 720, 860, '#eef0ec') + rect(480, 80, 640, 820, '#8c8172');
      s += poly('480,900 640,620 960,620 1120,900', '#6e4f34') + rect(640, 240, 320, 380, '#a89c8a') + poly('480,80 640,240 960,240 1120,80', '#b7ad9d');
      s += rect(850, 390, 84, 230, '#5c4a39') + rect(700, 330, 90, 70, '#70808c');
      // opening to the basement stairs
      s += poly('505,250 610,320 610,660 505,850', '#15120f') + `<text x="556" y="235" font-size="21" text-anchor="middle" fill="#2c261f" font-weight="700" font-family="system-ui,sans-serif">Stairs down</text>`;
      if (k.fire) s += `<g clip-path="url(#DOOR)">${flames(505, 830, 110, 170 + k.fire * 110, 4)}</g>`;
      s += `<g clip-path="url(#DOOR)">${ceilingSmoke(k.smoke, 900, k.steam)}</g>`;
      if (k.fire) s += `<g clip-path="url(#DOOR)"><ellipse cx="540" cy="600" rx="${60 + k.fire * 45}" ry="${120 + k.fire * 70}" fill="#ea580c" opacity=".5" filter="url(#BLUR)"/></g>`;
      s += poly('1120,80 1330,30 1330,900 1120,900', '#6b2f2a') + `<circle cx="1300" cy="500" r="13" fill="#d8b45a"/>`;
      if (k.smoke > 2) s += plume(800, 150, 130, 260, { n: 12, op: .8 });
      return s;
    },

    // Basement hall, fire room through the doorway on the right.
    adjacent(k) {
      let s = rect(0, 0, 1600, 900, '#9b9284') + poly('0,900 330,650 1270,650 1600,900', '#75685a') + rect(330, 170, 940, 480, '#aaa193') + poly('0,0 330,170 1270,170 1600,0', '#c3bcb0');
      s += rect(836, 258, 228, 392, '#ece8df') + rect(850, 272, 200, 378, k.fire ? '#7c2d12' : '#24201d');
      if (k.fire) s += `<ellipse cx="950" cy="520" rx="380" ry="330" fill="#f97316" opacity="${.12 + k.fire * .08}" filter="url(#BLUR)"/>` + flames(858, 648, 184, 120 + k.fire * 75, 6);
      // stairs up on the left
      for (let i = 0; i < 8; i++) s += rect(60 + i * 26, 800 - i * 52, 200 - i * 14, 14, '#5c4431') + rect(60 + i * 26, 814 - i * 52, 200 - i * 14, 38, '#7a5d43');
      s += `<text x="170" y="872" font-size="25" text-anchor="middle" fill="#fff" font-weight="700" font-family="system-ui,sans-serif">Stairs up</text>`;
      s += rect(430, 480, 190, 170, '#5a4635') + rect(440, 492, 170, 60, '#69533f') + rect(1130, 330, 90, 120, '#6a7a86');
      if (k.fire > 1) s += flames(842, 300, 220, 80 + k.fire * 14, 17);
      s += ceilingSmoke(k.smoke, 900, k.steam);
      // glow you can still make out through the smoke
      if (k.fire > 1) s += `<ellipse cx="950" cy="${k.fire > 2 ? 420 : 540}" rx="${k.fire * 90}" ry="${k.fire * 75}" fill="#ea580c" opacity=".5" filter="url(#BLUR)"/>`;
      return s;
    },

    // Fire room. Walkout door to Side C on the back wall.
    fireRoom(k) {
      const wall = k.burned ? '#3b342e' : '#b3a998';
      let s = rect(0, 0, 1600, 900, k.burned ? '#2c2723' : '#9b9284') + poly('0,900 280,640 1320,640 1600,900', k.burned ? '#221d19' : '#7c6b58') + rect(280, 150, 1040, 490, wall) + poly('0,0 280,150 1320,150 1600,0', k.burned ? '#1b1816' : '#c9c2b6');
      s += rect(884, 232, 312, 408, '#ece8df') + rect(898, 246, 284, 394, '#93a79c') + rect(1034, 246, 12, 394, '#ece8df') + rect(898, 520, 284, 120, '#5b7a45');
      s += rect(410, 270, 250, 146, '#101418') + rect(400, 560, 270, 80, '#4b3a2c');
      const sofa = k.burned ? '#161311' : '#556b7d';
      s += rect(300, 650, 470, 80, sofa, 'rx="18"') + rect(280, 700, 510, 100, sofa, 'rx="20"');
      if (k.burned) s += soot(380, 230, 460, 260) + soot(330, 640, 420, 130);
      if (k.fire) s += `<ellipse cx="620" cy="560" rx="620" ry="420" fill="#f97316" opacity=".25" filter="url(#BLUR)"/>` + flames(290, 760, k.fire > 2 ? 900 : 470, 190 + k.fire * 90, 6);
      return s + ceilingSmoke(k.fire > 2 ? 2 : k.smoke, 900, k.steam) + (k.fire > 2 ? flames(120, 330, 1360, 150, 31) : '');
    },

    // Real photo with drawn smoke and fire on top (Side A).
    photo(k) {
      let s = '';
      if (k.more) s += plume(330, 640, 70 + k.more * 32, 700, { n: 20, lean: 120, op: .85 }) + flames(262, 745, 96, 110 + k.more * 90, 3);
      if (k.more > 1) s += plume(560, 470, 90, 520, { n: 16, lean: 160, op: .8, seed: 23 }) + flames(380, 480, 190, 90, 8);
      if (k.door) s += plume(800, 640, 62, 420, { n: 15, lean: -40, op: .85, seed: 31 });
      if (k.steam) s += plume(320, 700, 105, 760, { steam: 1, n: 24, lean: -120, op: .95 });
      return s;
    }
  };

  function defs(id) {
    return `<defs><filter id="${id}s" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="13"/></filter>` +
      `<filter id="${id}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="34"/></filter>` +
      `<clipPath id="${id}d"><rect x="480" y="80" width="640" height="820"/></clipPath></defs>`;
  }

  window.FGOATS_SCENES = {
    // photoUrl: a finished photo for this angle and stage (no drawing at all)
    render(angle, look, base, photoUrl) {
      const id = 'fg' + (++uid), size = angle.scene === 'photo' ? angle.size : [1600, 900];
      const box = `viewBox="0 0 ${size[0]} ${size[1]}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${angle.label}"`;
      const image = u => `<image href="${encodeURI(u)}" width="${size[0]}" height="${size[1]}" preserveAspectRatio="xMidYMid slice"/>`;
      if (photoUrl) return `<svg ${box}>${image(photoUrl)}</svg>`;
      const draw = SCENES[angle.scene];
      const body = (angle.scene === 'photo' ? image(base + angle.base) : '') + (draw ? draw(look || {}) : rect(0, 0, 1600, 900, '#26344d'));
      return `<svg ${box}>${defs(id)}${body.replace(/#SOFT/g, '#' + id + 's').replace(/#BLUR/g, '#' + id + 'b').replace(/#DOOR/g, '#' + id + 'd')}</svg>`;
    }
  };
})();
