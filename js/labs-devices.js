// Labs for the Semiconductor devices tree: abrupt pn junction depletion and capacitance.
(function () {
  const sup = (e) => String(e).replace(/-/g, "⁻").replace(/[0-9]/g, (d) => "⁰¹²³⁴⁵⁶⁷⁸⁹"[d]);
  const dens = (l) => { const e = Math.floor(l + 1e-9), m = 10 ** (l - e); return (m < 1.05 ? "" : m.toFixed(1) + "×") + "10" + sup(e) + " cm⁻³"; };
  const sci = (x, d = 2) => { if (x === 0) return "0"; const e = Math.floor(Math.log10(Math.abs(x))); return (x / 10 ** e).toFixed(d) + "×10" + sup(e); };
  const len = (cm) => { const um = cm * 1e4; return um >= 1 ? fmt(um, um >= 10 ? 1 : 2) + " µm" : fmt(um * 1000, 0) + " nm"; };
  // Material data at 300 K. Ec0 is a rough critical field for avalanche at 10¹⁶ cm⁻³.
  const MATS = [
    { name: "Si", er: 11.7, ni: 1.0e10, Eg: 1.12, Ec0: 4e5 },
    { name: "Ge", er: 16.0, ni: 2.0e13, Eg: 0.66, Ec0: 2e5 },
    { name: "InP", er: 12.5, ni: 1.3e7, Eg: 1.34, Ec0: 5.5e5 },
  ];
  const q = 1.602177e-19, e0 = 8.854e-14, kT = 0.025852;

  LABS.push({
    id: "dev-pn",
    title: "pn junction depletion and capacitance",
    module: "dev-pn",
    desc: "An abrupt pn junction (p side on the left, n side on the right) in the depletion approximation at 300 K. The top plot shows the space-charge density ρ = −qN_A and +qN_D; the bottom plot shows the magnitude of the electric field, which peaks at the junction. The breakdown estimate uses a rough doping-dependent critical field and ignores edge effects and tunnelling.",
    render(el) {
      const cv = canvas(el, 320);
      const out = readout(el);
      const v = sliders(el, [
        { k: "mat", label: "Material (0 = Si, 1 = Ge, 2 = InP)", v: 0, min: 0, max: 2, step: 1, fmt: (x) => MATS[x].name },
        { k: "lNA", label: "Acceptor doping N_A (p side)", v: 17, min: 14, max: 19, step: 0.05, fmt: dens },
        { k: "lND", label: "Donor doping N_D (n side)", v: 16, min: 14, max: 19, step: 0.05, fmt: dens },
        { k: "VR", label: "Reverse bias V_R", v: 0, min: 0, max: 50, step: 0.1, unit: "V" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const m = MATS[v.mat], NA = 10 ** v.lNA, ND = 10 ** v.lND, VR = v.VR, es = m.er * e0;
        const VbiND = kT * Math.log((NA * ND) / (m.ni * m.ni)), degen = VbiND > m.Eg, Vbi = Math.min(VbiND, m.Eg); // non-degenerate formula; cap at E_g when both sides are degenerately doped
        const Wof = (V) => Math.sqrt(((2 * es * V) / q) * (1 / NA + 1 / ND));
        const W = Wof(Vbi + VR), W0 = Wof(Vbi);
        const xn = (W * NA) / (NA + ND), xp = (W * ND) / (NA + ND);
        const Emax = (2 * (Vbi + VR)) / W;
        const CA = es / W, C0 = es / W0;
        const Neff = (NA * ND) / (NA + ND);
        const Ecrit = m.Ec0 / Math.max(0.3, 1 - Math.log10(Neff / 1e16) / 3);
        const VBR = (es * Ecrit * Ecrit) / (2 * q * Neff) - Vbi;
        el.state = { ...v, mat: m.name, NA, ND, VR, Vbi, W, xn, xp, Emax, CA, C0, Cratio: CA / C0, CfF: CA * 1e7, Ecrit, VBR };
        // plot
        const g = cv.fit(), Wd = cv.w(), H = cv.h, pad = 34;
        g.clearRect(0, 0, Wd, H);
        const span = 1.6 * W, x0 = -xp - 0.3 * W;
        const X = (x) => pad + ((x - x0) / span) * (Wd - pad - 14);
        const h1 = 150, mid = 10 + (h1 - 30) / 2;
        // charge panel
        g.strokeStyle = css("--line"); g.lineWidth = 1;
        g.beginPath(); g.moveTo(pad, 10); g.lineTo(pad, h1 - 20); g.moveTo(pad, mid); g.lineTo(Wd - 10, mid); g.stroke();
        const rmax = Math.max(NA, ND), hh = (h1 - 30) / 2 - 4;
        const hA = Math.max(1.5, (NA / rmax) * hh), hD = Math.max(1.5, (ND / rmax) * hh);
        g.globalAlpha = 0.45;
        g.fillStyle = css("--violet"); g.fillRect(X(-xp), mid, X(0) - X(-xp), hA);
        g.fillStyle = css("--teal"); g.fillRect(X(0), mid - hD, X(xn) - X(0), hD);
        g.globalAlpha = 1;
        g.strokeStyle = css("--violet"); g.strokeRect(X(-xp), mid, X(0) - X(-xp), hA);
        g.strokeStyle = css("--teal"); g.strokeRect(X(0), mid - hD, X(xn) - X(0), hD);
        g.fillStyle = css("--muted"); g.font = "11px -apple-system, sans-serif";
        g.fillText("ρ (charge density)", pad + 6, 20);
        g.fillText("p, neutral", pad + 6, mid - 6); g.fillText("n, neutral", Wd - 70, mid + 14);
        g.fillText("−qN_A", Math.max(pad + 4, X(-xp) - 2), Math.min(h1 - 22, mid + hA + 12));
        g.fillText("+qN_D", X(xn) + 4, mid - hD + 10);
        // field panel
        const top = h1 + 4, base = H - 24, Ehh = base - top - 18;
        g.strokeStyle = css("--line");
        g.beginPath(); g.moveTo(pad, top); g.lineTo(pad, base); g.lineTo(Wd - 10, base); g.stroke();
        const Escale = Math.max(Emax, Ecrit) * 1.08, Y = (E) => base - (E / Escale) * Ehh;
        g.fillStyle = css("--accent"); g.globalAlpha = 0.18;
        g.beginPath(); g.moveTo(X(-xp), base); g.lineTo(X(0), Y(Emax)); g.lineTo(X(xn), base); g.closePath(); g.fill();
        g.globalAlpha = 1; g.strokeStyle = css("--accent"); g.lineWidth = 2;
        g.beginPath(); g.moveTo(X(x0), base); g.lineTo(X(-xp), base); g.lineTo(X(0), Y(Emax)); g.lineTo(X(xn), base); g.lineTo(X(x0 + span), base); g.stroke();
        g.strokeStyle = css("--bad"); g.lineWidth = 1; g.setLineDash([5, 4]);
        g.beginPath(); g.moveTo(pad, Y(Ecrit)); g.lineTo(Wd - 10, Y(Ecrit)); g.stroke(); g.setLineDash([]);
        g.fillStyle = css("--bad"); g.fillText("≈ critical field " + sci(Ecrit, 1) + " V/cm", Wd - 190, Y(Ecrit) - 4);
        g.fillStyle = css("--muted"); g.fillText("|E| (field magnitude)", pad + 6, top + 12);
        g.fillText("|E_max| = " + sci(Emax, 2) + " V/cm", X(0) + 6, Math.max(top + 26, Y(Emax) + 4));
        // depletion edges and position ticks
        g.strokeStyle = css("--line"); g.setLineDash([3, 3]);
        [-xp, 0, xn].forEach((x) => { g.beginPath(); g.moveTo(X(x), 10); g.lineTo(X(x), base); g.stroke(); });
        g.setLineDash([]);
        g.fillStyle = css("--muted");
        g.fillText("−x_p", X(-xp) - 12, base + 14); g.fillText("0", X(0) - 3, base + 14); g.fillText("x_n", X(xn) - 6, base + 14);
        g.fillText("plot width " + len(span) + ";  W = " + len(W), Wd - 210, base + 14);
        const beyond = Emax >= Ecrit;
        out([
          ["Material", m.name + " (E_g " + m.Eg + " eV, n_i " + sci(m.ni, 1) + " cm⁻³)"],
          ["Built-in potential V_bi", fmt(Vbi, 3) + " V" + (degen ? " (capped at E_g: doping is degenerate, formula invalid)" : ""), degen ? css("--warn") : css("--accent")],
          ["Depletion width W", len(W), css("--accent")],
          ["  of which x_p / x_n", len(xp) + " / " + len(xn)],
          ["Capacitance per area ε/W", fmt(CA * 1e9, 2) + " nF/cm² = " + fmt(CA * 1e7, 3) + " fF/µm²"],
          ["C(V_R) / C(0)", fmt(CA / C0, 3)],
          ["Peak field |E_max|", sci(Emax, 2) + " V/cm"],
          ["Rough breakdown estimate V_BR", VBR > 0 ? fmt(VBR, 1) + " V" : "below 0 V (tunnelling regime)"],
          ["Status", beyond ? "beyond breakdown: avalanche (or tunnelling) current flows" : "below breakdown", beyond ? css("--bad") : null],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "dev-pn": {
    goal: "How do doping, reverse bias and the semiconductor's bandgap set the depletion width, the field and the capacitance of a junction?",
    tasks: [
      { do: "Make a one-sided silicon junction: N_A = 10¹⁸, N_D = 10¹⁶ cm⁻³, zero bias. Predict what fraction of the depletion width lies on the n side, then check it.", check: (s) => s.mat === "Si" && near(s.lNA, 18, 0.03) && near(s.lND, 16, 0.03) && s.VR < 0.05,
        why: "Charge neutrality N_A x_p = N_D x_n puts 99% of W (0.33 µm) on the lightly doped n side. The heavy side barely matters: W, the capacitance and the breakdown voltage are all set by N_D, which is why C–V profiling measures the doping of the light side. V_bi = 0.0259 ln(10³⁴/10²⁰) = 0.83 V." },
      { do: "Keeping that junction, predict the reverse bias that halves the capacitance, then find it with the slider.", check: (s) => s.mat === "Si" && near(s.Cratio, 0.5, 0.01),
        why: "C ∝ (V_bi + V_R)^(−1/2), so halving C needs four times the total potential: V_R = 3V_bi ≈ 2.5 V. The built-in potential matters at low bias; at 20 V it is a 4% correction. This square-root law is what makes a reverse-biased junction a varactor." },
      { do: "Switch to germanium with the same doping. Predict how V_bi changes, then raise the reverse bias until the peak field reaches the critical field.", check: (s) => s.mat === "Ge" && near(s.lNA, 18, 0.03) && near(s.lND, 16, 0.03) && s.Emax >= s.Ecrit,
        why: "V_bi falls to 0.44 V because n_i is 2000 times larger: ΔV_bi = 2(kT/q) ln 2000 ≈ 0.39 V. Ge's critical field (≈ 2×10⁵ V/cm) is about half silicon's, and V_BR ∝ E_crit², so breakdown arrives near 17 V instead of about 50 V. Narrow-gap junctions are leakier and break down sooner, a constraint on Ge photodiodes and the reason APDs multiply in a wider-gap layer." },
    ],
  },
});
