// Cold battery: a phone dies in the cold because the lithium ions inside crawl; tucked in an inside pocket it warms up and comes back.
// Load after stick.js. Use as <stick-scene scene="cold-battery" play="view"></stick-scene>.
(function () {
  const SC = (window.SCENES = window.SCENES || {});
  const R = window.RIG;
  const { C, E, P, mix, fig, inkFill, rr, ln, text, seg, breathe, pulse, lp, sparks, tickBadge, bubble, lerp, clamp, hash, circle } = R;

  const DUR = 10;
  const FX = 88, SX = -1;                    // the figure stands on the right, facing the battery
  const CARD = { x: -172, y: -172, w: 140, h: 112 };
  const PLATE_L = CARD.x + 18, PLATE_R = CARD.x + CARD.w - 28;
  const ION_ROWS = 6;
  const ICY = '#bcd8e6', ICE_INK = '#3d7a8c';
  const POCKET = { x: FX - 2, y: -60, w: 30, h: 16 };

  // Speed of the ions over the action: normal, crawling in the cold, back up once warm.
  const speedAt = (T) => 1 - 0.9 * E.soft(R.seg(T, 0.8, 3.0)) + 0.9 * E.soft(R.seg(T, 5.6, 7.2));

  const hexMix = (a, b, k) => {
    const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16);
    const ch = (s) => Math.round(lerp((pa >> s) & 255, (pb >> s) & 255, k));
    return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
  };

  function snow(g, t, k) {
    if (k <= 0.01) return;
    g.save();
    for (let i = 0; i < 16; i++) {
      const sp = 14 + hash(i + 3) * 12;
      const x = -185 + hash(i + 11) * 370 + Math.sin(t * 0.9 + i) * 5;
      const y = -190 + ((t * sp + hash(i) * 200) % 215);
      g.globalAlpha = k * 0.9 * clamp((y + 190) / 20, 0, 1);
      for (let a = 0; a < 3; a++) {
        const an = (a * Math.PI) / 3 + t * 0.3;
        ln(g, x - Math.cos(an) * 2.6, y - Math.sin(an) * 2.6, x + Math.cos(an) * 2.6, y + Math.sin(an) * 2.6, 1.1, ICE_INK);
      }
    }
    g.restore();
  }

  function battery(g, S, ph, v, cold) {
    rr(g, CARD.x, CARD.y, CARD.w, CARD.h, 7);
    inkFill(g, C.paper, 1.7);
    text(g, 'inside your battery', CARD.x + CARD.w / 2, CARD.y + 15, 8.5, C.umber, 'center');
    // electrodes
    for (const [px, fill] of [[PLATE_L, '#d9d9d9'], [PLATE_R, C.butterSoft]]) {
      rr(g, px, CARD.y + 28, 10, 54, 3);
      inkFill(g, fill, 1.5);
    }
    // ions shuttle from one plate to the other
    const x0 = PLATE_L + 18, x1 = PLATE_R - 8;
    const fill = hexMix(C.butter, ICY, clamp((1 - v) / 0.8, 0, 1) * 0.95);
    for (let i = 0; i < ION_ROWS; i++) {
      const p = 0.5 - 0.5 * Math.cos(Math.PI * 2 * (ph + i * 0.17));
      const x = lerp(x0, x1, p);
      const y = CARD.y + 38 + i * 8.6;
      circle(g, x, y, 3.4);
      inkFill(g, fill, 1.3);
    }
    // power meter
    text(g, 'power', CARD.x + 12, CARD.y + 99, 8.5, C.umber, 'left');
    const bx = CARD.x + 48, bw = 80;
    rr(g, bx, CARD.y + 91, bw, 11, 4);
    inkFill(g, C.paper, 1.4);
    const lvl = clamp(v, 0.04, 1) * 0.92;
    g.save();
    rr(g, bx + 1.5, CARD.y + 92.5, Math.max(6, (bw - 3) * lvl), 8, 3);
    inkFill(g, v < 0.35 ? ICY : '#dafbe1', 0);
    g.restore();
  }

  function phone(g, cx, cy, bright, pct) {
    const w = 26, h = 34;
    rr(g, cx - w / 2, cy - h / 2, w, h, 3.5);
    inkFill(g, C.paper, 1.7);
    rr(g, cx - w / 2 + 2, cy - h / 2 + 3, w - 4, h - 6, 2);
    g.save();
    inkFill(g, hexMix('#141414', '#ffffff', bright), 0);
    g.restore();
    if (bright > 0.5) text(g, pct, cx, cy + 3, 8.5, C.ink, 'center');
  }

  function pocket(g, warm, cold) {
    rr(g, POCKET.x - POCKET.w / 2, POCKET.y - POCKET.h / 2, POCKET.w, POCKET.h, 4);
    inkFill(g, hexMix(hexMix(C.butterSoft, ICY, clamp(cold, 0, 1)), C.butter, clamp(warm, 0, 1)), 1.5);
    ln(g, POCKET.x - POCKET.w / 2 + 3, POCKET.y - POCKET.h / 2 + 3.5, POCKET.x + POCKET.w / 2 - 3, POCKET.y - POCKET.h / 2 + 3.5, 1, C.umber);
  }

  function heat(g, t, k) {
    if (k <= 0.01) return;
    g.save();
    for (let i = 0; i < 3; i++) {
      const x = POCKET.x - 20 + i * 7;
      const u = (t * 0.7 + i * 0.33) % 1;
      g.globalAlpha = Math.sin(Math.PI * u) * k;
      g.strokeStyle = C.amber;
      g.lineWidth = 1.5;
      g.lineCap = 'round';
      g.beginPath();
      for (let j = 0; j <= 8; j++) {
        const yy = POCKET.y - 10 - u * 6 - j * 2.4;
        const xx = x + Math.sin(j * 0.9 + t * 5 + i) * 2.2;
        if (j) g.lineTo(xx, yy); else g.moveTo(xx, yy);
      }
      g.stroke();
    }
    g.restore();
  }

  SC['cold-battery'] = {
    dur: DUR,
    width: 380,
    label: 'A phone is cold, so the lithium ions in its battery slow down and the phone dies. Tucked into an inside pocket it warms up, the ions speed up again and the phone comes back on.',
    draw(g, S) {
      const T = S.on ? S.u * this.dur : -1;
      const t = S.t;
      const st = S.st;

      // ion phase: keeps running forward, and stays continuous across a slow-down
      if (S.on && st.n !== S.n) {
        st.n = S.n;
        st.base = st.last || 0;
      }
      let deficit = st.last || 0;
      let v = 1;
      if (T >= 0) {
        let d = 0;
        const step = 1 / 40;
        for (let s = 0; s < T; s += step) d += (1 - speedAt(s)) * Math.min(step, T - s);
        deficit = (st.base || 0) + d;
        st.last = deficit;
        v = speedAt(T);
      }
      const ph = t * 0.5 - deficit * 0.5;

      const HOLD = P({ hF: [31, -76], hB: [-2, -56], head: [6, -114], chest: [2, -90] });
      let pose = breathe(HOLD, t);
      const pk = lp([POCKET.x - 15, POCKET.y - 2], FX, 0, SX);
      const TUCK = P({ hF: pk, hB: [-2, -56], head: [8, -112], chest: [3, -89] });
      const REST = P({ hF: [12, -60], hB: [-4, -52], head: [4, -115] });

      let cold = 0, warm = 0, k = 0, bright = 1, tickK = 0, fade = 1;
      if (T < 0) {
        // idle: a quick look down at the screen now and then
        pose = mix(pose, P({ hF: [31, -76], hB: [-2, -56], head: [9, -110], chest: [3, -89] }), pulse(t, 5.5, 2.2, 1.8));
      } else {
        fade = 1 - seg(T, DUR - 0.6, DUR);
        cold = seg(T, 0.3, 1.4) * (1 - E.soft(seg(T, 4.6, 6.0)));
        warm = E.soft(seg(T, 5.0, 6.2)) * (1 - E.soft(seg(T, 7.0, 7.6)));
        const a = E.soft(seg(T, 4.1, 4.9)) * (1 - E.soft(seg(T, 5.0, 5.5)));
        const b = E.soft(seg(T, 5.1, 5.6)) * (1 - E.soft(seg(T, 6.7, 7.2)));
        const c = E.soft(seg(T, 6.7, 7.2)) * (1 - E.soft(seg(T, 7.5, 8.0)));
        pose = mix(pose, TUCK, a);
        pose = mix(pose, REST, b);
        pose = mix(pose, TUCK, c);
        k = E.soft(seg(T, 4.3, 5.0)) * (1 - E.soft(seg(T, 7.0, 7.7)));
        const flick = 0.5 + 0.5 * Math.sin(T * 70);
        bright = T < 2.8 ? 1 : T < 3.1 ? flick : T < 7.6 ? 0 : E.soft(seg(T, 7.6, 7.9));
        tickK = seg(T, 7.9, 8.3) * fade;
      }
      // shiver
      if (cold > 0) {
        const sh = Math.sin(t * 42) * 0.9 * cold * (1 - seg(T, 4.2, 4.6));
        pose = Object.assign({}, pose, { head: [pose.head[0] + sh, pose.head[1]], hF: [pose.hF[0], pose.hF[1] + sh * 0.6] });
      }
      pose = R.legs(pose, 0, 0, { arms: false });

      snow(g, t, cold);
      battery(g, S, ph, v, cold);

      let phoneAt = [0, 0];
      const J = fig(g, pose, FX, 0, {
        sx: SX,
        wave: S.wave,
        wt: S.wt,
        held: (gg, JJ) => R.held(gg, JJ, (hand) => {
          const inHand = [hand[0] - 2 * SX * -1 * 0 - 1, hand[1] - 10];
          const inside = [POCKET.x, POCKET.y + 4];
          const kk = E.soft(k);
          phoneAt = [lerp(inHand[0], inside[0], kk), lerp(inHand[1], inside[1], kk)];
          phone(gg, phoneAt[0], phoneAt[1], bright, '40%');
          pocket(gg, warm, cold);
        }),
      });
      heat(g, t, warm);
      sparks(g, POCKET.x - 4, POCKET.y - 16, seg(T, 7.7, 8.4), 14, 6, C.amber);
      tickBadge(g, phoneAt[0] + 12, phoneAt[1] - 18, tickK);
      bubble(g, 112, -128, 'brr…', seg(T, 1.0, 1.2) * (1 - seg(T, 2.4, 2.6)), { tail: -27, size: 8.5 });
      bubble(g, 112, -128, 'dead?!', seg(T, 3.2, 3.4) * (1 - seg(T, 4.0, 4.2)), { tail: -27, size: 8.5 });
      bubble(g, 112, -128, 'phew', seg(T, 8.2, 8.4) * (1 - seg(T, 9.0, 9.2)), { tail: -27, size: 8.5 });
    },
  };
})();
