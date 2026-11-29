// Interactive labs. Each lab renders into an element and wires its own controls.
const css = (v) => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fmt = (x, d = 2) => Number(x).toFixed(d);

function sliders(el, defs, onChange) {
  const box = document.createElement("div");
  box.className = "controls";
  const vals = {};
  defs.forEach((d) => {
    vals[d.k] = d.v;
    const w = document.createElement("label");
    w.className = "ctl";
    w.innerHTML = `${d.label} <span class="v"></span><input data-k="${d.k}" type="range" min="${d.min}" max="${d.max}" step="${d.step}" value="${d.v}">`;
    const out = w.querySelector(".v");
    const inp = w.querySelector("input");
    const show = () => (out.textContent = (d.fmt ? d.fmt(vals[d.k]) : vals[d.k]) + (d.unit ? " " + d.unit : ""));
    inp.addEventListener("input", () => { vals[d.k] = +inp.value; show(); onChange(vals); });
    show();
    box.appendChild(w);
  });
  el.appendChild(box);
  return vals;
}

function canvas(el, h = 300) {
  const c = document.createElement("canvas");
  el.appendChild(c);
  const fit = () => {
    const dpr = window.devicePixelRatio || 1;
    c.width = c.clientWidth * dpr;
    c.height = h * dpr;
    c.style.height = h + "px";
    const g = c.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    return g;
  };
  return { c, fit, w: () => c.clientWidth, h };
}

function readout(el) {
  const r = document.createElement("div");
  r.className = "readout";
  el.appendChild(r);
  return (items) => (r.innerHTML = items.map(([k, v, color]) => `<div>${k}<strong style="${color ? "color:" + color : ""}">${v}</strong></div>`).join(""));
}

function axes(g, W, H, pad, xl, yl) {
  g.strokeStyle = css("--line"); g.lineWidth = 1;
  g.beginPath(); g.moveTo(pad, 10); g.lineTo(pad, H - pad); g.lineTo(W - 10, H - pad); g.stroke();
  g.fillStyle = css("--muted"); g.font = "12px -apple-system, sans-serif";
  g.fillText(xl, W - 10 - g.measureText(xl).width, H - pad - 8);
  g.save(); g.translate(14, 14 + g.measureText(yl).width); g.rotate(-Math.PI / 2); g.fillText(yl, 0, 0); g.restore();
}

