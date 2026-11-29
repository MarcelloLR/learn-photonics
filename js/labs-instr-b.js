// Labs for the "Instrumentation and control" tree, part B: instrument automation and feedback control.
LABS.push(
  {
    id: "instr-sweep", title: "Swept-laser ring measurement", module: "lab-python",
    desc: "A swept laser crosses a ring resonance (Lorentzian dip, 90% deep) while a photodiode is sampled at a fixed rate. The detector is a first-order low-pass filter; software timing is modelled as Gaussian jitter between the wavelength the script records and the wavelength the laser actually had. Q is extracted by a least-squares Lorentzian fit. No laser wavelength nonlinearity, no detector noise, and a fixed random seed.",
    render(el) {
      const cv = canvas(el, 260);
      const out = readout(el);
      const v = sliders(el, [
        { k: "logQ", label: "True loaded Q", v: 5, min: 3.5, max: 6, step: 0.1, unit: "", fmt: (x) => (10 ** x).toExponential(1) },
        { k: "v", label: "Sweep speed", v: 10, min: 0.5, max: 100, step: 0.1, unit: "nm/s" },
        { k: "logF", label: "Sample rate", v: 5, min: 3, max: 6, step: 0.1, unit: "S/s", fmt: (x) => (10 ** x >= 1e6 ? fmt(10 ** x / 1e6, 2) + " M" : fmt(10 ** x / 1e3, 1) + " k") },
        { k: "logB", label: "Detector bandwidth", v: 5, min: 2, max: 6, step: 0.1, unit: "Hz", fmt: (x) => (10 ** x >= 1e6 ? fmt(10 ** x / 1e6, 2) + " M" : fmt(10 ** x / 1e3, 2) + " k") },
        { k: "sig", label: "Timing jitter (0 = hardware trigger)", v: 0, min: 0, max: 5, step: 0.05, unit: "ms" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);

      function simulate() {
        const lam0 = 1550, Q = 10 ** v.logQ, fwhm = (lam0 * 1000) / Q; // pm
        const depth = 0.9, vp = v.v * 1000; // pm/s
        const fs = 10 ** v.logF, tau = 1 / (2 * Math.PI * 10 ** v.logB), sig = v.sig * 1e-3;
        const half = 6 * fwhm, span = (2 * half) / vp;
        const T = (dl) => { const x = (2 * dl) / fwhm; return 1 - depth / (1 + x * x); };
        // Detector response on a fine grid, exact first-order-hold update of dy/dt = (x - y)/tau.
        const tF = fwhm / vp, pre = Math.min(5 * tau, 20 * tF);
        const Nf = Math.min(200000, Math.max(2000, Math.ceil((span + pre) / (tF / 100))));
        const h = (span + pre) / Nf, a = Math.exp(-h / tau), t0 = -pre;
        const yf = new Float64Array(Nf + 1);
        let xPrev = T(-half + vp * t0), y = xPrev; yf[0] = y;
        for (let n = 1; n <= Nf; n++) {
          const x = T(-half + vp * (t0 + n * h)), s = (x - xPrev) / h;
          y = x - s * tau + a * (y - xPrev + s * tau); yf[n] = y; xPrev = x;
        }
        const filt = (t) => { const u = (t - t0) / h; if (u < 0 || u >= Nf) return T(-half + vp * t); const i = Math.floor(u), f = u - i; return yf[i] * (1 - f) + yf[i + 1] * f; };
        const nS = Math.floor(span * fs), stride = Math.max(1, Math.ceil(nS / 20000));
        let seed = 12345;
        const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
        const gauss = () => { const u = rnd() || 1e-9, w = rnd(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * w); };
        const xs = [], ys = [];
        for (let i = 0; i < nS; i += stride) { const tn = i / fs; xs.push(-half + vp * tn); ys.push(filt(tn + sig * gauss())); }
        // Lorentzian fit: 1/(1 - T) is quadratic in detuning; weighted least squares on the deep part of the dip.
        const S = [0, 0, 0, 0, 0], R = [0, 0, 0]; let np = 0;
        for (let i = 0; i < xs.length; i++) {
          const d = 1 - ys[i]; if (d < 0.3 * depth) continue;
          const z = 1 / d, w = d * d, x = xs[i] / fwhm; np++;
          S[0] += w; S[1] += w * x; S[2] += w * x * x; S[3] += w * x * x * x; S[4] += w * x * x * x * x;
          R[0] += w * z; R[1] += w * z * x; R[2] += w * z * x * x;
        }
        let Qm = NaN, x0 = 0, gam = 0, amp = 0;
        if (np >= 3) {
          const M = [[S[0], S[1], S[2]], [S[1], S[2], S[3]], [S[2], S[3], S[4]]];
          const det = (m) => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
          const D = det(M), sol = [0, 1, 2].map((k) => det(M.map((r, ri) => r.map((c, ci) => (ci === k ? R[ri] : c)))) / D);
          const [A, B, C] = sol;
          if (C > 0 && isFinite(D) && D !== 0) {
            const xm = -B / (2 * C), amin = A - (B * B) / (4 * C);
            if (amin > 0) { gam = Math.sqrt(amin / C) * fwhm; Qm = (lam0 * 1000) / (2 * gam); x0 = xm * fwhm; amp = 1 / amin; }
          }
        }
        const err = isFinite(Qm) ? (Math.abs(Qm - Q) / Q) * 100 : 100;
        return { Q, Qm, err, np, fwhm, half, xs, ys, T, x0, gam, amp, step: vp / fs, tau, tF };
      }

      function draw() {
        const r = simulate();
        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 34;
        g.clearRect(0, 0, W, H);
        axes(g, W, H, pad, "recorded detuning (pm)", "transmission");
        const X = (x) => pad + ((x + r.half) / (2 * r.half)) * (W - pad - 14), Y = (y) => H - pad - (y / 1.1) * (H - pad - 14);
        g.strokeStyle = css("--violet"); g.lineWidth = 1.5; g.beginPath();
        for (let i = 0; i <= 400; i++) { const x = -r.half + (2 * r.half * i) / 400; i ? g.lineTo(X(x), Y(r.T(x))) : g.moveTo(X(x), Y(r.T(x))); }
        g.stroke();
        g.fillStyle = css("--accent");
        const st = Math.max(1, Math.floor(r.xs.length / 1500));
        for (let i = 0; i < r.xs.length; i += st) g.fillRect(X(r.xs[i]) - 1.5, Y(Math.max(0, Math.min(1.1, r.ys[i]))) - 1.5, 3, 3);
        if (isFinite(r.Qm)) {
          g.strokeStyle = css("--warn"); g.setLineDash([5, 4]); g.lineWidth = 1.5; g.beginPath();
          for (let i = 0; i <= 400; i++) { const x = -r.half + (2 * r.half * i) / 400, u = (x - r.x0) / r.gam, yv = 1 - r.amp / (1 + u * u); const yy = Y(Math.max(0, Math.min(1.1, yv))); i ? g.lineTo(X(x), yy) : g.moveTo(X(x), yy); }
          g.stroke(); g.setLineDash([]);
        }
        g.font = "12px -apple-system, sans-serif";
        g.fillStyle = css("--violet"); g.fillText("true ring", pad + 10, 18);
        g.fillStyle = css("--accent"); g.fillText("samples", pad + 80, 18);
        g.fillStyle = css("--warn"); g.fillText("Lorentzian fit", pad + 145, 18);
        g.fillStyle = css("--muted"); g.fillText("±" + fmt(r.half, r.half < 10 ? 1 : 0) + " pm", W - 80, H - 8);
        el.state = { ...v, Q: r.Q, Qm: r.Qm, err: r.err, step: r.step, ppf: r.fwhm / r.step, wavErr: v.v * v.sig };
        out([
          ["Ring linewidth (FWHM)", fmt(r.fwhm, r.fwhm < 10 ? 2 : 1) + " pm"],
          ["Wavelength step per sample", r.step < 1 ? fmt(r.step * 1000, 0) + " fm" : fmt(r.step, 2) + " pm"],
          ["Samples per linewidth", fmt(r.fwhm / r.step, 1), r.fwhm / r.step < 3 ? css("--bad") : null],
          ["Detector τ / time on resonance", fmt(r.tau / r.tF, 3), r.tau / r.tF > 0.05 ? css("--warn") : null],
          ["Wavelength error from jitter (v·σ)", fmt(v.v * v.sig, 2) + " pm", v.v * v.sig > r.fwhm / 10 ? css("--warn") : null],
          ["Fitted Q", isFinite(r.Qm) ? (r.Qm >= 1e6 ? fmt(r.Qm / 1e6, 3) + " M" : fmt(r.Qm / 1e3, 1) + " k") : "fit failed", css("--accent")],
          ["Q error", isFinite(r.Qm) ? fmt(r.err, 1) + " %" : "n/a", r.err < 3 ? css("--accent") : r.err > 10 ? css("--bad") : css("--warn")],
          ["Time for a 40 nm sweep", fmt(40 / v.v, 1) + " s"],
        ]);
      }
      draw();
    },
  },
  {
    id: "instr-pid", title: "PID lock of a ring heater", module: "dig-control",
    desc: "A ring resonance starts 200 pm blue of the laser. A PID controller drives the ring's heater (output expressed in picometres of resonance shift, so Kp is dimensionless) to pull the resonance onto the laser. The heater path is first order with τ = 50 µs, the loop has an adjustable pure delay, the heater saturates at 0 and 2000 pm, and at 400 µs the neighbouring chip heats the ring by +100 pm through a 100 µs thermal lag. The integrator stops when the heater is saturated (anti-windup). No sensor noise.",
    render(el) {
      const cv = canvas(el, 270);
      const out = readout(el);
      const v = sliders(el, [
        { k: "Kp", label: "Proportional gain Kp", v: 1, min: 0, max: 20, step: 0.1, unit: "" },
        { k: "Ki", label: "Integral gain Ki", v: 0, min: 0, max: 400, step: 5, unit: "/ms" },
        { k: "Kd", label: "Derivative gain Kd", v: 0, min: 0, max: 10, step: 0.5, unit: "µs" },
        { k: "L", label: "Loop delay (ADC + logic + DAC)", v: 5, min: 0, max: 20, step: 0.5, unit: "µs" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);

      function simulate() {
        const tau = 50, dt = 0.25, Tend = 800, td = 400, y0 = -200, dist = 100, hmax = 2000;
        const nd = Math.round(v.L / dt), buf = new Array(nd + 1).fill(y0);
        const Ki = v.Ki / 1000, N = 10, Tf = v.Kd > 0 ? v.Kd / (N * Math.max(v.Kp, 0.1)) : 1;
        let h = 0, I = 0, dF = 0, ePrev = 0, dd = 0;
        const ys = [], us = [];
        for (let n = 0; n * dt <= Tend; n++) {
          const t = n * dt;
          dd += ((t >= td ? dist : 0) - dd) * dt / 100;
          const y = y0 + h + dd;
          buf.push(y); const ym = buf.shift();
          const e = -ym;
          const de = n ? (e - ePrev) / dt : 0; ePrev = e;
          dF += ((de - dF) * dt) / (Tf + dt);
          const uUn = v.Kp * e + I + v.Kd * dF;
          const u = Math.min(hmax, Math.max(0, uUn));
          if (!((uUn > hmax && e > 0) || (uUn < 0 && e < 0))) I += Ki * e * dt;
          h += ((u - h) * dt) / tau;
          ys.push(y); us.push(u);
        }
        const ix = (t) => Math.round(t / dt);
        let peak = -1e9; for (let i = 0; i < ix(td); i++) peak = Math.max(peak, ys[i]);
        const over = (Math.max(0, peak) / 200) * 100;
        let ts = 0; for (let i = ix(td) - 1; i >= 0; i--) if (Math.abs(ys[i]) > 4) { ts = (i + 1) * dt; break; }
        if (ts >= td - 1) ts = Infinity;
        let s = 0, c = 0; for (let i = ix(td - 20); i < ix(td); i++) { s += ys[i]; c++; }
        const sse = Math.abs(s / c);
        const a = ix(200), b = ix(td); let mn = 1e9, mx = -1e9, m = 0;
        for (let i = a; i < b; i++) { mn = Math.min(mn, ys[i]); mx = Math.max(mx, ys[i]); m += ys[i]; }
        m /= b - a;
        let cr = 0; for (let i = a + 1; i < b; i++) if ((ys[i] - m) * (ys[i - 1] - m) < 0) cr++;
        const osc = mx - mn > 16 && cr >= 4;
        let dpk = 0; for (let i = ix(td); i < ys.length; i++) dpk = Math.max(dpk, Math.abs(ys[i]));
        return { ys, us, dt, Tend, td, over, ts, sse, osc, dpk, sat: us.slice(0, ix(20)).some((u) => u >= hmax) };
      }

      function draw() {
        const r = simulate();
        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 34;
        g.clearRect(0, 0, W, H);
        axes(g, W, H, pad, "time (µs)", "detuning (pm)");
        const ymin = -220, ymax = 160;
        const X = (t) => pad + (t / r.Tend) * (W - pad - 14), Y = (y) => H - pad - ((y - ymin) / (ymax - ymin)) * (H - pad - 14);
        g.fillStyle = css("--accent") + "22"; g.fillRect(pad, Y(4), W - pad - 14, Y(-4) - Y(4));
        g.strokeStyle = css("--line"); g.setLineDash([4, 4]); g.beginPath();
        g.moveTo(pad, Y(0)); g.lineTo(W - 14, Y(0)); g.moveTo(X(r.td), 14); g.lineTo(X(r.td), H - pad); g.stroke(); g.setLineDash([]);
        g.strokeStyle = css("--accent-2"); g.globalAlpha = 0.55; g.lineWidth = 1; g.beginPath();
        r.us.forEach((u, i) => { const yy = Y(ymin + (u / 2000) * (ymax - ymin)); i ? g.lineTo(X(i * r.dt), yy) : g.moveTo(X(i * r.dt), yy); });
        g.stroke(); g.globalAlpha = 1;
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        r.ys.forEach((y, i) => { const yy = Y(Math.max(ymin, Math.min(ymax, y))); i ? g.lineTo(X(i * r.dt), yy) : g.moveTo(X(i * r.dt), yy); });
        g.stroke();
        g.font = "12px -apple-system, sans-serif";
        g.fillStyle = css("--accent"); g.fillText("ring detuning", pad + 10, 18);
        g.fillStyle = css("--accent-2"); g.fillText("heater command (0 to 2000 pm, full height)", pad + 100, 18);
        g.fillStyle = css("--muted"); g.fillText("disturbance", X(r.td) + 4, H - pad - 8);
        el.state = { ...v, overshoot: r.over, settle: r.ts, sse: r.sse, osc: r.osc, distPeak: r.dpk };
        out([
          ["Overshoot", fmt(r.over, 1) + " %", r.over > 10 ? css("--warn") : null],
          ["Settling time (±4 pm)", isFinite(r.ts) ? fmt(r.ts, 0) + " µs" : "not settled", isFinite(r.ts) && r.ts < 40 ? css("--accent") : null],
          ["Steady-state error", fmt(r.sse, 2) + " pm", r.sse < 1 ? css("--accent") : css("--warn")],
          ["Disturbance peak", fmt(r.dpk, 1) + " pm"],
          ["P-only prediction 200/(1+Kp)", fmt(200 / (1 + v.Kp), 1) + " pm"],
          ["Loop state", r.osc ? "oscillating" : r.sat ? "stable (heater saturated at start)" : "stable", r.osc ? css("--bad") : css("--accent")],
        ]);
      }
      draw();
    },
  },
);

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "instr-sweep": {
    goal: "How fast can a swept-laser measurement run before timing, detector bandwidth or sample rate corrupts the measured Q?",
    tasks: [
      { do: "Predict the wavelength error if the script timestamps samples in software with 1 ms of jitter at 10 nm/s. Then set the timing jitter to 1 ms.", check: (s) => s.sig >= 1 && s.v >= 5 && s.err > 10,
        why: "At 10 nm/s, 1 ms of jitter is 10 pm of wavelength error, close to the 15.5 pm linewidth of a Q = 10⁵ ring. The samples smear sideways, the dip looks wider, and the fit underestimates Q by a large factor. The data look plausible, which is the danger." },
      { do: "Keep the jitter at 1 ms or more and slow the sweep until the Q error is below 5%.", check: (s) => s.sig >= 1 && s.err < 5,
        why: "The sweep has to drop below about 0.7 nm/s, so v·σ is under 1 pm. A 40 nm survey now takes about a minute instead of 4 s, and laser and chip drift during that minute become the next error. Hardware triggering removes the trade-off instead of paying for the trade-off in time." },
      { do: "Return to hardware triggering (jitter 0), sweep at 100 nm/s, and lower the detector bandwidth until the Q error exceeds 10%.", check: (s) => s.sig === 0 && s.v >= 100 && s.err > 10,
        why: "At 100 nm/s the laser crosses the 15.5 pm linewidth in 155 µs. A 1 kHz detector has τ = 160 µs, comparable to that dwell, so the detector lags: the dip is broadened, shallower and shifted in the sweep direction. Fast sweeps need detector bandwidth well above v/Δλ." },
      { do: "Now measure a Q = 10⁶ ring at 100 nm/s or faster with under 3% error. Predict what has to change, then adjust sample rate and detector bandwidth.", check: (s) => s.logQ >= 6 && s.v >= 100 && s.sig === 0 && s.err < 3,
        why: "The linewidth is now 1.55 pm, crossed in 15.5 µs. The detector needs τ well under 1 µs (bandwidth of a few hundred kHz) and the sampler needs enough points per linewidth (about 0.3 MS/s or more gives five or more). High-Q measurements are bandwidth and trigger problems, not software problems." },
    ],
  },
  "instr-pid": {
    goal: "What does each PID term do to a ring-heater lock, and what limits how fast the lock can settle?",
    tasks: [
      { do: "With Ki = 0, predict the steady-state error at Kp = 1 from 200/(1 + Kp). Then raise Kp until the steady-state error is below 30 pm.", check: (s) => s.Ki === 0 && s.sse < 30 && !s.osc,
        why: "Kp of about 6 or more leaves 200/(1 + Kp) ≈ 28 pm. A proportional controller needs a nonzero error to hold a nonzero heater power, so error never reaches zero. The response also starts to ring, because the loop delay eats phase." },
      { do: "Keep raising Kp (Ki still 0) until the loop oscillates.", check: (s) => s.Ki === 0 && s.osc,
        why: "Near Kp ≈ 15 the loop oscillates with a period of about 19 µs. At that frequency the plant lag (about 86°) plus the 5 µs delay (about 94°) reach 180°, and the loop gain is 1: the ultimate gain. Without the delay a first-order plant could not oscillate at any gain." },
      { do: "Set Kp back to 2 or below and add integral gain until the steady-state error is below 1 pm without oscillation.", check: (s) => s.Kp <= 2 && s.Ki > 0 && s.sse < 1 && !s.osc,
        why: "The integrator keeps growing while any error remains, so the heater command converges to the power that cancels the offset and the error goes to zero. The integrator also restores the lock after the disturbance at 400 µs. Too little Ki gives a slow creep; Kp = 2 with Ki = 40 /ms settles in about 80 µs." },
      { do: "Tune for speed with the loop delay at 5 µs or more: settling time under 40 µs, overshoot under 5%, and steady-state error under 1 pm.", check: (s) => s.L >= 5 && s.settle < 40 && s.overshoot < 5 && s.sse < 1 && !s.osc,
        why: "Kp ≈ 4 with Ki ≈ 80 /ms settles in about 25 µs, putting the integrator corner Ki/Kp = 20 /ms near the plant pole (1/τ = 20 /ms) so the controller cancels the plant lag. Faster than that, the delay sets the limit: try L = 15 µs and the same gains ring. Bandwidth is bought with lower latency." },
    ],
  },
});
