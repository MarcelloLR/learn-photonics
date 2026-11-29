LABS.push({
  id: "slab", title: "Slab waveguide modes", module: "guide",
  desc: "Exact TE modes of a symmetric slab waveguide, solved from the transverse resonance condition. The plot shows each guided mode's field across the core (shaded) and cladding.",
  render(el) {
    const cv = canvas(el, 260);
    const out = readout(el);
    const v = sliders(el, [
      { k: "n1", label: "Core index", v: 3.48, min: 1.5, max: 3.5, step: 0.01, unit: "" },
      { k: "n2", label: "Cladding index", v: 1.444, min: 1.0, max: 1.6, step: 0.002, unit: "" },
      { k: "d", label: "Core thickness", v: 150, min: 20, max: 1000, step: 5, unit: "nm" },
      { k: "lam", label: "Wavelength", v: 1.55, min: 1.2, max: 1.65, step: 0.01, unit: "µm" },
    ], draw);
    el.insertBefore(el.lastChild, cv.c);
    window.addEventListener("resize", draw);
    // Mode m satisfies k0·d·sqrt(n1²−n²) = 2·atan(sqrt(n²−n2²)/sqrt(n1²−n²)) + mπ  (TE, symmetric slab)
    function solve(m, k0, d, n1, n2) {
      const f = (n) => { const kap = k0 * Math.sqrt(n1 * n1 - n * n), gam = k0 * Math.sqrt(n * n - n2 * n2); return kap * d - 2 * Math.atan(gam / kap) - m * Math.PI; };
      let lo = n2 + 1e-9, hi = n1 - 1e-9;
      if (f(lo) < 0) return null;
      for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; f(mid) > 0 ? (lo = mid) : (hi = mid); }
      return (lo + hi) / 2;
    }
    function field(m, n, k0, d, n1, n2, x) {
      const kap = k0 * Math.sqrt(n1 * n1 - n * n), gam = k0 * Math.sqrt(n * n - n2 * n2), h = d / 2;
      const inside = (y) => (m % 2 === 0 ? Math.cos(kap * y) : Math.sin(kap * y));
      if (Math.abs(x) <= h) return inside(x);
      return inside(Math.sign(x) * h) * Math.exp(-gam * (Math.abs(x) - h));
    }
    function draw() {
      const k0 = (2 * Math.PI) / (v.lam * 1000), d = v.d, n1 = v.n1, n2 = Math.min(v.n2, v.n1 - 0.01);
      const NA = Math.sqrt(n1 * n1 - n2 * n2), V = (k0 * d * NA) / 2;
      const modes = [];
      for (let m = 0; m < 12; m++) { const n = solve(m, k0, d, n1, n2); if (n === null) break; modes.push(n); }
      const span = Math.max(3 * d, 1500), g = cv.fit(), W = cv.w(), H = cv.h, pad = 20;
      const X = (x) => pad + ((x + span / 2) / span) * (W - 2 * pad), Y = (y) => H / 2 - y * (H / 2 - pad);
      g.clearRect(0, 0, W, H);
      g.fillStyle = css("--accent") + "22"; g.fillRect(X(-d / 2), pad / 2, X(d / 2) - X(-d / 2), H - pad);
      g.strokeStyle = css("--line"); g.beginPath(); g.moveTo(pad, Y(0)); g.lineTo(W - pad, Y(0)); g.stroke();
      const cols = [css("--accent"), css("--violet"), css("--warn"), css("--accent-2")];
      let conf = 0;
      modes.slice(0, 4).forEach((n, m) => {
        let mx = 0; const pts = [];
        for (let i = 0; i <= 500; i++) { const x = -span / 2 + (span * i) / 500; const e = field(m, n, k0, d, n1, n2, x); pts.push([x, e]); mx = Math.max(mx, Math.abs(e)); }
        g.strokeStyle = cols[m]; g.lineWidth = m ? 1.5 : 2.5; g.beginPath();
        pts.forEach(([x, e], i) => (i ? g.lineTo(X(x), Y(e / mx)) : g.moveTo(X(x), Y(e / mx))));
        g.stroke();
        if (m === 0) { let inC = 0, tot = 0; pts.forEach(([x, e]) => { tot += e * e; if (Math.abs(x) <= d / 2) inC += e * e; }); conf = inC / tot; }
      });
      g.fillStyle = css("--muted"); g.font = "12px sans-serif"; g.fillText(`core ${d} nm (shaded), plot spans ${fmt(span / 1000, 1)} µm`, pad, H - 6);
      const cutoff = (v.lam * 1000) / (2 * NA);
      el.state = { ...v, modes: modes.length, neff: modes[0], conf };
      out([
        ["Guided TE modes", String(modes.length), modes.length === 1 ? css("--accent") : css("--warn")],
        ["n_eff of mode 0", modes[0] ? fmt(modes[0], 3) : "none"],
        ["n_eff of mode 1", modes[1] ? fmt(modes[1], 3) : "not guided"],
        ["Power in core (mode 0)", fmt(100 * conf, 0) + "%"],
        ["NA", fmt(NA, 2)],
        ["Single-mode limit λ/(2·NA)", fmt(cutoff, 0) + " nm"],
      ]);
    }
    draw();
  },
});
