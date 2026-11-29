// Labs for the Circuits and electronics tree: RC low-pass filter and photodiode TIA designer.
(function () {
  const eng = (x, unit, d = 3) => {
    if (x === 0) return "0 " + unit;
    const p = [[1e12, "T"], [1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"], [1e-15, "f"]];
    const a = Math.abs(x);
    for (const [s, n] of p) if (a >= s * 0.9995) return Number((x / s).toPrecision(d)) + " " + n + unit;
    return x.toExponential(2) + " " + unit;
  };
  const logAxis = (g, X, lo, hi, H, pad, unit) => {
    g.fillStyle = css("--muted"); g.font = "11px -apple-system, sans-serif"; g.strokeStyle = css("--line");
    for (let e = Math.ceil(lo); e <= Math.floor(hi); e++) {
      const x = X(e);
      g.globalAlpha = 0.35; g.beginPath(); g.moveTo(x, 10); g.lineTo(x, H - pad); g.stroke(); g.globalAlpha = 1;
      if ((e - Math.ceil(lo)) % 2 === 0) g.fillText(eng(10 ** e, unit, 2).replace(" ", ""), x - 12, H - pad + 14);
    }
  };

  LABS.push({
    id: "circ-rc",
    title: "RC low-pass filter",
    module: "circ-laws",
    desc: "A source of resistance R drives a capacitor C. The top plot shows the Bode magnitude (solid) and phase (dashed) of H = 1/(1 + jωRC); the bottom plot shows the response to a 1 V step. Ideal components: no inductance, no load on the output.",
    render(el) {
      const cv = canvas(el, 340);
      const out = readout(el);
      const v = sliders(el, [
        { k: "lR", label: "Resistance R", v: 3, min: 1, max: 6, step: 0.01, fmt: (x) => eng(10 ** x, "Ω") },
        { k: "lC", label: "Capacitance C", v: 0, min: -2, max: 4, step: 0.05, fmt: (x) => eng(10 ** x * 1e-12, "F") },
        { k: "lf", label: "Test frequency f", v: 6, min: 1, max: 12, step: 0.01, fmt: (x) => eng(10 ** x, "Hz") },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const R = 10 ** v.lR, C = 10 ** v.lC * 1e-12, f = 10 ** v.lf;
        const tau = R * C, fc = 1 / (2 * Math.PI * tau), tr = tau * Math.log(9);
        const H = (ff) => { const x = ff / fc; return { m: -10 * Math.log10(1 + x * x), p: -Math.atan(x) * 180 / Math.PI }; };
        const at = H(f);
        el.state = { ...v, R, C, f, tau, fc, tr, magDb: at.m, phase: at.p };
        const g = cv.fit(), W = cv.w(), Ht = cv.h, pad = 34;
        g.clearRect(0, 0, W, Ht);
        // Bode panel
        const h1 = 200, lo = 1, hi = 12;
        const X = (e) => pad + ((e - lo) / (hi - lo)) * (W - pad - 12);
        const Ym = (db) => 10 + (-db / 80) * (h1 - pad - 10);
        const Yp = (deg) => 10 + (-deg / 90) * (h1 - pad - 10);
        axes(g, W, h1, pad, "frequency", "dB / phase");
        logAxis(g, X, lo, hi, h1, pad, "Hz");
        g.fillStyle = css("--muted"); g.fillText("0 dB, 0°", pad + 4, 22); g.fillText("−80 dB, −90°", pad + 4, h1 - pad - 4);
        g.lineWidth = 2;
        g.strokeStyle = css("--accent"); g.beginPath();
        for (let i = 0; i <= 400; i++) { const e = lo + ((hi - lo) * i) / 400; const y = Ym(Math.max(-80, H(10 ** e).m)); i ? g.lineTo(X(e), y) : g.moveTo(X(e), y); }
        g.stroke();
        g.strokeStyle = css("--violet"); g.setLineDash([5, 4]); g.beginPath();
        for (let i = 0; i <= 400; i++) { const e = lo + ((hi - lo) * i) / 400; const y = Yp(H(10 ** e).p); i ? g.lineTo(X(e), y) : g.moveTo(X(e), y); }
        g.stroke(); g.setLineDash([]);
        const lfc = Math.log10(fc);
        if (lfc > lo && lfc < hi) { g.strokeStyle = css("--warn"); g.lineWidth = 1; g.beginPath(); g.moveTo(X(lfc), 10); g.lineTo(X(lfc), h1 - pad); g.stroke(); g.fillStyle = css("--warn"); g.fillText("f₃dB", X(lfc) + 3, h1 - pad - 18); }
        g.fillStyle = css("--text") || "#ccc"; g.beginPath(); g.arc(X(v.lf), Ym(Math.max(-80, at.m)), 4, 0, 7); g.fill();
        // step panel
        const top = h1 + 6, h2 = Ht - top, T = 6 * tau;
        const Xt = (t) => pad + (t / T) * (W - pad - 12), Yv = (y) => top + 8 + (1 - y) * (h2 - 30);
        g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, top + 4); g.lineTo(pad, Ht - 22); g.lineTo(W - 12, Ht - 22); g.stroke();
        g.strokeStyle = css("--teal"); g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 300; i++) { const t = (T * i) / 300; const y = 1 - Math.exp(-t / tau); i ? g.lineTo(Xt(t), Yv(y)) : g.moveTo(Xt(t), Yv(y)); }
        g.stroke();
        g.fillStyle = css("--muted");
        for (let k = 1; k <= 5; k++) g.fillText(k + "τ", Xt(k * tau) - 6, Ht - 8);
        g.fillText("step response, 1 V input (time axis in units of τ = " + eng(tau, "s") + ")", pad + 8, top + 18);
        g.strokeStyle = css("--line"); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(pad, Yv(0.632)); g.lineTo(Xt(tau), Yv(0.632)); g.lineTo(Xt(tau), Ht - 22); g.stroke(); g.setLineDash([]);
        out([
          ["Time constant τ = RC", eng(tau, "s")],
          ["−3 dB frequency 1/(2πRC)", eng(fc, "Hz"), css("--accent")],
          ["10–90% rise time 2.2τ", eng(tr, "s")],
          ["|H| at test frequency", fmt(at.m, 2) + " dB"],
          ["Phase at test frequency", fmt(at.p, 1) + "°"],
          ["Output amplitude at test frequency", fmt(10 ** (at.m / 20), 3) + " × input"],
        ]);
      }
      draw();
    },
  });

  LABS.push({
    id: "circ-tia",
    title: "Transimpedance amplifier designer",
    module: "circ-tia",
    desc: "A photodiode (current source plus total input capacitance C) feeds an op-amp with feedback resistor Rf and capacitor Cf. The op-amp has a single pole, DC gain 10⁵ and the chosen gain-bandwidth product. The plot shows the transimpedance (green, left scale) and the input-referred noise current density (violet, right scale). Noise includes Johnson noise of Rf, shot noise of the photocurrent and the amplifier's input voltage noise; amplifier current noise, dark current and parasitic poles are ignored.",
    render(el) {
      const cv = canvas(el, 280);
      const out = readout(el);
      const v = sliders(el, [
        { k: "lRf", label: "Feedback resistance Rf", v: 4, min: 2, max: 7, step: 0.05, fmt: (x) => eng(10 ** x, "Ω") },
        { k: "lCd", label: "Input capacitance C (photodiode + amplifier)", v: 0, min: -2, max: 1.5, step: 0.05, fmt: (x) => eng(10 ** x * 1e-12, "F") },
        { k: "lG", label: "Op-amp gain-bandwidth product", v: 9, min: 6, max: 11.5, step: 0.05, fmt: (x) => eng(10 ** x, "Hz") },
        { k: "lCf", label: "Feedback capacitance Cf", v: 2.7, min: -1, max: 3.5, step: 0.05, fmt: (x) => (x <= -1 ? "none" : eng(10 ** x * 1e-15, "F")) },
        { k: "lI", label: "Photocurrent", v: 1, min: -3, max: 3, step: 0.05, fmt: (x) => eng(10 ** x * 1e-6, "A") },
        { k: "en", label: "Amplifier input voltage noise", v: 2, min: 0.5, max: 20, step: 0.1, unit: "nV/√Hz" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const kT4 = 4 * 1.380649e-23 * 300, q = 1.602177e-19;
        const Rf = 10 ** v.lRf, C = 10 ** v.lCd * 1e-12, GBW = 10 ** v.lG, Cf = v.lCf <= -1 ? 0 : 10 ** v.lCf * 1e-15;
        const Iph = 10 ** v.lI * 1e-6, en = v.en * 1e-9, A0 = 1e5, wt = 2 * Math.PI * GBW;
        // complex helpers
        const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
        const cmul = (a, b) => [a[0] * b[0] - a[1] * b[1], a[0] * b[1] + a[1] * b[0]];
        const resp = (f) => {
          const w = 2 * Math.PI * f;
          const Zf = cdiv([Rf, 0], [1, w * Rf * Cf]);
          const A = cdiv([A0, 0], [1, (w * A0) / wt]);
          const num = [1 - w * C * Zf[1], w * C * Zf[0]]; // 1 + jωC·Zf
          const den = [1 + cdiv(num, A)[0], cdiv(num, A)[1]];
          const Z = cdiv(Zf, den);
          const Yin = cdiv([1, 0], Zf); Yin[1] += w * C; // 1/Zf + jωC
          return { Z: Math.hypot(Z[0], Z[1]), Y2: Yin[0] * Yin[0] + Yin[1] * Yin[1] };
        };
        const Z0 = resp(1).Z;
        let bw = 0, peak = 1, vJ = 0, vS = 0, vE = 0;
        const N = 900, l0 = 2, l1 = 13, dl = ((l1 - l0) / N) * Math.LN10;
        const sJ = kT4 / Rf, sS = 2 * q * Iph;
        for (let i = 0; i <= N; i++) {
          const f = 10 ** (l0 + ((l1 - l0) * i) / N), r = resp(f), z2 = r.Z * r.Z;
          if (!bw && r.Z < Z0 / Math.SQRT2) bw = f;
          if (!bw) peak = Math.max(peak, r.Z / Z0);
          const wgt = z2 * f * dl * (i === 0 || i === N ? 0.5 : 1);
          vJ += sJ * wgt; vS += sS * wgt; vE += en * en * r.Y2 * wgt;
        }
        const iJ = Math.sqrt(vJ) / Z0, iS = Math.sqrt(vS) / Z0, iE = Math.sqrt(vE) / Z0, irms = Math.sqrt(iJ * iJ + iS * iS + iE * iE);
        const peakDb = 20 * Math.log10(peak), snrDb = 20 * Math.log10(Iph / irms);
        const dom = iE >= iJ && iE >= iS ? "en·C" : iJ >= iS ? "Johnson" : "shot";
        const fPred = Math.sqrt(GBW / (2 * Math.PI * Rf * C));
        const CfB = (1 + Math.sqrt(1 + 8 * Math.PI * Rf * C * GBW)) / (4 * Math.PI * Rf * GBW);
        el.state = { ...v, Rf, C, GBW, Cf, Iph, bw, peak: peakDb, irms, iJ, iS, iE, snr: snrDb, dom, fPred, CfB };
        // plot
        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 34, lo = 3, hi = 12;
        g.clearRect(0, 0, W, H);
        const X = (e) => pad + ((e - lo) / (hi - lo)) * (W - 2 * pad);
        axes(g, W - pad + 10, H, pad, "frequency", "transimpedance (dBΩ)");
        logAxis(g, X, lo, hi, H, pad, "Hz");
        const zlo = 0, zhi = 160, Yz = (d) => 10 + ((zhi - d) / (zhi - zlo)) * (H - pad - 10);
        const nlo = -2, nhi = 4, Yn = (ln) => 10 + ((nhi - ln) / (nhi - nlo)) * (H - pad - 10);
        g.fillStyle = css("--muted"); g.font = "11px -apple-system, sans-serif";
        for (let d = 20; d <= 140; d += 40) g.fillText(String(d), 4, Yz(d) + 4);
        for (let e = nlo; e <= nhi; e += 2) g.fillText(eng(10 ** e * 1e-12, "A").replace(" ", ""), W - pad + 2, Yn(e) + 4);
        g.save(); g.translate(W - 8, 20); g.rotate(Math.PI / 2); g.fillText("noise current density (per √Hz)", 0, 0); g.restore();
        g.lineWidth = 2;
        g.strokeStyle = css("--accent"); g.beginPath();
        for (let i = 0; i <= 400; i++) { const e = lo + ((hi - lo) * i) / 400; const z = 20 * Math.log10(Math.max(resp(10 ** e).Z, 1e-3)); const y = Yz(Math.max(zlo, Math.min(zhi, z))); i ? g.lineTo(X(e), y) : g.moveTo(X(e), y); }
        g.stroke();
        g.strokeStyle = css("--violet"); g.beginPath();
        for (let i = 0; i <= 400; i++) { const e = lo + ((hi - lo) * i) / 400; const s = sJ + sS + en * en * resp(10 ** e).Y2; const y = Yn(Math.max(nlo, Math.min(nhi, Math.log10(Math.sqrt(s) * 1e12)))); i ? g.lineTo(X(e), y) : g.moveTo(X(e), y); }
        g.stroke();
        if (bw) { const lb = Math.log10(bw); if (lb > lo && lb < hi) { g.strokeStyle = css("--warn"); g.lineWidth = 1; g.beginPath(); g.moveTo(X(lb), 10); g.lineTo(X(lb), H - pad); g.stroke(); g.fillStyle = css("--warn"); g.fillText("f₃dB", X(lb) + 3, 22); } }
        out([
          ["Transimpedance (DC)", eng(Z0, "Ω") + " = " + fmt(20 * Math.log10(Z0), 1) + " dBΩ"],
          ["−3 dB bandwidth", bw ? eng(bw, "Hz") : "beyond plot", css("--accent")],
          ["Peaking", fmt(peakDb, 1) + " dB", peakDb > 1 ? css("--bad") : null],
          ["Estimate √(GBW/2πRfC)", eng(fPred, "Hz")],
          ["Cf rule of thumb (≈45° phase margin)", eng(CfB, "F")],
          ["Output signal Iph·Rf", eng(Iph * Z0, "V")],
          ["Noise, input-referred rms", eng(irms, "A")],
          ["  of which Johnson / shot / en·C", eng(iJ, "A", 2) + " / " + eng(iS, "A", 2) + " / " + eng(iE, "A", 2)],
          ["Dominant noise", dom],
          ["SNR (Iph / rms noise)", fmt(snrDb, 1) + " dB", snrDb > 20 ? css("--accent") : css("--warn")],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "circ-rc": {
    goal: "How do one resistor and one capacitor set a bandwidth, a phase lag and a rise time, and why does a photodiode load face a fixed gain-bandwidth trade?",
    tasks: [
      { do: "Predict the magnitude and phase of H at the corner frequency 1/(2πRC). Then move the test frequency onto the corner (159 MHz for the default 1 kΩ and 1 pF).", check: (s) => Math.abs(s.magDb + 3.01) < 0.15,
        why: "At ωRC = 1 the denominator is 1 + j, of magnitude √2: the output amplitude is 0.707 of the input (−3 dB, half the power) and lags by 45°. The resistor and capacitor impedances are equal in magnitude at this frequency." },
      { do: "Predict |H| one decade above the corner. Then move the test frequency to ten times the corner.", check: (s) => s.magDb < -19.7 && s.magDb > -20.4 && s.phase < -80,
        why: "Far above the corner |H| ≈ 1/(ωRC), so each decade costs 20 dB (−20.04 dB at 10 fc) and the phase approaches −90°: the capacitor's impedance now dominates and the output is the integral of the input current." },
      { do: "Model a high-speed photodiode loaded by 50 Ω: set R to 50 Ω and C to 100 fF. Predict the bandwidth first.", check: (s) => Math.abs(s.R - 50) < 2 && Math.abs(s.C - 1e-13) < 1.2e-14,
        why: "τ = 50 Ω × 100 fF = 5 ps, so f₃dB = 31.8 GHz and the 10–90% rise time is 11 ps: fast enough for roughly 50 Gb/s NRZ. The price is signal: 100 µA of photocurrent gives only 5 mV across 50 Ω." },
      { do: "Try to get more signal from the same photodiode: keep C at 100 fF and raise R to 1 kΩ. Predict what happens to the bandwidth.", check: (s) => s.R >= 990 && Math.abs(s.C - 1e-13) < 1.2e-14,
        why: "The voltage per microamp rises 20×, and the bandwidth falls 20× to 1.6 GHz. With a passive load the product of transimpedance and bandwidth is fixed at 1/(2πC). Breaking that trade is the job of the transimpedance amplifier in the Photodiode receivers and transimpedance amplifiers chapter." },
    ],
  },
  "circ-tia": {
    goal: "How do the feedback resistor, the photodiode capacitance and the amplifier's gain-bandwidth set a receiver's bandwidth, stability and noise?",
    tasks: [
      { do: "The amplifier opens over-compensated: 500 fF of feedback capacitance limits the bandwidth to about 1/(2πRfCf). Predict what removing the capacitor does, then slide Cf to none.", check: (s) => s.Cf === 0 && s.peak > 3,
        why: "Without Cf the closed loop is a second-order system with Q = √(2π·GBW·Rf·C) ≈ 7.9 here: the response peaks by about 18 dB near √(GBW/(2πRfC)) ≈ 126 MHz. The phase margin is only a few degrees, so a real circuit with one more parasitic pole would oscillate." },
      { do: "Bring the peaking below 1 dB while keeping the bandwidth above 90 MHz, using only Cf. Compare your value with the rule-of-thumb Cf in the readout.", check: (s) => s.Cf > 0 && s.peak < 1 && s.bw > 9e7 && s.lRf < 4.05 && s.lCd < 0.05,
        why: "Around 130–140 fF the zero formed by Rf and Cf restores phase margin near crossover, leaving a fraction of a dB of peaking. The bandwidth lands near 140–145 MHz, a little above the estimate √(GBW/(2πRfC)) ≈ 126 MHz: chosen as Cf ≈ √(C/(2πRf·GBW)), the feedback capacitor buys stability with little loss of speed. A perfectly flat response (Q = 0.707) needs about 178 fF and gives about 115 MHz." },
      { do: "Predict how bandwidth scales with Rf. Raise Rf tenfold to 100 kΩ, then retune Cf for less than 1 dB of peaking.", check: (s) => s.lRf >= 4.95 && s.lRf <= 5.05 && s.Cf > 0 && s.peak < 1 && s.bw > 3e7 && s.lCd < 0.05,
        why: "Ten times the transimpedance costs only √10 in bandwidth (about 47 MHz instead of about 145 MHz), with Cf near 45 fF. With a plain 100 kΩ resistor load the same photodiode would reach only 1.6 MHz: the amplifier holds the photodiode's voltage still, so the capacitance barely charges." },
      { do: "Now model a large-area detector with weak light: keep Rf at 100 kΩ, set the photocurrent to 0.1 µA and C to 10 pF, and retune Cf for less than 1 dB of peaking. Which noise term dominates?", check: (s) => s.lRf >= 4.95 && s.lI <= -0.95 && s.lCd >= 0.95 && s.Cf > 0 && s.peak < 1 && s.dom === "en·C",
        why: "The en·C term dominates. The amplifier's voltage noise drives current through the input capacitance, and that current density en·2πfC grows with frequency, so the large detector pays twice: lower bandwidth and more noise. Johnson noise of 100 kΩ is only 0.41 pA/√Hz, and shot noise of 0.1 µA is 0.18 pA/√Hz. A low-en amplifier or a smaller detector is the fix." },
    ],
  },
});
