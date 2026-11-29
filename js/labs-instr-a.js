// Labs for the Instrumentation and control tree (measurement part A): fibre coupling tolerances and the optical spectrum analyzer.
(function () {
  // minimal complex arithmetic, numbers as [re, im]
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cabs = (a) => Math.hypot(a[0], a[1]);
  const db = (x) => 10 * Math.log10(x);
  const line = (g, pts, color, width, dash) => {
    g.strokeStyle = color; g.lineWidth = width || 2; g.setLineDash(dash || []); g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke(); g.setLineDash([]);
  };

  LABS.push({
    id: "instr-fibre-tol",
    title: "Fibre-to-fibre coupling tolerances",
    module: "lab-fibre",
    desc: "Two identical Gaussian modes of waist w (MFD = 2w) face each other with a lateral offset d, a tilt θ and an end gap z filled with a medium of index n. The coupling efficiency is the exact paraxial overlap integral of the received mode with the launched mode after it has diffracted across the gap, so the three errors interact. Each panel sweeps one error with the other two held at their slider values (solid) and also shows that error alone from the chapter's single-factor formula (dashed). Fresnel reflection at the faces is not included.",
    render(el) {
      const cv = canvas(el, 250);
      const out = readout(el);
      const v = sliders(el, [
        { k: "w", label: "Mode waist w (half the MFD)", v: 5.2, min: 1, max: 12, step: 0.05, unit: "µm" },
        { k: "lam", label: "Wavelength", v: 1550, min: 1260, max: 1650, step: 5, unit: "nm" },
        { k: "d", label: "Lateral offset d", v: 0, min: 0, max: 8, step: 0.05, unit: "µm" },
        { k: "tilt", label: "Tilt θ", v: 0, min: 0, max: 15, step: 0.05, unit: "°" },
        { k: "gap", label: "End gap z", v: 0, min: 0, max: 300, step: 1, unit: "µm" },
        { k: "n", label: "Index of the gap medium", v: 1, min: 1, max: 1.5, step: 0.01, fmt: (x) => fmt(x, 2) },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      // overlap of one transverse axis: launched mode diffracted by z, received mode offset by d and tilted by th (rad)
      function eta1(w, k, d, th, z) {
        const zR = (k * w * w) / 2, q = [z, zR], q0 = [0, zR];
        const A = cadd(cdiv([0, k], cmul([2, 0], q)), [1 / (w * w), 0]);
        const B = [(2 * d) / (w * w), k * th];
        const E = cdiv(cmul(B, B), cmul([4, 0], A))[0] - (d * d) / (w * w);
        const I2 = cabs(cdiv(q0, q)) * (Math.PI / cabs(A)) * Math.exp(2 * E);
        return I2 / ((Math.PI * w * w) / 2);
      }
      function draw() {
        const w = v.w, lam = v.lam / 1000, n = v.n, k = (2 * Math.PI * n) / lam; // µm units
        const th = (v.tilt * Math.PI) / 180, zR = (Math.PI * n * w * w) / lam;
        const eta = (d, t, z) => eta1(w, k, d, t, z) * eta1(w, k, 0, 0, z);
        const etaTot = eta(v.d, th, v.gap);
        const eD = Math.exp(-(v.d * v.d) / (w * w)), eT = Math.exp(-(((Math.PI * n * w * th) / lam) ** 2)), eZ = 1 / (1 + (v.gap / (2 * zR)) ** 2);
        const lossDb = -db(etaTot), prodDb = -db(eD * eT * eZ);
        const c1 = Math.log(10 ** 0.1); // ln(1.259) = 0.2303
        const d1 = w * Math.sqrt(c1), t1 = (Math.sqrt(c1) * lam) / (Math.PI * n * w), z1 = 2 * zR * Math.sqrt(10 ** 0.1 - 1);
        el.state = { ...v, k, zR, eta: etaTot, lossDb, prodDb, lossD: -db(eD), lossT: -db(eT), lossZ: -db(eZ), d1, t1deg: (t1 * 180) / Math.PI, z1, prod: d1 * t1 };
        // plot: three panels
        const g = cv.fit(), W = cv.w(), H = cv.h, top = 26, bot = H - 34;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        const pw = (W - 40) / 3, Lmax = 10;
        const Y = (L) => top + (Math.min(L, Lmax) / Lmax) * (bot - top);
        const panels = [
          { name: "offset d", unit: "µm", cur: v.d, tol: d1, f: (x) => eta(x, th, v.gap), f0: (x) => Math.exp(-(x * x) / (w * w)), sc: 1 },
          { name: "tilt θ", unit: "°", cur: v.tilt, tol: (t1 * 180) / Math.PI, f: (x) => eta(v.d, (x * Math.PI) / 180, v.gap), f0: (x) => Math.exp(-(((Math.PI * n * w * x * Math.PI) / 180 / lam) ** 2)), sc: 1 },
          { name: "gap z", unit: "µm", cur: v.gap, tol: z1, f: (x) => eta(v.d, th, x), f0: (x) => 1 / (1 + (x / (2 * zR)) ** 2), sc: 1 },
        ];
        panels.forEach((p, i) => {
          const x0 = 34 + i * (pw + 4), x1 = x0 + pw - 10;
          const xmax = Math.max(3 * p.tol, 1.1 * p.cur);
          const X = (x) => x0 + (x / xmax) * (x1 - x0);
          g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, top); g.lineTo(x0, bot); g.lineTo(x1, bot); g.stroke();
          g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x0, Y(1)); g.lineTo(x1, Y(1)); g.stroke(); g.setLineDash([]);
          g.fillStyle = css("--muted");
          if (i === 0) { for (let L = 0; L <= 10; L += 2) g.fillText(L + "", x0 - 16, Y(L) + 4); g.fillText("1 dB", x0 + 3, Y(1) - 3); }
          g.fillText("0", x0 - 3, bot + 13);
          const lab = fmt(xmax, xmax < 10 ? 1 : 0) + " " + p.unit;
          g.fillText(lab, x1 - g.measureText(lab).width, bot + 13);
          g.fillText("loss vs " + p.name, x0 + 4, top - 10);
          const pts = [], pts0 = [];
          for (let j = 0; j <= 200; j++) {
            const x = (xmax * j) / 200;
            pts.push([X(x), Y(-db(p.f(x)))]); pts0.push([X(x), Y(-db(p.f0(x)))]);
          }
          line(g, pts0, css("--violet"), 1.5, [5, 4]);
          line(g, pts, css("--accent"), 2);
          // 1 dB tolerance of that error alone
          g.strokeStyle = css("--warn"); g.lineWidth = 1; g.beginPath(); g.moveTo(X(p.tol), bot); g.lineTo(X(p.tol), bot - 8); g.stroke();
          const lc = -db(p.f(p.cur));
          g.fillStyle = css("--text") || "#ccc"; g.beginPath(); g.arc(X(p.cur), Y(lc), 4, 0, 7); g.fill();
        });
        g.fillStyle = css("--muted");
        g.fillText("dB", 6, top - 10);
        out([
          ["Total coupling loss (exact overlap)", fmt(lossDb, 2) + " dB", lossDb < 1 ? css("--accent") : lossDb < 3 ? css("--warn") : css("--bad")],
          ["Coupling efficiency η", fmt(100 * etaTot, 1) + " %"],
          ["Separate factors: offset / tilt / gap", fmt(-db(eD), 2) + " / " + fmt(-db(eT), 2) + " / " + fmt(-db(eZ), 2) + " dB"],
          ["Product of separate factors", fmt(prodDb, 2) + " dB"],
          ["Rayleigh range z_R = πnw²/λ", fmt(zR, 1) + " µm"],
          ["1 dB offset tolerance 0.48w", fmt(d1, 2) + " µm"],
          ["1 dB tilt tolerance", fmt((t1 * 180) / Math.PI, 2) + "° (" + fmt(t1 * 1000, 1) + " mrad)"],
          ["1 dB gap tolerance", fmt(z1, 0) + " µm"],
          ["Offset × tilt tolerance (= 0.23λ/πn)", fmt(d1 * t1, 3) + " µm·rad"],
        ]);
      }
      draw();
    },
  });

  LABS.push({
    id: "instr-osa",
    title: "Optical spectrum analyzer: RBW, linewidth and OSNR",
    module: "lab-measure",
    desc: "A source near 1550 nm (a main line with side modes 1 nm either side, an optional second equal line, and a flat ASE pedestal) is viewed through the OSA's monochromator filter: a Gaussian of FWHM equal to the RBW with scattered-light skirts about 65 dB down at 0.5 nm, above a detector noise floor set by the sensitivity. The source lines are modelled as Gaussians of the chosen spectral width (set it to tens of GHz to mimic a modulated signal). The OSA reads OSNR by the interpolation method: noise measured at ± the marker offset, subtracted from the peak, and scaled from the filter's noise bandwidth to 0.1 nm. The measured SMSR is the main peak over the trace at the left side mode, so it under-reads whenever the side mode sits below the ASE or the floor.",
    render(el) {
      const cv = canvas(el, 300);
      const out = readout(el);
      const v = sliders(el, [
        { k: "lR", label: "Resolution bandwidth (RBW)", v: -1, min: -2, max: 0.3, step: 0.01, fmt: (x) => fmt(10 ** x, 10 ** x < 0.1 ? 3 : 2) + " nm" },
        { k: "lW", label: "Source spectral width (FWHM)", v: 6, min: 5, max: 11, step: 0.05, fmt: (x) => { const f = 10 ** x; return f >= 1e9 ? fmt(f / 1e9, 1) + " GHz" : f >= 1e6 ? fmt(f / 1e6, 1) + " MHz" : fmt(f / 1e3, 0) + " kHz"; } },
        { k: "P", label: "Line power", v: 0, min: -30, max: 10, step: 0.5, unit: "dBm" },
        { k: "osnr", label: "True OSNR (in 0.1 nm)", v: 35, min: 10, max: 60, step: 0.5, unit: "dB" },
        { k: "smsr", label: "Side-mode suppression (true)", v: 45, min: 20, max: 70, step: 0.5, unit: "dB" },
        { k: "sens", label: "OSA sensitivity (noise floor)", v: -70, min: -90, max: -50, step: 1, unit: "dBm" },
        { k: "sp", label: "Second equal line, spacing", v: 0, min: 0, max: 0.5, step: 0.0025, fmt: (x) => (x === 0 ? "off" : fmt(x * 1000, 1) + " pm") },
        { k: "off", label: "Noise marker offset", v: 0.5, min: 0.2, max: 2, step: 0.05, unit: "nm" },
        { k: "lS", label: "Display span", v: 0.7, min: -1, max: 0.7, step: 0.01, fmt: (x) => fmt(10 ** x, 2) + " nm" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      const lam0 = 1550, cl = 299792458, ln2x4 = 4 * Math.LN2;
      function draw() {
        const F = 10 ** v.lR, dnu = 10 ** v.lW, L = ((lam0 * 1e-9) ** 2 * dnu) / cl * 1e9; // nm
        const Wd = Math.hypot(F, L), enbw = F * Math.sqrt(Math.PI / ln2x4);
        const P = 10 ** (v.P / 10); // mW
        const lines = [[0, P], [-1, P * 10 ** (-v.smsr / 10)], [1, P * 10 ** (-(v.smsr + 3) / 10)]];
        if (v.sp > 0) lines.push([v.sp, P]);
        const rho = P / (10 ** (v.osnr / 10) * 0.1); // ASE density, mW/nm
        const floor = 10 ** (v.sens / 10);
        const skirt = (x) => 1e-6 / (1 + (x / 0.3) ** 2);
        const D = (x) => {
          let s = rho * enbw + floor;
          for (const [x0, p] of lines) { const u = x - x0; s += p * ((F / Wd) * Math.exp((-ln2x4 * u * u) / (Wd * Wd)) + skirt(u)); }
          return s;
        };
        const Pk = D(0), N = (D(-v.off) + D(v.off)) / 2;
        const osnrM = db(Math.max(Pk - N, 1e-30) / N) + db(enbw / 0.1);
        const smsrM = db(Pk / D(-1));
        let dip = null;
        if (v.sp > 0) dip = db(Math.max(D(0), D(v.sp)) / D(v.sp / 2));
        el.state = { ...v, rbw: F, lwHz: dnu, lwNm: L, dispW: Wd, enbw, peak: db(Pk), truePeakRatio: db(F / Wd), noiseDisp: db(N), osnrMeas: osnrM, osnrErr: osnrM - v.osnr, smsrMeas: smsrM, dip, resolved: dip !== null && dip >= 3 };
        // plot
        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 38;
        g.clearRect(0, 0, W, H);
        axes(g, W, H, pad, "wavelength", "power in RBW (dBm)");
        const span = 10 ** v.lS, cx = v.sp > 0 && span < 1 ? v.sp / 2 : 0;
        const xl = cx - span / 2, xh = cx + span / 2;
        const ymax = Math.ceil((v.P + 5) / 10) * 10, ymin = Math.floor((Math.min(v.sens, db(N)) - 10) / 10) * 10;
        const X = (x) => pad + ((x - xl) / (xh - xl)) * (W - pad - 12);
        const Y = (y) => 10 + ((ymax - Math.max(ymin, Math.min(ymax, y))) / (ymax - ymin)) * (H - pad - 10);
        g.fillStyle = css("--muted"); g.font = "11px -apple-system, sans-serif";
        for (let y = ymin; y <= ymax; y += 10) { g.fillText(String(y), 4 + 18, Y(y) + 4); g.globalAlpha = 0.25; g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(pad, Y(y)); g.lineTo(W - 12, Y(y)); g.stroke(); g.globalAlpha = 1; }
        const tick = span > 2 ? 1 : span > 0.5 ? 0.2 : span > 0.2 ? 0.05 : 0.02;
        for (let t = Math.ceil(xl / tick) * tick; t <= xh + 1e-9; t += tick) g.fillText(fmt(lam0 + t, tick < 0.1 ? 2 : 1), X(t) - 18, H - pad + 14);
        // trace with a deterministic detector-noise texture on the floor
        let seed = 12345;
        const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
        const pts = [];
        const NP = 1400;
        for (let i = 0; i <= NP; i++) {
          const x = xl + ((xh - xl) * i) / NP;
          const r = Math.sqrt(-2 * Math.log(rnd() + 1e-12)) * Math.cos(2 * Math.PI * rnd());
          const y = db(Math.max(D(x) + 0.35 * floor * r, floor * 0.05));
          pts.push([X(x), Y(y)]);
        }
        line(g, pts, css("--accent"), 1.6);
        // markers
        g.fillStyle = css("--warn");
        [-v.off, v.off].forEach((x) => { if (x > xl && x < xh) { g.beginPath(); g.arc(X(x), Y(db(D(x))), 4, 0, 7); g.fill(); } });
        if (0 > xl && 0 < xh) { g.fillStyle = css("--text") || "#ccc"; g.beginPath(); g.arc(X(0), Y(db(Pk)), 4, 0, 7); g.fill(); }
        g.strokeStyle = css("--violet"); g.setLineDash([4, 4]); g.lineWidth = 1;
        g.beginPath(); g.moveTo(pad, Y(db(N))); g.lineTo(W - 12, Y(db(N))); g.stroke(); g.setLineDash([]);
        g.fillStyle = css("--violet"); g.fillText("noise read at ±offset", W - 140, Y(db(N)) - 4);
        out([
          ["Displayed peak", fmt(db(Pk), 2) + " dBm (true line " + fmt(v.P, 1) + " dBm)"],
          ["Source width in wavelength", L < 1e-3 ? fmt(L * 1e6, 1) + " fm" : fmt(L * 1000, 2) + " pm"],
          ["Displayed width √(RBW² + width²)", fmt(Wd * 1000, Wd < 0.1 ? 1 : 0) + " pm", css("--accent")],
          ["Filter noise bandwidth (1.064 × RBW)", fmt(enbw * 1000, 1) + " pm"],
          ["Noise level displayed", fmt(db(N), 1) + " dBm"],
          ["Measured OSNR (0.1 nm)", fmt(osnrM, 2) + " dB", Math.abs(osnrM - v.osnr) < 0.5 ? css("--accent") : css("--bad")],
          ["OSNR error (measured − true)", (osnrM - v.osnr >= 0 ? "+" : "") + fmt(osnrM - v.osnr, 2) + " dB"],
          ["Measured SMSR", fmt(smsrM, 1) + " dB (true " + fmt(v.smsr, 1) + ")", Math.abs(smsrM - v.smsr) < 1 ? null : css("--warn")],
          ["Dip between the two lines", dip === null ? "second line off" : fmt(dip, 2) + " dB, " + (dip >= 3 ? "resolved" : "not resolved"), dip === null ? null : dip >= 3 ? css("--accent") : css("--bad")],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "instr-fibre-tol": {
    goal: "How do lateral offset, tilt and end gap each cost coupling between two single-mode fibres, and why do the offset and tilt tolerances trade off against each other?",
    tasks: [
      { do: "For SMF-28 at 1550 nm (w = 5.2 µm), predict the lateral offset that costs 1 dB. Then, with tilt and gap at zero, set the offset so the total loss reads 1 dB.", check: (s) => near(s.w, 5.2, 0.06) && s.tilt < 0.01 && s.gap < 0.5 && near(s.lossDb, 1, 0.06),
        why: "η = exp(−d²/w²) = 0.794 needs d²/w² = 0.230, so d = 0.48w = 2.5 µm. A clean connector ferrule holds the cores concentric to about a micron, which is why a good connection loses only 0.1–0.3 dB." },
      { do: "Now model a lensed fibre: set w to 1.25 µm, offset and gap to zero, and predict the tilt that costs 1 dB. Then set the tilt to give 1 dB.", check: (s) => near(s.w, 1.25, 0.06) && s.d < 0.01 && s.gap < 0.5 && near(s.lossDb, 1, 0.06),
        why: "The 1 dB tilt is about 10.8°, four times the 2.6° of SMF-28, while the 1 dB offset shrinks to 0.6 µm. The product of the two tolerances (0.113 µm·rad) is the same for both: position and angle are Fourier conjugates, so a small mode is forgiving in angle and unforgiving in position." },
      { do: "Return to w = 5.2 µm in air. Set a 60 µm gap with no offset or tilt and read the loss. Then fill the gap with index-matching gel (n about 1.46) and predict the change.", check: (s) => near(s.w, 5.2, 0.06) && near(s.gap, 60, 2) && s.n >= 1.44 && s.d < 0.01 && s.tilt < 0.01,
        why: "In air the 60 µm gap costs about 1.1 dB (z_R = 55 µm). In gel the Rayleigh range grows by n to about 80 µm, because the beam diffracts at θ = λ/(πnw), and the loss falls to about 0.57 dB. The gel also removes the two 3.6% Fresnel reflections and the etalon they form, which this lab does not count." },
    ],
  },
  "instr-osa": {
    goal: "What does an OSA trace actually show: when is the displayed width the instrument and not the source, when are two lines resolved, and when is the measured OSNR right?",
    tasks: [
      { do: "The source is a 1 MHz DFB laser. Predict the width the OSA will display at its narrowest common setting, then set the RBW to 0.02 nm or less and compare the displayed width with the source width.", check: (s) => s.rbw <= 0.0205 && s.lwHz <= 1.05e6 && s.dispW < 1.001 * s.rbw,
        why: "A 1 MHz line is 8 fm wide, about 2,500 times narrower than 0.02 nm. The displayed width is the RBW to within a few parts per billion: the trace is the filter shape, traced out by a line that is effectively a delta function. The peak height still reads the full line power." },
      { do: "Turn on a second equal line 30 pm from the first and narrow the span to see both. Predict the widest RBW that still shows a 3 dB dip between them, then find it.", check: (s) => near(s.sp, 0.03, 0.0013) && s.dip !== null && s.dip >= 3,
        why: "For a Gaussian filter the 3 dB dip appears when the spacing is about 1.4 times the FWHM, so the RBW must be about 21 pm or narrower; 0.02 nm just works and 0.05 nm shows a single merged peak. Resolution needs an RBW somewhat smaller than the spacing, not merely equal to it." },
      { do: "Model a 32 GBd modulated signal by setting the source width to 30 GHz or more (0.24 nm). Read the OSNR error at 0.1 nm RBW, then change the RBW and the noise marker offset until the measured OSNR is within 0.5 dB of the true value.", check: (s) => s.lwHz >= 2.5e10 && Math.abs(s.osnrErr) < 0.5,
        why: "At 0.1 nm RBW the filter captures only about 40% of a 0.24 nm-wide signal, so the peak under-reads by about 4 dB while the noise reading does not change. Widening the RBW to 0.5–0.7 nm captures most of the signal, but then the broadened signal spills into the noise markers unless they move out to about 1.4 nm or beyond; at 1 nm RBW they must go out to 2 nm, and at 2 nm no offset works. The interpolation method assumes the noise between channels equals the noise under the signal, which fails for dense WDM; in-band methods (polarization nulling, or switching the signal off) exist for that case." },
    ],
  },
});
