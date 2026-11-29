// Labs for the Electromagnetics and RF tree: lumped L-network matching and an analog photonic link.
(function () {
  const eng = (x, unit, d = 3) => {
    if (x === 0) return "0 " + unit;
    const p = [[1e12, "T"], [1e9, "G"], [1e6, "M"], [1e3, "k"], [1, ""], [1e-3, "m"], [1e-6, "µ"], [1e-9, "n"], [1e-12, "p"], [1e-15, "f"]];
    const a = Math.abs(x);
    for (const [s, n] of p) if (a >= s * 0.9995) return Number((x / s).toPrecision(d)) + " " + n + unit;
    return x.toExponential(2) + " " + unit;
  };
  // complex arithmetic on [re, im]
  const cadd = (a, b) => [a[0] + b[0], a[1] + b[1]];
  const cdiv = (a, b) => { const d = b[0] * b[0] + b[1] * b[1]; return [(a[0] * b[0] + a[1] * b[1]) / d, (a[1] * b[0] - a[0] * b[1]) / d]; };
  const cinv = (a) => cdiv([1, 0], a);
  const dB10 = (x) => 10 * Math.log10(x);

  LABS.push({
    id: "rf-lmatch",
    title: "Lumped L-network matching",
    module: "rf-matching",
    desc: "A resistive load R_L is matched to a 50 Ω source at the design frequency f₀ with one series and one shunt reactance. For R_L < 50 Ω the series element sits next to the load and the shunt element on the source side; for R_L > 50 Ω the order reverses. Element values follow Q = √(R_big/R_small − 1), |X_series| = Q·R_small and |X_shunt| = R_big/Q. The low-pass form uses a series inductor and a shunt capacitor, the high-pass form a series capacitor and a shunt inductor. The element-error sliders scale the inductor and capacitor away from their design values. Components are ideal (no loss, no parasitics). Left: the input reflection Γ on the Smith chart from 0.1f₀ to 3f₀, with the dot at f₀. Right: return loss versus frequency.",
    render(el) {
      const cv = canvas(el, 320);
      const out = readout(el);
      const v = sliders(el, [
        { k: "RL", label: "Load resistance R_L", v: 25, min: 5, max: 200, step: 1, unit: "Ω" },
        { k: "f0", label: "Design frequency f₀", v: 10, min: 1, max: 40, step: 0.5, unit: "GHz" },
        { k: "form", label: "Network form", v: 0, min: 0, max: 1, step: 1, fmt: (x) => (x ? "high-pass (series C, shunt L)" : "low-pass (series L, shunt C)") },
        { k: "eL", label: "Inductor error", v: 0, min: -30, max: 30, step: 1, unit: "%" },
        { k: "eC", label: "Capacitor error", v: 0, min: -30, max: 30, step: 1, unit: "%" },
        { k: "th", label: "Return-loss target for the bandwidth", v: 10, min: 6, max: 30, step: 1, unit: "dB" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const Rs = 50, RL = v.RL, f0 = v.f0 * 1e9, w0 = 2 * Math.PI * f0;
        const small = Math.min(RL, Rs), big = Math.max(RL, Rs), Q = Math.sqrt(big / small - 1);
        const Xser = Q * small, Xsh = Q > 0 ? big / Q : Infinity;
        const lp = v.form === 0, kL = 1 + v.eL / 100, kC = 1 + v.eC / 100;
        // element values at design
        const L = (lp ? Xser : Xsh) / w0, C = lp ? 1 / (Xsh * w0) : 1 / (Xser * w0);
        const zin = (f) => {
          if (Q === 0) return [RL, 0];
          const w = 2 * Math.PI * f;
          const Zs = lp ? [0, w * L * kL] : [0, -1 / (w * C * kC)];
          const Ysh = lp ? [0, w * C * kC] : [0, -1 / (w * L * kL)];
          if (RL < Rs) return cinv(cadd(cinv(cadd([RL, 0], Zs)), Ysh));
          return cadd(cinv(cadd([1 / RL, 0], Ysh)), Zs);
        };
        const gam = (f) => { const z = zin(f); return cdiv([z[0] - Rs, z[1]], [z[0] + Rs, z[1]]); };
        const rl = (f) => { const G = gam(f); return -20 * Math.log10(Math.max(Math.hypot(G[0], G[1]), 1e-6)); };
        const rl0 = rl(f0), G0 = gam(f0), z0 = zin(f0);
        // contiguous band around f0 (or around the best point if f0 misses the target)
        let fLo = 0, fHi = 0;
        if (rl0 > v.th) {
          const step = 1.0005;
          fLo = f0; while (fLo > f0 * 0.01 && rl(fLo / step) > v.th) fLo /= step;
          fHi = f0; while (fHi < f0 * 10 && rl(fHi * step) > v.th) fHi *= step;
        }
        const frac = fHi ? (fHi - fLo) / f0 : 0, oct = fHi ? Math.log2(fHi / fLo) : 0;
        el.state = { ...v, Q, Xser, Xsh, L, C, rl0, magG0: Math.hypot(G0[0], G0[1]), fLo, fHi, frac, oct };

        const g = cv.fit(), W = cv.w(), H = cv.h;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        // Smith chart
        const Rc = Math.min(H / 2 - 18, W * 0.22), cx = Rc + 18, cy = H / 2;
        const P = (x, y) => [cx + x * Rc, cy - y * Rc];
        g.save(); g.beginPath(); g.arc(cx, cy, Rc, 0, 7); g.clip();
        g.strokeStyle = css("--line"); g.lineWidth = 1;
        for (const r of [0.5, 1, 2]) { g.beginPath(); g.arc(cx + (r / (1 + r)) * Rc, cy, Rc / (1 + r), 0, 7); g.stroke(); }
        g.setLineDash([3, 3]);
        for (const x of [0.5, 1, 2, -0.5, -1, -2]) { g.beginPath(); g.arc(cx + Rc, cy - Rc / x, Rc / Math.abs(x), 0, 7); g.stroke(); }
        g.setLineDash([]);
        g.beginPath(); g.moveTo(cx - Rc, cy); g.lineTo(cx + Rc, cy); g.stroke();
        // |Γ| target circle
        g.strokeStyle = css("--warn"); g.globalAlpha = 0.6; g.beginPath(); g.arc(cx, cy, Rc * 10 ** (-v.th / 20), 0, 7); g.stroke(); g.globalAlpha = 1;
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 400; i++) { const f = f0 * (0.1 + (2.9 * i) / 400), G = gam(f), p = P(G[0], G[1]); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }
        g.stroke();
        g.restore();
        g.strokeStyle = css("--muted"); g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, Rc, 0, 7); g.stroke();
        { const p = P(G0[0], G0[1]); g.fillStyle = css("--warn"); g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.fill(); }
        { const Gl = (RL - Rs) / (RL + Rs), p = P(Gl, 0); g.strokeStyle = css("--violet"); g.lineWidth = 2; g.beginPath(); g.arc(p[0], p[1], 5, 0, 7); g.stroke(); }
        g.fillStyle = css("--muted");
        g.fillText("Smith chart, Z₀ = 50 Ω", cx - Rc, 12);
        g.fillText("violet: bare load; orange ring: target", cx - Rc, H - 4);
        // return-loss plot
        const x0 = cx + Rc + 50, pad = 30, fmax = 3;
        const X = (r) => x0 + (r / fmax) * (W - x0 - 12);
        const Y = (d) => 10 + (Math.min(d, 40) / 40) * (H - pad - 10);
        g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(x0, 10); g.lineTo(x0, H - pad); g.lineTo(W - 12, H - pad); g.stroke();
        g.fillStyle = css("--muted");
        for (let d = 0; d <= 40; d += 10) g.fillText(String(d), x0 - 18, Y(d) + 4);
        for (let r = 0; r <= fmax; r += 0.5) g.fillText(fmt(r * v.f0, r * v.f0 < 10 ? 1 : 0), X(r) - 8, H - pad + 14);
        g.fillText("frequency (GHz)", W - 100, H - pad - 6);
        g.save(); g.translate(x0 - 30, 110); g.rotate(-Math.PI / 2); g.fillText("return loss (dB), down = better", 0, 0); g.restore();
        if (fHi) { g.fillStyle = css("--accent"); g.globalAlpha = 0.12; g.fillRect(X(fLo / f0), 10, X(Math.min(fHi / f0, fmax)) - X(fLo / f0), H - pad - 10); g.globalAlpha = 1; }
        g.strokeStyle = css("--warn"); g.setLineDash([4, 3]); g.beginPath(); g.moveTo(x0, Y(v.th)); g.lineTo(W - 12, Y(v.th)); g.stroke(); g.setLineDash([]);
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        for (let i = 1; i <= 500; i++) { const r = (fmax * i) / 500, y = Y(rl(r * f0)); i > 1 ? g.lineTo(X(r), y) : g.moveTo(X(r), y); }
        g.stroke();
        out([
          ["Q = √(R_big/R_small − 1)", fmt(Q, 3)],
          ["Series reactance / shunt reactance", Q ? fmt(Xser, 1) + " Ω / " + fmt(Xsh, 1) + " Ω" : "none needed"],
          ["Inductor L (design)", Q ? eng(L, "H") + (lp ? " series" : " shunt") : "–"],
          ["Capacitor C (design)", Q ? eng(C, "F") + (lp ? " shunt" : " series") : "–"],
          ["Z_in at f₀", fmt(z0[0], 1) + (z0[1] < 0 ? " − j" : " + j") + fmt(Math.abs(z0[1]), 1) + " Ω"],
          ["Return loss at f₀", rl0 > 59 ? "> 60 dB" : fmt(rl0, 1) + " dB", rl0 > v.th ? css("--accent-2") : css("--bad")],
          ["Band with return loss > " + v.th + " dB", fHi ? fmt(fLo / 1e9, 2) + " to " + (fHi >= f0 * 9.99 ? "> " : "") + fmt(fHi / 1e9, 2) + " GHz" : "target missed at f₀", css("--accent")],
          ["Fractional bandwidth / octaves", fHi ? fmt(frac, 2) + " / " + fmt(oct, 2) : "–"],
          ["Rough estimate 2/Q", Q ? fmt(2 / Q, 2) : "∞"],
        ]);
      }
      draw();
    },
  });

  LABS.push({
    id: "rf-link",
    title: "Analog photonic link: gain, noise figure and SFDR",
    module: "rf-photonics",
    desc: "An externally modulated link: a CW laser, a Mach-Zehnder modulator biased at quadrature with half-wave voltage Vπ and a matched input R_S = 50 Ω, fibre, and a photodiode of responsivity ℛ driving a 50 Ω load directly. Gain g = (πI_D R/Vπ)² with I_D = ℛP_avg. Noise figure F = 1 + 1/g + 2qI_D R/(g kT₀) + RIN·I_D²R/(g kT₀) with kT₀ at 290 K. Output intercept OIP3 = 4I_D²R and SFDR₃ = ⅔(OIP3 − N_out) in dB·Hz^⅔. Fibre loss and modulator bandwidth are folded into P_avg and Vπ; there is no output matching resistor, no amplifier and no linearization. The plot shows the noise figure (green) and the three excess-noise terms against photocurrent for the chosen Vπ and RIN, with the link gain (violet, right scale); the dot marks the current photocurrent.",
    render(el) {
      const cv = canvas(el, 300);
      const out = readout(el);
      const v = sliders(el, [
        { k: "lP", label: "Average optical power at the photodiode P_avg", v: 1.097, min: -1, max: 2.5, step: 0.001, fmt: (x) => eng(10 ** x * 1e-3, "W") },
        { k: "resp", label: "Responsivity ℛ", v: 0.8, min: 0.3, max: 1.1, step: 0.01, unit: "A/W" },
        { k: "Vpi", label: "Modulator half-wave voltage Vπ", v: 5, min: 0.5, max: 10, step: 0.05, unit: "V" },
        { k: "rin", label: "Laser RIN", v: -160, min: -175, max: -130, step: 1, unit: "dB/Hz" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      const q = 1.602177e-19, kT0 = 1.380649e-23 * 290, R = 50;
      const terms = (I, Vpi, rin) => {
        const g = (Math.PI * I * R / Vpi) ** 2, RIN = 10 ** (rin / 10);
        return { g, th: 1 / g, sh: (2 * q * I * R) / (g * kT0), ri: (RIN * I * I * R) / (g * kT0) };
      };
      function draw() {
        const Pavg = 10 ** v.lP * 1e-3, ID = v.resp * Pavg;
        const t = terms(ID, v.Vpi, v.rin);
        const F = 1 + t.th + t.sh + t.ri, NF = dB10(F), gdB = dB10(t.g);
        const Nout = t.g * kT0 * F; // W/Hz
        const NoutdBm = dB10(Nout * 1e3), OIP3 = 4 * ID * ID * R, OIP3dBm = dB10(OIP3 * 1e3);
        const IIP3dBm = dB10((4 * v.Vpi * v.Vpi) / (Math.PI * Math.PI * R) * 1e3);
        const sfdr = (2 / 3) * (OIP3dBm - NoutdBm);
        const dom = t.ri >= t.sh && t.ri >= t.th ? "RIN" : t.sh >= t.th ? "shot" : "thermal";
        const Iunity = v.Vpi / (Math.PI * R);
        el.state = { ...v, Pavg: Pavg * 1e3, ID, g: t.g, gdB, F, NF, thT: t.th, shT: t.sh, riT: t.ri, dom, NoutdBm, OIP3dBm, IIP3dBm, sfdr, Iunity };

        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 34;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        const lo = -4, hi = -0.7; // log10 photocurrent, 0.1 mA .. 200 mA
        const X = (e) => pad + ((e - lo) / (hi - lo)) * (W - 2 * pad - 10);
        const Yn = (d) => 10 + ((70 - Math.max(-10, Math.min(70, d))) / 80) * (H - pad - 10); // dB, -10..70
        const Yg = (d) => 10 + ((40 - Math.max(-60, Math.min(40, d))) / 100) * (H - pad - 10); // gain dB, -60..40
        axes(g, W - pad, H, pad, "photocurrent I_D", "noise figure / excess terms (dB)");
        g.fillStyle = css("--muted"); g.strokeStyle = css("--line");
        for (let d = 0; d <= 60; d += 20) { g.fillText(String(d), 8, Yn(d) + 4); g.globalAlpha = 0.25; g.beginPath(); g.moveTo(pad, Yn(d)); g.lineTo(W - pad - 10, Yn(d)); g.stroke(); g.globalAlpha = 1; }
        for (let d = -40; d <= 40; d += 20) g.fillText(String(d), W - pad - 4, Yg(d) + 4);
        g.save(); g.translate(W - 6, 20); g.rotate(Math.PI / 2); g.fillText("link gain (dB)", 0, 0); g.restore();
        for (const [e, lab] of [[-4, "0.1 mA"], [-3, "1 mA"], [-2, "10 mA"], [-1, "100 mA"]]) {
          g.globalAlpha = 0.3; g.beginPath(); g.moveTo(X(e), 10); g.lineTo(X(e), H - pad); g.stroke(); g.globalAlpha = 1;
          g.fillText(lab, X(e) - 14, H - pad + 14);
        }
        const curve = (fn, color, dash, lw) => {
          g.strokeStyle = color; g.lineWidth = lw; g.setLineDash(dash); g.beginPath();
          for (let i = 0; i <= 300; i++) { const e = lo + ((hi - lo) * i) / 300, y = fn(10 ** e); i ? g.lineTo(X(e), y) : g.moveTo(X(e), y); }
          g.stroke(); g.setLineDash([]);
        };
        curve((I) => Yn(dB10(terms(I, v.Vpi, v.rin).th)), css("--muted"), [2, 3], 1.5);
        curve((I) => Yn(dB10(terms(I, v.Vpi, v.rin).sh)), css("--warn"), [5, 3], 1.5);
        curve((I) => Yn(dB10(terms(I, v.Vpi, v.rin).ri)), css("--bad"), [8, 3], 1.5);
        curve((I) => { const u = terms(I, v.Vpi, v.rin); return Yn(dB10(1 + u.th + u.sh + u.ri)); }, css("--accent"), [], 2.5);
        curve((I) => Yg(dB10(terms(I, v.Vpi, v.rin).g)), css("--violet"), [], 1.5);
        const eI = Math.log10(ID);
        if (eI > lo && eI < hi) {
          g.fillStyle = css("--accent"); g.beginPath(); g.arc(X(eI), Yn(NF), 5, 0, 7); g.fill();
          g.fillStyle = css("--violet"); g.beginPath(); g.arc(X(eI), Yg(gdB), 4, 0, 7); g.fill();
        }
        g.font = "11px -apple-system, sans-serif";
        const lx = pad + 8; let ly = H - pad - 52;
        for (const [c, txt] of [[css("--accent"), "NF"], [css("--muted"), "thermal 1/g"], [css("--warn"), "shot"], [css("--bad"), "RIN"], [css("--violet"), "gain"]]) { g.fillStyle = c; g.fillRect(lx, ly - 7, 12, 3); g.fillText(txt, lx + 16, ly - 3); ly += 11; }
        out([
          ["Photocurrent I_D = ℛP_avg", eng(ID, "A")],
          ["Link gain g = (πI_D R/Vπ)²", fmt(gdB, 1) + " dB", gdB >= 0 ? css("--accent-2") : null],
          ["Photocurrent for unity gain Vπ/(πR)", eng(Iunity, "A") + " (" + eng(Iunity / v.resp, "W") + " optical)"],
          ["Noise figure", fmt(NF, 1) + " dB", css("--accent")],
          ["  excess terms thermal / shot / RIN", fmt(t.th, 2) + " / " + fmt(t.sh, 2) + " / " + fmt(t.ri, 2)],
          ["Dominant noise", dom],
          ["Output noise density N_out", fmt(NoutdBm, 1) + " dBm/Hz"],
          ["IIP3 / OIP3", fmt(IIP3dBm, 1) + " dBm / " + fmt(OIP3dBm, 1) + " dBm"],
          ["SFDR₃", fmt(sfdr, 1) + " dB·Hz^⅔ (" + fmt(sfdr - 40, 1) + " dB in 1 MHz)"],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "rf-lmatch": {
    goal: "How do two reactances match one resistance to another, and why does a larger impedance ratio make the match narrower?",
    tasks: [
      { do: "The lab opens on the worked problem: 25 Ω to 50 Ω at 10 GHz, Q = 1, L = 0.40 nH, C = 0.32 pF. Now match a 5 Ω load instead. Predict Q and how the 10 dB band changes, then set R_L to 5 Ω.",
        check: (s) => near(s.RL, 5, 0.5) && s.eL === 0 && s.eC === 0 && near(s.f0, 10, 0.25) && s.th === 10,
        why: "Q = √(50/5 − 1) = 3: series 15 Ω (0.24 nH) and shunt 16.7 Ω (0.95 pF). The 10 dB band shrinks from about 2.4–13.9 GHz to about 8.8–11.1 GHz, a fractional bandwidth of 0.23 instead of 1.15. The 25 Ω band reaches so low because at DC the network vanishes and 25 Ω on its own already gives 9.5 dB of return loss; for small reflection targets the bandwidth scales roughly as 1/Q." },
      { do: "Go back to 25 Ω. A bond wire makes the inductor 20% too large. Predict the return loss at 10 GHz, then set the inductor error to +20%.",
        check: (s) => near(s.RL, 25, 0.5) && s.eL >= 19 && s.eL <= 21 && s.eC === 0 && s.form === 0,
        why: "The return loss at f₀ falls from a perfect match to about 20 dB (|Γ| ≈ 0.1). A low-Q match is tolerant: the series reactance of 30 Ω instead of 25 Ω moves the point only a little off the g = 1 circle. Try the same error with R_L = 5 Ω, where Q = 3, and the return loss drops to about 11 dB, because high-Q networks are sensitive to component values as well as to frequency." },
      { do: "Set both errors back to 0 and choose R_L = 100 Ω. Predict which element now sits next to the load and its reactance.",
        check: (s) => near(s.RL, 100, 1) && s.eL === 0 && s.eC === 0 && s.rl0 > 40,
        why: "With R_L > R_s the shunt element goes across the load and the series element on the source side. Q = √(100/50 − 1) = 1 again, so |X_shunt| = R_L/Q = 100 Ω (0.16 pF at 10 GHz) and |X_series| = Q·R_s = 50 Ω (0.80 nH). The bandwidth is the same as for 25 Ω: an ideal L-match depends only on the ratio of the two resistances." },
    ],
  },
  "rf-link": {
    goal: "How do photocurrent, Vπ and laser RIN set an analog photonic link's gain, noise figure and dynamic range?",
    tasks: [
      { do: "The lab opens on the worked lithium niobate link: Vπ = 5 V, 12.5 mW at the photodiode, g ≈ −10 dB, NF ≈ 32 dB. Predict the optical power needed for unity gain, then raise P_avg until the link has no loss.",
        check: (s) => near(s.Vpi, 5, 0.03) && near(s.resp, 0.8, 0.005) && s.gdB >= -0.05 && s.gdB < 1,
        why: "Unity gain needs I_D = Vπ/(πR) = 31.8 mA, which is 40 mW at 0.8 A/W. Each dB of optical power buys 2 dB of RF gain. The noise figure barely moves, from 32 dB to about 31.4 dB, because RIN dominates and its contribution to F, RIN·Vπ²/(π²R·kT₀), does not depend on optical power at all." },
      { do: "Return to 12.5 mW and replace the modulator with a thin-film lithium niobate device of Vπ = 1 V. Predict the gain and noise figure.",
        check: (s) => near(s.Vpi, 1, 0.03) && near(s.Pavg, 12.5, 0.3) && near(s.resp, 0.8, 0.005) && near(s.rin, -160, 0.5),
        why: "g = (π × 0.01 × 50 / 1)² = 2.47, or +3.9 dB, and NF ≈ 18 dB: both improve by 14 dB from Vπ alone. The SFDR, however, stays near 110 dB·Hz^⅔: the output intercept 4I_D²R = +13 dBm is unchanged, and the output noise, dominated by RIN·I_D²R, is unchanged too. The input intercept 4Vπ²/(π²R) falls by the same 14 dB the gain rises, so in the RIN limit a lower Vπ buys gain and noise figure but not dynamic range." },
      { do: "With Vπ = 1 V and 12.5 mW, RIN still dominates. Lower the laser RIN until shot noise becomes the largest excess term. Predict the RIN needed.",
        check: (s) => s.Vpi <= 1.05 && near(s.Pavg, 12.5, 0.3) && s.dom === "shot",
        why: "The shot term is 2q·Vπ²/(π²I_D R·kT₀) ≈ 16 and the RIN term RIN·Vπ²/(π²R·kT₀) ≈ 51 at −160 dB/Hz, so RIN must fall about 5 dB, to −165 dB/Hz or below. At −170 dB/Hz the noise figure is about 13.6 dB. Below that, only more photocurrent helps, and the shot term falls only as 1/I_D: the practical limits are then photodiode power handling and laser RIN, which is why low-noise links use balanced detection and high-power photodiodes." },
    ],
  },
});