window.LABS = [
  {
    id: "budget", title: "Link budget", module: "optics",
    desc: "Add up a CPO link from laser to receiver. Margin above zero means the link closes.",
    render(el) {
      const out = readout(el);
      const bars = document.createElement("div"); bars.className = "bars";
      const v = sliders(el, [
        { k: "laser", label: "Laser power (before split)", v: 12, min: 0, max: 20, step: 0.5, unit: "dBm" },
        { k: "elsc", label: "Laser-to-chip coupling + PM fibre", v: 2.5, min: 0, max: 8, step: 0.25, unit: "dB" },
        { k: "split", label: "Split ratio (lanes per laser)", v: 4, min: 1, max: 16, step: 1, unit: "×" },
        { k: "mod", label: "Modulator insertion + ER penalty", v: 4.5, min: 1, max: 10, step: 0.25, unit: "dB" },
        { k: "out", label: "Chip-to-fibre coupler (each)", v: 1.5, min: 0.5, max: 4, step: 0.25, unit: "dB" },
        { k: "conn", label: "Connectors", v: 2, min: 0, max: 8, step: 1, unit: "" },
        { k: "connl", label: "Loss per connector", v: 0.5, min: 0.1, max: 1, step: 0.05, unit: "dB" },
        { k: "km", label: "Fibre length", v: 0.5, min: 0, max: 2, step: 0.05, unit: "km" },
        { k: "pen", label: "Other penalties (crosstalk, RIN)", v: 1.5, min: 0, max: 5, step: 0.25, unit: "dB" },
        { k: "sens", label: "Receiver sensitivity", v: -9, min: -14, max: -3, step: 0.5, unit: "dBm" },
      ], draw);
      el.appendChild(bars);
      function draw() {
        const split = 10 * Math.log10(v.split);
        const items = [
          ["Laser coupling", v.elsc, "var(--violet)"], ["Splitting", split, "var(--violet)"],
          ["Modulator", v.mod, "var(--accent)"], ["Couplers (×2)", 2 * v.out, "var(--warn)"],
          ["Connectors", v.conn * v.connl, "var(--warn)"], ["Fibre", v.km * 0.35, "var(--accent-2)"],
          ["Penalties", v.pen, "var(--bad)"],
        ];
        const total = items.reduce((s, i) => s + i[1], 0);
        const rx = v.laser - total;
        const margin = rx - v.sens;
        el.state = { ...v, margin, total };
        out([
          ["Total loss", fmt(total, 1) + " dB"], ["Power at receiver", fmt(rx, 1) + " dBm"],
          ["Margin", fmt(margin, 1) + " dB", margin >= 0 ? css("--accent-2") : css("--bad")],
          ["Verdict", margin >= 2 ? "Closes with margin" : margin >= 0 ? "Barely closes" : "Fails", margin >= 0 ? css("--accent-2") : css("--bad")],
        ]);
        const max = Math.max(...items.map((i) => i[1]), 1);
        bars.innerHTML = items.map(([k, d, c]) => `<div class="bar"><span>${k}</span><div class="track"><div class="seg" style="width:${(100 * d) / max}%;background:${c}"></div></div><span class="mono">${fmt(d, 2)} dB</span></div>`).join("");
      }
      draw();
    },
  },
  {
    id: "power", title: "Switch power: pluggable vs LPO vs CPO", module: "why",
    desc: "Interconnect power for a whole switch. Defaults are illustrative; change them to match a datasheet you trust.",
    render(el) {
      const out = readout(el);
      const bars = document.createElement("div"); bars.className = "bars";
      const v = sliders(el, [
        { k: "bw", label: "Switch bandwidth", v: 102.4, min: 12.8, max: 409.6, step: 12.8, unit: "Tb/s", fmt: (x) => fmt(x, 1) },
        { k: "dh", label: "DSP pluggable: host SerDes", v: 5, min: 1, max: 10, step: 0.5, unit: "pJ/b" },
        { k: "dm", label: "DSP pluggable: module", v: 16, min: 5, max: 30, step: 0.5, unit: "pJ/b" },
        { k: "lh", label: "LPO: host SerDes", v: 6, min: 1, max: 10, step: 0.5, unit: "pJ/b" },
        { k: "lm", label: "LPO: module", v: 8, min: 2, max: 20, step: 0.5, unit: "pJ/b" },
        { k: "ch", label: "CPO: on-package SerDes", v: 1.5, min: 0.2, max: 5, step: 0.1, unit: "pJ/b" },
        { k: "cm", label: "CPO: engine incl. laser", v: 4.5, min: 1, max: 20, step: 0.5, unit: "pJ/b" },
        { k: "pue", label: "Cooling overhead (PUE)", v: 1.3, min: 1, max: 2, step: 0.05, unit: "×" },
      ], draw);
      el.appendChild(bars);
      const leg = document.createElement("div"); leg.className = "legend";
      leg.innerHTML = `<span><i style="background:var(--accent)"></i>Host SerDes</span><span><i style="background:var(--violet)"></i>Module / engine</span>`;
      el.appendChild(leg);
      function draw() {
        const T = v.bw * 1e12 * 1e-12; // W per pJ/b
        const rows = [["DSP pluggable", v.dh, v.dm], ["LPO", v.lh, v.lm], ["CPO", v.ch, v.cm]].map(([n, a, b]) => [n, a * T, b * T]);
        const max = Math.max(...rows.map((r) => r[1] + r[2]));
        bars.innerHTML = rows.map(([n, a, b]) => `<div class="bar"><span>${n}</span><div class="track"><div class="seg" style="width:${(100 * a) / max}%;background:var(--accent)"></div><div class="seg" style="width:${(100 * b) / max}%;background:var(--violet)"></div></div><span class="mono">${fmt(a + b, 0)} W</span></div>`).join("");
        el.state = { ...v, plug: rows[0][1] + rows[0][2], lpo: rows[1][1] + rows[1][2], cpo: rows[2][1] + rows[2][2] };
        const save = (rows[0][1] + rows[0][2] - rows[2][1] - rows[2][2]) * v.pue;
        out([
          ["Pluggable total", fmt(rows[0][1] + rows[0][2], 0) + " W"], ["CPO total", fmt(rows[2][1] + rows[2][2], 0) + " W"],
          ["Saved per switch, incl. cooling", fmt(save / 1000, 2) + " kW", css("--accent-2")],
          ["Saved per 1,000 switches, per year", fmt((save * 8.766) / 1000, 1) + " GWh"],
        ]);
      }
      draw();
    },
  },
  {
    id: "ring", title: "Micro-ring resonator", module: "interfere",
    desc: "Transmission of an all-pass ring past a fixed laser line (dashed). Heat the ring and watch the resonance walk away; apply voltage to modulate.",
    render(el) {
      const cv = canvas(el, 300);
      const out = readout(el);
      const v = sliders(el, [
        { k: "R", label: "Ring radius", v: 5, min: 2, max: 20, step: 0.5, unit: "µm" },
        { k: "Q", label: "Loaded Q", v: 8000, min: 1000, max: 40000, step: 500, unit: "" },
        { k: "dT", label: "Temperature change", v: 0, min: -2, max: 2, step: 0.05, unit: "°C" },
        { k: "heat", label: "Heater correction", v: 0, min: -200, max: 200, step: 1, unit: "pm" },
        { k: "V", label: "Modulator voltage", v: 0, min: 0, max: 2, step: 0.05, unit: "V" },
        { k: "span", label: "View span", v: 2, min: 0.4, max: 30, step: 0.2, unit: "nm" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function T(lam, lres, fsr, Q) {
        const fwhm = lres / Q; // nm
        const F = fsr / fwhm; // finesse
        // critically-ish coupled all-pass ring via Airy-like dip, extinction ~ 20 dB
        const phi = (2 * Math.PI * (lam - lres)) / fsr;
        const s = Math.sin(phi / 2) ** 2;
        const k = (2 * F / Math.PI) ** 2;
        return 0.01 + 0.99 * (k * s) / (1 + k * s);
      }
      function draw() {
        const g = cv.fit(); const W = cv.w(), H = cv.h, pad = 40;
        const lam0 = 1310, ng = 4.2, L = 2 * Math.PI * v.R * 1e3; // nm
        const fsr = (lam0 * lam0) / (ng * L);
        const lres = lam0 + 0.055 * v.dT + v.heat / 1000 - 0.03 * v.V + fsr * 0; // rings shift ~30 pm/V
        // place resonance designed exactly on laser at rest
        g.clearRect(0, 0, W, H); axes(g, W, H, pad, "wavelength (nm, relative to laser)", "transmission");
        const x = (l) => pad + ((l - (lam0 - v.span / 2)) / v.span) * (W - pad - 10);
        const y = (t) => H - pad - t * (H - pad - 20);
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 600; i++) { const l = lam0 - v.span / 2 + (v.span * i) / 600; const t = T(l, lres, fsr, v.Q); i ? g.lineTo(x(l), y(t)) : g.moveTo(x(l), y(t)); }
        g.stroke();
        g.setLineDash([5, 4]); g.strokeStyle = css("--bad"); g.beginPath(); g.moveTo(x(lam0), 15); g.lineTo(x(lam0), H - pad); g.stroke(); g.setLineDash([]);
        g.fillStyle = css("--muted"); g.font = "11px sans-serif";
        [-0.5, -0.25, 0, 0.25, 0.5].forEach((f) => { const l = lam0 + f * v.span; g.fillText((f * v.span).toFixed(2), x(l) - 12, H - pad + 14); });
        const tLaser = T(lam0, lres, fsr, v.Q);
        const tOff = T(lam0, lres + 0.03 * v.V, fsr, v.Q);
        el.state = { ...v, fsr, tLaser };
        out([
          ["FSR", fmt(fsr, 2) + " nm"], ["Linewidth", fmt((lam0 / v.Q) * 1000, 0) + " pm"],
          ["Resonance offset", fmt((lres - lam0) * 1000, 0) + " pm"],
          ["Transmission at laser", fmt(100 * tLaser, 0) + "%"],
          ["Photon lifetime", fmt((v.Q * lam0 * 1e-9) / (2 * Math.PI * 3e8) * 1e12, 1) + " ps"],
          ["Optical bandwidth c/(λQ)", fmt(3e8 / (lam0 * 1e-9 * v.Q) / 1e9, 1) + " GHz"],
          ["Modulation depth vs 0 V", fmt(Math.abs(10 * Math.log10(tLaser / tOff)), 1) + " dB"],
        ]);
      }
      draw();
    },
  },
];
