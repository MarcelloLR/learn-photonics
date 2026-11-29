LABS.push(
  {
    id: "mzm", title: "Mach-Zehnder modulator", module: "modulate",
    desc: "The cos² transfer curve. Set the bias point and drive swing, and see the optical output levels and extinction ratio.",
    render(el) {
      const cv = canvas(el, 280);
      const out = readout(el);
      const v = sliders(el, [
        { k: "vpi", label: "Vπ", v: 4, min: 1, max: 8, step: 0.1, unit: "V" },
        { k: "bias", label: "Bias phase", v: 90, min: 0, max: 180, step: 1, unit: "°" },
        { k: "vpp", label: "Drive swing (peak-to-peak)", v: 1.5, min: 0.1, max: 6, step: 0.1, unit: "V" },
        { k: "pam", label: "Levels (2 = NRZ, 4 = PAM4)", v: 4, min: 2, max: 4, step: 2, unit: "" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const g = cv.fit(); const W = cv.w(), H = cv.h, pad = 40;
        g.clearRect(0, 0, W, H); axes(g, W, H, pad, "drive voltage (V)", "P_out / P_in");
        const Vmax = 2 * v.vpi;
        const P = (V) => Math.cos(((Math.PI * V) / v.vpi + (Math.PI - (v.bias * Math.PI) / 180)) / 2) ** 2;
        const x = (V) => pad + ((V + Vmax / 2) / Vmax) * (W - pad - 10);
        const y = (p) => H - pad - p * (H - pad - 20);
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 400; i++) { const V = -Vmax / 2 + (Vmax * i) / 400; i ? g.lineTo(x(V), y(P(V))) : g.moveTo(x(V), y(P(V))); }
        g.stroke();
        const levels = [];
        for (let i = 0; i < v.pam; i++) levels.push(-v.vpp / 2 + (v.vpp * i) / (v.pam - 1));
        g.fillStyle = "color-mix(in srgb, var(--violet) 20%, transparent)";
        g.fillStyle = css("--violet") + "33"; g.fillRect(x(-v.vpp / 2), 15, x(v.vpp / 2) - x(-v.vpp / 2), H - pad - 15);
        const ps = levels.map(P);
        levels.forEach((V, i) => {
          g.fillStyle = css("--violet"); g.beginPath(); g.arc(x(V), y(ps[i]), 5, 0, 7); g.fill();
          g.strokeStyle = css("--violet"); g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x(V), y(ps[i])); g.lineTo(W - 10, y(ps[i])); g.stroke(); g.setLineDash([]);
        });
        const hi = Math.max(...ps), lo = Math.min(...ps);
        const gaps = ps.slice().sort((a, b) => a - b).slice(1).map((p, i, a) => p - ps.slice().sort((a, b) => a - b)[i]);
        const evenness = v.pam === 4 ? Math.min(...gaps) / Math.max(...gaps) : 1;
        el.state = { ...v, oma: hi - lo, evenness };
        out([
          ["Extinction ratio", fmt(10 * Math.log10(hi / Math.max(lo, 1e-4)), 1) + " dB"],
          ["Optical swing (OMA)", fmt(100 * (hi - lo), 0) + "% of input"],
          ["Average power", fmt(100 * ps.reduce((a, b) => a + b, 0) / ps.length, 0) + "% of input"],
          ["PAM4 level evenness", v.pam === 4 ? fmt(100 * evenness, 0) + "%" : "n/a", evenness > 0.8 ? css("--accent-2") : css("--warn")],
        ]);
      }
      draw();
    },
  },
  {
    id: "eye", title: "Eye diagram: NRZ vs PAM4", module: "signaling",
    desc: "Random symbols through a band-limited channel with noise, overlaid two symbols wide. Lower the bandwidth or raise the noise to close the eye.",
    render(el) {
      const cv = canvas(el, 300);
      const out = readout(el);
      const v = sliders(el, [
        { k: "lv", label: "Levels (2 = NRZ, 4 = PAM4)", v: 4, min: 2, max: 4, step: 2, unit: "" },
        { k: "bw", label: "Channel bandwidth / baud", v: 0.8, min: 0.08, max: 1.5, step: 0.05, unit: "×" },
        { k: "noise", label: "Noise (rms, of full swing)", v: 0, min: 0, max: 0.12, step: 0.005, unit: "" },
        { k: "eq", label: "Tx FFE pre-emphasis", v: 0, min: 0, max: 0.4, step: 0.02, unit: "" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      const gauss = () => Math.sqrt(-2 * Math.log(Math.random() + 1e-12)) * Math.cos(2 * Math.PI * Math.random());
      function draw() {
        const g = cv.fit(); const W = cv.w(), H = cv.h;
        g.fillStyle = css("--panel-2"); g.fillRect(0, 0, W, H);
        const sps = 32, N = 400;
        const sym = Array.from({ length: N }, () => (Math.floor(Math.random() * v.lv) / (v.lv - 1)) * 2 - 1);
        const tx = sym.map((s, i) => s * (1 + v.eq) - v.eq * (sym[i - 1] ?? 0));
        const fc = v.bw; // cutoff relative to baud
        const a = 1 - Math.exp((-2 * Math.PI * fc) / sps);
        let yv = 0; const wave = [];
        tx.forEach((s) => { for (let k = 0; k < sps; k++) { yv += a * (s - yv); wave.push(yv); } });
        const scale = Math.max(...wave.map(Math.abs)) || 1;
        const off = Math.round(sps * 0.3), groups = {};
        for (let i = 20; i < N - 3; i++) { const s = wave[i * sps + sps / 2 + off] / scale; (groups[sym[i]] ||= []).push(s); }
        const lvls = Object.keys(groups).map(Number).sort((a, b) => a - b);
        let gap = Infinity;
        for (let j = 1; j < lvls.length; j++) gap = Math.min(gap, Math.min(...groups[lvls[j]]) - Math.max(...groups[lvls[j - 1]]));
        const ideal = 2 / scale / (v.lv - 1);
        const open = Math.max(0, (gap - 2 * 3 * v.noise) / ideal);
        el.state = { ...v, open };
        out([["Vertical eye opening", open > 0 ? fmt(100 * open, 0) + "% of ideal" : "closed", open > 0 ? css("--accent") : css("--bad")]]);
        g.strokeStyle = css("--accent") + "18"; g.lineWidth = 1;
        const mid = H / 2, amp = H * 0.4;
        for (let i = 20; i < N - 3; i++) {
          g.beginPath();
          for (let k = 0; k <= 2 * sps; k++) {
            const idx = i * sps + k - sps / 2 + Math.round(sps * 0.3);
            const s = wave[idx] / scale + v.noise * gauss();
            const X = (k / (2 * sps)) * W, Y = mid - s * amp;
            k ? g.lineTo(X, Y) : g.moveTo(X, Y);
          }
          g.stroke();
        }
      }
      draw();
      const b = document.createElement("button"); b.className = "btn"; b.textContent = "New random symbols"; b.onclick = draw;
      el.appendChild(b);
    },
  },
  {
    id: "yield", title: "Package yield", module: "packaging",
    desc: "A CPO package works only if every part works. See how engine count, engine yield and testing change the cost of good packages.",
    render(el) {
      const out = readout(el);
      const v = sliders(el, [
        { k: "n", label: "Optical engines per package", v: 8, min: 1, max: 32, step: 1, unit: "" },
        { k: "ye", label: "Engine yield (untested)", v: 95, min: 80, max: 100, step: 0.5, unit: "%" },
        { k: "kgd", label: "Test coverage (defects caught before attach)", v: 0, min: 0, max: 100, step: 5, unit: "%" },
        { k: "ya", label: "Assembly yield per engine attach", v: 99.5, min: 95, max: 100, step: 0.1, unit: "%" },
        { k: "asic", label: "ASIC cost", v: 5000, min: 500, max: 30000, step: 500, unit: "$" },
        { k: "eng", label: "Engine cost", v: 400, min: 50, max: 2000, step: 50, unit: "$" },
      ], draw);
      function draw() {
        const escape = (1 - v.ye / 100) * (1 - v.kgd / 100);
        const effEngine = 1 - escape;
        const y = effEngine ** v.n * (v.ya / 100) ** v.n;
        const enginesBought = v.n / (1 - (1 - v.ye / 100) * (v.kgd / 100));
        const costPer = v.asic + enginesBought * v.eng;
        el.state = { ...v, y };
        out([
          ["Package yield", fmt(100 * y, 1) + "%", y > 0.9 ? css("--accent-2") : y > 0.7 ? css("--warn") : css("--bad")],
          ["Cost per attempted package", "$" + Math.round(costPer).toLocaleString()],
          ["Cost per good package", "$" + Math.round(costPer / y).toLocaleString()],
          ["Scrap cost per good package", "$" + Math.round(costPer / y - costPer).toLocaleString()],
        ]);
      }
      draw();
    },
  },

);
