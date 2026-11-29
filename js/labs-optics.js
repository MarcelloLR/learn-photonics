// Labs for the Optics and photonics fundamentals tree: focusing a Gaussian beam into a single-mode fibre.
(function () {
  const len = (um) => {
    const a = Math.abs(um);
    if (a >= 1e6) return fmt(um / 1e6, 2) + " m";
    if (a >= 1e3) return Number((um / 1e3).toPrecision(3)) + " mm";
    return Number(um.toPrecision(3)) + " µm";
  };

  LABS.push({
    id: "opt-gauss",
    title: "Focusing a Gaussian beam into a fibre",
    module: "opt-beams",
    desc: "A Gaussian beam with waist w₀ sits a distance s in front of a thin lens of focal length f. The new waist w₀′ and its position s′ after the lens come from the exact thin-lens result for Gaussian beams, w₀′ = w₀f/√((s−f)² + z_R²) and s′ − f = f²(s−f)/((s−f)² + z_R²). A single-mode fibre with mode-field radius w_f is placed with its end at the new waist plus an axial offset Δz. The coupling efficiency is the overlap of the fibre's flat-phase Gaussian mode with the incoming beam's Gaussian field (radius w and curvature R at the fibre end): η = 4/[(w/w_f + w_f/w)² + (πw w_f/λR)²]. The beam is a perfect Gaussian (M² = 1) in air, the lens is aberration-free, and there is no lateral offset or tilt. The top plot shows the beam radius on a log scale from the input waist to beyond the focus; the bottom plot zooms in on the focus (green) with the fibre mode (violet).",
    render(el) {
      const cv = canvas(el, 380);
      const out = readout(el);
      const v = sliders(el, [
        { k: "lw", label: "Input waist radius w₀", v: 3, min: 1, max: 3.5, step: 0.01, fmt: (x) => len(10 ** x) },
        { k: "lam", label: "Wavelength λ", v: 1550, min: 400, max: 2000, step: 5, unit: "nm" },
        { k: "s", label: "Distance from input waist to lens s", v: 100, min: 0, max: 1000, step: 1, unit: "mm" },
        { k: "f", label: "Lens focal length f", v: 20, min: 1, max: 100, step: 0.1, unit: "mm" },
        { k: "wf", label: "Fibre mode-field radius w_f", v: 5.2, min: 1, max: 12, step: 0.1, unit: "µm" },
        { k: "dz", label: "Fibre axial offset from the new waist Δz", v: 0, min: -300, max: 300, step: 1, unit: "µm" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        // work in micrometres
        const w0 = 10 ** v.lw, lam = v.lam * 1e-3, s = v.s * 1e3, f = v.f * 1e3, wf = v.wf, dz = v.dz;
        const zR = (Math.PI * w0 * w0) / lam;
        const den = (s - f) ** 2 + zR * zR;
        const w1 = (w0 * f) / Math.sqrt(den);
        const s1 = f + (f * f * (s - f)) / den;
        const zR1 = (Math.PI * w1 * w1) / lam;
        const wLens = w0 * Math.sqrt(1 + (s / zR) ** 2);
        const wApprox = (lam * f) / (Math.PI * wLens);
        const real = s1 > 0;
        // field at the fibre end, a distance dz past the new waist
        const wz = w1 * Math.sqrt(1 + (dz / zR1) ** 2);
        const invR = dz === 0 ? 0 : dz / (dz * dz + zR1 * zR1);
        const eta = real ? 4 / ((wz / wf + wf / wz) ** 2 + ((Math.PI * wz * wf * invR) / lam) ** 2) : 0;
        const etaWaist = ((2 * w1 * wf) / (w1 * w1 + wf * wf)) ** 2;
        const lossDb = eta > 0 ? -10 * Math.log10(eta) : Infinity;
        const fMatch = (Math.PI * wLens * wf) / lam / 1e3;
        el.state = { ...v, w0um: w0, zR, w1, s1, zR1, wLens, wApprox, eta, etaWaist, lossDb, fMatch, real };

        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 40;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        // top panel: beam radius along the whole path, log scale
        const h1 = 190;
        const zmin = -Math.max(s, 1000), zmax = Math.max(real ? 2 * s1 : 0, 0.3 * Math.max(s, 1000), 3 * f);
        const X = (z) => pad + ((z - zmin) / (zmax - zmin)) * (W - pad - 12);
        const lo = 0, hi = 4.5; // log10 µm: 1 µm .. 31.6 mm
        const Y = (wu) => 12 + ((hi - Math.log10(Math.max(wu, 1))) / (hi - lo)) * (h1 - 40);
        g.strokeStyle = css("--line"); g.lineWidth = 1;
        g.beginPath(); g.moveTo(pad, 10); g.lineTo(pad, h1 - 28); g.lineTo(W - 12, h1 - 28); g.stroke();
        g.fillStyle = css("--muted");
        for (let e = 0; e <= 4; e++) {
          g.globalAlpha = 0.3; g.beginPath(); g.moveTo(pad, Y(10 ** e)); g.lineTo(W - 12, Y(10 ** e)); g.stroke(); g.globalAlpha = 1;
          g.fillText(len(10 ** e).replace(" ", ""), 2, Y(10 ** e) + 4);
        }
        g.fillText("beam radius w(z), log scale; distance from lens " + len(zmin) + " to " + len(zmax), pad + 6, h1 - 12);
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        const N = 600;
        for (let i = 0; i <= N; i++) {
          const z = zmin + ((zmax - zmin) * i) / N;
          const wu = z <= 0 ? w0 * Math.sqrt(1 + ((z + s) / zR) ** 2) : w1 * Math.sqrt(1 + ((z - s1) / zR1) ** 2);
          i ? g.lineTo(X(z), Y(wu)) : g.moveTo(X(z), Y(wu));
        }
        g.stroke();
        g.strokeStyle = css("--violet"); g.lineWidth = 2; g.beginPath(); g.moveTo(X(0), 14); g.lineTo(X(0), h1 - 32); g.stroke();
        g.fillStyle = css("--violet"); g.fillText("lens", X(0) + 4, 22);
        if (real) { g.strokeStyle = css("--warn"); g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(X(s1), 14); g.lineTo(X(s1), h1 - 28); g.stroke(); g.setLineDash([]); g.fillStyle = css("--warn"); g.fillText("new waist", X(s1) + 4, 34); }
        // bottom panel: zoom on the focus
        const top = h1 + 6, bot = H - 26, mid = (top + bot) / 2;
        g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, top); g.lineTo(pad, bot); g.lineTo(W - 12, bot); g.stroke();
        g.fillStyle = css("--muted");
        if (!real) {
          g.fillText("No real focus: the input waist is inside the focal length, so the beam leaves the lens diverging.", pad + 8, mid);
        } else {
          const Z = Math.max(3 * zR1, 1.5 * Math.abs(dz), 20);
          const ymax = 1.15 * Math.max(wf * 2.2, w1 * Math.sqrt(1 + (Z / zR1) ** 2) * 0.6, w1 * 1.5);
          const Xz = (z) => pad + ((z + Z) / (2 * Z)) * (W - pad - 12);
          const Yr = (r) => mid - (r / ymax) * (mid - top - 4);
          g.globalAlpha = 0.35; g.beginPath(); g.moveTo(pad, mid); g.lineTo(W - 12, mid); g.stroke(); g.globalAlpha = 1;
          g.fillText("±" + len(Z) + " about the new waist", W - 190, bot + 16);
          g.fillText("+" + len(ymax).replace(" ", ""), 2, Yr(ymax) + 8);
          // fibre core region beyond the fibre end
          const xF = Xz(dz);
          g.fillStyle = css("--violet"); g.globalAlpha = 0.12; g.fillRect(xF, Yr(wf), W - 12 - xF, Yr(-wf) - Yr(wf)); g.globalAlpha = 1;
          g.strokeStyle = css("--violet"); g.lineWidth = 2; g.beginPath(); g.moveTo(xF, Yr(wf)); g.lineTo(W - 12, Yr(wf)); g.moveTo(xF, Yr(-wf)); g.lineTo(W - 12, Yr(-wf)); g.moveTo(xF, top + 2); g.lineTo(xF, bot - 2); g.stroke();
          g.fillStyle = css("--violet"); g.fillText("fibre mode ±w_f", Math.min(xF + 4, W - 110), Yr(wf) - 4);
          g.strokeStyle = css("--accent"); g.lineWidth = 2;
          for (const sg of [1, -1]) {
            g.beginPath();
            for (let i = 0; i <= 300; i++) { const z = -Z + (2 * Z * i) / 300, r = sg * w1 * Math.sqrt(1 + (z / zR1) ** 2); const y = Math.max(top, Math.min(bot, Yr(r))); i ? g.lineTo(Xz(z), y) : g.moveTo(Xz(z), y); }
            g.stroke();
          }
        }
        out([
          ["Input Rayleigh range z_R = πw₀²/λ", len(zR)],
          ["Beam radius at the lens", len(wLens)],
          ["New waist w₀′ (exact)", real ? len(w1) : "virtual", css("--accent")],
          ["Estimate λf/(πw) with w at the lens", len(wApprox)],
          ["New waist position after the lens s′", len(s1) + (real ? "" : " (virtual)")],
          ["New Rayleigh range", len(zR1)],
          ["Focal length that matches w_f (collimated input)", fmt(fMatch, 2) + " mm"],
          ["Coupling efficiency η", real ? fmt(100 * eta, 1) + " %" : "0", eta > 0.9 ? css("--accent-2") : css("--warn")],
          ["Coupling loss", real ? fmt(lossDb, 2) + " dB" : "–"],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "opt-gauss": {
    goal: "What focal length puts a collimated laser beam into a single-mode fibre, and how forgiving is the choice?",
    tasks: [
      { do: "A collimated 1550 nm beam with w = 1 mm must enter SMF-28 (w_f = 5.2 µm). Predict the focal length from w′ = λf/(πw), then set it so that more than 99% of the light couples.",
        check: (s) => near(s.w0um, 1000, 25) && near(s.lam, 1550, 5) && near(s.wf, 5.2, 0.05) && Math.abs(s.dz) <= 2 && s.eta > 0.99,
        why: "f = πw·w_f/λ = 10.5 mm. The input Rayleigh range (2 m) is much longer than the 100 mm to the lens, so the beam is effectively collimated, the new waist sits at the focal plane and the estimate λf/(πw) agrees with the exact result. Coupling peaks at 100% when the waists are equal." },
      { do: "Now suppose the lens you have is 30% too long. Predict the coupling loss, then set f to about 13.7 mm.",
        check: (s) => s.f >= 13.5 && s.f <= 13.9 && near(s.w0um, 1000, 25) && near(s.lam, 1550, 5) && near(s.wf, 5.2, 0.05) && Math.abs(s.dz) <= 2,
        why: "The spot grows to about 6.8 µm, a waist ratio of 0.77, and η = (2x/(1+x²))² ≈ 0.93: only 0.3 dB. Mode mismatch is forgiving because the overlap is quadratic near its maximum; a waist ratio of 0.61 still loses only 1 dB. Lateral offset, at 2.5 µm per dB, is the harder tolerance." },
      { do: "Make the input beam weakly collimated: set w₀ to 50 µm (z_R ≈ 5 mm at 1550 nm) and f to 20 mm. Move the lens and find the distance s that gives the largest new waist. Where is that waist?",
        check: (s) => near(s.w0um, 50, 3) && near(s.f, 20, 0.15) && near(s.s, s.f, 1) && near(s.lam, 1550, 5),
        why: "The largest waist, w₀f/z_R ≈ 197 µm, occurs at s = f, and that waist lies exactly one focal length behind the lens (s′ = f). Away from s = f the new waist shrinks, and for s > f it sits closer to the lens than the ray-optics image distance sf/(s − f). This is the regime where ray optics misleads: at s = f the lens equation puts the image at infinity, but a beam with a short Rayleigh range comes to a finite waist one focal length behind the lens." },
    ],
  },
});
