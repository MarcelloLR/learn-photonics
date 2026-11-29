// Circuits and electronics tree, chapters 1-3: circuit laws, diodes and transistors, amplifiers and feedback.
MODULES.push({
  id: "circ-laws",
  group: "Circuits and electronics",
  title: "Circuit laws and passive networks",
  minutes: 50,
  summary: "A photodiode is a current source with a capacitor across it, and a laser is a low-resistance load at the end of a wire that is also an inductor. This chapter builds the small toolkit that describes both: Ohm's and Kirchhoff's laws, Thévenin and Norton equivalents, impedance and phasors, first-order transients and filters, Bode plots and decibels.",
  objectives: [
    "Apply Ohm's law, KCL and KVL to reduce a network to its Thévenin or Norton equivalent, and model a photodiode as a Norton source",
    "Use complex impedance and phasors to find the response of R, C and L networks at a single frequency",
    "Derive the step response and the −3 dB bandwidth of RC and RL circuits, and relate rise time to bandwidth",
    "Sketch and read a first-order Bode plot, and explain why a resistor-loaded photodiode trades signal against bandwidth",
    "Convert between dB, dBm and dBΩ, and distinguish optical from electrical decibels",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A photodiode in a 25 Gb/s receiver delivers 50 µA of photocurrent for a "1" and almost nothing for a "0". The photodiode, its bond pad and the amplifier input together present about 100 fF of capacitance. The next stage needs a voltage, not a current. The obvious move is to pass the current through a resistor. Which resistor? A large one gives a large voltage, but the same resistor must charge the 100 fF every bit, and a bit lasts 40 ps. Somewhere between "too small to see" and "too slow to follow" is a best value, and finding it needs every idea in this chapter.</p>
<p>The same tools appear on the transmit side. A laser driver must push tens of milliamps into a laser through a millimetre of bond wire, and that wire has an inductance that fights every edge. The chapters that follow on photodiode receivers and on laser and modulator drivers both start from the networks built here.</p>

<h2>Current, voltage and Ohm's law</h2>
<p>Current \(I\) is the rate of flow of charge, in amperes (C/s). Voltage \(V\) is the work per unit charge between two points, in volts (J/C). Their product is power, \(P = VI\). A <b>resistor</b> obeys Ohm's law,</p>
$$V = IR, \qquad P = I^2 R = V^2/R.$$
<p>Ohm's law is a material property, not a law of nature: it holds for metals and doped semiconductors at modest fields, and fails for diodes, which the next chapter treats. Every resistor at temperature \(T\) also generates <b>Johnson noise</b>, an open-circuit noise voltage of spectral density \(\sqrt{4kTR}\). At 300 K this is 0.91 nV/√Hz for 50 Ω and 4.07 nV/√Hz for 1 kΩ. Noise returns in the Amplifiers and feedback chapter and dominates the Photodiode receivers and transimpedance amplifiers chapter; for now, note that a resistor is never quiet.</p>

<h2>Kirchhoff's laws</h2>
<p>Two conservation laws let any lumped circuit be solved.</p>
<ul>
<li><b>Kirchhoff's current law (KCL).</b> The currents into any node sum to zero. Charge does not accumulate on a wire junction.</li>
<li><b>Kirchhoff's voltage law (KVL).</b> The voltages around any closed loop sum to zero. Voltage is a potential, so the path does not matter.</li>
</ul>
<p>Both are lumped approximations to Maxwell's equations. They hold when the circuit is small compared with the wavelength of the highest frequency present, so that the propagation delay across it is negligible. At 25 GHz the wavelength on a printed circuit board is about 6 mm, so a few-millimetre trace already breaks the lumped picture; the Transmission lines chapter takes over there. On a chip or inside a photodiode package, lumped analysis is usually good enough to tens of GHz.</p>
<p>Two results follow so often that they are worth naming. Resistors in series add, \(R = R_1 + R_2\), and share a voltage in proportion: the <b>voltage divider</b> gives \(V_2 = V\,R_2/(R_1 + R_2)\). Resistors in parallel add as conductances, \(R_1 \parallel R_2 = R_1 R_2/(R_1 + R_2)\), and share a current in inverse proportion.</p>

<h2>Sources, Thévenin and Norton</h2>
<p>An ideal <b>voltage source</b> holds its voltage whatever current is drawn. An ideal <b>current source</b> pushes its current whatever voltage appears across it. Real sources lie between, and any linear two-terminal network, however complicated, behaves at its terminals exactly like one of two simple equivalents:</p>
<ul>
<li><b>Thévenin:</b> a voltage source \(V_\text{th}\) in series with a resistance \(R_\text{th}\).</li>
<li><b>Norton:</b> a current source \(I_\text{N}\) in parallel with the same resistance, with \(I_\text{N} = V_\text{th}/R_\text{th}\).</li>
</ul>
<p>To find them, measure (or calculate) the open-circuit voltage, which is \(V_\text{th}\), and the short-circuit current, which is \(I_\text{N}\); their ratio is \(R_\text{th}\). Equivalently, set every internal source to zero (voltage sources become shorts, current sources become opens) and find the resistance seen at the terminals.</p>
<p>A reverse-biased <b>photodiode</b> is the textbook Norton source. The photocurrent \(I_\text{ph} = \mathcal{R}P\), with responsivity \(\mathcal{R}\) around 0.8–1.0 A/W at 1310 and 1550 nm for InGaAs or germanium, barely depends on the voltage across the diode. In parallel sit a large shunt resistance (megohms to gigohms) and the junction capacitance \(C_d\). A laser driver, by contrast, is usually described by its Thévenin equivalent: an output swing behind a back-termination resistance, often 25 or 50 Ω.</p>

<figure>
<svg viewBox="0 0 720 190">
  <circle cx="110" cy="95" r="26" fill="none" stroke="#2fd5b4" stroke-width="2"/>
  <line x1="110" y1="112" x2="110" y2="78" stroke="#2fd5b4" stroke-width="2"/><polyline points="103,86 110,78 117,86" fill="none" stroke="#2fd5b4" stroke-width="2"/>
  <line x1="110" y1="69" x2="110" y2="40" stroke="#8a8a8a" stroke-width="2"/><line x1="110" y1="121" x2="110" y2="150" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="110" y1="40" x2="420" y2="40" stroke="#8a8a8a" stroke-width="2"/><line x1="110" y1="150" x2="420" y2="150" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="240" y1="40" x2="240" y2="85" stroke="#8a8a8a" stroke-width="2"/><line x1="222" y1="85" x2="258" y2="85" stroke="#76b900" stroke-width="3"/>
  <line x1="222" y1="100" x2="258" y2="100" stroke="#76b900" stroke-width="3"/><line x1="240" y1="100" x2="240" y2="150" stroke="#8a8a8a" stroke-width="2"/>
  <rect x="352" y="70" width="16" height="50" fill="none" stroke="#f5a524" stroke-width="2"/>
  <line x1="360" y1="40" x2="360" y2="70" stroke="#8a8a8a" stroke-width="2"/><line x1="360" y1="120" x2="360" y2="150" stroke="#8a8a8a" stroke-width="2"/>
  <circle cx="420" cy="40" r="4" fill="#8a8a8a"/><circle cx="420" cy="150" r="4" fill="#8a8a8a"/>
  <text x="40" y="100" font-size="13">I_ph</text><text x="268" y="97" font-size="13">C</text><text x="378" y="100" font-size="13">R</text>
  <text x="432" y="45" font-size="13">v_out</text>
  <text x="470" y="80" class="m" font-size="12">photodiode: current source</text>
  <text x="470" y="98" class="m" font-size="12">C = junction + pad + amplifier input</text>
  <text x="470" y="116" class="m" font-size="12">R = load resistor (shunt R omitted)</text>
  <text x="40" y="178" class="m" font-size="12">at low frequency v_out = I_ph R; above 1/(2πRC) the capacitor takes the current</text>
</svg>
<figcaption>The resistor-loaded photodiode. Every speed and sensitivity trade in the receiver chapters starts from this circuit.</figcaption>
</figure>

<details class="worked" open><summary>Worked problem: driving a laser from a back-terminated driver</summary>
<p>A driver's output has a Thévenin equivalent of 1.2 V peak-to-peak open-circuit swing behind 25 Ω. It drives a laser whose small-signal resistance above threshold is 5 Ω. What current swing reaches the laser?</p>
<p>The loop contains 25 + 5 = 30 Ω, so \(\Delta I = 1.2/30 = 40\) mA peak-to-peak. Only \(40\ \text{mA} \times 5\ \Omega = 0.2\) V appears across the laser; the other 1.0 V drops in the driver's own termination, which dissipates \((40\ \text{mA})^2 \times 25\ \Omega / 4\), about 10 mW of signal power if the swing is a square wave about its mean. That waste is the price of a matched, reflection-free connection, and the Laser and modulator drivers chapter weighs it against the alternatives.</p>
</details>

<h2>Capacitors and inductors</h2>
<p>A <b>capacitor</b> stores charge \(Q = CV\), so \(i = C\,dv/dt\). An <b>inductor</b> stores flux \(\Phi = LI\), so \(v = L\,di/dt\). Both store energy rather than dissipate it.</p>
<table>
<tr><th>Element</th><th>Law</th><th>Stored energy</th><th>Impedance</th><th>Photonic example</th><th class="r">Typical value</th></tr>
<tr><td>Resistor</td><td>\(v = Ri\)</td><td>none (dissipates)</td><td>\(R\)</td><td>Load, termination, laser series resistance</td><td class="r">5 Ω – 100 kΩ</td></tr>
<tr><td>Capacitor</td><td>\(i = C\,dv/dt\)</td><td>\(\tfrac12 CV^2\)</td><td>\(1/(j\omega C)\)</td><td>Photodiode junction, bond pad, modulator electrode</td><td class="r">20 fF – 20 pF</td></tr>
<tr><td>Inductor</td><td>\(v = L\,di/dt\)</td><td>\(\tfrac12 LI^2\)</td><td>\(j\omega L\)</td><td>Bond wire, bias-tee choke</td><td class="r">0.1 nH – 10 µH</td></tr>
</table>
<p>A bond wire 25 µm in diameter has about 1 nH per millimetre of length. That figure, more than any other, explains why high-speed photonic packages move from wire bonds to flip-chip bumps and short interposer traces: a millimetre of wire is a serious impedance at tens of GHz.</p>
<p>The voltage across a capacitor cannot jump, because a jump would need infinite current; the current through an inductor cannot jump, because that would need infinite voltage. Those two continuity rules supply the initial conditions for every transient below.</p>

<h2>Impedance and phasors</h2>
<p>For a sinusoidal drive at angular frequency \(\omega = 2\pi f\), write every signal as \(v(t) = \text{Re}\{V e^{j\omega t}\}\), where the complex <b>phasor</b> \(V\) carries amplitude and phase. Differentiation becomes multiplication by \(j\omega\), so the element laws become algebraic, \(V = Z I\), with the <b>impedances</b> in the table. KCL, KVL, the divider rules and Thévenin's theorem all carry over with \(Z\) in place of \(R\). This is the frequency-domain view of the Fourier analysis and bandwidth chapter, applied one frequency at a time.</p>
<p>The magnitude \(|Z|\) sets the ratio of amplitudes; the argument sets the phase of the voltage relative to the current. A capacitor's current leads its voltage by 90°; an inductor's lags by 90°. At 25 GHz, 100 fF has \(|Z| = 1/(2\pi \cdot 25\times10^9 \cdot 10^{-13}) = 64\) Ω, and 1 nH has \(|Z| = 157\) Ω.</p>

<details class="worked"><summary>Worked problem: a bond wire at 20 GHz</summary>
<p>The driver of the previous example now reaches the 5 Ω laser through 0.5 nH of bond wire. What fraction of the low-frequency current swing survives at 20 GHz?</p>
<p>\(X_L = \omega L = 2\pi \times 20\times10^9 \times 0.5\times10^{-9} = 62.8\) Ω. The loop impedance is \(30 + j62.8\) Ω, of magnitude \(\sqrt{30^2 + 62.8^2} = 69.6\) Ω. The current falls to \(30/69.6 = 0.43\) of its low-frequency value, a loss of 7.3 dB (in electrical terms, defined below), and lags by \(\arctan(62.8/30) = 64°\). Half a nanohenry, about half a millimetre of wire, has cut the 20 GHz drive by more than half.</p>
</details>

<h2>First-order transients</h2>
<p>Return to the photodiode of the opening question: current source \(I\), capacitance \(C\), load \(R\). Apply KCL at the output node: \(I = v/R + C\,dv/dt\). For a current step at \(t = 0\) with \(v(0) = 0\),</p>
$$v(t) = IR\left(1 - e^{-t/\tau}\right), \qquad \tau = RC.$$
<p>The output reaches 63% of its final value after one time constant and 99.3% after five. The 10–90% <b>rise time</b> is \(t_r = \tau\ln 9 \approx 2.2\,\tau\).</p>
<p>An inductor in series with a resistance behaves the same way with \(\tau = L/R\). When a driver of total loop resistance \(R\) steps its voltage by \(\Delta V\), the current through a bond-wire inductance \(L\) rises as \(i(t) = (\Delta V/R)(1 - e^{-tR/L})\). In the laser example, 0.5 nH in a 30 Ω loop gives \(\tau = 17\) ps and \(t_r = 37\) ps, far too slow for a 53 GBd signal whose symbols last 19 ps. Raising the loop resistance speeds the edge but wastes more drive power, the first of many trades in the Laser and modulator drivers chapter.</p>

<h2>First-order filters and the Bode plot</h2>
<p>In phasor form the RC circuit is a divider. With a voltage source driving R and the output taken across C,</p>
$$H(j\omega) = \frac{V_\text{out}}{V_\text{in}} = \frac{1/(j\omega C)}{R + 1/(j\omega C)} = \frac{1}{1 + j\omega RC} = \frac{1}{1 + jf/f_c}, \qquad f_c = \frac{1}{2\pi RC}.$$
<p>This is a <b>first-order low-pass</b> filter. At \(f = f_c\) the denominator is \(1 + j\), so \(|H| = 1/\sqrt2\): the output amplitude is 0.707 of the input, the output power is half, and the phase lags by 45°. The corner \(f_c\) is therefore the <b>−3 dB bandwidth</b>. Combining it with the rise time gives the most used rule in high-speed electronics,</p>
$$t_r \approx \frac{2.2}{2\pi f_c} = \frac{0.35}{f_c}.$$
<p>The photodiode with a load resistor obeys the same \(H\), with \(V_\text{in}\) replaced by \(I R\): its transimpedance is \(R/(1 + j\omega RC)\).</p>
<p>Swap R and C and the output across R is a <b>high-pass</b>, \(H = j\omega RC/(1 + j\omega RC)\), with the same corner. This is the AC-coupling capacitor between a driver and a laser or modulator: 100 nF into 50 Ω gives a corner of 32 kHz, low enough that a data stream with long runs of identical bits passes without the baseline wandering. A bias tee combines the high-pass (signal through the capacitor) with an inductive low-pass (DC bias through the choke).</p>
<p>A <b>Bode plot</b> shows \(20\log_{10}|H|\) and \(\angle H\) against \(\log f\). For the low-pass, the magnitude is flat below \(f_c\) and falls at 20 dB per decade (6 dB per octave) above it; the two straight asymptotes meet at \(f_c\), where the true curve is 3 dB below the corner. The phase goes from 0 to −90°, passing −45° at \(f_c\), and is within 6° of its asymptotes one decade either side. Because logarithms turn products into sums, the Bode plot of a cascade is the sum of the individual Bode plots, which is why every amplifier designer thinks in poles and decades.</p>
<table>
<tr><th>\(f/f_c\)</th><th class="r">\(|H|\) (dB)</th><th class="r">Phase</th><th class="r">Amplitude ratio</th></tr>
<tr><td>0.1</td><td class="r">−0.04</td><td class="r">−5.7°</td><td class="r">0.995</td></tr>
<tr><td>0.5</td><td class="r">−0.97</td><td class="r">−26.6°</td><td class="r">0.894</td></tr>
<tr><td>1</td><td class="r">−3.01</td><td class="r">−45.0°</td><td class="r">0.707</td></tr>
<tr><td>2</td><td class="r">−6.99</td><td class="r">−63.4°</td><td class="r">0.447</td></tr>
<tr><td>10</td><td class="r">−20.04</td><td class="r">−84.3°</td><td class="r">0.0995</td></tr>
</table>
<p>The lab below shows the Bode magnitude and phase of the RC low-pass together with its response to a 1 V step. Set the test frequency on the corner and check the −3 dB and −45° values; then load a 100 fF photodiode with 50 Ω and with 1 kΩ and watch what happens to the bandwidth.</p>

<div class="lab-slot" data-lab="circ-rc"></div>

<h2>The passive-load trade</h2>
<p>Back to the opening question. With a resistor load, the low-frequency transimpedance is \(R\) and the bandwidth is \(1/(2\pi RC)\), so their product is fixed by the capacitance alone:</p>
$$R \times f_c = \frac{1}{2\pi C}.$$
<p>For 100 fF the product is 1.6 THz·Ω. A 50 Ω load gives 32 GHz but only 2.5 mV for 50 µA; a 1 kΩ load gives 50 mV but only 1.6 GHz. There is a second, subtler cost. The Johnson noise of R, filtered by the same RC, has a total rms value \(\sqrt{kT/C}\) independent of R, because a larger R has more noise density but proportionally less bandwidth. For 100 fF at 300 K this <b>kT/C noise</b> is 0.20 mV rms.</p>
<table>
<tr><th>Load R (C = 100 fF)</th><th class="r">Bandwidth</th><th class="r">Rise time</th><th class="r">Signal for 50 µA</th><th class="r">Signal / kT/C noise</th></tr>
<tr><td>50 Ω</td><td class="r">31.8 GHz</td><td class="r">11 ps</td><td class="r">2.5 mV</td><td class="r">12</td></tr>
<tr><td>200 Ω</td><td class="r">7.96 GHz</td><td class="r">44 ps</td><td class="r">10 mV</td><td class="r">49</td></tr>
<tr><td>1 kΩ</td><td class="r">1.59 GHz</td><td class="r">220 ps</td><td class="r">50 mV</td><td class="r">250</td></tr>
<tr><td>10 kΩ</td><td class="r">159 MHz</td><td class="r">2.2 ns</td><td class="r">500 mV</td><td class="r">2500</td></tr>
</table>
<p>A 25 Gb/s NRZ receiver needs roughly 0.5–0.7 times the bit rate in bandwidth, about 15 GHz, which allows at most about 100 Ω and a few millivolts of signal. Breaking this trade, getting kilohms of transimpedance at tens of GHz, is what an amplifier with feedback does. The next two chapters build that amplifier and the Photodiode receivers and transimpedance amplifiers chapter puts it to work as a transimpedance amplifier.</p>

<details class="worked"><summary>Worked problem: a laser power monitor</summary>
<p>A back-facet monitor photodiode delivers 100 µA at the laser's operating point and has 20 pF of capacitance. The power-control loop needs about 1 V at the ADC and a bandwidth above 100 kHz. Choose R.</p>
<p>\(R = 1\ \text{V}/100\ \mu\text{A} = 10\) kΩ. Then \(f_c = 1/(2\pi \times 10^4 \times 2\times10^{-11}) = 0.80\) MHz, comfortably above 100 kHz. Slow monitoring loops can use a plain resistor; it is only the data path that needs a transimpedance amplifier.</p>
</details>

<h2>Decibels</h2>
<p>A decibel expresses a power ratio on a logarithmic scale: \(10\log_{10}(P_2/P_1)\). For voltages or currents in the same impedance, power goes as the square, so the ratio is \(20\log_{10}(V_2/V_1)\). Factor 2 in power is 3.01 dB; factor 2 in voltage is 6.02 dB; factor 10 in voltage is 20 dB. Absolute levels attach a reference: <b>dBm</b> is power relative to 1 mW (0 dBm = 1 mW, −10 dBm = 100 µW), and <b>dBΩ</b> expresses an impedance relative to 1 Ω (1 kΩ = 60 dBΩ, 10 kΩ = 80 dBΩ), the usual unit for a transimpedance.</p>
<p>The trap in photonics is that photocurrent is proportional to optical power. An optical loss of 3 dB halves the photocurrent, which cuts the electrical signal power by a factor of four, 6 dB. Optical decibels count twice in the electrical domain. Datasheets for receivers, modulators and microwave-photonic links quote both, and a link budget that mixes them silently is wrong by a factor of two in the exponent.</p>

<div class="box num"><b>Numbers to remember</b>Johnson noise \(\sqrt{4kTR}\): 0.91 nV/√Hz for 50 Ω, 4.1 nV/√Hz for 1 kΩ. Bond wire ≈ 1 nH/mm. \(f_c = 1/(2\pi RC)\); \(t_r = 2.2\tau = 0.35/f_c\). 50 Ω × 100 fF: 5 ps, 32 GHz. First-order roll-off 20 dB/decade, −45° at the corner. kT/C noise for 100 fF: 0.20 mV rms. 1 dB optical = 2 dB electrical.</div>

<div class="box key"><b>Key idea</b>Kirchhoff's laws and complex impedance reduce any lumped network to simple equivalents; a photodiode is a Norton current source with a capacitor across it. A resistor load fixes the product of transimpedance and bandwidth at \(1/(2\pi C)\), and an inductance in the drive path sets a minimum rise time \(2.2L/R\). Amplifiers exist in photonic systems largely to escape these two passive limits.</div>
`,
  quiz: [
    { q: "A photodiode of 200 fF total capacitance is loaded by 50 Ω. What is its −3 dB bandwidth?", o: ["31.8 GHz", "100 GHz", "15.9 GHz", "3.2 GHz"], a: 2, why: "τ = 50 × 200 fF = 10 ps; f = 1/(2π × 10 ps) = 15.9 GHz." },
    { q: "A 1 mA current source sits in parallel with 1 kΩ. What is its Thévenin equivalent, and what voltage appears across a 1 kΩ load?", o: ["1 V behind 1 kΩ; 0.5 V", "1 V behind 0 Ω; 1 V", "1 mA behind 1 kΩ; 1 V", "0.5 V behind 500 Ω; 0.25 V"], a: 0, why: "V_th = I_N R = 1 V, R_th = 1 kΩ. Loaded by 1 kΩ the divider halves it to 0.5 V." },
    { q: "The optical power reaching a receiver drops by 3 dB. By how much does the electrical signal power at the receiver output drop?", o: ["1.5 dB", "3 dB", "4.8 dB", "6 dB"], a: 3, why: "Photocurrent is proportional to optical power, so it halves. Electrical power goes as current squared: a factor of four, 6 dB." },
    { q: "What is the magnitude of the impedance of a 0.5 nH bond wire at 10 GHz?", o: ["3.1 Ω", "31 Ω", "5 Ω", "314 Ω"], a: 1, why: "|Z| = ωL = 2π × 10¹⁰ × 0.5 × 10⁻⁹ = 31.4 Ω, already larger than a typical laser's 5 Ω." },
    { q: "A resistor-loaded photodiode with C = 100 fF has R raised from 100 Ω to 1 kΩ. What happens to the total rms Johnson noise voltage at the output (integrated over all frequencies)?", o: ["It rises by √10", "It rises by 10", "It is unchanged", "It falls by √10"], a: 2, why: "The total is √(kT/C), independent of R: the noise density rises as √R but the bandwidth falls as 1/R. Only the signal, I·R, rises." },
  ],
});

MODULES.push({
  id: "circ-active",
  group: "Circuits and electronics",
  title: "Diodes and transistors",
  minutes: 50,
  summary: "Lasers, photodiodes and modulators are diodes, and the circuits around them are built from transistors. This chapter treats both as circuit elements: the exponential diode law and its small-signal resistance, the BJT and MOSFET described by transconductance and output resistance, and the common-source and common-emitter amplifier with its gain, bandwidth and Miller capacitance.",
  objectives: [
    "Use the exponential diode law to relate current and voltage, and compute a diode's small-signal resistance at a bias point",
    "Linearize a nonlinear device about a bias point and state when the small-signal model is valid",
    "Compute gm, ro and intrinsic gain for a BJT and a MOSFET, and compare their gm/I efficiency",
    "Derive the gain and bandwidth of a common-source or common-emitter stage, including the Miller effect",
    "Choose among common-source, common-gate and source-follower stages for a photonic front end",
  ],
  body: String.raw`
<h2>The question</h2>
<p>The previous chapter ended with a 100 fF photodiode that can deliver either bandwidth or signal through a resistor, but not both. To get 50 mV from 50 µA at 20 GHz something must supply energy: a device in which a small input controls a large output current drawn from a power supply. That device is the transistor. On the transmit side the same device must switch 50 mA into a laser in under 20 ps. And the laser, the photodiode and many modulators are themselves diodes, whose current depends exponentially on voltage. This chapter describes diodes and transistors by what they do at their terminals. The physics of why they do it belongs to the Semiconductor devices tree.</p>

<h2>The diode law</h2>
<p>An ideal p-n junction diode obeys</p>
$$I = I_s\left(e^{V/nV_T} - 1\right), \qquad V_T = \frac{kT}{q} = 25.85\ \text{mV at 300 K},$$
<p>where \(I_s\) is the saturation current (strongly temperature dependent, tiny: around \(10^{-15}\) A for a small silicon diode) and the ideality factor \(n\) lies between 1 and 2. In forward bias the exponential dominates: each factor of ten in current needs \(nV_T\ln10\) more voltage, 59.5 mV per decade at \(n = 1\). A silicon diode carrying milliamps sits near 0.6–0.7 V.</p>
<p>Photonic diodes fit the same picture with different numbers:</p>
<ul>
<li>A <b>laser diode</b> turns on near the photon energy divided by \(q\): about 0.95 V at 1310 nm and 0.8 V at 1550 nm for InP-based lasers, plus the drop across a series resistance of a few ohms. Above threshold the junction voltage nearly clamps, so the small-signal resistance seen by a driver is roughly the series resistance, typically 3–10 Ω for edge-emitting DFB lasers and 30–100 Ω for VCSELs.</li>
<li>A <b>photodiode</b> works in reverse bias, where the exponential term vanishes and \(I \approx -I_s - I_\text{ph}\). The photocurrent adds to the tiny dark current, independent of voltage: the Norton current source of the previous chapter. Its capacitance falls with reverse bias, roughly as \((V_\text{bi} + V_R)^{-1/2}\) for an abrupt junction, which is one reason photodiodes are biased at 1–3 V or more.</li>
<li>A <b>carrier-depletion silicon modulator</b> is a reverse-biased p-n diode used as a voltage-controlled capacitor, with no DC current at all. The Optical modulators chapter uses it.</li>
</ul>

<h2>Small-signal models</h2>
<p>Most analog circuits operate a nonlinear device at a fixed <b>bias point</b> and apply a small signal on top. Expand the device law about the bias: \(I(V_0 + v) \approx I(V_0) + (dI/dV)\,v\). The derivative is a conductance, and the circuit seen by the small signal is linear. For the diode,</p>
$$r_d = \left(\frac{dI}{dV}\right)^{-1} = \frac{nV_T}{I_D},$$
<p>25.9 Ω at 1 mA and \(n = 1\). How small is small? The quadratic term of the exponential expansion produces a second harmonic whose amplitude is \(v/(4nV_T)\) times the fundamental, so a 5 mV signal already carries about 5% second-harmonic distortion. Small-signal models of exponential devices hold for millivolts, not volts. Circuits that must handle large swings, such as laser drivers, either use feedback to linearize (next chapter) or drive the device as a switch.</p>
<p>Every small-signal model inherits the device's capacitances. The bias sets them, so a model is always "at this bias point, at this temperature".</p>

<h2>The bipolar transistor</h2>
<p>A bipolar junction transistor (BJT) has three terminals: base, emitter and collector. In the forward-active region the collector current depends exponentially on the base-emitter voltage and hardly at all on the collector voltage:</p>
$$I_C = I_S\,e^{V_{BE}/V_T}, \qquad I_B = I_C/\beta,$$
<p>with current gain \(\beta\) typically 100–1000. The small-signal parameters follow by differentiation:</p>
$$g_m = \frac{dI_C}{dV_{BE}} = \frac{I_C}{V_T}, \qquad r_\pi = \frac{\beta}{g_m}, \qquad r_o = \frac{V_A}{I_C}.$$
<p>The <b>transconductance</b> \(g_m\) is 38.7 mS per milliamp of collector current, set only by the bias current and temperature, not by the device size or process. The <b>output resistance</b> \(r_o\) models the slight increase of \(I_C\) with collector voltage, the Early effect, with Early voltage \(V_A\) of tens of volts. The <b>hybrid-π model</b> combines these: \(r_\pi\) from base to emitter, a dependent current source \(g_m v_{be}\) from collector to emitter with \(r_o\) in parallel, plus capacitances \(C_\pi\) and \(C_\mu\).</p>
<p>Silicon-germanium heterojunction bipolar transistors (SiGe HBTs) in BiCMOS processes reach transit frequencies \(f_T\) of 300–500 GHz, and they remain a common choice for transimpedance amplifiers and modulator drivers in 100 and 200 Gb/s-per-lane optical links, alongside CMOS and InP HBTs.</p>

<h2>The MOSFET</h2>
<p>A metal-oxide-semiconductor field-effect transistor (MOSFET) has gate, source and drain; the gate is insulated, so no DC gate current flows. Above the threshold voltage \(V_{th}\), and with enough drain voltage to be in saturation, the long-channel square law gives</p>
$$I_D = \tfrac12\,\mu C_{ox}\frac{W}{L}\left(V_{GS} - V_{th}\right)^2, \qquad g_m = \frac{2 I_D}{V_{ov}} = \sqrt{2\mu C_{ox}\frac{W}{L}I_D},$$
<p>where \(V_{ov} = V_{GS} - V_{th}\) is the overdrive voltage. Two forms of \(g_m\) say different things: at fixed overdrive, \(g_m\) is proportional to current; at fixed device size, it grows only as \(\sqrt{I_D}\). The output resistance is \(r_o \approx 1/(\lambda I_D)\), where \(\lambda\) describes channel-length modulation.</p>
<p>Modern short-channel devices (FinFETs and gate-all-around nanosheets at 3–7 nm nodes) depart from the square law because carriers reach velocity saturation, but \(g_m\), \(r_o\) and the capacitances remain the right language. The Semiconductor devices tree covers the physics of both transistor types.</p>

<h3>Comparing the two</h3>
<table>
<tr><th>Quantity</th><th>BJT</th><th>MOSFET</th><th class="r">Typical numbers</th></tr>
<tr><td>Transconductance efficiency \(g_m/I\)</td><td>\(1/V_T\)</td><td>\(2/V_{ov}\) (strong inversion)</td><td class="r">38.7 S/A vs 5–15 S/A</td></tr>
<tr><td>Intrinsic gain \(g_m r_o\)</td><td>\(V_A/V_T\)</td><td>\(2/(\lambda V_{ov})\)</td><td class="r">hundreds to thousands vs 5–20</td></tr>
<tr><td>DC input current</td><td>\(I_C/\beta\)</td><td>none</td><td class="r">µA vs 0</td></tr>
<tr><td>Transit frequency \(f_T \approx g_m/(2\pi C_{in})\)</td><td>SiGe HBT</td><td>advanced CMOS</td><td class="r">300–500 GHz vs 200–350 GHz</td></tr>
</table>
<p>The BJT gives more transconductance per milliamp, which matters for noise and power; the MOSFET draws no input current and integrates with digital logic and the SerDes on the same die, which is why CMOS front ends dominate in co-packaged optics where the optical engine sits beside a switch ASIC.</p>

<figure>
<svg viewBox="0 0 720 200">
  <line x1="40" y1="60" x2="120" y2="60" stroke="#8a8a8a" stroke-width="2"/><circle cx="40" cy="60" r="4" fill="#8a8a8a"/>
  <line x1="120" y1="60" x2="120" y2="80" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="110" y1="80" x2="130" y2="80" stroke="#76b900" stroke-width="3"/><line x1="110" y1="90" x2="130" y2="90" stroke="#76b900" stroke-width="3"/>
  <line x1="120" y1="90" x2="120" y2="160" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="40" y1="160" x2="560" y2="160" stroke="#8a8a8a" stroke-width="2"/><circle cx="40" cy="160" r="4" fill="#8a8a8a"/>
  <text x="20" y="50" font-size="13">gate</text><text x="134" y="92" font-size="13">C_gs</text>
  <line x1="120" y1="60" x2="180" y2="60" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="180" y1="50" x2="180" y2="70" stroke="#f5a524" stroke-width="3"/><line x1="190" y1="50" x2="190" y2="70" stroke="#f5a524" stroke-width="3"/>
  <line x1="190" y1="60" x2="300" y2="60" stroke="#8a8a8a" stroke-width="2"/><text x="170" y="40" font-size="13">C_gd</text>
  <circle cx="300" cy="110" r="24" fill="none" stroke="#2fd5b4" stroke-width="2"/>
  <line x1="300" y1="124" x2="300" y2="96" stroke="#2fd5b4" stroke-width="2"/><polyline points="294,103 300,96 306,103" fill="none" stroke="#2fd5b4" stroke-width="2"/>
  <line x1="300" y1="60" x2="300" y2="86" stroke="#8a8a8a" stroke-width="2"/><line x1="300" y1="134" x2="300" y2="160" stroke="#8a8a8a" stroke-width="2"/>
  <text x="232" y="114" font-size="13">g_m v_gs</text>
  <line x1="300" y1="60" x2="560" y2="60" stroke="#8a8a8a" stroke-width="2"/>
  <rect x="372" y="85" width="16" height="50" fill="none" stroke="#9b7bff" stroke-width="2"/><line x1="380" y1="60" x2="380" y2="85" stroke="#8a8a8a" stroke-width="2"/><line x1="380" y1="135" x2="380" y2="160" stroke="#8a8a8a" stroke-width="2"/><text x="396" y="114" font-size="13">r_o</text>
  <rect x="452" y="85" width="16" height="50" fill="none" stroke="#9b7bff" stroke-width="2"/><line x1="460" y1="60" x2="460" y2="85" stroke="#8a8a8a" stroke-width="2"/><line x1="460" y1="135" x2="460" y2="160" stroke="#8a8a8a" stroke-width="2"/><text x="476" y="114" font-size="13">R_D</text>
  <line x1="540" y1="60" x2="540" y2="95" stroke="#8a8a8a" stroke-width="2"/><line x1="528" y1="95" x2="552" y2="95" stroke="#76b900" stroke-width="3"/><line x1="528" y1="105" x2="552" y2="105" stroke="#76b900" stroke-width="3"/><line x1="540" y1="105" x2="540" y2="160" stroke="#8a8a8a" stroke-width="2"/><text x="558" y="104" font-size="13">C_L</text>
  <circle cx="560" cy="60" r="4" fill="#8a8a8a"/><text x="570" y="64" font-size="13">v_out</text>
  <text x="20" y="190" class="m" font-size="12">source (and supply) are small-signal ground; the current source pulls g_m v_gs from the output node</text>
</svg>
<figcaption>Small-signal model of a common-source stage with drain resistor R_D and load capacitance C_L. A common-emitter stage has the same form with r_π added from base to emitter.</figcaption>
</figure>

<h2>The common-source and common-emitter amplifier</h2>
<p>Ground the source (for small signals), apply the input to the gate, and take the output from the drain, which connects to the supply through a resistor \(R_D\). The input voltage drives a current \(g_m v_{in}\) out of the output node, so</p>
$$A_v = \frac{v_{out}}{v_{in}} = -g_m\left(R_D \parallel r_o\right).$$
<p>The minus sign is an inversion: the stage is an inverting amplifier. The common-emitter BJT stage is identical in form, with \(g_m = I_C/V_T\) and an input resistance \(r_\pi\) that loads the source.</p>
<p>The output node carries the load capacitance \(C_L\) (the next stage, wiring and the transistor's own drain capacitance), so the output is a single-pole low-pass with resistance \(R_\text{out} = R_D\parallel r_o\):</p>
$$A_v(f) = \frac{-g_m R_\text{out}}{1 + jf/f_p}, \qquad f_p = \frac{1}{2\pi R_\text{out}C_L}, \qquad |A_v(0)|\,f_p = \frac{g_m}{2\pi C_L}.$$
<p>The product of gain and bandwidth depends only on \(g_m\) and \(C_L\). Raising \(R_D\) buys gain and loses bandwidth in exact proportion, the same trade as the resistor-loaded photodiode but now with a product set by \(g_m/C_L\), which a designer can raise by spending current. That <b>gain-bandwidth product</b> is the central figure of merit in the Amplifiers and feedback chapter.</p>

<details class="worked" open><summary>Worked problem: a CMOS gain stage for a receiver</summary>
<p>A MOSFET biased at 2 mA with \(V_{ov} = 0.2\) V drives \(R_D = 500\) Ω; \(r_o = 5\) kΩ and \(C_L = 50\) fF. Find the gain and bandwidth.</p>
<p>\(g_m = 2 \times 2\ \text{mA}/0.2\ \text{V} = 20\) mS. \(R_\text{out} = 500 \parallel 5000 = 455\) Ω, so \(A_v = -20\times10^{-3} \times 455 = -9.1\), or 19.2 dB. The output pole is at \(1/(2\pi \times 455 \times 50\times10^{-15}) = 7.0\) GHz. The gain-bandwidth product is \(g_m/(2\pi C_L) = 64\) GHz. Doubling \(R_D\) to 1 kΩ would raise the gain to about 16.7 but drop the bandwidth to about 3.8 GHz: the product stays at 64 GHz, because it depends only on \(g_m\) and \(C_L\).</p>
</details>

<h3>The Miller effect</h3>
<p>The gate-drain capacitance \(C_{gd}\) (in a BJT, \(C_\mu\)) bridges input and output. A small-signal input \(v\) produces an output \(A_v v\), so the voltage across \(C_{gd}\) is \((1 - A_v)v\) and the current drawn from the input is \((1 - A_v)\) times larger than a grounded capacitor would draw. Seen from the input,</p>
$$C_\text{in} = C_{gs} + (1 + |A_v|)\,C_{gd}.$$
<p>With \(C_{gs} = 20\) fF, \(C_{gd} = 5\) fF and \(|A_v| = 9.1\), the input sees 70 fF, more than three times \(C_{gs}\) alone. If that input is a photodiode node, the extra capacitance cuts directly into the receiver bandwidth. The usual cure is the <b>cascode</b>: a common-gate transistor stacked on the drain holds the drain voltage nearly fixed, so the gain across \(C_{gd}\) is about −1 and the Miller multiplication almost vanishes.</p>

<h2>The other single-transistor stages</h2>
<p>Each terminal can be the common one. The three choices behave very differently.</p>
<table>
<tr><th>Stage</th><th>Voltage gain</th><th>Input resistance</th><th>Output resistance</th><th>Photonic use</th></tr>
<tr><td>Common source / emitter</td><td>\(-g_m R_D\)</td><td>high (MOS), \(r_\pi\) (BJT)</td><td>\(R_D \parallel r_o\)</td><td>Core gain stage of TIAs and limiting amplifiers</td></tr>
<tr><td>Common gate / base</td><td>\(+g_m R_D\)</td><td>\(\approx 1/g_m\)</td><td>\(\approx R_D\)</td><td>Low-impedance input for a photodiode (regulated cascode TIA)</td></tr>
<tr><td>Source / emitter follower</td><td>\(\approx 1\)</td><td>high</td><td>\(\approx 1/g_m\)</td><td>Buffer driving a 50 Ω line or a large capacitance</td></tr>
</table>
<p>The common-gate stage illustrates a recurring idea. Its input resistance is \(1/g_m\), 50 Ω at 20 mS, set by the transistor rather than a resistor; a photodiode feeding it sees a low resistance and therefore a high bandwidth, while the current flows on into the large drain resistor to produce a large voltage. The transistor has separated the resistance that sets the bandwidth from the resistance that sets the gain, which is exactly what the passive load could not do.</p>

<details class="worked"><summary>Worked problem: a common-gate photodiode input</summary>
<p>A 100 fF photodiode drives a common-gate stage with \(g_m = 20\) mS and \(R_D = 1\) kΩ; the output node has 30 fF. Estimate the two poles and the transimpedance.</p>
<p>Input pole: \(1/(2\pi \times 50\ \Omega \times 100\ \text{fF}) = 32\) GHz. Output pole: \(1/(2\pi \times 1\ \text{k}\Omega \times 30\ \text{fF}) = 5.3\) GHz. The low-frequency transimpedance is \(R_D = 1\) kΩ (60 dBΩ), since almost all the photocurrent passes through the transistor into \(R_D\). Compare the passive load: 1 kΩ across 100 fF gives 1.6 GHz. The common-gate stage reaches the same transimpedance at more than three times the bandwidth, and the remaining limit now sits at the output node, where the capacitance is smaller.</p>
</details>

<h2>Transistors as switches</h2>
<p>Driven hard, a transistor is a switch: a MOSFET with \(V_{GS}\) well above threshold has an on-resistance of ohms to tens of ohms, and with \(V_{GS}\) below threshold it is open. Directly modulated lasers and the segmented drivers of some modulators steer milliamps between paths by switching transistors on and off. The differential pair of the next chapter is the standard way to switch a fixed current cleanly between two outputs, and it is the core of the current-mode logic (CML) drivers in the Laser and modulator drivers chapter.</p>

<div class="box num"><b>Numbers to remember</b>\(V_T = 25.85\) mV at 300 K; 59.5 mV per decade of diode current. \(r_d = 26\) Ω at 1 mA. BJT \(g_m = 38.7\) mS/mA. MOSFET \(g_m = 2I_D/V_{ov}\): 20 mS at 2 mA and 0.2 V. Laser diode small-signal resistance 3–10 Ω (DFB), 30–100 Ω (VCSEL). SiGe HBT \(f_T\) 300–500 GHz.</div>

<div class="box key"><b>Key idea</b>Diodes and transistors are nonlinear, but at a fixed bias they are linear for millivolt signals and are described by a few small-signal parameters: \(r_d\), \(g_m\), \(r_o\) and capacitances. A single gain stage has a gain-bandwidth product \(g_m/(2\pi C_L)\), and the Miller effect multiplies the capacitance that bridges input and output. Transistors let a designer separate the resistance a photodiode sees from the resistance that sets the gain.</div>
`,
  quiz: [
    { q: "An ideal diode (n = 1) at 300 K carries 0.1 mA at 0.62 V. Roughly what voltage gives 1 mA?", o: ["0.64 V", "0.68 V", "0.72 V", "1.24 V"], a: 1, why: "Each decade of current needs V_T ln 10 ≈ 60 mV, so 0.62 + 0.06 = 0.68 V." },
    { q: "What is the transconductance of a BJT biased at 2 mA collector current, at 300 K?", o: ["77 mS", "39 mS", "20 mS", "2 mS"], a: 0, why: "g_m = I_C/V_T = 2 mA / 25.85 mV = 77 mS, regardless of device size." },
    { q: "A long-channel MOSFET of fixed W/L has its drain current doubled by raising V_GS. Its transconductance...", o: ["Doubles", "Is unchanged", "Halves", "Rises by about 1.41×"], a: 3, why: "At fixed W/L, g_m = √(2μC_ox(W/L)I_D) grows as √I_D. The 'g_m ∝ I_D' form applies only at fixed overdrive." },
    { q: "A common-source stage has g_m = 40 mS, R_D = 250 Ω, large r_o and 40 fF load. What is its −3 dB bandwidth?", o: ["159 GHz", "1.6 GHz", "15.9 GHz", "40 GHz"], a: 2, why: "Gain = 10; pole at 1/(2π × 250 Ω × 40 fF) = 15.9 GHz. The gain-bandwidth product is 159 GHz." },
    { q: "A stage with voltage gain −9 has C_gs = 20 fF and C_gd = 10 fF. What capacitance does the input see?", o: ["30 fF", "120 fF", "110 fF", "200 fF"], a: 1, why: "Miller: C_in = C_gs + (1 + 9) C_gd = 20 + 100 = 120 fF." },
  ],
});

MODULES.push({
  id: "circ-amps",
  group: "Circuits and electronics",
  title: "Amplifiers and feedback",
  minutes: 55,
  summary: "Transistor gain is large but unreliable: it drifts with temperature, process and signal level. Negative feedback trades excess gain for precision, bandwidth and linearity. This chapter covers the op-amp and its ideal rules, the feedback equation, the gain-bandwidth product, stability and phase margin, the differential pair, and the noise an amplifier adds, all aimed at the transimpedance amplifiers and drivers that follow.",
  objectives: [
    "Analyse inverting, non-inverting and transimpedance op-amp circuits using the virtual-short rules",
    "Derive the closed-loop gain A/(1 + Aβ) and quantify how feedback desensitizes gain and extends bandwidth",
    "Use the gain-bandwidth product and noise gain to predict closed-loop bandwidth",
    "Relate phase margin to peaking and overshoot, and explain why photodiode capacitance threatens TIA stability",
    "Compute the gain and switching range of a differential pair, and the input-referred noise and noise figure of an amplifier chain",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A transimpedance amplifier for an optical receiver must convert photocurrent to voltage at exactly 5 kΩ, give or take a few per cent, over a −5 to 85 °C range and across every die from a wafer. The transistor gain stage of the previous chapter delivers a gain of about 10, but its \(g_m\) varies by ±20% or more with process and temperature, and its load resistor by ±15%. How do circuits built from such parts achieve precise, stable gains? The answer, negative feedback, was invented by Harold Black in 1927 for telephone repeaters and is the subject of this chapter. Its benefits come with one danger, oscillation, and the photodiode's capacitance makes that danger acute.</p>

<h2>The ideal op-amp</h2>
<p>An operational amplifier is a differential amplifier with very high gain: \(v_{out} = A(v_+ - v_-)\), with \(A\) between \(10^4\) and \(10^6\) at DC, very high input impedance and low output impedance. With negative feedback (output connected back to the inverting input) and \(A \to \infty\), two rules solve most circuits:</p>
<ul>
<li><b>Virtual short.</b> The output does whatever is needed to make \(v_- = v_+\), because any finite output needs only \(v_{out}/A \to 0\) between the inputs.</li>
<li><b>No input current.</b> The inputs draw no current.</li>
</ul>
<p>Three circuits follow at once.</p>
<ul>
<li><b>Inverting amplifier.</b> Input through \(R_1\) to \(v_-\), feedback \(R_2\) from output to \(v_-\), \(v_+\) grounded. \(v_-\) is a <b>virtual ground</b>, so the input current \(v_{in}/R_1\) must all flow through \(R_2\): \(v_{out}/v_{in} = -R_2/R_1\).</li>
<li><b>Non-inverting amplifier.</b> Input to \(v_+\), divider \(R_2\), \(R_1\) from output to ground with \(v_-\) at its tap: \(v_{out}/v_{in} = 1 + R_2/R_1\).</li>
<li><b>Transimpedance amplifier (TIA).</b> A photodiode drives \(v_-\) directly, with a feedback resistor \(R_f\) from output to \(v_-\). The photocurrent cannot enter the op-amp, so it flows through \(R_f\): \(v_{out} = -I_\text{ph}R_f\).</li>
</ul>
<p>The TIA is the payoff of the opening question of the Circuit laws and passive networks chapter. The photodiode sits on a virtual ground, so its voltage barely changes and its capacitance barely charges; the transimpedance \(R_f\) is no longer tied to the input bandwidth by \(1/(2\pi R_f C)\). The rest of this chapter explains what limits it instead.</p>

<h2>The feedback equation</h2>
<p>Abstract the circuit into a forward amplifier of gain \(A\) and a feedback network that returns a fraction \(\beta\) of the output to be subtracted from the input. Then \(y = A(x - \beta y)\), so</p>
$$G = \frac{y}{x} = \frac{A}{1 + A\beta} = \frac{1}{\beta}\cdot\frac{T}{1 + T}, \qquad T = A\beta.$$
<p>The <b>loop gain</b> \(T\) is the gain around the loop, broken at any point. When \(T \gg 1\), \(G \to 1/\beta\): the closed-loop gain is set by the feedback network, usually a ratio of resistors on the same die whose ratio is precise even when their absolute values are not. For the non-inverting amplifier, \(\beta = R_1/(R_1 + R_2)\).</p>

<figure>
<svg viewBox="0 0 720 180">
  <circle cx="150" cy="70" r="18" fill="none" stroke="#8a8a8a" stroke-width="2"/><text x="143" y="75" font-size="14">Σ</text>
  <line x1="40" y1="70" x2="132" y2="70" stroke="#8a8a8a" stroke-width="2"/><text x="40" y="60" font-size="13">x</text><text x="118" y="62" font-size="12">+</text>
  <line x1="168" y1="70" x2="260" y2="70" stroke="#8a8a8a" stroke-width="2"/>
  <rect x="260" y="45" width="120" height="50" rx="6" fill="none" stroke="#76b900" stroke-width="2"/><text x="300" y="75" font-size="14">A(f)</text>
  <line x1="380" y1="70" x2="600" y2="70" stroke="#8a8a8a" stroke-width="2"/><text x="610" y="75" font-size="13">y</text>
  <line x1="520" y1="70" x2="520" y2="140" stroke="#8a8a8a" stroke-width="2"/><line x1="520" y1="140" x2="380" y2="140" stroke="#8a8a8a" stroke-width="2"/>
  <rect x="260" y="115" width="120" height="50" rx="6" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="310" y="145" font-size="14">β</text>
  <line x1="260" y1="140" x2="150" y2="140" stroke="#8a8a8a" stroke-width="2"/><line x1="150" y1="140" x2="150" y2="88" stroke="#8a8a8a" stroke-width="2"/><text x="158" y="104" font-size="12">−</text>
  <text x="410" y="125" class="m" font-size="12">loop gain T = Aβ</text>
  <text x="410" y="40" class="m" font-size="12">G = A/(1 + Aβ) → 1/β when T ≫ 1</text>
</svg>
<figcaption>The negative-feedback loop. Everything useful about feedback, and the risk of oscillation, comes from the loop gain T.</figcaption>
</figure>

<p>Differentiating \(G\) shows how feedback suppresses variation in \(A\):</p>
$$\frac{dG}{G} = \frac{1}{1 + T}\,\frac{dA}{A}.$$
<p>The same factor \(1 + T\) reduces distortion generated inside the amplifier and multiplies or divides impedances: feedback that senses the output voltage divides the output impedance by \(1 + T\), and feedback that sums currents at the input divides the input impedance by \(1 + T\). The TIA uses both. Its input impedance, roughly \(R_f/(1 + A)\), is what makes the virtual ground.</p>

<details class="worked" open><summary>Worked problem: desensitivity</summary>
<p>An amplifier with \(A = 10^5\) is used with \(\beta = 0.1\). Find the closed-loop gain, and its change when \(A\) falls by 20%.</p>
<p>\(T = 10^4\), \(G = 10^5/(1 + 10^4) = 9.9990\). With \(A = 8\times10^4\), \(G = 8\times10^4/8001 = 9.9988\). The change, \(dG/G \approx 0.2/10^4 = 2\times10^{-5}\), is 0.002%. A loop gain of \(10^4\) has turned a ±20% device into a ±0.002% amplifier; the price was a factor of \(10^4\) in raw gain. With a gain stage of only \(A = 20\) and the same \(\beta\), \(T = 2\) and the 20% change in \(A\) becomes a 7.7% change in \(G\): at high speed, where loop gain is scarce, feedback is much less forgiving.</p>
</details>

<h2>Gain-bandwidth product</h2>
<p>A practical op-amp is compensated to behave as a single pole over its useful range: \(A(f) = A_0/(1 + jf/f_p)\). Above \(f_p\), \(|A| \approx A_0 f_p/f\), falling at 20 dB per decade through unity at the <b>gain-bandwidth product</b> \(\text{GBW} = A_0 f_p\). Substituting into the feedback equation,</p>
$$G(f) = \frac{1/\beta}{1 + jf/(\beta\,\text{GBW})}:$$
<p>the closed loop is also single-pole, with bandwidth \(\beta\,\text{GBW}\). Gain times bandwidth is conserved at GBW, the same product found for a single transistor stage, now set by the op-amp's internal \(g_m/C\).</p>
<p>The quantity that sets the bandwidth is \(1/\beta\), the <b>noise gain</b>, which is not always the signal gain. An inverting amplifier with \(R_2 = R_1\) has signal gain −1 but \(\beta = 1/2\), so noise gain 2 and bandwidth GBW/2. In a TIA, \(\beta\) depends on frequency, because the photodiode capacitance and \(R_f\) form a divider: \(1/\beta = 1 + j\omega R_f C\) rises at high frequency. That is the origin of the stability problem below.</p>
<p>Real amplifiers have two more speed limits that the linear model hides. The <b>slew rate</b> caps \(dv_{out}/dt\) when the internal compensation capacitor runs out of charging current, and the output swing is limited by the supply. Both matter for drivers delivering volts; neither matters for the millivolt signals at a receiver input.</p>

<table>
<tr><th>Amplifier class (2026)</th><th class="r">GBW</th><th>Typical photonic use</th></tr>
<tr><td>Precision op-amp</td><td class="r">1–20 MHz</td><td>Monitor photodiodes, thermistor and TEC control</td></tr>
<tr><td>High-speed op-amp</td><td class="r">100 MHz – 10 GHz</td><td>Lab TIAs, LiDAR receivers, balanced detectors</td></tr>
<tr><td>Integrated TIA core (SiGe or CMOS)</td><td class="r">hundreds of GHz to above 1 THz</td><td>25–200 Gb/s-per-lane optical receivers</td></tr>
</table>

<h2>Stability and phase margin</h2>
<p>Negative feedback becomes positive if the loop adds 180° of phase shift. When \(T = -1\), \(1 + T = 0\) and the closed-loop gain is infinite: the circuit oscillates. A single pole contributes at most 90°, so it is always stable. Every real amplifier has further poles, from internal nodes, from the load capacitance, or from the feedback network, and each adds phase lag as frequency rises.</p>
<p>The <b>crossover frequency</b> \(f_c\) is where \(|T| = 1\). The <b>phase margin</b> is how far the loop phase is from −180° there: \(\text{PM} = 180° + \angle T(f_c)\). Small phase margin means that near crossover \(1 + T\) is small and the closed-loop response peaks. For a loop with one dominant pole and one second pole, the closed loop is a second-order system with damping ratio \(\zeta\), and the phase margin maps directly onto behaviour you can see on an oscilloscope:</p>
<table>
<tr><th class="r">Phase margin</th><th class="r">Damping ratio ζ</th><th class="r">Frequency peaking</th><th class="r">Step overshoot</th></tr>
<tr><td class="r">30°</td><td class="r">0.27</td><td class="r">5.7 dB</td><td class="r">42%</td></tr>
<tr><td class="r">45°</td><td class="r">0.42</td><td class="r">2.4 dB</td><td class="r">23%</td></tr>
<tr><td class="r">60°</td><td class="r">0.61</td><td class="r">0.3 dB</td><td class="r">8.8%</td></tr>
<tr><td class="r">65.5°</td><td class="r">0.71</td><td class="r">0 dB (Butterworth)</td><td class="r">4.3%</td></tr>
<tr><td class="r">76°</td><td class="r">1.0</td><td class="r">0 dB</td><td class="r">0%</td></tr>
</table>
<p>For an optical receiver, overshoot and ringing are inter-symbol interference: a 23% overshoot spills into the following bits and closes the eye, as the Linear systems and convolution chapter showed. Designers aim for 60–70° in data paths.</p>

<h3>Why the photodiode destabilizes a TIA</h3>
<p>In the TIA, the feedback factor is \(\beta = 1/(1 + j\omega R_f C)\), where \(C\) is the total input capacitance. That is a pole in \(\beta\), hence a second pole in the loop gain \(T = A\beta\), at \(1/(2\pi R_f C)\), which for 10 kΩ and 1 pF is only 16 MHz. Together with the op-amp's own dominant pole the loop has two poles well below crossover, approaching 180° of phase. The closed loop is a second-order system with natural frequency and quality factor</p>
$$f_n \approx \sqrt{\frac{\text{GBW}}{2\pi R_f C}}, \qquad Q \approx \sqrt{2\pi\,\text{GBW}\,R_f C}.$$
<p>With GBW = 1 GHz, \(R_f\) = 10 kΩ and \(C\) = 1 pF, \(f_n\) ≈ 126 MHz and \(Q\) ≈ 7.9: tens of decibels of peaking and almost no phase margin. A small feedback capacitor \(C_f\) across \(R_f\) adds a zero to \(1/\beta\) that restores the margin. The Photodiode receivers and transimpedance amplifiers chapter derives the best value and its lab, the transimpedance amplifier designer, lets you tune \(C_f\) against the peaking directly. Notice already that the bandwidth scales as \(\sqrt{\text{GBW}/(R_f C)}\), not as \(1/(R_f C)\): ten times the transimpedance costs only \(\sqrt{10}\) in bandwidth.</p>

<h2>The differential pair</h2>
<p>Two matched transistors share their sources (or emitters) and a constant <b>tail current</b> \(I_\text{tail}\); each drain has a load \(R_D\). The input is the difference \(v_d = v_{in+} - v_{in-}\). Because the tail current is fixed, whatever one transistor gains the other loses. For small \(v_d\), each transistor runs at \(I_\text{tail}/2\) with transconductance \(g_m\), and the differential output is</p>
$$v_{out,d} = -g_m R_D\,v_d.$$
<p>A signal common to both inputs, by contrast, cannot change the total current, so the output ignores it. This <b>common-mode rejection</b> removes supply noise and ground bounce, which is why high-speed electrical links, op-amp input stages and modulator drivers are differential throughout.</p>
<p>For large inputs the pair steers the tail current entirely to one side. For a BJT pair the exact result is</p>
$$\Delta I = I_\text{tail}\tanh\!\left(\frac{v_d}{2V_T}\right),$$
<p>so ±4\(V_T\), about ±100 mV, switches 96% of the current. A modest input commands a clean, fixed output current whose amplitude is set by \(I_\text{tail}\), not by the transistor: this is the <b>current-mode logic</b> (CML) stage, the building block of limiting amplifiers and of the CML outputs that drive lasers and modulators.</p>

<details class="worked"><summary>Worked problem: a CML output stage</summary>
<p>A differential pair with 20 mA tail current has 50 Ω on-chip loads and drives a differential 100 Ω line terminated at the far end (50 Ω per side). What output swing results?</p>
<p>Each side sees 50 Ω on chip in parallel with 50 Ω at the far end: 25 Ω. The full 20 mA switching into 25 Ω gives 0.5 V per side, so the differential swing is 1.0 V peak-to-peak. Half the current is dissipated in the back-termination, the same cost of matching seen in the Circuit laws and passive networks chapter. A Mach-Zehnder modulator wanting 2–3 V of drive needs either a larger tail current or a different output topology, a question for the Laser and modulator drivers chapter.</p>
</details>

<h2>Noise in amplifiers</h2>
<p>Every amplifier adds noise, and at a receiver input the added noise, not the gain, sets the weakest signal that can be detected. Two physical sources dominate at the frequencies of interest:</p>
<ul>
<li><b>Thermal (Johnson) noise</b> of a resistance \(R\): current density \(\sqrt{4kT/R}\), or voltage density \(\sqrt{4kTR}\). A MOSFET channel produces drain current noise \(4kT\gamma g_m\), with \(\gamma\) between 2/3 (long channel) and about 1–2 (short channel).</li>
<li><b>Shot noise</b> of a DC current \(I\) crossing a barrier: \(\sqrt{2qI}\). At 1 mA this is 18 pA/√Hz. Photocurrent and BJT base and collector currents carry shot noise.</li>
</ul>
<p>To compare noise with signal, refer all the amplifier's noise back to its input as two sources: a series voltage density \(e_n\) and a shunt current density \(i_n\). For a MOSFET, \(e_n = \sqrt{4kT\gamma/g_m}\); for a BJT, \(e_n = \sqrt{2kT/g_m}\) and \(i_n = \sqrt{2qI_B}\). With \(g_m\) = 20 mS and \(\gamma\) = 1, \(e_n\) = 0.91 nV/√Hz, the same as a 50 Ω resistor: raising \(g_m\), which costs current, is the main way to lower \(e_n\).</p>
<p>The total rms noise is the density integrated over the bandwidth. For white noise through a single-pole response of bandwidth \(f_{3dB}\), the <b>equivalent noise bandwidth</b> is \((\pi/2) f_{3dB}\): 10 nV/√Hz through a 100 MHz single pole gives \(10\ \text{nV} \times \sqrt{1.57\times10^8} = 125\) µV rms.</p>
<p>The <b>noise figure</b> compares the output noise with what a noiseless amplifier would show from the source resistance alone: \(F = 1 + e_n^2/(4kTR_s)\) when \(i_n\) is negligible, and NF = \(10\log_{10}F\). In a chain, the <b>Friis formula</b></p>
$$F = F_1 + \frac{F_2 - 1}{G_1} + \frac{F_3 - 1}{G_1 G_2} + \cdots$$
<p>shows that the first stage dominates if it has enough gain. That is why the first amplifier after a photodiode gets the most current and the most design attention.</p>
<p>One noise mechanism is specific to photodiode front ends. The amplifier's voltage noise \(e_n\) appears across the input capacitance \(C\) and drives a noise current \(e_n \cdot 2\pi f C\) that rises with frequency. In a wideband receiver with a large detector, this <b>en·C noise</b> often exceeds both the Johnson noise of \(R_f\) and the shot noise, and it grows faster with bandwidth than either. The Photodiode receivers and transimpedance amplifiers chapter treats the full budget; the conclusion to carry forward is that a receiver's sensitivity depends on the product \(e_n C\), so a small detector and a low-noise first transistor matter more than any later stage.</p>

<details class="worked"><summary>Worked problem: noise figure of a 50 Ω amplifier chain</summary>
<p>An amplifier with \(e_n\) = 1 nV/√Hz and negligible \(i_n\) is driven from a 50 Ω source at 290 K, and is followed by a stage with NF = 10 dB. The first stage has 20 dB of gain. Find the noise figure of each and of the chain.</p>
<p>Source noise: \(4kTR_s = 4 \times 1.38\times10^{-23} \times 290 \times 50 = 8.0\times10^{-19}\) V²/Hz, i.e. 0.89 nV/√Hz. \(F_1 = 1 + 1/0.80 = 2.25\), NF\(_1\) = 3.5 dB. Second stage: \(F_2 = 10\). Chain: \(F = 2.25 + 9/100 = 2.34\), NF = 3.7 dB. The noisy second stage adds only 0.2 dB because the first stage's 20 dB of gain swamps it.</p>
</details>

<div class="box num"><b>Numbers to remember</b>Closed-loop gain \(A/(1+A\beta)\); variation suppressed by \(1+T\). Closed-loop bandwidth = GBW / noise gain. Phase margin 45° → 23% overshoot; 60° → 9%; 65.5° → flat (Butterworth). BJT pair switches fully at ±100 mV. Shot noise 18 pA/√Hz at 1 mA. \(g_m\) = 20 mS ↔ \(e_n\) ≈ 0.9 nV/√Hz. Single-pole noise bandwidth = 1.57 × \(f_{3dB}\).</div>

<div class="box key"><b>Key idea</b>Negative feedback trades raw gain for a gain set by passive components, and the factor \(1 + T\) improves precision, linearity and impedances. The cost is a fixed gain-bandwidth product and a risk of instability that phase margin quantifies. In a TIA the photodiode capacitance adds a pole to the loop, so bandwidth scales as \(\sqrt{\text{GBW}/(R_f C)}\) and stability needs a feedback capacitor; the amplifier's voltage noise times that same capacitance often sets the receiver's sensitivity.</div>
`,
  quiz: [
    { q: "An amplifier with A = 10⁴ is placed in a loop with β = 0.1. What is the closed-loop gain?", o: ["10.00", "9.990", "9.900", "1000"], a: 1, why: "G = A/(1 + Aβ) = 10⁴/1001 = 9.990. The 0.1% error is 1/T." },
    { q: "An op-amp with 2 GHz gain-bandwidth product is used as a non-inverting amplifier of gain 20. What is the closed-loop bandwidth?", o: ["2 GHz", "40 GHz", "200 MHz", "100 MHz"], a: 3, why: "Bandwidth = β × GBW = 2 GHz / 20 = 100 MHz." },
    { q: "An inverting amplifier with R₂ = R₁ (gain −1) uses an op-amp with 1 GHz GBW. Its bandwidth is about...", o: ["500 MHz", "1 GHz", "2 GHz", "250 MHz"], a: 0, why: "β = R₁/(R₁ + R₂) = 1/2, so the noise gain is 2 and the bandwidth is GBW/2, even though the signal gain magnitude is 1." },
    { q: "A feedback amplifier with a dominant and a second pole has 45° phase margin. Its step response overshoots by roughly...", o: ["0%", "4%", "23%", "70%"], a: 2, why: "45° corresponds to ζ ≈ 0.42, giving about 23% overshoot and 2.4 dB of peaking. Data paths aim for 60–70°." },
    { q: "Stage 1 has 20 dB gain and NF 2 dB (F = 1.585); stage 2 has NF 10 dB. The cascade noise figure is about...", o: ["12 dB", "10 dB", "2.0 dB", "2.2 dB"], a: 3, why: "Friis: F = 1.585 + (10 − 1)/100 = 1.675, NF = 2.24 dB. The first stage dominates." },
  ],
});
