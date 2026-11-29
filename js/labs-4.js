LABS.push(
  {
    id: "channel", title: "Channel loss", module: "tline",
    desc: "Insertion loss of a board-level electrical channel, from laminate properties, length, connectors and via stubs, using IL = ℓ(a√f + b f) plus lumped parts. Approximate, but the scaling is right.",
    render(el) {
      const cv = canvas(el, 260);
      const out = readout(el);
      const v = sliders(el, [
        { k: "rate", label: "Lane rate", v: 212.5, min: 25, max: 450, step: 2.5, unit: "Gb/s" },
        { k: "M", label: "Levels (2 = NRZ, 4 = PAM4)", v: 4, min: 2, max: 4, step: 2, unit: "" },
        { k: "len", label: "Trace length", v: 8, min: 0, max: 24, step: 0.5, unit: "in" },
        { k: "dk", label: "Dk", v: 3.3, min: 3, max: 4.5, step: 0.05, unit: "" },
        { k: "df", label: "Df (loss tangent)", v: 0.002, min: 0.001, max: 0.025, step: 0.0005, unit: "" },
        { k: "rough", label: "Copper roughness factor", v: 1.1, min: 1, max: 2, step: 0.05, unit: "×" },
        { k: "conn", label: "Connectors", v: 1, min: 0, max: 4, step: 1, unit: "" },
        { k: "pkg", label: "Package loss at Nyquist (both ends)", v: 5, min: 0, max: 12, step: 0.5, unit: "dB" },
        { k: "stub", label: "Via stub length", v: 0, min: 0, max: 3, step: 0.05, unit: "mm" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function parts(f, fN) {
        const diel = 2.3 * f * v.df * Math.sqrt(v.dk) * v.len;
        const cond = 0.065 * v.rough * Math.sqrt(f) * v.len;
        const lump = (v.conn * 1.5 + v.pkg) * (f / fN);
        let stub = 0;
        if (v.stub > 0) {
          const fr = 3e8 / (4 * v.stub * 1e-3 * Math.sqrt(v.dk)) / 1e9;
          const x = (f - fr) / (0.08 * fr);
          stub = 15 / (1 + x * x) + 0.5 * (f / fr);
        }
        return { diel, cond, lump, stub, total: diel + cond + lump + stub };
      }
      function draw() {
        const baud = v.rate / Math.log2(v.M), fN = baud / 2;
        const p = parts(fN, fN);
        const fr = v.stub > 0 ? 3e8 / (4 * v.stub * 1e-3 * Math.sqrt(v.dk)) / 1e9 : null;
        el.state = { ...v, total: p.total, fN };
        const cls = p.total < 8 ? "XSR" : p.total < 17 ? "VSR" : p.total < 25 ? "MR" : p.total <= 40 ? "LR" : "beyond LR";
        const g = cv.fit(); const W = cv.w(), H = cv.h, pad = 40;
        g.clearRect(0, 0, W, H); axes(g, W, H, pad, "frequency (GHz)", "transmission (dB)");
        const fmax = Math.max(2 * fN, 10), lmax = Math.max(10, parts(fmax, fN).total * 1.05, p.total * 1.2);
        const X = (f) => pad + (f / fmax) * (W - pad - 10), Y = (l) => 12 + (l / lmax) * (H - pad - 12);
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 400; i++) { const f = (fmax * i) / 400; const l = parts(f, fN).total; i ? g.lineTo(X(f), Y(l)) : g.moveTo(X(f), Y(l)); }
        g.stroke();
        g.setLineDash([5, 4]); g.strokeStyle = css("--violet"); g.beginPath(); g.moveTo(X(fN), 12); g.lineTo(X(fN), H - pad); g.stroke(); g.setLineDash([]);
        g.fillStyle = css("--violet"); g.font = "12px sans-serif"; g.fillText("Nyquist " + fmt(fN, 1) + " GHz", X(fN) + 6, 26);
        g.fillStyle = css("--muted");
        [0.25, 0.5, 0.75, 1].forEach((t) => g.fillText(fmt(fmax * t, 0), X(fmax * t) - 8, H - pad + 14));
        [0.5, 1].forEach((t) => g.fillText("−" + fmt(lmax * t, 0), 4, Y(lmax * t) + 4));
        out([
          ["Baud / Nyquist", fmt(baud, 1) + " GBd / " + fmt(fN, 1) + " GHz"],
          ["Dielectric", fmt(p.diel, 1) + " dB"],
          ["Conductor", fmt(p.cond, 1) + " dB"],
          ["Package + connectors", fmt(p.lump, 1) + " dB"],
          ["Total at Nyquist", fmt(p.total, 1) + " dB", p.total <= 40 ? css("--accent") : css("--bad")],
          ["Reach class needed", cls, cls === "beyond LR" ? css("--bad") : null],
          ["Stub resonance", fr ? fmt(fr, 0) + " GHz" : "none (back-drilled)", fr && fr < 1.5 * fN ? css("--bad") : null],
        ]);
      }
      draw();
    },
  },
  {
    id: "equalizer", title: "Equalizer", module: "serdes",
    desc: "A single-symbol pulse through a band-limited channel with a reflection. Tune the transmit FFE taps and add DFE taps, and watch residual ISI and the worst-case NRZ eye opening.",
    render(el) {
      const cv = canvas(el, 260);
      const out = readout(el);
      const v = sliders(el, [
        { k: "bw", label: "Channel bandwidth / baud", v: 0.25, min: 0.08, max: 0.8, step: 0.01, unit: "×" },
        { k: "echo", label: "Reflection amplitude", v: 0.08, min: 0, max: 0.3, step: 0.01, unit: "" },
        { k: "dly", label: "Reflection delay", v: 6, min: 2, max: 10, step: 1, unit: "UI" },
        { k: "pre", label: "TX FFE pre-cursor tap c₋₁", v: 0, min: -0.3, max: 0, step: 0.01, unit: "" },
        { k: "post", label: "TX FFE post-cursor tap c₁", v: 0, min: -0.45, max: 0, step: 0.01, unit: "" },
        { k: "dfe", label: "DFE taps", v: 0, min: 0, max: 8, step: 1, unit: "" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      const sps = 32, span = 16;
      function channel() {
        const n = span * sps, a = 1 - Math.exp((-2 * Math.PI * v.bw) / sps);
        let s1 = 0, s2 = 0; const y = [];
        for (let i = 0; i < n; i++) { const x = i >= sps * 2 && i < sps * 3 ? 1 : 0; s1 += a * (x - s1); s2 += a * (s1 - s2); y.push(s2); }
        const d = v.dly * sps;
        return y.map((val, i) => val + (i >= d ? v.echo * y[i - d] : 0));
      }
      const shift = (y, k) => y.map((_, i) => y[i - k] ?? 0);
      function cursors(y) {
        let p = 0; y.forEach((val, i) => { if (val > y[p]) p = i; });
        const h = {}; for (let k = -2; k <= 12; k++) h[k] = y[p + k * sps] ?? 0;
        return { p, h };
      }
      function draw() {
        const raw = channel();
        const c0 = 1 - Math.abs(v.pre) - Math.abs(v.post);
        const eq = raw.map((_, i) => v.pre * (raw[i + sps] ?? 0) + c0 * raw[i] + v.post * (shift(raw, sps)[i]));
        const A = cursors(raw), B = cursors(eq);
        for (let k = 1; k <= v.dfe; k++) B.h[k] = 0;
        const isi = (h) => Object.entries(h).filter(([k]) => +k !== 0).reduce((s, [, x]) => s + Math.abs(x), 0);
        const eyeA = A.h[0] - isi(A.h), eyeB = B.h[0] - isi(B.h);
        el.state = { ...v, eyeA, eyeB, h0: B.h[0] };
        const g = cv.fit(); const W = cv.w(), H = cv.h, pad = 24;
        g.clearRect(0, 0, W, H);
        const lo = -0.2, hi = 1.0, X = (i) => pad + (i / (span * sps)) * (W - 2 * pad), Y = (val) => H - pad - ((val - lo) / (hi - lo)) * (H - 2 * pad);
        g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(pad, Y(0)); g.lineTo(W - pad, Y(0)); g.stroke();
        const line = (y, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); y.forEach((val, i) => (i ? g.lineTo(X(i), Y(val)) : g.moveTo(X(i), Y(val)))); g.stroke(); };
        line(raw, css("--muted"), 1.5); line(eq, css("--accent"), 2.5);
        for (let k = -2; k <= 12; k++) {
          const i = B.p + k * sps, val = B.h[k];
          g.fillStyle = k === 0 ? css("--accent") : k >= 1 && k <= v.dfe ? css("--violet") : css("--warn");
          g.beginPath(); g.arc(X(i), Y(k >= 1 && k <= v.dfe ? 0 : val), 4, 0, 7); g.fill();
        }
        g.fillStyle = css("--muted"); g.font = "12px sans-serif";
        g.fillText("grey: channel only   green: with TX FFE   dots: UI samples (purple = cancelled by DFE)", pad, 16);
        out([
          ["Main cursor h₀", fmt(B.h[0], 3)],
          ["Residual ISI Σ|hₖ|, before", fmt(isi(A.h), 3)],
          ["Residual ISI, after", fmt(isi(B.h), 3)],
          ["Worst-case eye, before", eyeA > 0 ? fmt(2 * eyeA, 3) : "closed", eyeA > 0 ? null : css("--bad")],
          ["Worst-case eye, after", eyeB > 0 ? fmt(2 * eyeB, 3) : "closed", eyeB > 0 ? css("--accent") : css("--bad")],
        ]);
      }
      draw();
    },
  },
);
