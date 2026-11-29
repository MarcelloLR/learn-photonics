MODULES.push({
  id: "signaling",
  group: "Foundations",
  title: "Signaling and bit errors",
  minutes: 40,
  summary: "How symbols smear into one another on a lossy channel, why PAM4 replaced NRZ, and how noise and timing error set the bit error ratio.",
  objectives: [
    "Describe a channel by the channel's pulse response and identify main cursor, pre-cursors and post-cursors",
    "Explain why channel loss is quoted at the Nyquist frequency",
    "Derive the PAM4 SNR penalty and decide when PAM4 beats NRZ for a given channel",
    "Convert between BER and Q, and explain why FEC buys about 6 dB",
  ],
  body: String.raw`
<h2>Symbols and Nyquist frequency</h2>
<p>A serial link sends a <b>symbol</b> every unit interval \(T\) (the UI). The symbol rate \(1/T\) is the baud rate. Each symbol carries \(\log_2 M\) bits when the symbol takes one of \(M\) levels:</p>
$$R_b = \frac{\log_2 M}{T}.$$
<p>NRZ (also called PAM2) uses two levels; PAM4 uses four. A 212.5 Gb/s PAM4 lane (200G payload plus FEC overhead) runs at 106.25 GBd, so \(T = 9.4\) ps.</p>
<p>Random NRZ data has a power spectrum shaped like \(\text{sinc}^2(fT)\): most of the signal energy lies below \(1/(2T)\), and the spectrum has a first null at \(1/T\). Nyquist showed in 1928 that a channel needs bandwidth of at least \(1/(2T)\) to carry symbols at rate \(1/T\) without interference between them. That frequency,</p>
$$f_N = \frac{1}{2T},$$
<p>is the <b>Nyquist frequency</b>, 53 GHz for 106.25 GBd. A channel's loss at \(f_N\) is the standard single-number description of how hard the channel is: the frequencies that carry the transitions between symbols sit there, and they're the ones the channel attenuates most.</p>

<h2>The pulse response</h2>
<p>Send a single isolated "1" symbol (a rectangular pulse one UI wide) through the channel and record what arrives. This <b>pulse response</b> \(h(t)\) characterizes a linear channel completely: by superposition, any data stream is the sum of shifted, scaled copies of the pulse response. A lossy channel turns the sharp pulse into a low, smeared hump with a long tail.</p>
<p>Sample \(h(t)\) once per UI, aligned to the pulse's peak:</p>
<ul>
<li>\(h_0\), the <b>main cursor</b>: the useful signal.</li>
<li>\(h_1, h_2, \dots\), <b>post-cursors</b>: energy that leaks into the following symbols.</li>
<li>\(h_{-1}, h_{-2}, \dots\), <b>pre-cursors</b>: energy that arrives before the main sample (from dispersion, the channel's group delay varying with frequency).</li>
</ul>
<p>The received sample for symbol \(n\) is then</p>
$$y_n = h_0 x_n + \sum_{k \ne 0} h_k\, x_{n-k} + \text{noise}.$$
<p>The sum is <b>inter-symbol interference (ISI)</b>. Because ISI is deterministic given the data, an equalizer can remove ISI (next module), unlike random noise.</p>

<h3>Worst case</h3>
<p>For NRZ with \(x \in \{-1, +1\}\), the worst case is when every ISI term subtracts. The eye's vertical opening is then</p>
$$\text{eye height} = 2\left(h_0 - \sum_{k\neq0}|h_k|\right).$$
<p>If the ISI terms add up to more than \(h_0\), the eye is closed: no single threshold can separate the symbols, whatever the noise.</p>

<h2>Multi-level signaling</h2>
<p>With \(M\) equally spaced levels within the same peak-to-peak swing, the distance between adjacent levels shrinks by \(M-1\). The SNR penalty, relative to NRZ with the same swing and noise, is</p>
$$\text{penalty} = 20\log_{10}(M-1): \qquad \text{PAM4: } 9.5\ \text{dB}, \quad \text{PAM6: } 14.0\ \text{dB}, \quad \text{PAM8: } 16.9\ \text{dB}.$$
<p>PAM4 also makes the receiver's job harder in other ways: the receiver needs three thresholds instead of one, the PAM4 levels must be evenly spaced (linearity), and PAM4 suffers more from timing errors because the three eyes are shorter.</p>

<h3>When PAM4 wins</h3>
<p>So why pay 9.5 dB? Because PAM4 halves the baud rate for the same bit rate, which halves the Nyquist frequency, and channel loss in dB is roughly proportional to frequency (last module). If a channel loses \(k\) dB per GHz:</p>
$$\text{NRZ at } R_b: \ \ \text{loss} = k \frac{R_b}{2}, \qquad \text{PAM4 at } R_b: \ \ \text{loss} = k \frac{R_b}{4}.$$
<p>PAM4 saves \(kR_b/4\) dB of loss and pays 9.5 dB of SNR. PAM4 wins when</p>
$$k\,\frac{R_b}{4} > 9.5\ \text{dB}.$$
<p>At 112 Gb/s, PAM4 wins once the channel loses more than about 0.34 dB/GHz. A typical long-reach channel with 30 dB at 28 GHz has \(k \approx 1.07\) dB/GHz: NRZ would face 60 dB at 56 GHz, against PAM4's 30 dB. That 30 dB difference dwarfs the 9.5 dB penalty, which is why the industry switched to PAM4 at 50G per lane and has stayed there. On a very short channel (a few dB, as inside a CPO package), the balance tips back toward NRZ, and some short-reach and optical-I/O designs use NRZ for that reason.</p>

<h2>Noise and bit error ratio</h2>
<p>Model the noise at the decision point as Gaussian with standard deviation \(\sigma\), from thermal noise, residual ISI, crosstalk, and quantization. If a level sits a distance \(d/2\) from the threshold, the probability that noise pushes the level across is a Gaussian tail. Defining \(Q = (d/2)/\sigma\):</p>
$$\text{BER}_\text{NRZ} = \tfrac{1}{2}\,\text{erfc}\!\left(\frac{Q}{\sqrt{2}}\right), \qquad \text{BER}_\text{PAM4} \approx \tfrac{3}{8}\,\text{erfc}\!\left(\frac{Q}{\sqrt{2}}\right).$$
<p>(PAM4's inner levels have two neighbours each, which makes the symbol error ratio \(\tfrac34\,\text{erfc}(Q/\sqrt2)\); Gray coding makes each symbol error a single bit error out of the two bits the symbol carries, which halves that to 3/8.)</p>
<table>
<tr><th class="r">Q</th><th class="r">NRZ BER</th><th>Context</th></tr>
<tr><td class="r">3.1</td><td class="r">1×10⁻³</td><td></td></tr>
<tr><td class="r">3.5</td><td class="r">2.4×10⁻⁴</td><td>KP4 FEC threshold (Ethernet at 100G+ per lane)</td></tr>
<tr><td class="r">4.8</td><td class="r">1×10⁻⁶</td><td></td></tr>
<tr><td class="r">7.0</td><td class="r">1×10⁻¹²</td><td>Classic "error-free" link without FEC</td></tr>
</table>
<p>The tail is steep: BER changes by orders of magnitude for small changes in Q. Running at Q = 3.5 with FEC rather than Q = 7 without FEC is a factor of 2 in amplitude, which is \(20\log_{10}2 \approx 6\) dB of SNR. That 6 dB is what lets modern links exist at all; FEC is covered in the next module.</p>

<h2>Jitter</h2>
<p>Errors also come from sampling at the wrong time. The sampling clock's position wanders relative to the data: that's <b>jitter</b>. Jitter comes in two kinds:</p>
<ul>
<li><b>Random jitter</b>, Gaussian and unbounded, from thermal and phase noise in oscillators. Specified as an rms value.</li>
<li><b>Deterministic jitter</b>, bounded: data-dependent jitter from ISI (edges move depending on previous bits), duty-cycle distortion, periodic jitter from power-supply noise, and crosstalk.</li>
</ul>
<p>At 106.25 GBd one UI is 9.4 ps, so 0.1 UI is under a picosecond. Clock generators for these SerDes are specified to a few tens to a hundred femtoseconds rms of random jitter. Plotting BER against sampling position gives a <b>bathtub curve</b>: low in the middle of the eye and rising steeply at each edge. The width of the bottom at the target BER is the timing margin.</p>

<h2>Summarizing a channel</h2>
<p>Insertion loss at Nyquist is a good start but misses reflections, crosstalk, and how well equalization can recover the signal. IEEE 802.3 uses <b>channel operating margin (COM)</b>: a calculation that runs the measured channel through a reference transmitter, equalizer and noise model and reports the resulting SNR margin in dB. A channel passes if COM ≥ 3 dB. You'll meet COM in every 802.3 task force presentation.</p>
<div class="lab-slot" data-lab="eye"></div>

<details class="worked"><summary>Worked problem: what does 1 dB of extra crosstalk cost?</summary>
<p>A link runs at Q = 3.7 (BER ≈ 1.1×10⁻⁴), comfortably inside the FEC threshold. A neighbouring lane adds noise that degrades SNR by 1 dB. What's the new BER?</p>
<p>1 dB in amplitude is a factor \(10^{-1/20} = 0.891\), so Q becomes \(3.7\times0.891 = 3.30\), and BER becomes \(\tfrac12\text{erfc}(3.30/\sqrt2) \approx 4.8\times10^{-4}\), now above the FEC threshold. One dB of noise moved the link from healthy to failing. That steepness is why margins are counted in tenths of a dB.</p>
</details>

<div class="box key"><b>Key idea</b>A linear channel is fully described by the pulse response; ISI is the deterministic part of what goes wrong and noise is the random part. PAM4 trades 9.5 dB of SNR for halving the Nyquist frequency, a good trade whenever the channel is lossy. BER depends steeply on Q, and FEC buys about 6 dB by letting links run at BER 10⁻⁴ instead of 10⁻¹².</div>
`,
  quiz: [
    { q: "What is the Nyquist frequency of a 56 GBd link?", o: ["56 GHz", "28 GHz", "112 GHz", "14 GHz"], a: 1, why: "f_N = baud/2 = 28 GHz." },
    { q: "Pulse-response samples: h₀ = 0.5, h₁ = 0.25, h₋₁ = 0.1, h₂ = 0.1. Is the worst-case NRZ eye open?", o: ["Yes, height 2(0.5 − 0.45) = 0.1", "No, the eye is closed", "Yes, height 1.0", "Can't tell without noise"], a: 0, why: "Σ|ISI| = 0.45 < h₀ = 0.5, so the eye is just open." },
    { q: "Channel loss is 0.2 dB/GHz. At 112 Gb/s, does PAM4 beat NRZ?", o: ["Yes, PAM4 saves more than 9.5 dB", "No: PAM4 saves 5.6 dB but costs 9.5 dB", "They're equal", "PAM4 always wins"], a: 1, why: "Saving = kR/4 = 0.2 × 28 = 5.6 dB < 9.5 dB." },
    { q: "Roughly how many dB of SNR does running at BER 2.4×10⁻⁴ (Q ≈ 3.5) save compared with 10⁻¹² (Q ≈ 7)?", o: ["~1 dB", "~3 dB", "~6 dB", "~20 dB"], a: 2, why: "Q halves: 20·log₁₀(2) ≈ 6 dB." },
    { q: "Which kind of jitter is unbounded?", o: ["Data-dependent", "Duty-cycle distortion", "Random (Gaussian)", "Periodic"], a: 2, why: "Gaussian random jitter has unbounded tails; the others are bounded." },
  ],
});
