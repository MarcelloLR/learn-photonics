// Labs for the Integrated photonics tree: Monte Carlo of ring-resonance variability and heater budget.
(function () {
  // Fixed pseudo-random sample so the histograms do not flicker while sliders move.
  const NS = 4000;
  const ZW = new Float64Array(NS), ZT = new Float64Array(NS);
  (function () {
    let a = 20260601;
    const rnd = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    for (let i = 0; i < NS; i++) {
      const u1 = Math.max(rnd(), 1e-12), u2 = rnd(), r = Math.sqrt(-2 * Math.log(u1));
      ZW[i] = r * Math.cos(2 * Math.PI * u2); ZT[i] = r * Math.sin(2 * Math.PI * u2);
    }
  })();

  const hist = (g, data, lo, hi, nb, X, Y0, Ymax, color) => {
    const c = new Array(nb).fill(0);
    for (const d of data) { const b = Math.floor(((d - lo) / (hi - lo)) * nb); if (b >= 0 && b < nb) c[b]++; }
    const m = Math.max(...c, 1);
    g.fillStyle = color; g.globalAlpha = 0.55;
    for (let b = 0; b < nb; b++) { const x0 = X(lo + ((hi - lo) * b) / nb), x1 = X(lo + ((hi - lo) * (b + 1)) / nb); const hgt = (c[b] / m) * (Y0 - Ymax); g.fillRect(x0, Y0 - hgt, Math.max(1, x1 - x0 - 1), hgt); }
    g.globalAlpha = 1;
    return m;
  };

  LABS.push({
    id: "int-var",
    title: "Ring resonance variability and heater budget",
    module: "int-design",
    desc: "Monte Carlo of 4,000 rings. Each ring's width and thickness errors are independent Gaussians with standard deviations σ_w and σ_t; the resonance moves by (dλ/dw)Δw + (dλ/dt)Δt, so σ_λ = √((dλ/dw·σ_w)² + (dλ/dt·σ_t)²). The nominal resonance is drawn a chosen number of σ_λ blue of the laser line, because a heater can only red-shift. Each ring tunes to whichever resonance order is nearest on the red side, so the required shift is (target − λ) taken modulo one free spectral range. Heater power is shift divided by the heater efficiency; thermal crosstalk, self-heating and drift with temperature are ignored. Top: resonance positions relative to the laser line. Bottom: required heater shift.",
    render(el) {
      const cv = canvas(el, 360);
      const out = readout(el);
      const v = sliders(el, [
        { k: "sw", label: "Width variation σ_w", v: 3, min: 0, max: 6, step: 0.1, unit: "nm" },
        { k: "st", label: "Thickness variation σ_t", v: 1.5, min: 0, max: 4, step: 0.05, unit: "nm" },
        { k: "kw", label: "Width sensitivity dλ/dw", v: 0.9, min: 0.1, max: 1.5, step: 0.05, unit: "nm/nm" },
        { k: "kt", label: "Thickness sensitivity dλ/dt", v: 1.5, min: 0.2, max: 2.5, step: 0.05, unit: "nm/nm" },
        { k: "bias", label: "Design bias, blue of the laser line", v: 2, min: 0, max: 4, step: 0.1, fmt: (x) => fmt(x, 1) + " σ_λ" },
        { k: "fsr", label: "Free spectral range", v: 10, min: 2, max: 30, step: 0.5, unit: "nm" },
        { k: "eff", label: "Heater efficiency", v: 0.25, min: 0.05, max: 1, step: 0.01, unit: "nm/mW" },
        { k: "Q", label: "Loaded Q", v: 10000, min: 2000, max: 50000, step: 1000, fmt: (x) => x.toLocaleString("en-GB") },
        { k: "N", label: "Rings in the engine", v: 1000, min: 10, max: 4000, step: 10, fmt: (x) => x.toLocaleString("en-GB") },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const sl = Math.hypot(v.kw * v.sw, v.kt * v.st);
        const off = new Float64Array(NS), sh = new Float64Array(NS);
        let sum = 0, mx = 0, sum2 = 0;
        for (let i = 0; i < NS; i++) {
          const d = v.kw * v.sw * ZW[i] + v.kt * v.st * ZT[i];
          off[i] = -v.bias * sl + d; // resonance minus laser line
          let r = (-off[i]) % v.fsr; if (r < 0) r += v.fsr;
          sh[i] = r; sum += r; sum2 += d * d; if (r > mx) mx = r;
        }
        const mean = sum / NS, sMC = Math.sqrt(sum2 / NS);
        const span4 = 4 * sl, lw = 1550 / v.Q;
        const pMean = mean / v.eff, pWorst = mx / v.eff, pTot = (v.N * pMean) / 1000;
        const wrapCaps = v.fsr < (v.bias + 2) * sl;
        el.state = { ...v, sl, sMC, mean, worst: mx, pMean, pWorst, pTot, lw, nLw: sl / lw, span4 };

        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 34;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        // top: resonance offsets
        const h1 = 170, range = Math.max((v.bias + 4.5) * sl, 2, v.fsr * 0.6);
        const X = (x) => pad + ((x + range) / (2 * range)) * (W - pad - 12);
        g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, 10); g.lineTo(pad, h1 - 24); g.lineTo(W - 12, h1 - 24); g.stroke();
        hist(g, off, -range, range, 70, X, h1 - 24, 18, css("--accent"));
        if (sl > 0) {
          g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
          for (let i = 0; i <= 300; i++) { const x = -range + (2 * range * i) / 300, y = Math.exp(-0.5 * ((x + v.bias * sl) / sl) ** 2); const yy = h1 - 24 - y * (h1 - 42); i ? g.lineTo(X(x), yy) : g.moveTo(X(x), yy); }
          g.stroke();
        }
        g.strokeStyle = css("--warn"); g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), 12); g.lineTo(X(0), h1 - 24); g.stroke();
        g.fillStyle = css("--warn"); g.fillText("laser line", X(0) + 4, 22);
        g.strokeStyle = css("--muted"); g.lineWidth = 1; g.setLineDash([3, 3]);
        for (const z of [-2, 2]) { const x = X(-v.bias * sl + z * sl); g.beginPath(); g.moveTo(x, 18); g.lineTo(x, h1 - 24); g.stroke(); }
        g.setLineDash([]);
        g.fillStyle = css("--muted");
        g.fillText("resonance − laser line (nm); dashed: nominal ± 2σ_λ", W - 300, 34);
        const stp = range > 40 ? 20 : range > 20 ? 10 : range > 8 ? 5 : 2;
        for (let t = -Math.floor(range / stp) * stp; t <= range; t += stp) g.fillText(String(t), X(t) - 6, h1 - 12);
        // bottom: heater shift
        const top = h1 + 10, bot = H - 26, smax = v.fsr;
        const Xs = (x) => pad + (x / smax) * (W - pad - 12);
        g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, top); g.lineTo(pad, bot); g.lineTo(W - 12, bot); g.stroke();
        hist(g, sh, 0, smax, 50, Xs, bot, top + 8, css("--violet"));
        g.strokeStyle = css("--accent-2"); g.lineWidth = 2; g.beginPath(); g.moveTo(Xs(mean), top); g.lineTo(Xs(mean), bot); g.stroke();
        g.fillStyle = css("--accent-2"); g.fillText("mean " + fmt(mean, 2) + " nm", Math.min(Xs(mean) + 4, W - 90), top + 10);
        g.fillStyle = css("--muted");
        for (let i = 0; i <= 4; i++) { const x = (smax * i) / 4; g.fillText(fmt(x, 1) + " nm / " + fmt(x / v.eff, 0) + " mW", Math.min(Xs(x) - (i ? 30 : 0), W - 110), bot + 14); }
        g.fillText("required heater shift, 0 to one FSR", W - 200, top + 10);
        out([
          ["Resonance spread σ_λ", fmt(sl, 2) + " nm", css("--accent")],
          ["  width term / thickness term", fmt(v.kw * v.sw, 2) + " / " + fmt(v.kt * v.st, 2) + " nm"],
          ["Linewidth λ/Q, and σ_λ in linewidths", fmt(lw, 3) + " nm, " + fmt(sl / lw, 0) + "×"],
          ["Tuning span for ±2σ_λ (4σ_λ)", fmt(span4, 1) + " nm" + (wrapCaps ? " (capped by the FSR)" : "")],
          ["Worst-case shift in the sample", fmt(mx, 2) + " nm = " + fmt(pWorst, 1) + " mW"],
          ["Mean shift per ring", fmt(mean, 2) + " nm = " + fmt(pMean, 1) + " mW"],
          ["Total tuning power for the engine", fmt(pTot, 1) + " W", pTot > 10 ? css("--bad") : css("--accent-2")],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "int-var": {
    goal: "How do nanometre-scale width and thickness errors become a heater power budget, and which levers reduce it?",
    tasks: [
      { do: "The lab opens on the worked problem: σ_λ = 3.5 nm, FSR 10 nm, mean heater power about 20 mW per ring. Now model a smaller ring with a 20 nm FSR, so wrapping to the next order rarely helps. Predict the worst-case shift and the total power, then set the FSR to 20 nm.",
        check: (s) => s.fsr >= 19.5 && near(s.sw, 3, 0.05) && near(s.st, 1.5, 0.03) && near(s.kw, 0.9, 0.03) && near(s.kt, 1.5, 0.03) && near(s.bias, 2, 0.05) && near(s.eff, 0.25, 0.005),
        why: "The mean shift rises to about 7.4 nm (30 mW, so about 30 W for the engine instead of 21 W) and the worst case approaches the full 20 nm FSR, because rings in the far blue tail need 5σ_λ or more and the few that land red of the line must jump a whole order. With a 10 nm FSR no ring ever needs more than 10 nm: once σ_λ is comparable to the FSR, the ring's own comb of resonances caps the tuning range." },
      { do: "Return the FSR to 10 nm. Improve lithography so that σ_w falls to 1 nm. Predict σ_λ and which process parameter now dominates.",
        check: (s) => s.sw <= 1.05 && near(s.st, 1.5, 0.03) && near(s.kw, 0.9, 0.03) && near(s.kt, 1.5, 0.03) && near(s.fsr, 10, 0.25),
        why: "σ_λ = √(0.9² + 2.25²) = 2.4 nm, only a third lower: the thickness term (1.5 nm/nm × 1.5 nm) now dominates. Terms add in quadrature, so improving the smaller one barely helps; the larger one has to be attacked. Wafer thickness is set by the SOI supplier, not the lithography tool, which is why thickness maps and per-die trimming matter." },
      { do: "Keeping FSR 10 nm, heater efficiency 0.25 nm/mW, 1,000 rings and a 2σ bias, bring the engine's total tuning power below 12 W. Use only the process spreads and the sensitivities (a wider waveguide lowers dλ/dw).",
        check: (s) => s.pTot < 12 && near(s.fsr, 10, 0.25) && near(s.eff, 0.25, 0.005) && near(s.N, 1000, 5) && near(s.bias, 2, 0.05),
        why: "Once σ_λ is well below the FSR, the mean shift is about bias × σ_λ = 2σ_λ, plus a little from rings that wrap to the next order, so 12 W needs σ_λ of about 1.3 nm: for example σ_w = 1 nm and σ_t = 0.6 nm, or a wide waveguide (dλ/dw ≈ 0.3) combined with tighter thickness control. Every nanometre of σ_λ costs about 8 W per thousand rings, which is why process control, trimming and wavelength-agnostic locking schemes are worth so much in co-packaged engines." },
    ],
  },
});
