MODULES.push({
  id: "serdes",
  group: "Foundations",
  title: "SerDes and equalization",
  minutes: 50,
  summary: "The circuits that recover data from a damaged signal, and the error-correcting code behind them. Their power grows with channel loss, which is the electrical case for CPO.",
  objectives: [
    "Draw the block diagram of a modern 100–200G SerDes and say what each block fixes",
    "Explain FFE, CTLE and DFE mathematically, including what each cannot do",
    "Explain why ADC-DSP receivers took over at 100G per lane, and why clock recovery is needed",
    "Compute RS(544,514) overhead and correction capability",
    "Relate reach class to energy per bit, and place DSP pluggables, LPO, CPO and die-to-die links on that map",
  ],
  body: String.raw`
<h2>The architecture</h2>
<p>The last two modules described the problem: a lossy, reflective, noisy channel turns each symbol into a smeared pulse that overlaps the neighbouring symbols. A SerDes is the circuit that undoes as much of that as possible, at about 100 billion symbols per second, for a few pJ per bit.</p>
<figure>
<svg viewBox="0 0 720 200">
  <g font-size="11">
  <rect x="10" y="30" width="70" height="40" fill="none" stroke="#8a8a8a"/><text x="18" y="54">FEC enc.</text>
  <rect x="95" y="30" width="70" height="40" fill="none" stroke="#8a8a8a"/><text x="103" y="54">serializer</text>
  <rect x="180" y="30" width="70" height="40" fill="none" stroke="#76b900"/><text x="196" y="54">TX FFE</text>
  <rect x="265" y="30" width="70" height="40" fill="none" stroke="#8a8a8a"/><text x="280" y="54">driver</text>
  <path d="M335 50 H385" stroke="#f5a524" stroke-width="3" stroke-dasharray="6 4"/><text x="342" y="42" class="m">channel</text>
  <rect x="385" y="30" width="60" height="40" fill="none" stroke="#76b900"/><text x="397" y="54">CTLE</text>
  <rect x="455" y="30" width="60" height="40" fill="none" stroke="#8a8a8a"/><text x="465" y="54">ADC</text>
  <rect x="525" y="30" width="90" height="40" fill="none" stroke="#76b900"/><text x="532" y="48">DSP: FFE,</text><text x="532" y="62">DFE / MLSE</text>
  <rect x="625" y="30" width="85" height="40" fill="none" stroke="#8a8a8a"/><text x="632" y="48">deserializer</text><text x="632" y="62">+ FEC dec.</text>
  <rect x="525" y="110" width="90" height="36" fill="none" stroke="#9b7bff"/><text x="545" y="132">CDR</text>
  <path d="M570 70 V110" stroke="#9b7bff"/><path d="M525 128 H485 V70" stroke="#9b7bff"/>
  <rect x="95" y="110" width="155" height="36" fill="none" stroke="#9b7bff"/><text x="130" y="132">PLL (TX clock)</text>
  <path d="M172 110 V70" stroke="#9b7bff"/>
  <text x="10" y="185" class="m">green: equalization. purple: clocking. The receiver gets no clock; the CDR recovers one from the data.</text>
  </g>
</svg>
<figcaption>A modern long-reach SerDes. The digital interface on the left runs wide and slow (e.g. 128 bits at under 1 GHz); the line on the right runs at ~100 GBd.</figcaption>
</figure>

<h2>Transmit FFE</h2>
<p>The transmitter knows the data in advance, so the transmitter can pre-distort the signal. A <b>feed-forward equalizer</b> is a short FIR filter on the symbols:</p>
$$y_n = c_{-1}\,x_{n+1} + c_0\,x_n + c_1\,x_{n-1} + \dots$$
<p>A negative \(c_1\) subtracts a fraction of the previous symbol, cancelling the post-cursor tail the channel will add; a negative \(c_{-1}\) cancels a pre-cursor. Seen in frequency, this is a high-pass filter matched to the channel's low-pass. The catch is that the driver has a fixed peak swing, so the taps are normalized, \(\sum|c_k| = 1\). Emphasizing transitions means de-emphasizing everything else: the low-frequency signal shrinks, and the signal-to-noise ratio shrinks along with the signal. Because TX FFE moves energy around but adds none, TX FFE is limited to a few taps.</p>

<h2>CTLE</h2>
<p>At the receiver input, a <b>continuous-time linear equalizer</b> is an analog amplifier with a zero below the poles:</p>
$$H(s) = A\,\frac{1 + s/\omega_z}{(1 + s/\omega_{p1})(1 + s/\omega_{p2})}.$$
<p>Gain rises between \(\omega_z\) and \(\omega_{p1}\), boosting the frequencies around Nyquist that the channel attenuated most, typically by 10–20 dB. A CTLE is cheap and fast, but a CTLE amplifies everything in that band, including noise and crosstalk that entered along the channel. A linear equalizer can flatten the channel's response; a linear equalizer cannot improve the SNR of signals that arrive with noise already on them.</p>

<h2>DFE</h2>
<p>A <b>decision-feedback equalizer</b> uses the receiver's own past decisions \(\hat{x}\) to subtract the post-cursor ISI they caused:</p>
$$z_n = y_n - \sum_{k=1}^{N} b_k\,\hat{x}_{n-k}, \qquad b_k \approx h_k.$$
<p>Because a DFE subtracts a clean, decided value rather than filtering the noisy waveform, the DFE removes ISI <b>without amplifying noise</b>. The DFE's limits:</p>
<ul>
<li>A DFE can only cancel post-cursors; pre-cursors come from symbols not yet decided.</li>
<li>A wrong decision subtracts the wrong ISI, which can cause more errors: <b>error propagation</b>, producing bursts that FEC has to handle.</li>
<li>Timing: the first tap must decide, multiply and subtract within one UI, 9.4 ps at 106 GBd. Analog designs unroll the loop (compute both possible results in advance and pick one), and DSP designs meet the timing with parallelism.</li>
</ul>

<div class="lab-slot" data-lab="equalizer"></div>

<h2>ADC-based DSP receivers</h2>
<p>Up to about 50G per lane, receivers were mostly analog: CTLE, a few DFE taps, and a slicer. At 100G per lane and beyond, long-reach receivers became <b>ADC + DSP</b>: a time-interleaved analog-to-digital converter (dozens of slower ADCs taking turns, together sampling at the baud rate with 6–8 bits) followed by digital equalization. Why:</p>
<ul>
<li>A digital FFE can have 20–40 taps, adapt continuously, and handle reflections far down the pulse response.</li>
<li>Digital logic shrinks and gets cheaper with each CMOS node; precision analog doesn't.</li>
<li>Sequence detection becomes possible: <b>MLSE</b> (maximum-likelihood sequence estimation, via the Viterbi algorithm) picks the most likely symbol sequence instead of deciding symbols one at a time, recovering a few dB on severe channels. 200G-per-lane receivers commonly use MLSE.</li>
</ul>
<p>The cost is power: an ADC at ~100 GS/s and a DSP doing tens of multiply-accumulates per symbol run a few pJ/bit on their own. Equalizing more loss means more taps, more ADC resolution, and more power, which is the direct link between channel loss and energy per bit.</p>

<h2>Clock and data recovery</h2>
<p>No clock is sent with the data. The receiver must lock a local clock to the incoming symbols' timing and keep the local clock locked as both ends drift. A <b>CDR</b> extracts a phase error from the data (from transitions, or from the equalized samples themselves, as in the Mueller-Müller detector) and steers a phase interpolator or oscillator. The CDR's loop bandwidth (MHz) tracks slow wander while rejecting fast jitter; jitter faster than the loop can follow shows up directly as sampling error.</p>

<h2>Forward error correction</h2>
<p>Last module showed that running at BER around \(10^{-4}\) instead of \(10^{-12}\) saves about 6 dB. Forward error correction is what makes that possible. Ethernet at 100G per lane and beyond uses a Reed-Solomon code called <b>KP4</b>, RS(544,514), over 10-bit symbols:</p>
<ul>
<li>Each codeword carries 514 data symbols plus 30 parity symbols: 5,440 bits.</li>
<li>The code corrects up to \(t = (n-k)/2 = 15\) symbol errors per codeword, wherever they fall.</li>
<li>Overhead: \(544/514 - 1 \approx 5.8\%\). This is why a "200G" lane signals at 212.5 Gb/s.</li>
<li>A pre-FEC BER up to about \(2.4\times10^{-4}\) comes out effectively error-free (frame loss below \(10^{-13}\) or so).</li>
</ul>
<p>Reed-Solomon works on symbols, so a burst of bit errors inside one 10-bit symbol costs just one correction, which handles DFE error propagation well. Interleaving codewords across lanes spreads longer bursts. The cost is <b>latency</b>: the decoder must buffer a codeword, roughly 100 ns end to end, which matters for scale-up AI fabrics where every hop's latency adds up. Optical 200G links in IEEE 802.3dj add an inner soft-decision code on top of KP4 (a concatenated code) to tolerate the higher raw error rate of optics.</p>

<h2>Reach classes and energy</h2>
<p>All of this machinery is sized to the channel. OIF's Common Electrical I/O (CEI) specifications define reach classes, and SerDes designers build to them:</p>
<table>
<tr><th>Class</th><th>Typical path</th><th class="r">Loss at Nyquist (order of)</th><th>Receiver</th><th class="r">Energy (order of)</th></tr>
<tr><td>LR</td><td>ASIC across a board or backplane to a front-panel module</td><td class="r">25–40 dB</td><td>ADC + long DSP, MLSE</td><td class="r">5–8 pJ/b</td></tr>
<tr><td>MR</td><td>Chip to chip on one board</td><td class="r">~20 dB</td><td>Analog or light DSP</td><td class="r">3–5 pJ/b</td></tr>
<tr><td>VSR</td><td>Chip to a nearby module or retimer</td><td class="r">~12–16 dB</td><td>CTLE + short DFE</td><td class="r">2–3 pJ/b</td></tr>
<tr><td>XSR</td><td>Die to die, or die to optical engine on one package</td><td class="r">a few dB</td><td>Minimal equalization</td><td class="r">~1 pJ/b</td></tr>
<tr><td>Parallel die-to-die (UCIe class)</td><td>Neighbouring chiplets, &lt;2 mm</td><td class="r">~0 dB</td><td>None; many slow wires</td><td class="r">~0.3–0.5 pJ/b</td></tr>
</table>
<p>The pattern is the point of this whole section: <b>energy per bit tracks how much loss must be equalized</b>. The table's numbers are typical published ranges; they vary with process node and generation.</p>

<h2>Where CPO fits</h2>
<ul>
<li><b>DSP pluggable</b>: the ASIC's LR SerDes drives the board to the module, where another full DSP (retimer) re-equalizes and drives the optics, and the reverse on receive. Two LR-class conversions per lane.</li>
<li><b>LPO (linear pluggable optics)</b>: remove the module DSP. The host SerDes equalizes the entire electrical-plus-optical path through linear drivers and TIAs. Roughly half the module power, at the cost of a harder, less interoperable link.</li>
<li><b>LRO</b>: retime only the transmit side.</li>
<li><b>CPO</b>: put the optical engine millimetres from the ASIC. The electrical part becomes XSR-class or drives the modulator directly, removing the LR SerDes and the module DSP. The optical link still needs FEC and a receiver, but the electrical equalization bill largely vanishes.</li>
<li><b>Optical I/O chiplets</b>: go further and connect over a parallel die-to-die interface with no SerDes at all, serializing inside the optical chiplet.</li>
</ul>

<details class="worked"><summary>Worked problem: energy of one 1.6T port, three ways</summary>
<p>A 1.6 Tb/s port is 8 lanes of 200G. Using mid-range numbers: DSP pluggable = host LR SerDes 6 pJ/b + module DSP and optics 15 pJ/b; LPO = host 7 + module 8; CPO = XSR 1.5 + optical engine and laser 4.5.</p>
<p>Power = energy × rate. DSP: \(21\times10^{-12}\times1.6\times10^{12} = 33.6\) W. LPO: 24 W. CPO: 9.6 W. Across 64 ports of a 102.4T switch: 2.15 kW, 1.54 kW, and 0.61 kW. The electrical SerDes accounts for a large share of the difference.</p>
</details>

<div class="box key"><b>Key idea</b>A SerDes is a stack of equalizers (FFE, CTLE, DFE, DSP), a clock recovery loop and an FEC decoder, each fixing a different part of the channel's damage. SerDes energy grows with the loss the SerDes must undo. CPO's electrical win is simply to stop creating that loss.</div>
`,
  quiz: [
    { q: "Why can't TX FFE alone fix a very lossy channel?", o: ["TX FFE can't cancel post-cursors", "Peak-swing normalization means boosting transitions shrinks low-frequency signal and SNR", "TX FFE needs an ADC", "TX FFE adds latency"], a: 1, why: "With Σ|c| = 1, equalization redistributes a fixed swing rather than adding energy." },
    { q: "What can a DFE do that a CTLE can't?", o: ["Cancel pre-cursors", "Remove post-cursor ISI without amplifying noise", "Recover the clock", "Correct bit errors after the fact"], a: 1, why: "A DFE subtracts decided values, not filtered noisy waveform." },
    { q: "RS(544,514) over 10-bit symbols corrects how many symbol errors per codeword?", o: ["30", "15", "10", "5"], a: 1, why: "t = (544 − 514)/2 = 15." },
    { q: "Why did long-reach receivers move to ADC + DSP at 100G per lane?", o: ["ADCs are free", "Many adaptive taps and MLSE are possible, and digital logic scales with CMOS", "Analog can't do PAM4", "Optics require ADC + DSP"], a: 1, why: "Digital equalization is flexible, scales with process, and enables sequence detection." },
    { q: "A port runs 1.6 Tb/s at 6 pJ/bit. Power?", o: ["~1 W", "~9.6 W", "~96 W", "~0.96 W"], a: 1, why: "6×10⁻¹² × 1.6×10¹² = 9.6 W." },
  ],
});
