LABS.push(
  {
    id: "depletion", title: "Depletion modulator designer", module: "modulate",
    desc: "A lateral pn junction in a 220 nm silicon waveguide. Set doping and drive, and see depletion width, index change, VπL, capacitance, loss and energy for both an MZM and a ring. First-order estimates using the Soref-Bennett fits and the abrupt-junction model.",
    render(el) {
      const out = readout(el);
      const v = sliders(el, [
        { k: "logN", label: "Doping (each side)", v: 17.7, min: 17, max: 18.5, step: 0.05, unit: "cm⁻³", fmt: (x) => (10 ** x).toExponential(1) },
        { k: "V", label: "Reverse-bias swing", v: 2, min: 0.5, max: 4, step: 0.1, unit: "V" },
        { k: "lam", label: "Wavelength", v: 1.31, min: 1.26, max: 1.6, step: 0.01, unit: "µm" },
        { k: "W", label: "Waveguide width", v: 500, min: 350, max: 700, step: 10, unit: "nm" },
        { k: "G", label: "Mode overlap factor Γ", v: 1, min: 0.4, max: 1.6, step: 0.05, unit: "" },
        { k: "L", label: "MZM phase-shifter length", v: 3, min: 0.5, max: 8, step: 0.1, unit: "mm" },
        { k: "R", label: "Ring radius", v: 5, min: 2, max: 15, step: 0.5, unit: "µm" },
      ], draw);
      el.insertBefore(el.lastChild, el.firstChild);
      function draw() {
        const eps = 11.7 * 8.854e-12, q = 1.602e-19, N = 10 ** v.logN, Nm = N * 1e6, h = 220e-9, ng = 4.2;
        const Vbi = 0.02585 * Math.log((N * N) / 1e20);
        const w = (V) => Math.sqrt(((2 * eps * (Vbi + V)) / q) * (2 / Nm));
        const w0 = w(0), wV = w(v.V), dw = wV - w0;
        const f = (v.lam / 1.55) ** 2;
        const dnP = 8.5e-18 * N ** 0.8 * f, dnN = 8.8e-22 * N * f;
        const dneff = (v.G * (dw / 2) * (dnP + dnN)) / (v.W * 1e-9);
        const lam = v.lam * 1e-6;
        const Lpi = lam / (2 * dneff); // m, single arm at this swing
        const VpiL = v.V * Lpi * 100; // V·cm
        const Cpm = (eps * h) / w0; // F/m
        const phi = (2 * Math.PI * dneff * v.L * 1e-3) / lam;
        const Cmzm = Cpm * v.L * 1e-3;
        const lossDbCm = 4.343 * (8.5e-18 + 6e-18) * N * f * 0.5;
        const ringShift = ((v.lam * 1e3 * dneff) / ng) * 0.8 * 1000; // pm for the full swing
        const Cring = Cpm * 2 * Math.PI * v.R * 1e-6 * 0.8 + 5e-15;
        el.state = { ...v, VpiL, lossMZM: (lossDbCm * v.L) / 10, ringPerV: ringShift / v.V, Cring };
        out([
          ["Depletion width, 0 V → swing", `${fmt(w0 * 1e9, 0)} → ${fmt(wV * 1e9, 0)} nm`],
          ["Δn_eff for the swing", dneff.toExponential(2)],
          ["VπL (single arm)", fmt(VpiL, 2) + " V·cm", VpiL < 2.5 ? css("--accent") : css("--warn")],
          ["Junction capacitance", fmt(Cpm * 1e9, 2) + " pF/mm"],
          ["Doping loss", fmt(lossDbCm, 1) + " dB/cm"],
          ["MZM: phase per arm", fmt(phi / Math.PI, 2) + " π"],
          ["MZM: loss over length", fmt(lossDbCm * v.L / 10, 1) + " dB", lossDbCm * v.L / 10 > 5 ? css("--bad") : null],
          ["MZM: lumped CV²/4", fmt((Cmzm * v.V ** 2) / 4 * 1e12, 2) + " pJ/bit"],
          ["Ring: resonance shift", fmt(ringShift / v.V, 1) + " pm/V"],
          ["Ring: capacitance", fmt(Cring * 1e15, 0) + " fF"],
          ["Ring: CV²/4", fmt((Cring * v.V ** 2) / 4 * 1e15, 1) + " fJ/bit", css("--accent")],
          ["Ring: Q at which the swing equals one linewidth", fmt((v.lam * 1e6) / ringShift, 0)],
        ]);
      }
      draw();
    },
  },
  {
    id: "coupling", title: "Fibre-to-chip coupling", module: "detect",
    desc: "Overlap of two Gaussian modes. Shrink the chip mode and watch the loss explode; add lateral offset and see why smaller modes need tighter alignment.",
    render(el) {
      const cv = canvas(el, 240);
      const out = readout(el);
      const v = sliders(el, [
        { k: "m1", label: "Fibre mode-field diameter", v: 9.2, min: 2, max: 11, step: 0.1, unit: "µm" },
        { k: "m2", label: "Chip mode-field diameter", v: 3, min: 0.4, max: 11, step: 0.1, unit: "µm" },
        { k: "d", label: "Lateral offset", v: 0.5, min: 0, max: 5, step: 0.05, unit: "µm" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const w1 = v.m1 / 2, w2 = v.m2 / 2, S = w1 * w1 + w2 * w2;
        const etaM = ((2 * w1 * w2) / S) ** 2, etaO = Math.exp((-2 * v.d * v.d) / S);
        const db = (x) => -10 * Math.log10(x);
        const g = cv.fit(); const W = cv.w(), H = cv.h, pad = 30;
        el.state = { ...v, loss: db(etaM * etaO), tol: Math.sqrt(S * 0.1151) };
        g.clearRect(0, 0, W, H);
        const span = 14, X = (x) => pad + ((x + span / 2) / span) * (W - 2 * pad);
        const prof = (w, c, off) => {
          g.strokeStyle = c; g.lineWidth = 2; g.beginPath();
          for (let i = 0; i <= 400; i++) { const x = -span / 2 + (span * i) / 400; const y = Math.exp((-2 * (x - off) ** 2) / (w * w)); i ? g.lineTo(X(x), H - pad - y * (H - 2 * pad)) : g.moveTo(X(x), H - pad - y * (H - 2 * pad)); }
          g.stroke();
        };
        g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(pad, H - pad); g.lineTo(W - pad, H - pad); g.stroke();
        prof(w1, css("--violet"), 0); prof(w2, css("--accent"), v.d);
        g.fillStyle = css("--muted"); g.font = "12px sans-serif";
        g.fillText("fibre mode", 10 + pad, 18); g.fillStyle = css("--accent"); g.fillText("chip mode", 100 + pad, 18);
        g.fillStyle = css("--muted"); g.fillText("position (µm), 14 µm span", W - pad - 160, H - 8);
        out([
          ["Mode-mismatch loss", fmt(db(etaM), 2) + " dB"],
          ["Offset loss", fmt(db(etaO), 2) + " dB"],
          ["Total", fmt(db(etaM * etaO), 2) + " dB", db(etaM * etaO) < 1.5 ? css("--accent") : css("--bad")],
          ["Offset for +1 dB", "±" + fmt(Math.sqrt(S * 0.1151), 2) + " µm"],
        ]);
      }
      draw();
    },
  },
);
