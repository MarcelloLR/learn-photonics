// Labs for the Optical sensing tree: FMCW LiDAR beat frequencies and an OTDR trace simulator.
(function () {
  const C = 299792458;
  const db = (x) => 10 * Math.log10(x);
  const line = (g, pts, color, width, dash) => {
    g.strokeStyle = color; g.lineWidth = width || 2; g.setLineDash(dash || []); g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke(); g.setLineDash([]);
  };
  const mhz = (f) => (Math.abs(f) >= 1e9 ? fmt(f / 1e9, 3) + " GHz" : fmt(f / 1e6, Math.abs(f) < 1e7 ? 2 : 1) + " MHz");
  const rng = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const gauss = (r) => Math.sqrt(-2 * Math.log(r() + 1e-12)) * Math.cos(2 * Math.PI * r());

  LABS.push({
    id: "sen-fmcw",
    title: "FMCW LiDAR: beat frequency, range and Doppler",
    module: "sen-lidar",
    desc: "A 1550 nm laser is swept linearly up by B in time T and back down again (a triangular chirp). The echo from a target at range R returns after τ = 2R/c and is Doppler-shifted by f_D = 2v/λ (v positive when approaching). The top plot shows transmit and echo frequency against time; the bottom plot shows the beat spectrum of one up-chirp (green) and one down-chirp (violet, dashed), each a sinc² peak of width 1/T from a record of length T. An optional second target sits behind the first at the same speed; the two peaks are summed in power. A real-valued receiver sees only |f|; an I/Q receiver (90° hybrid) sees the sign.",
    render(el) {
      const cv = canvas(el, 360);
      const out = readout(el);
      const v = sliders(el, [
        { k: "R", label: "Target range R", v: 150, min: 1, max: 300, step: 0.5, unit: "m" },
        { k: "v", label: "Radial speed v (+ approaching)", v: 25, min: -50, max: 50, step: 0.5, unit: "m/s" },
        { k: "B", label: "Chirp bandwidth B", v: 1, min: 0.2, max: 5, step: 0.05, unit: "GHz" },
        { k: "T", label: "Chirp duration T (one ramp)", v: 10, min: 1, max: 50, step: 0.5, unit: "µs" },
        { k: "sep", label: "Second target behind the first", v: 0, min: 0, max: 100, step: 0.5, fmt: (x) => (x === 0 ? "off" : fmt(x, 1) + " cm") },
        { k: "iq", label: "Receiver", v: 0, min: 0, max: 1, step: 1, fmt: (x) => (x ? "I/Q (signed frequency)" : "single photodiode (|f| only)") },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      const lam = 1.55e-6;
      function draw() {
        const B = v.B * 1e9, T = v.T * 1e-6, R = v.R, kap = B / T, tau = (2 * R) / C;
        const fb = kap * tau, fD = (2 * v.v) / lam, fUp = fb - fD, fDown = fb + fD;
        const R2 = R + v.sep / 100, fb2 = (kap * 2 * R2) / C;
        const dR = C / (2 * B);
        const seen = (f) => (v.iq ? f : Math.abs(f));
        const fbE = (seen(fUp) + seen(fDown)) / 2, fDE = (seen(fDown) - seen(fUp)) / 2;
        const Rest = (fbE * C * T) / (2 * B), vest = (fDE * lam) / 2;
        const resolved = v.sep > 0 && v.sep / 100 >= dR;
        const fMax = Math.max(Math.abs(fUp), Math.abs(fDown), v.sep > 0 ? Math.abs(fb2 + fD) : 0);
        el.state = { ...v, Bhz: B, Ts: T, tau, fb, fD, fUp, fDown, dR, Rest, vest, resolved, fMax, rate: 1 / (2 * T), ambiguous: tau >= T };
        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 38;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        // top panel: frequency against time over two triangle periods
        const h1 = 150, Tt = 4 * T;
        const Xt = (t) => pad + (t / Tt) * (W - pad - 12);
        const flo = Math.min(0, fD) - 0.08 * B, fhi = B + Math.max(0, fD) + 0.08 * B;
        const Yf = (f) => 8 + ((fhi - f) / (fhi - flo)) * (h1 - 30);
        const tri = (t) => { const u = ((t % (2 * T)) + 2 * T) % (2 * T); return u < T ? (B * u) / T : B * (2 - u / T); };
        g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, 8); g.lineTo(pad, h1 - 22); g.lineTo(W - 12, h1 - 22); g.stroke();
        const ptx = [], prx = [];
        for (let i = 0; i <= 600; i++) {
          const t = (Tt * i) / 600;
          ptx.push([Xt(t), Yf(tri(t))]);
          if (t >= tau) prx.push([Xt(t), Yf(tri(t - tau) + fD)]);
        }
        line(g, ptx, css("--accent"), 2);
        line(g, prx, css("--violet"), 2);
        g.fillStyle = css("--muted");
        g.fillText("optical frequency − ν₀ (0 to B = " + fmt(v.B, 2) + " GHz)", pad + 6, 18);
        for (let k = 1; k <= 4; k++) g.fillText(k + "T", Xt(k * T) - 6, h1 - 9);
        g.fillStyle = css("--accent"); g.fillText("transmit", W - 120, 18);
        g.fillStyle = css("--violet"); g.fillText("echo: delayed by τ = " + fmt(tau * 1e6, 3) + " µs, shifted by f_D", W - 290, 32);
        // bottom panel: beat spectra
        const top = h1 + 8, bot = H - 26;
        const zoom = v.sep > 0;
        let fl, fh;
        if (zoom) { const c0 = seen(fUp); fl = c0 - 3 / T; fh = c0 + 12 / T; }
        else { const m = Math.max(1.2 * fMax, 10e6); fl = v.iq ? -m : 0; fh = m; }
        const Xf = (f) => pad + ((f - fl) / (fh - fl)) * (W - pad - 12);
        const Yd = (d) => top + 6 + (-Math.max(-40, d) / 40) * (bot - top - 12);
        g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, top); g.lineTo(pad, bot); g.lineTo(W - 12, bot); g.stroke();
        if (fl < 0) { g.setLineDash([3, 3]); g.beginPath(); g.moveTo(Xf(0), top); g.lineTo(Xf(0), bot); g.stroke(); g.setLineDash([]); }
        const sinc2 = (x) => (Math.abs(x) < 1e-9 ? 1 : (Math.sin(Math.PI * x) / (Math.PI * x)) ** 2);
        const spec = (f, list) => { let s = 0; for (const f0 of list) { s += sinc2((f - f0) * T); if (!v.iq) s += sinc2((f + f0) * T); } return db(Math.max(s, 1e-6)); };
        const upList = [fUp], dnList = [fDown];
        if (v.sep > 0) { upList.push(fb2 - fD); dnList.push(fb2 + fD); }
        const pu = [], pd = [];
        for (let i = 0; i <= 1200; i++) {
          const f = fl + ((fh - fl) * i) / 1200;
          pu.push([Xf(f), Yd(spec(f, upList))]); pd.push([Xf(f), Yd(spec(f, dnList))]);
        }
        line(g, pd, css("--violet"), 1.5, [5, 4]);
        line(g, pu, css("--accent"), 2);
        g.fillStyle = css("--muted");
        const lbl = (f) => mhz(f).replace(" ", "");
        g.fillText(lbl(fl), pad, bot + 14);
        g.fillText(lbl(fh), W - 12 - g.measureText(lbl(fh)).width, bot + 14);
        if (fl < 0) g.fillText("0", Xf(0) - 3, bot + 14);
        g.fillText(zoom ? "beat spectrum, zoomed on the up-chirp peaks (0 to −40 dB)" : "beat spectrum (0 to −40 dB)", pad + 6, top + 14);
        out([
          ["Chirp slope κ = B/T", fmt(kap / 1e12, 3) + " MHz/µs"],
          ["Range beat f_b = 2RB/(cT)", mhz(fb), css("--accent")],
          ["Doppler shift f_D = 2v/λ", mhz(fD)],
          ["Up-chirp beat f_b − f_D", mhz(fUp), fUp < 0 ? css("--bad") : null],
          ["Down-chirp beat f_b + f_D", mhz(fDown), fDown < 0 ? css("--bad") : null],
          ["Recovered range", fmt(Rest, 2) + " m", Math.abs(Rest - R) < 0.01 ? css("--accent") : css("--bad")],
          ["Recovered speed", fmt(vest, 2) + " m/s", Math.abs(vest - v.v) < 0.01 ? css("--accent") : css("--bad")],
          ["Range resolution c/2B", fmt(dR * 100, 1) + " cm"],
          ["Second target", v.sep === 0 ? "off" : resolved ? "resolved (separation ≥ c/2B)" : "not resolved", v.sep === 0 ? null : resolved ? css("--accent") : css("--bad")],
          ["Receiver bandwidth needed", mhz(fMax)],
          ["Points per second per channel (1/2T)", fmt(1 / (2 * T) / 1000, 1) + " k" + (tau >= T ? " (echo delay exceeds T!)" : "")],
        ]);
      }
      draw();
    },
  });

  LABS.push({
    id: "sen-otdr",
    title: "OTDR trace: pulse width, averaging and events",
    module: "sen-fibre",
    desc: "A 100 mW pulse is launched into standard single-mode fibre (group index 1.468, capture fraction S = 10⁻³). The trace is the backscatter on the OTDR's 5·log₁₀ scale, so its slope is the one-way attenuation. Events: a fusion splice at 40% of the length, a pair of connectors (0.5 dB each, reflectance −45 dB) near 70%, and a cleaved far end (3.6%, −14.4 dB). The receiver has a noise-equivalent power of 50 fW/√Hz in a bandwidth 1/(2τ), and averaging N traces lowers the noise by √N. The receiver is ideal otherwise: it does not saturate, so dead zones here are set by the pulse length alone. The lower panel zooms on the connector pair.",
    render(el) {
      const cv = canvas(el, 380);
      const out = readout(el);
      const PW = [5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
      const v = sliders(el, [
        { k: "wl", label: "Wavelength", v: 0, min: 0, max: 1, step: 1, fmt: (x) => (x ? "1550 nm (0.20 dB/km)" : "1310 nm (0.35 dB/km)") },
        { k: "iP", label: "Pulse width τ", v: 4, min: 0, max: PW.length - 1, step: 1, fmt: (x) => (PW[x] >= 1000 ? PW[x] / 1000 + " µs" : PW[x] + " ns") },
        { k: "L", label: "Fibre length", v: 50, min: 1, max: 100, step: 0.5, unit: "km" },
        { k: "lN", label: "Averages N", v: 12, min: 8, max: 20, step: 1, fmt: (x) => "2^" + x + " = " + Math.round(2 ** x).toLocaleString("en-GB") },
        { k: "spl", label: "Splice loss", v: 0.1, min: 0, max: 2, step: 0.05, unit: "dB" },
        { k: "sp", label: "Connector pair spacing", v: 200, min: 5, max: 500, step: 5, unit: "m" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      const ng = 1.468, P0 = 0.1, S = 1e-3, NEP = 50e-15;
      function draw() {
        const a = v.wl ? 0.2 : 0.35, as = v.wl ? 0.17 : 0.30; // dB/km total and Rayleigh scattering
        const aNp = a / 4.343 / 1000, asNp = as / 4.343 / 1000; // per metre
        const tauNs = PW[v.iP], tau = tauNs * 1e-9, dz = (C * tau) / (2 * ng);
        const L = v.L * 1000, N = 2 ** v.lN;
        const zS = 0.4 * L, zA = Math.min(0.7 * L, 0.9 * L - v.sp), zB = zA + v.sp;
        const conLoss = 0.5, Rcon = 10 ** -4.5, Rend = 0.036;
        // one-way transmission to z (events included)
        const T1 = (z) => Math.exp(-aNp * z) * 10 ** (-((z > zS ? v.spl : 0) + (z > zA ? conLoss : 0) + (z > zB ? conLoss : 0)) / 10);
        const pbs = (z) => (z < 0 || z > L ? 0 : P0 * S * asNp * T1(z) ** 2); // backscattered power per metre of fibre
        const bsAt = (z) => { // received backscatter at display distance z: scatterers in [z − dz, z]
          const n = 16; let s = 0;
          for (let i = 0; i < n; i++) s += pbs(z - dz * (i + 0.5) / n);
          return (s * dz) / n;
        };
        const refl = [[zA, Rcon], [zB, Rcon], [L, Rend]];
        const reflAt = (z0, z1) => { // peak-hold over the pixel [z0, z1]
          let s = 0;
          for (const [ze, Rr] of refl) if (z1 >= ze && z0 <= ze + dz) s += P0 * Rr * T1(ze - 1e-6) ** 2;
          return s;
        };
        const Pbs0 = P0 * S * asNp * dz;
        const Be = 1 / (2 * tau), sig = (NEP * Math.sqrt(Be)) / Math.sqrt(N);
        const DR = 5 * Math.log10(Pbs0 / sig);
        const lossEnd = (a * L) / 1000 + v.spl + 2 * conLoss;
        const margin = DR - lossEnd, endVisible = margin > 0;
        const resolved = v.sp > dz;
        const tMeas = (N * 2 * ng * L) / C;
        el.state = { ...v, tauNs, dz, a, as, Pbs0, bs0Db: db(Pbs0 / P0), sigma: sig, DR, lossEnd, margin, endVisible, resolved, tMeas, zA, zB };
        // plotting
        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 40;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        const y5 = (p) => 5 * Math.log10(p / P0);
        const yTop = 0, yBot = Math.floor((y5(sig) - 6) / 5) * 5;
        const panel = (t0, t1, zl, zh, seed, label) => {
          const Xz = (z) => pad + ((z - zl) / (zh - zl)) * (W - pad - 12);
          const Y = (y) => t0 + ((yTop - Math.max(yBot, Math.min(yTop, y))) / (yTop - yBot)) * (t1 - t0);
          g.strokeStyle = css("--line"); g.lineWidth = 1; g.beginPath(); g.moveTo(pad, t0); g.lineTo(pad, t1); g.lineTo(W - 12, t1); g.stroke();
          g.fillStyle = css("--muted");
          for (let y = yTop; y >= yBot; y -= 10) { g.fillText(String(y), 8, Y(y) + 4); g.globalAlpha = 0.25; g.beginPath(); g.moveTo(pad, Y(y)); g.lineTo(W - 12, Y(y)); g.stroke(); g.globalAlpha = 1; }
          const span = zh - zl, unitKm = span > 3000;
          const step = unitKm ? (span > 60000 ? 20000 : span > 20000 ? 10000 : span > 6000 ? 2000 : 1000) : span > 600 ? 200 : span > 200 ? 50 : span > 60 ? 20 : 5;
          for (let z = Math.ceil(zl / step) * step; z <= zh; z += step) {
            const t = unitKm ? fmt(z / 1000, 0) + " km" : fmt(z, 0) + " m";
            g.fillText(t, Xz(z) - 12, t1 + 13);
          }
          g.fillText(label, pad + 6, t0 + 12);
          const r = rng(seed), n = 900, pts = [];
          for (let i = 0; i < n; i++) {
            const z0 = zl + (span * i) / n, z1 = zl + (span * (i + 1)) / n;
            const p = bsAt((z0 + z1) / 2) + reflAt(z0, z1) + sig * gauss(r);
            pts.push([Xz((z0 + z1) / 2), Y(y5(Math.max(p, sig * 0.05)))]);
          }
          line(g, pts, css("--accent"), 1.3);
          g.strokeStyle = css("--violet"); g.setLineDash([4, 4]); g.beginPath(); g.moveTo(pad, Y(y5(sig))); g.lineTo(W - 12, Y(y5(sig))); g.stroke(); g.setLineDash([]);
          return { Xz, Y };
        };
        const h1 = 220;
        panel(8, h1 - 20, 0, 1.08 * L, 777, "full trace: 5·log₁₀(P/P₀) dB; violet = rms noise after averaging");
        const w = v.sp + dz, zl = zA - 0.5 * w, zh = zA + 1.6 * w;
        panel(h1 + 10, H - 22, zl, zh, 4242, "zoom on the connector pair");
        out([
          ["Spatial resolution cτ/2n", dz >= 1000 ? fmt(dz / 1000, 2) + " km" : fmt(dz, dz < 10 ? 2 : 1) + " m", css("--accent")],
          ["Initial backscatter P_bs/P₀", fmt(db(Pbs0 / P0), 1) + " dB (" + (Pbs0 >= 1e-6 ? fmt(Pbs0 * 1e6, 2) + " µW" : fmt(Pbs0 * 1e9, 2) + " nW") + ")"],
          ["Noise after averaging (rms)", sig >= 1e-12 ? fmt(sig * 1e12, 2) + " pW" : fmt(sig * 1e15, 1) + " fW"],
          ["One-way dynamic range", fmt(DR, 1) + " dB"],
          ["One-way loss to the far end", fmt(lossEnd, 1) + " dB"],
          ["Far end", endVisible ? "visible, margin " + fmt(margin, 1) + " dB" : "lost in noise (" + fmt(margin, 1) + " dB)", endVisible ? css("--accent") : css("--bad")],
          ["Connector pair " + v.sp + " m apart", resolved ? "resolved (spacing > event dead zone)" : "merged into one event", resolved ? css("--accent") : css("--bad")],
          ["Acquisition time", tMeas >= 60 ? fmt(tMeas / 60, 1) + " min" : fmt(tMeas, tMeas < 1 ? 2 : 1) + " s"],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "sen-fmcw": {
    goal: "How does an FMCW LiDAR turn range into a beat frequency, what sets its range resolution, and how does a triangular chirp separate range from velocity?",
    tasks: [
      { do: "The defaults are the chapter's car: 150 m, closing at 25 m/s, 1 GHz in 10 µs. Predict what doubling the chirp bandwidth does to f_b, f_D and the resolution, then set B to 2 GHz.", check: (s) => near(s.B, 2, 0.026) && near(s.R, 150, 0.6) && near(s.v, 25, 0.6) && near(s.T, 10, 0.3),
        why: "The slope doubles, so f_b doubles from 100 to 200 MHz while the Doppler shift stays 32.3 MHz: the beats become about 168 and 232 MHz. The resolution halves to 7.5 cm, and the receiver must now digitize beyond 232 MHz. Bandwidth buys resolution and costs electronics." },
      { do: "Put a second target 5 cm behind the first. Predict the chirp bandwidth needed to separate the two echoes, then set it.", check: (s) => near(s.sep, 5, 0.6) && s.resolved,
        why: "c/2B = 5 cm needs B = 3 GHz. At that limit the two sinc² peaks are exactly 1/T apart: each sits on the other's first null. The record length T does not appear: a longer chirp makes the peaks narrower in frequency but moves them closer together by the same factor." },
      { do: "Model a fast, close target: range 15 m or less, closing at 30 m/s or more. Read the recovered range and speed with a single photodiode, then switch to the I/Q receiver.", check: (s) => s.R <= 15 && s.v >= 30 && s.fUp < 0 && s.iq === 1,
        why: "At 10 m and 30 m/s, f_b = 6.7 MHz but f_D = 38.7 MHz, so the up-chirp beat is −32.0 MHz. A single photodiode reports 32.0 and 45.4 MHz and the processor infers about 58 m at 5 m/s. The 90° optical hybrid measures the sign of the beat and recovers 10 m at 30 m/s." },
    ],
  },
  "sen-otdr": {
    goal: "How do pulse width and averaging trade spatial resolution against dynamic range, and how do splices, connectors and the fibre end appear on a 5·log OTDR trace?",
    tasks: [
      { do: "The chapter's technician must locate a fault on 50 km at 1310 nm to within 2 m. Choose a pulse with resolution of 2 m or better, then raise the averaging until the far end is visible again.", check: (s) => near(s.L, 50, 0.6) && s.wl === 0 && s.dz <= 2 && s.endVisible,
        why: "Only the 10 ns pulse (1.02 m) meets 2 m; 20 ns gives 2.04 m. Its backscatter is 10 times weaker than at 100 ns and its receiver noise √10 higher, and each factor of ten in averages buys only 2.5 dB on the 5·log scale. The end needs 18.6 dB (17.5 dB of fibre plus the splice and two connectors); 2^17 averages give 19.3 dB, and the acquisition takes about a minute." },
      { do: "Lengthen the cable to 100 km and fix the averaging at 2^16. Predict the shortest pulse that still shows the far end, then find it.", check: (s) => s.L >= 99.5 && s.lN === 16 && s.wl === 0 && s.endVisible && s.tauNs === 5000,
        why: "The end is 36.1 dB away. Each tenfold increase in pulse width adds 5 dB of signal and 2.5 dB from the narrower receiver bandwidth, 7.5 dB in all. At 2 µs the dynamic range is 35.8 dB, just short; 5 µs gives 38.8 dB but a resolution of 511 m. Long pulses find a fault; short pulses pin it down." },
      { do: "Set the connector spacing to 50 m and find the longest pulse that still shows the two reflections as separate events in the zoom.", check: (s) => near(s.sp, 50, 0.1) && s.resolved && s.tauNs === 200,
        why: "Each reflection returns a copy of the pulse that occupies cτ/2n on the trace: 20.4 m at 200 ns and 51.1 m at 500 ns, so 500 ns merges the pair. This is the event dead zone. Real receivers also saturate on a strong reflection and need extra recovery length (the attenuation dead zone), which this ideal receiver omits." },
    ],
  },
});
