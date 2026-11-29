// Labs for the Signals and systems tree: aliasing of a sampled tone.
(function () {
  const ghz = (x) => Number(x.toPrecision(4)) + " GHz";

  LABS.push({
    id: "sig-alias",
    title: "Aliasing of a sampled tone",
    module: "sig-sampling",
    desc: "An ideal sampler takes instantaneous samples of a cosine at frequency f, at rate fs. The top plot shows the input tone (grey), the samples (dots) and the lowest-frequency cosine through the same samples (green), which is what an ideal reconstruction filter with cutoff fs/2 would output. The bottom plot is the folding map f → |f − k·fs| with k = round(f/fs); the creases sit at multiples of fs/2. No anti-alias filter, quantization or jitter is modelled.",
    render(el) {
      const cv = canvas(el, 360);
      const out = readout(el);
      const v = sliders(el, [
        { k: "fs", label: "Sample rate fs", v: 10, min: 1, max: 40, step: 0.1, fmt: (x) => fmt(x, 1) + " GS/s" },
        { k: "f", label: "Input tone frequency f", v: 7, min: 0, max: 40, step: 0.05, fmt: (x) => fmt(x, 2) + " GHz" },
      ], draw);
      el.insertBefore(el.lastChild, cv.c);
      window.addEventListener("resize", draw);
      function draw() {
        const fs = v.fs, f = v.f, fN = fs / 2;
        const k = Math.round(f / fs), fa = Math.abs(f - k * fs);
        const aliased = f > 0 && f >= fN - 1e-9; // at exactly fs/2 the amplitude is ambiguous
        el.state = { ...v, k, fa, fN, aliased };
        const g = cv.fit(), W = cv.w(), H = cv.h, pad = 34;
        g.clearRect(0, 0, W, H);
        g.font = "11px -apple-system, sans-serif";
        // time-domain panel: 12 sample periods
        const h1 = 170, Ns = 12, Ts = 1 / fs, T = Ns * Ts; // ns
        const X = (t) => pad + (t / T) * (W - pad - 12);
        const Y = (y) => 14 + (1 - y) / 2 * (h1 - 40);
        g.strokeStyle = css("--line"); g.lineWidth = 1;
        g.beginPath(); g.moveTo(pad, 10); g.lineTo(pad, h1 - 22); g.lineTo(W - 12, h1 - 22); g.stroke();
        g.globalAlpha = 0.35; g.beginPath(); g.moveTo(pad, Y(0)); g.lineTo(W - 12, Y(0)); g.stroke(); g.globalAlpha = 1;
        g.fillStyle = css("--muted");
        g.fillText("time (" + Ns + " sample periods = " + fmt(T, 2) + " ns)", W - 230, h1 - 8);
        g.fillText("+1", 8, Y(1) + 4); g.fillText("−1", 8, Y(-1) + 4);
        const npts = Math.min(20000, Math.max(800, Math.ceil(f * T * 24)));
        g.strokeStyle = css("--muted"); g.lineWidth = 1; g.beginPath();
        for (let i = 0; i <= npts; i++) { const t = (T * i) / npts, y = Math.cos(2 * Math.PI * f * t); i ? g.lineTo(X(t), Y(y)) : g.moveTo(X(t), Y(y)); }
        g.stroke();
        g.strokeStyle = css("--accent"); g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 800; i++) { const t = (T * i) / 800, y = Math.cos(2 * Math.PI * fa * t); i ? g.lineTo(X(t), Y(y)) : g.moveTo(X(t), Y(y)); }
        g.stroke();
        g.fillStyle = css("--warn");
        for (let n = 0; n <= Ns; n++) { const t = n * Ts; g.beginPath(); g.arc(X(t), Y(Math.cos(2 * Math.PI * f * t)), 4, 0, 7); g.fill(); }
        // folding panel
        const top = h1 + 10, bot = H - 24, fmax = 40;
        const Xf = (x) => pad + (x / fmax) * (W - pad - 12);
        const Yf = (y) => bot - (y / Math.max(fN, 1e-9)) * (bot - top - 14);
        g.strokeStyle = css("--line"); g.lineWidth = 1;
        g.beginPath(); g.moveTo(pad, top); g.lineTo(pad, bot); g.lineTo(W - 12, bot); g.stroke();
        for (let m = 1; m * fN <= fmax; m++) {
          const x = Xf(m * fN);
          g.globalAlpha = m % 2 ? 0.25 : 0.5; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(x, top); g.lineTo(x, bot); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
        }
        g.fillStyle = css("--muted");
        for (let x = 0; x <= fmax; x += 5) g.fillText(String(x), Xf(x) - 5, bot + 14);
        g.fillText("input frequency f (GHz)", W - 150, bot - 6);
        g.fillText("fs/2", 4, Yf(fN) + 4); g.fillText("0", 20, bot);
        g.fillText("apparent frequency", pad + 6, top + 10);
        g.strokeStyle = css("--violet"); g.lineWidth = 2; g.beginPath();
        for (let i = 0; i <= 1600; i++) { const x = (fmax * i) / 1600, y = Math.abs(x - Math.round(x / fs) * fs); i ? g.lineTo(Xf(x), Yf(y)) : g.moveTo(Xf(x), Yf(y)); }
        g.stroke();
        g.fillStyle = css("--warn"); g.beginPath(); g.arc(Xf(f), Yf(fa), 5, 0, 7); g.fill();
        out([
          ["Nyquist frequency fs/2", ghz(fN)],
          ["Nearest multiple of fs, k·fs", k + " × " + fmt(fs, 1) + " = " + ghz(k * fs)],
          ["Apparent (aliased) frequency |f − k·fs|", ghz(fa), css("--accent")],
          ["Tone below the Nyquist frequency?", aliased ? "no: aliased or ambiguous" : "yes", aliased ? css("--bad") : css("--accent-2")],
          ["Samples per input cycle fs/f", f > 0 ? fmt(fs / f, 2) : "∞"],
        ]);
      }
      draw();
    },
  });
})();

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "sig-alias": {
    goal: "Where does a tone above the Nyquist frequency appear after sampling, and why can no processing after the sampler undo it?",
    tasks: [
      { do: "The lab opens on the worked problem: 10 GS/s and a 7 GHz tone, which appears at 3 GHz. Find a different input frequency above 10 GHz that produces exactly the same samples.",
        check: (s) => s.f > 10 && near(s.fa, 3, 0.03) && near(s.fs, 10, 0.05),
        why: "13 GHz (and also 17, 23, 27, 33 and 37 GHz) folds to 3 GHz. cos(2πf·nTs) = cos(2π(f − kfs)·nTs) because kfs·nTs = kn is an integer number of cycles, and the cosine is even, so ±3 GHz give the same samples. Once sampled, 7 and 13 GHz are indistinguishable: only an analog filter before the sampler can separate them." },
      { do: "Predict what the samples look like when the tone frequency equals the sample rate. Set f equal to fs.",
        check: (s) => s.f > 0.5 && s.fa < 0.03,
        why: "Each sample falls at the same phase of the tone, so every sample is identical and the reconstruction is a constant: the tone aliases to DC. This is the principle of the sampling oscilloscope run to its extreme; a small offset from fs gives a slow replica of the waveform, which is how equivalent-time sampling displays a 100 GBd eye with a slow sampler." },
      { do: "Go back to a 7 GHz tone and find the lowest sample rate at which it is no longer aliased.",
        check: (s) => near(s.f, 7, 0.03) && !s.aliased && s.fs < 14.6,
        why: "The tone is recovered once fs > 2f = 14 GS/s, so the Nyquist frequency exceeds 7 GHz. Exactly at 2f the samples can land on the zero crossings and the tone's amplitude is ambiguous, so the theorem requires strict inequality. Real converters sample at 2.5 or more times the signal bandwidth to leave room for the anti-alias filter's transition band." },
    ],
  },
});
