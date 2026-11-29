// Circuits and electronics tree, part 2: photodiode receivers (TIAs) and laser and modulator drivers.
MODULES.push({
  id: "circ-tia",
  group: "Circuits and electronics",
  title: "Photodiode receivers and transimpedance amplifiers",
  minutes: 50,
  summary: "A photodiode is a current source with a capacitor across it, and that capacitor sets the terms of every optical receiver. This chapter shows why a resistor load is a poor front end, how a feedback transimpedance amplifier escapes the trade, what limits its bandwidth and stability, where its noise comes from, and how the noise becomes a sensitivity in dBm.",
  objectives: [
    "Model a photodiode as a current source with capacitance and compute the bandwidth and signal of a resistor front end",
    "Derive the transimpedance, natural frequency and Q of a feedback TIA built on an amplifier of finite gain-bandwidth, and choose a feedback capacitor for stability",
    "Explain the transimpedance limit R·f² ≈ GBW/(2πC) and why lower input capacitance is the main receiver lever in co-packaged optics",
    "Add up the input-referred noise of a TIA (resistor, shot and en·C terms) and turn it into an NRZ or PAM4 sensitivity",
    "Describe what follows the TIA: limiting amplifiers, offset loops, linear PAM4 chains and the hand-off to clock and data recovery",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A germanium waveguide photodiode with 0.9 A/W responsivity receives a 200 Gb/s PAM4 signal whose optical modulation amplitude is about 100 µW. The photodiode delivers a signal current of 90 µA peak to peak. The decision circuits after it need a few hundred millivolts and a bandwidth of about 50 GHz. A 50 Ω resistor turns 90 µA into 4.5 mV. A 10 kΩ resistor turns it into 0.9 V, but with only 100 fF of capacitance across it the bandwidth would be 160 MHz. How can a receiver get both gain and bandwidth, and what then sets the weakest signal it can detect?</p>
<p>The answer is the <b>transimpedance amplifier</b> (TIA), a feedback amplifier that converts current to voltage while holding its input node almost still. This chapter builds on the op-amp, feedback and gain-bandwidth results of the earlier chapters of this tree, and uses the noise language of the Signals and systems tree.</p>

<h2>The photodiode as a circuit element</h2>
<p>A reverse-biased photodiode produces a current proportional to the optical power, \(i_{ph} = \mathcal{R} P\), where \(\mathcal{R} = \eta q\lambda/hc\) (about 1.06 A/W for a perfect detector at 1310 nm, 0.8–1.0 A/W for real Ge and InGaAs devices). Over the useful range of reverse bias, the current barely depends on the voltage across the diode, so the right model is an ideal <b>current source</b>. Around it sit the parasitics:</p>
<ul>
<li>the junction capacitance \(C_j = \varepsilon A/d\) of the depletion region, from a few femtofarads for a waveguide detector to tens of picofarads for a millimetre-sized free-space detector;</li>
<li>a series resistance \(R_s\) of contacts and undepleted material, typically 10–100 Ω, which matters only at the highest frequencies;</li>
<li>a shunt resistance, megohms to gigohms, which sets the dark current and is otherwise negligible;</li>
<li>the capacitance of everything else on the node: bond pad, wire bond or micro-bump, ESD protection and the amplifier's own input.</li>
</ul>
<p>The circuit only sees the total, \(C_T\). For a high-speed receiver a realistic split is 10–30 fF of photodiode, 20–80 fF of pads and interconnect and 30–80 fF of amplifier input, so \(C_T\) is 60–200 fF. The photodiode is often the smallest term. The physics of the detector itself (transit time, absorption length) is covered in the Photodetectors and fibre coupling chapter; this chapter treats the detector as a current source with a capacitor across it.</p>

<figure>
<svg viewBox="0 0 720 210">
  <circle cx="80" cy="105" r="22" fill="none" style="stroke:var(--accent)" stroke-width="2"/>
  <line x1="80" y1="118" x2="80" y2="92" style="stroke:var(--accent)" stroke-width="2"/>
  <polyline points="74,98 80,92 86,98" fill="none" style="stroke:var(--accent)" stroke-width="2"/>
  <text x="38" y="150" class="m" font-size="12">i_ph = 𝓡P</text>
  <line x1="80" y1="83" x2="80" y2="45" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="80" y1="127" x2="80" y2="170" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="80" y1="45" x2="250" y2="45" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="80" y1="170" x2="250" y2="170" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="150" y1="45" x2="150" y2="98" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="135" y1="98" x2="165" y2="98" style="stroke:var(--violet)" stroke-width="3"/>
  <line x1="135" y1="110" x2="165" y2="110" style="stroke:var(--violet)" stroke-width="3"/>
  <line x1="150" y1="110" x2="150" y2="170" style="stroke:var(--muted)" stroke-width="2"/>
  <text x="172" y="108" font-size="13">C_T</text>
  <text x="200" y="38" class="m" font-size="12">input node</text>
  <line x1="250" y1="45" x2="250" y2="170" style="stroke:var(--muted)" stroke-width="1" stroke-dasharray="4 3"/>
  <text x="20" y="200" class="m" font-size="12">(a) photodiode model</text>
  <polygon points="470,60 470,150 560,105" fill="none" style="stroke:var(--accent-2)" stroke-width="2"/>
  <text x="478" y="88" font-size="13">−</text><text x="478" y="133" font-size="13">+</text>
  <text x="500" y="110" font-size="13">A</text>
  <line x1="390" y1="80" x2="470" y2="80" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="450" y1="128" x2="470" y2="128" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="450" y1="128" x2="450" y2="160" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="438" y1="160" x2="462" y2="160" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="560" y1="105" x2="660" y2="105" style="stroke:var(--muted)" stroke-width="2"/>
  <text x="640" y="98" font-size="13">v_out</text>
  <line x1="420" y1="80" x2="420" y2="30" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="420" y1="30" x2="485" y2="30" style="stroke:var(--muted)" stroke-width="2"/>
  <rect x="485" y="22" width="50" height="16" fill="none" style="stroke:var(--warn)" stroke-width="2"/>
  <text x="497" y="18" font-size="12">R_f</text>
  <line x1="535" y1="30" x2="610" y2="30" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="610" y1="30" x2="610" y2="105" style="stroke:var(--muted)" stroke-width="2"/>
  <line x1="455" y1="30" x2="455" y2="5" style="stroke:var(--muted)" stroke-width="1.5"/>
  <line x1="455" y1="5" x2="502" y2="5" style="stroke:var(--muted)" stroke-width="1.5"/>
  <line x1="502" y1="0" x2="502" y2="10" style="stroke:var(--warn)" stroke-width="2"/>
  <line x1="510" y1="0" x2="510" y2="10" style="stroke:var(--warn)" stroke-width="2"/>
  <line x1="510" y1="5" x2="580" y2="5" style="stroke:var(--muted)" stroke-width="1.5"/>
  <line x1="580" y1="5" x2="580" y2="30" style="stroke:var(--muted)" stroke-width="1.5"/>
  <text x="520" y="18" class="m" font-size="11">C_f</text>
  <text x="330" y="84" font-size="13">from PD</text>
  <text x="330" y="200" class="m" font-size="12">(b) shunt-feedback TIA: v_out ≈ −i_ph R_f</text>
</svg>
<figcaption>Left: the photodiode as a current source in parallel with the total input capacitance. Right: the feedback TIA. The amplifier drives the far end of R_f so that almost all of the photocurrent flows through R_f instead of charging C_T.</figcaption>
</figure>

<h2>The resistor front end</h2>
<p>The simplest receiver loads the photodiode with a resistor \(R\). The current divides between \(R\) and \(C_T\), giving a single-pole response:</p>
$$v(s) = \frac{i_{ph}\,R}{1 + sRC_T}, \qquad f_{3\text{dB}} = \frac{1}{2\pi R C_T}.$$
<p>The gain (here measured in ohms, since current goes in and voltage comes out) and the bandwidth multiply to a constant fixed by the capacitance alone:</p>
$$R \cdot f_{3\text{dB}} = \frac{1}{2\pi C_T}.$$
<p>For \(C_T = 100\) fF the product is 1.6 THz·Ω: 50 Ω gives 32 GHz, 1 kΩ gives 1.6 GHz. The noise is no kinder. The resistor's Johnson noise current density \(\sqrt{4kT/R}\) is 18 pA/√Hz at 50 Ω, and the total voltage noise across an RC is the famous \(\overline{v_n^2} = kT/C_T\), independent of \(R\): 0.20 mV rms for 100 fF at 300 K. A 50 Ω front end therefore delivers a few millivolts of signal beside a fraction of a millivolt of noise, and every amplifier after it adds noise to a signal that is already small. The 50 Ω front end survives in test equipment and in some very high-power links, but not in a sensitive receiver.</p>

<h2>The feedback TIA</h2>
<p>Connect the photodiode to the inverting input of an amplifier of gain \(-A\) and feed the output back through \(R_f\). Kirchhoff's current law at the input node, with \(v_{out} = -A v_{in}\), gives (for frequency-independent \(A\) for the moment)</p>
$$i_{ph} = sC_T v_{in} + \frac{v_{in} - v_{out}}{R_f} \quad\Rightarrow\quad Z_T = \frac{v_{out}}{i_{ph}} = -\frac{A}{1+A}\,\frac{R_f}{1 + sR_fC_T/(1+A)}.$$
<p>Two things happened. The transimpedance is \(R_f\) for large \(A\), and the pole moved up by a factor \(1+A\). The amplifier presents an input resistance \(R_f/(1+A)\): the photodiode sees a low impedance, so its voltage hardly moves and its capacitance hardly charges, while the output swing is set by \(R_f\). Take \(R_f = 1\) kΩ and \(A = 9\): the input resistance is 100 Ω, the transimpedance 900 Ω, and with 100 fF the bandwidth is 16 GHz instead of 1.6 GHz. Feedback has bought a factor of ten.</p>

<h3>Finite gain-bandwidth makes it second order</h3>
<p>Real amplifiers are not flat. Model the amplifier by its gain-bandwidth product, \(A(s) \approx \omega_t/s\) with \(\omega_t = 2\pi\,\text{GBW}\), valid well above its open-loop corner. Substituting into the same KCL equation and allowing a feedback capacitor \(C_f\) across \(R_f\) gives, with no further approximation,</p>
$$Z_T(s) = -\frac{R_f}{1 + s\left(R_fC_f + \dfrac{1}{\omega_t}\right) + s^2\,\dfrac{R_f(C_T+C_f)}{\omega_t}}.$$
<p>This is a second-order low-pass with natural frequency and quality factor</p>
$$\omega_0 = \sqrt{\frac{\omega_t}{R_f(C_T + C_f)}}, \qquad \frac{1}{Q} = \omega_0\left(R_fC_f + \frac{1}{\omega_t}\right).$$
<p>With \(C_f = 0\), \(Q = \sqrt{\omega_t R_f C_T}\) (to within the small \(1/\omega_t\) term), which for any useful transimpedance is much larger than one. Take an op-amp of 1 GHz GBW, \(R_f = 10\) kΩ and \(C_T = 1\) pF: \(f_0 = \sqrt{\text{GBW}/(2\pi R_fC_T)} = 126\) MHz and \(Q \approx 7.9\). The response peaks by about 18 dB and the step response rings for many cycles. A feedback TIA without compensation is almost an oscillator.</p>

<h2>Stability and the feedback capacitor</h2>
<p>The reason is visible in the loop. The feedback factor is the divider formed by \(R_f\) and \(C_T\), \(\beta = 1/(1 + sR_fC_T)\), so the <b>noise gain</b> \(1/\beta\) is flat at 1 up to \(f_z = 1/(2\pi R_fC_T)\) and then rises at +20 dB per decade. The open-loop gain falls at −20 dB per decade. The two curves meet with a 40 dB per decade rate of closure, where the loop gain \(A\beta\) has two poles' worth of phase lag, and the phase margin is only a few degrees (roughly \(1/Q\) radians, 7° here). One more parasitic pole in the amplifier and the circuit oscillates.</p>
<p>A feedback capacitor adds a pole to \(1/\beta\) at \(f_p = 1/(2\pi R_fC_f)\), above which the noise gain flattens at \(1 + C_T/C_f\). The open-loop curve crosses this plateau at \(\text{GBW}/(1 + C_T/C_f) \approx \text{GBW}\,C_f/C_T\). Placing \(f_p\) at that crossing gives a phase margin of about 45° and the standard design rule</p>
$$\frac{1}{2\pi R_fC_f} = \text{GBW}\,\frac{C_f}{C_T} \quad\Rightarrow\quad C_f \approx \sqrt{\frac{C_T}{2\pi R_f\,\text{GBW}}}.$$
<p>The closed-loop formulas above confirm what this does. For the 10 kΩ, 1 pF, 1 GHz example the rule gives \(C_f = 126\) fF, \(Q \approx 0.94\), peaking under 1 dB and a −3 dB bandwidth of about 147 MHz. Strictly maximally flat (Butterworth, \(Q = 1/\sqrt2\)) needs about √2 more, near 180 fF, and lands at 116 MHz with no peaking. Either way the bandwidth stays close to \(f_0\):</p>
$$f_{3\text{dB}} \approx \sqrt{\frac{\text{GBW}}{2\pi R_f C_T}}.$$
<p>Too much \(C_f\) is safe but slow: 500 fF in the same circuit limits the bandwidth to about \(1/(2\pi R_fC_f) \approx 32\) MHz. In high-speed TIAs the "capacitor" is often only the parasitic capacitance of the feedback resistor and its wiring, a few femtofarads, and designers tune stability with the amplifier's own poles instead.</p>

<h2>The transimpedance limit</h2>
<p>Square the bandwidth result and rearrange:</p>
$$R_f\,f_{3\text{dB}}^2 \approx \frac{\text{GBW}}{2\pi C_T}.$$
<p>This is the feedback version of the resistor trade, and it is much more favourable: ten times the transimpedance costs only √10 in bandwidth. The table compares the two for \(C_T = 1\) pF and a 1 GHz amplifier.</p>
<table>
<tr><th class="r">R or R_f</th><th class="r">Resistor load f₃dB</th><th class="r">Feedback TIA f₀</th><th class="r">Advantage</th></tr>
<tr><td class="r">1 kΩ</td><td class="r">159 MHz</td><td class="r">399 MHz</td><td class="r">2.5×</td></tr>
<tr><td class="r">10 kΩ</td><td class="r">15.9 MHz</td><td class="r">126 MHz</td><td class="r">7.9×</td></tr>
<tr><td class="r">100 kΩ</td><td class="r">1.59 MHz</td><td class="r">39.9 MHz</td><td class="r">25×</td></tr>
<tr><td class="r">1 MΩ</td><td class="r">159 kHz</td><td class="r">12.6 MHz</td><td class="r">79×</td></tr>
</table>
<p>The advantage is exactly \(Q\) of the uncompensated loop, \(\sqrt{2\pi\,\text{GBW}\,R_fC_T}\): the harder the photodiode capacitance would have limited a resistor, the more feedback helps. For transistor-level TIAs, where the core amplifier is a single inverter or common-emitter stage with gain \(A\) of 3–10 and its own bandwidth \(f_A\), the same argument gives Säckinger's <b>transimpedance limit</b>, \(R_T \lesssim A f_A/(2\pi C_T f_{3\text{dB}}^2)\), with \(A f_A\) playing the role of GBW.</p>

<details class="worked" open><summary>Worked problem: the front stage of a 200G PAM4 receiver</summary>
<p>A 106.25 GBd PAM4 receiver needs about 40 GHz of bandwidth. The input node carries \(C_T = 150\) fF (photodiode, bump, pad, ESD and amplifier). The core amplifier achieves \(Af_A \approx 400\) GHz. What transimpedance can the first stage have?</p>
<p>\(R_T \approx 400\times10^9 / (2\pi \times 150\times10^{-15} \times (40\times10^9)^2) = 4\times10^{11}/1.51\times10^{9} \approx 265\) Ω. A 90 µA signal gives only about 24 mV, so post-amplifiers add gain, bringing the total transimpedance of commercial 200G-per-lane TIAs to roughly 1–5 kΩ. Now cut \(C_T\) to 50 fF by bonding the photonic chip directly under the electronics, as co-packaged optics does: the same amplifier supports about 800 Ω at the same bandwidth. Capacitance is the currency of receiver design, and the shortest possible wire between photodiode and TIA is worth more than a faster transistor.</p>
</details>

<h2>Input-referred noise current</h2>
<p>Noise is compared with the signal at the input, where the signal is a current. The <b>input-referred noise current density</b> \(i_n(f)\) is the output noise divided by \(|Z_T(f)|\). Four sources contribute, all uncorrelated, so their spectral densities add:</p>
$$i_n^2(f) = \frac{4kT}{R_f} + 2q\,(I_{ph} + I_{dark}) + i_{n,a}^2 + \left(2\pi f\,C_T\,e_n\right)^2 .$$
<ul>
<li><b>Feedback resistor.</b> \(4kT/R_f\): 1.3 pA/√Hz at 10 kΩ, 7.8 pA/√Hz at 270 Ω, 13 fA/√Hz at 100 MΩ. A large \(R_f\) is quiet, which is a second reason, besides gain, to make it as large as the bandwidth allows.</li>
<li><b>Shot noise</b> of the photocurrent and dark current, \(2qI\): 5.7 pA/√Hz at 100 µA. It is usually small in high-speed receivers but sets the floor of a quiet, low-speed one.</li>
<li><b>Amplifier current noise</b> \(i_{n,a}\): gate leakage of a FET input is negligible; base current shot noise of a bipolar input is not, and is one reason SiGe TIAs trade differently from CMOS ones.</li>
<li><b>The en·C term.</b> The amplifier's input voltage noise \(e_n\) appears across \(C_T\) and drives a noise current \(2\pi f C_T e_n\) that rises linearly with frequency. Integrated to bandwidth \(B\), it contributes \((2\pi C_T e_n)^2 B^3/3\), growing as \(B^3\).</li>
</ul>
<p>For a FET input stage \(e_n^2 \approx 4kT\Gamma/g_m\), and \(g_m\) grows with transistor width, but so does the transistor's own share of \(C_T\). Minimizing \(C_T^2/g_m\) gives the classic result that the input transistor's capacitance should be roughly equal to the rest of the input capacitance. The \(B^3\) law explains why high-speed receivers are dominated by the en·C term and low-speed, large-area ones by \(R_f\) or shot noise. Receiver data sheets quote the integrated result as an rms input noise current, typically 2–4 µA for 200G-per-lane TIAs, or as an average density \(i_{rms}/\sqrt{B}\) of 10–20 pA/√Hz.</p>

<details class="worked"><summary>Worked problem: noise of the 200G front end</summary>
<p>Continue with \(C_T = 150\) fF, \(R_f = 270\) Ω, \(B = 40\) GHz (treated as a brick-wall noise bandwidth) and \(e_n = 0.7\) nV/√Hz.</p>
<p>Resistor: \(4kT/R_f = 1.66\times10^{-20}/270 = 6.1\times10^{-23}\) A²/Hz; times \(B\): \(2.45\times10^{-12}\) A². The en·C term: \((2\pi \times 150\,\text{fF} \times 0.7\,\text{nV})^2 = 4.35\times10^{-43}\), times \(B^3/3 = 2.13\times10^{31}\): \(9.3\times10^{-12}\) A². At the band edge the en·C density is already 26 pA/√Hz, three times the resistor's. Total: \(\sqrt{11.7\times10^{-12}} = 3.4\) µA rms, an average of 17 pA/√Hz.</p>
<p>With 50 fF and \(R_f = 800\) Ω (the co-packaged case above): the en·C term falls ninefold to \(1.03\times10^{-12}\), the resistor term threefold to \(0.83\times10^{-12}\), and the total to 1.4 µA rms. Cutting capacitance by 3× cut the noise by 2.5×.</p>
</details>

<div class="lab-slot" data-lab="circ-tia"></div>

<h2>From noise to sensitivity</h2>
<p>With Gaussian noise of rms \(\sigma\) at the decision point and a level spacing \(d\), the bit error ratio depends on \(Q = (d/2)/\sigma\), as derived in the Signaling and bit errors chapter. Referred to the input, a signal current swing \(\mathcal{R}\,\text{OMA}\) gives \(d = \mathcal{R}\,\text{OMA}\) for NRZ and \(\mathcal{R}\,\text{OMA}/3\) for PAM4, so the required optical modulation amplitude is</p>
$$\text{OMA}_{\min}^{\text{NRZ}} = \frac{2Q\sigma}{\mathcal{R}}, \qquad \text{OMA}_{\min}^{\text{PAM4}} = \frac{6Q\sigma}{\mathcal{R}}.$$
<p>The factor of three is PAM4's 9.5 dB electrical penalty, which costs 4.8 dB optically because the photodiode is linear in power. Average power follows from the extinction ratio \(r = P_1/P_0\): \(P_{avg} = \tfrac{1}{2}\,\text{OMA}\,(r+1)/(r-1)\).</p>
<table>
<tr><th>Receiver (Q = 3.5, 𝓡 = 0.9 A/W)</th><th class="r">σ</th><th class="r">OMA_min</th><th class="r">dBm</th></tr>
<tr><td>200G PAM4, C_T = 150 fF</td><td class="r">3.4 µA</td><td class="r">80 µW</td><td class="r">−11.0</td></tr>
<tr><td>200G PAM4, C_T = 50 fF</td><td class="r">1.4 µA</td><td class="r">32 µW</td><td class="r">−15.0</td></tr>
<tr><td>Same 1.4 µA, NRZ</td><td class="r">1.4 µA</td><td class="r">11 µW</td><td class="r">−19.7</td></tr>
</table>
<p>These are ideal numbers. Real specifications add penalties for laser relative intensity noise, residual inter-symbol interference after equalization, crosstalk, and the transmitter's own imperfection (measured as TDECQ), and so land several dB higher, commonly −6 to −9 dBm OMA for 200G-per-lane optics. The Photodetectors and fibre coupling chapter carries these numbers into the link budget. Note also that a receiver has an upper limit: at high power, large photocurrent saturates the TIA, so practical TIAs include <b>automatic gain control</b> that lowers \(R_f\) (often with a shunt transistor at the input) as the average photocurrent rises, extending the dynamic range to 15–20 dB.</p>

<h2>After the TIA: limiting amplifiers and the CDR hand-off</h2>
<p>A TIA output of a few tens of millivolts still has to reach a decision circuit. Two architectures dominate.</p>
<p><b>NRZ: the limiting amplifier.</b> For two-level signals the amplitude carries no information once the sign is known, so a chain of differential gain stages (typically 30–40 dB total, current-mode logic outputs of 400–800 mV peak to peak differential) amplifies hard into saturation. The output swing is then constant over a wide input range, which simplifies everything downstream. Two details matter. First, a DC offset of a few millivolts at the input of a 100× chain would saturate it, so an <b>offset-cancellation loop</b> feeds back the averaged output; its corner, usually tens of kilohertz, must sit below the lowest significant frequency in the data spectrum, which is one reason line codes and scramblers limit run lengths. Second, a limiter converts amplitude noise near the threshold into timing jitter, and asymmetric levels into pulse-width distortion.</p>
<p><b>PAM4: the linear chain.</b> Four levels carry information in their amplitude, so every stage after the photodiode must stay linear, with gain control instead of limiting. The linear TIA's output, often 300–600 mV peak to peak differential into 100 Ω, goes to an analogue front end and analogue-to-digital converter in a DSP chip, or, in linear-drive optics, straight across the module connector to the host switch SerDes. The SerDes and equalization chapter covers the equalizers that then remove inter-symbol interference.</p>
<p><b>Clock and data recovery.</b> In either case the receiver must recover a clock from the data itself. A clock and data recovery (CDR) loop compares data transitions with its local clock (a bang-bang or Alexander phase detector is common) and steers an oscillator or phase interpolator. Its bandwidth is a few megahertz, a tiny fraction of the symbol rate: wide enough to follow slow wander of the transmitter clock, narrow enough to average out fast jitter. The TIA's job at this boundary is to deliver an eye whose noise, linearity and bandwidth leave the CDR and equalizer something to work with. Every femtofarad removed at the input shows up as margin here.</p>

<div class="box num"><b>Numbers to remember</b>Resistor front end: \(R f_{3\text{dB}} = 1/(2\pi C)\); 100 fF gives 1.6 THz·Ω; noise \(kT/C\) = 0.2 mV rms at 100 fF. Feedback TIA: \(f_{3\text{dB}} \approx \sqrt{\text{GBW}/(2\pi R_f C_T)}\), \(C_f \approx \sqrt{C_T/(2\pi R_f\,\text{GBW})}\) for 45° phase margin. Johnson noise: 1.3 pA/√Hz at 10 kΩ. Shot noise: 5.7 pA/√Hz at 100 µA. 200G-per-lane TIA: \(C_T\) 50–200 fF, 2–4 µA rms noise, 1–5 kΩ total gain. OMA_min = 2Qσ/𝓡 (NRZ), 6Qσ/𝓡 (PAM4).</div>
<div class="box key"><b>Key idea</b>A photodiode is a current source shunted by capacitance. A feedback TIA holds that capacitance still and replaces the resistor's fixed gain-bandwidth product with \(R_f f^2 \approx \text{GBW}/2\pi C_T\), at the price of a loop that needs compensation. At high speed the noise is dominated by the amplifier's voltage noise driving the input capacitance, growing as \(B^3\), so input capacitance sets both bandwidth and sensitivity, and shrinking it is the receiver's main reward from co-packaging.</div>
`,
  quiz: [
    { q: "A photodiode with 200 fF total capacitance drives a 50 Ω load directly. What is the −3 dB bandwidth?", o: ["32 GHz", "16 GHz", "8 GHz", "100 GHz"], a: 1, why: "f = 1/(2πRC) = 1/(2π × 50 × 200×10⁻¹⁵) = 1/(6.28×10⁻¹¹ s) ≈ 15.9 GHz." },
    { q: "A compensated feedback TIA has 120 MHz bandwidth with R_f = 10 kΩ. If R_f is raised to 40 kΩ with the same amplifier and photodiode, and C_f retuned, the bandwidth becomes about…", o: ["30 MHz", "120 MHz", "60 MHz", "15 MHz"], a: 2, why: "f₃dB ∝ 1/√R_f, so 4× the transimpedance costs a factor √4 = 2: about 60 MHz. A resistor load would have lost a factor of 4." },
    { q: "Why does a TIA with no feedback capacitor and a high-GBW op-amp tend to ring or oscillate?", o: ["The photodiode's shunt resistance is too high", "Johnson noise of R_f is amplified", "The noise gain 1/β rises at +20 dB/decade above 1/(2πR_fC_T) while the open-loop gain falls at −20 dB/decade, leaving almost no phase margin at crossover", "The amplifier's DC gain is too low"], a: 2, why: "R_f and C_T put a pole in the feedback factor; together with the amplifier's dominant pole the loop has about 180° of lag at crossover. C_f adds a zero in β (a pole in 1/β) that restores phase margin." },
    { q: "A high-speed TIA's noise is dominated by the en·C term. If its bandwidth is doubled with everything else fixed, the integrated rms input noise current rises by about…", o: ["√2", "2√2 ≈ 2.8", "2", "4"], a: 1, why: "The en·C variance integrates to (2πC_Te_n)²B³/3, so the rms value scales as B^(3/2): 2^1.5 ≈ 2.83. Only a white noise term would scale as √2." },
    { q: "An NRZ receiver has 2 µA rms input noise and 1.0 A/W responsivity. What OMA is needed for Q = 7 (BER near 10⁻¹²)?", o: ["14 µW (−18.5 dBm)", "28 µW (−15.5 dBm)", "84 µW (−10.8 dBm)", "7 µW (−21.5 dBm)"], a: 1, why: "OMA_min = 2Qσ/𝓡 = 2 × 7 × 2 µA / 1 A/W = 28 µW, and 10·log₁₀(0.028 mW) = −15.5 dBm. For PAM4 it would be three times larger." },
  ],
});

MODULES.push({
  id: "circ-drive",
  group: "Circuits and electronics",
  title: "Laser and modulator drivers",
  minutes: 50,
  summary: "The transmit side of an optical link is a circuit that pushes current into a laser or voltage onto a modulator, fast and with little energy. This chapter treats the laser as a circuit load with a threshold, derives bias and modulation currents and the power-control loop, compares back-terminated and open-collector output stages, and shows why a 50 Ω travelling-wave modulator costs hundreds of femtojoules per bit while a ring costs a few.",
  objectives: [
    "Compute bias and modulation currents, average power, OMA and extinction ratio from a laser's threshold and slope efficiency, and explain how temperature shifts them",
    "Describe an automatic power control loop and explain why its bandwidth must be far below the data rate",
    "Calculate the current, swing and dissipation of back-terminated and open-collector CML drivers into a 50 Ω line",
    "Compare the drive energy of travelling-wave MZMs and lumped ring or electro-absorption modulators, and choose between CMOS and SiGe drivers",
    "Explain the linearity requirements of PAM4 and linear-drive optics and assemble a pJ/bit budget for a transmitter and a full link",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A silicon Mach-Zehnder modulator wants about 2 V peak to peak, delivered into a 50 Ω transmission line at 106 GBd. A silicon ring modulator next to it wants 1–2 V on 30 fF and no line at all. A directly modulated laser wants 30 mA of current swing on top of a bias that has to double when the package warms up. All three are "drivers", and they differ in power by more than a factor of a hundred. Where does the energy go, and what is the circuit designer's real freedom?</p>
<p>This chapter assumes the transmission-line results of the Transmission lines chapter and the modulator physics of the Optical modulators chapter, and looks at them from the circuit side.</p>

<h2>The laser as a circuit load</h2>
<p>Electrically, a semiconductor laser is a forward-biased diode: almost no current flows until the junction voltage approaches the band gap (about 0.9–1.0 V for a 1310 nm InP laser, 1.5 V for an 850 nm GaAs VCSEL), after which \(V \approx V_0 + I R_s\). The series resistance \(R_s\) is a few ohms for an edge-emitting DFB laser and 50–200 Ω for a small VCSEL. That difference matters to the driver: a DFB is nearly a short circuit and must be driven as a current, while a VCSEL looks roughly like a line termination.</p>
<p>Optically, the light-current curve has a <b>threshold</b> \(I_{th}\), below which the output is weak spontaneous emission, and above which the output rises linearly with the <b>slope efficiency</b> \(\eta_s\) in W/A:</p>
$$P = \eta_s\,(I - I_{th}), \qquad \eta_s = \eta_d\,\frac{h\nu}{q}.$$
<p>Here \(\eta_d\) is the external differential quantum efficiency and \(h\nu/q\) is 0.95 V at 1310 nm, so a DFB with \(\eta_d\) of 0.2–0.4 into the fibre has \(\eta_s\) of 0.2–0.4 W/A. Typical thresholds are 5–20 mA for DFB lasers and 0.5–1 mA for VCSELs. The physics behind threshold and slope is in the Light sources chapter and the Lasers and photonic integrated circuits tree; the driver only needs the two numbers and how they move with temperature.</p>

<h3>Bias and modulation current</h3>
<p>A directly modulated laser is driven with a DC <b>bias current</b> \(I_b\) and a <b>modulation current</b> \(I_{mod}\) (peak to peak) on top. With \(I_b - I_{mod}/2 > I_{th}\):</p>
$$P_1 = \eta_s\!\left(I_b + \tfrac{I_{mod}}{2} - I_{th}\right), \quad P_0 = \eta_s\!\left(I_b - \tfrac{I_{mod}}{2} - I_{th}\right), \quad \text{OMA} = \eta_s I_{mod}, \quad P_{avg} = \eta_s (I_b - I_{th}).$$
<p>Keeping the "0" level above threshold avoids the turn-on delay and the large chirp of a laser that has to rebuild its carrier density and photon population from below threshold. The price is a finite <b>extinction ratio</b> \(r = P_1/P_0\), typically 3.5–6 dB for directly modulated lasers.</p>
<p>Temperature is the enemy. Threshold rises roughly as \(I_{th} \propto e^{T/T_0}\), with \(T_0\) of 50–70 K for InGaAsP lasers and about 100 K or more for AlGaInAs, and the slope efficiency falls by 20–40% between room temperature and 75–85 °C.</p>

<details class="worked" open><summary>Worked problem: a DFB laser from 25 °C to 75 °C</summary>
<p>At 25 °C: \(I_{th} = 10\) mA, \(\eta_s = 0.2\) W/A, \(I_b = 35\) mA, \(I_{mod} = 30\) mA. Then \(P_1 = 0.2 \times 40 = 8\) mW, \(P_0 = 0.2 \times 10 = 2\) mW, \(P_{avg} = 5\) mW (7.0 dBm), OMA = 6 mW, extinction ratio 4 (6.0 dB).</p>
<p>At 75 °C with \(T_0 = 60\) K, threshold rises by \(e^{50/60} = 2.3\) to 23 mA, and suppose the slope falls to 0.15 W/A. With unchanged currents, the low level sits at \(20 - 23 < 0\) mA above threshold: the laser switches off on every "0" and the output collapses to \(P_1 = 4.1\) mW. If a control loop restores the average power, \(I_b = 23 + 5/0.15 = 56\) mA, but OMA is now only \(0.15 \times 30 = 4.5\) mW and the extinction ratio 4.2 dB. Restoring 6 mW of OMA needs \(I_{mod} = 40\) mA as well. Holding a transmitter's output across temperature takes two controlled quantities, not one.</p>
</details>

<h2>Automatic power control</h2>
<p>Lasers age and warm, so drivers close a loop around them. In <b>automatic power control</b> (APC), a monitor photodiode samples a small fraction of the light, usually from the rear facet or a tap, and an integrator adjusts \(I_b\) until the monitor current equals a set point. Three circuit facts follow.</p>
<ul>
<li><b>The loop must be slow.</b> The monitor sees the data. If the loop could follow the data, it would raise the bias during long runs of zeros and lower it during runs of ones, adding pattern-dependent distortion. APC bandwidths are therefore in the hertz to kilohertz range, far below the lowest significant frequency of the scrambled data.</li>
<li><b>APC holds the average, not the swing.</b> As the worked problem shows, a falling slope efficiency shrinks OMA even at constant average power. Drivers compensate the modulation current from a temperature look-up table calibrated at manufacture, or with a second, slower loop that measures the swing at the monitor photodiode.</li>
<li><b>The monitor itself drifts.</b> The ratio between monitor current and fibre power (tracking error) changes with temperature and coupling, typically by ±0.5–1 dB over life, and appears directly as transmitter power error.</li>
</ul>
<p>In co-packaged optics and most silicon-photonic transmitters the laser does not carry data at all: an external or integrated laser runs continuous-wave, and the data goes onto a modulator. The laser driver is then a precise, quiet DC current source of 50–500 mA, and its efficiency is the issue. A laser at 1.8 V and 300 mA fed from a 3.3 V rail through a linear regulator dissipates 0.54 W in the laser and 0.45 W in the regulator. A switching regulator or a lower rail recovers most of the second number, which is why laser supply design shows up in pJ/bit budgets.</p>

<h2>Output stages: back-terminated and open-collector</h2>
<p>Fast drivers are built from the current-mode logic (CML) differential pair met with the small-signal transistor models earlier in this tree: a tail current \(I_t\) is steered to one output or the other, and the output voltage is the steered current times whatever impedance the output node sees. The node sees the transmission line \(Z_0\) to the load, and possibly an on-chip resistor.</p>

<figure>
<svg viewBox="0 0 720 220">
  <line x1="60" y1="20" x2="660" y2="20" style="stroke:var(--muted)" stroke-width="2"/>
  <text x="20" y="25" font-size="12">VDD</text>
  <rect x="100" y="30" width="16" height="44" fill="none" style="stroke:var(--warn)" stroke-width="2"/>
  <line x1="108" y1="20" x2="108" y2="30" style="stroke:var(--muted)" stroke-width="2"/>
  <text x="122" y="56" font-size="12">R_B = 50 Ω</text>
  <line x1="108" y1="74" x2="108" y2="140" style="stroke:var(--muted)" stroke-width="2"/>
  <rect x="88" y="140" width="40" height="30" fill="none" style="stroke:var(--accent-2)" stroke-width="2"/>
  <text x="96" y="160" font-size="11">diff</text>
  <line x1="108" y1="170" x2="108" y2="200" style="stroke:var(--muted)" stroke-width="2"/>
  <circle cx="108" cy="205" r="5" fill="none" style="stroke:var(--accent-2)" stroke-width="2"/>
  <text x="120" y="210" class="m" font-size="11">I_t</text>
  <line x1="108" y1="100" x2="300" y2="100" style="stroke:var(--accent)" stroke-width="3"/>
  <text x="170" y="92" class="m" font-size="12">line Z₀ = 50 Ω</text>
  <rect x="300" y="78" width="16" height="44" fill="none" style="stroke:var(--warn)" stroke-width="2"/>
  <text x="290" y="140" font-size="12">R_L = 50 Ω</text>
  <line x1="308" y1="78" x2="308" y2="20" style="stroke:var(--muted)" stroke-width="1.5" stroke-dasharray="3 3"/>
  <text x="40" y="125" class="m" font-size="11">sees 25 Ω</text>
  <text x="60" y="190" class="m" font-size="12">(a) back-terminated</text>
  <line x1="460" y1="74" x2="460" y2="140" style="stroke:var(--muted)" stroke-width="2"/>
  <rect x="440" y="140" width="40" height="30" fill="none" style="stroke:var(--accent-2)" stroke-width="2"/>
  <text x="448" y="160" font-size="11">diff</text>
  <line x1="460" y1="170" x2="460" y2="200" style="stroke:var(--muted)" stroke-width="2"/>
  <circle cx="460" cy="205" r="5" fill="none" style="stroke:var(--accent-2)" stroke-width="2"/>
  <text x="472" y="210" class="m" font-size="11">I_t</text>
  <line x1="460" y1="100" x2="640" y2="100" style="stroke:var(--accent)" stroke-width="3"/>
  <text x="510" y="92" class="m" font-size="12">line Z₀ = 50 Ω</text>
  <rect x="640" y="78" width="16" height="44" fill="none" style="stroke:var(--warn)" stroke-width="2"/>
  <line x1="648" y1="78" x2="648" y2="20" style="stroke:var(--muted)" stroke-width="2"/>
  <text x="610" y="140" font-size="12">R_L = 50 Ω</text>
  <text x="480" y="125" class="m" font-size="11">sees 50 Ω</text>
  <text x="420" y="190" class="m" font-size="12">(b) open-collector / open-drain</text>
</svg>
<figcaption>One side of a differential CML driver. (a) An on-chip back-termination in parallel with the line halves the load and absorbs reflections. (b) With no on-chip resistor the far-end termination is the only load, so the same current gives twice the swing, but reflections bounce back unabsorbed.</figcaption>
</figure>

<p><b>Back-terminated.</b> An on-chip resistor \(R_B = Z_0\) sits from each output to the supply. Each output sees \(R_B \parallel Z_0 = 25\) Ω, so the single-ended swing is \(25 I_t\) and the differential peak-to-peak swing \(50 I_t\). Half of the signal current is spent in the driver's own resistor. In return the source is matched: any reflection from an imperfect modulator termination, a bump or a connector is absorbed at the driver instead of returning to the load as inter-symbol interference.</p>
<p><b>Open-collector (open-drain).</b> Without the on-chip resistor, each output sees \(Z_0\) and the swing doubles for the same current, \(100 I_t\) differential. The DC current must reach the collector through the far-end termination or a bias tee. Any mismatch at the load reflects back to an unterminated source and returns, delayed by twice the line length, as ringing. Open-collector stages were common for discrete laser drivers with short, well-matched lines; back-termination dominates at 50 GBd and above.</p>

<details class="worked"><summary>Worked problem: a 2 V differential MZM driver</summary>
<p>A silicon MZM presents a 100 Ω differential travelling-wave line terminated at the far end, and needs 2 V peak to peak differential. Back-terminated: \(I_t = 2/50 = 40\) mA. With a 2.5 V supply (an HBT output stage needs roughly 1.5–2 V of headroom plus the swing) the output stage alone draws 100 mW, and predrivers and bias add perhaps 50–80 mW. At 212.5 Gb/s that is about 0.7–0.85 pJ/bit. The modulator's termination receives only \(1^2/100 = 10\) mW for a full-swing square wave (less, 5/9 of that, for random PAM4), and the back-termination as much again; the rest is headroom in transistors. An open-collector stage would need 20 mA, saving about 50 mW, at the cost of reflections. Either way, more than 90% of the driver power never reaches the modulator.</p>
</details>

<h2>Driving modulators: travelling wave versus lumped</h2>
<p>Whether a modulator is a transmission line or a capacitor depends on its electrical length compared with the signal's rise time. A signal edge of rise time \(t_r\) occupies a length \(t_r v\) on a line of phase velocity \(v\), roughly 150 µm per picosecond on silicon-photonic electrodes. A 200G PAM4 edge of 5–6 ps is therefore under a millimetre long. Electrodes or wires much shorter than about a tenth of that, a few tens to a hundred micrometres, behave as lumped capacitors; longer ones must be treated as lines and terminated.</p>
<p><b>Travelling-wave MZM.</b> Silicon depletion phase shifters have \(V_\pi L\) of 1.5–3 V·cm, so a 3 mm modulator has a \(V_\pi\) of 5–10 V, far above any driver's swing. The electrodes are a transmission line, and the junction capacitance loading it lowers its impedance to typically 30–50 Ω, which the termination matches. Driven at quadrature with a swing \(V_{pp} \ll V_\pi\), the optical transmission \(T = \tfrac12[1 + \sin(\pi V/V_\pi)]\) swings by only \(\sin(\pi V_{pp}/2V_\pi)\) of its full range. With \(V_\pi = 6.7\) V and 2 Vpp this is 0.45: more than half of the possible OMA is given up as <b>modulation loss</b>, which the laser must make up. Thin-film lithium niobate, at about 2–2.5 V·cm, brings \(V_\pi\) down to 1–2 V for centimetre-long devices and is the main route to full-swing MZMs from low-voltage drivers.</p>
<p><b>Lumped modulators.</b> A ring modulator or an electro-absorption modulator (EAM) is a capacitor of 10–50 fF. Charging a capacitor \(C\) through a swing \(V\) draws \(CV^2\) from the supply, half dissipated in the driver and half later in discharging. With random data a \(0 \to 1\) transition happens on a quarter of bits, so</p>
$$E_{bit} = \frac{CV^2}{4}.$$
<p>A 30 fF ring (junction plus micro-bump) swung 1 V costs 7.5 fJ/bit; a 2 V swing, 30 fJ/bit. The CMOS inverter chain that drives it adds tens of femtojoules more. There is a catch that matters for packaging: the lumped advantage only survives if the driver sits within a fraction of a millimetre. An EAM in a conventional transmitter sits at the end of a 50 Ω line and needs a 50 Ω termination in parallel, and then dissipates \(V_{pp}^2/4R\), 20 mW for 2 Vpp, just as a travelling-wave device does. Stacking the electronic chip directly on the photonic chip, with tens of micrometres of interconnect and a few femtofarads of hybrid bond, is what lets ring-based co-packaged optics drive unterminated capacitors.</p>

<table>
<tr><th>Load</th><th class="r">Swing</th><th class="r">Load energy</th><th class="r">With driver</th></tr>
<tr><td>Si travelling-wave MZM, 100 Ω diff, back-terminated</td><td class="r">2 Vppd</td><td class="r">~0.05–0.1 pJ/bit</td><td class="r">0.5–1.5 pJ/bit</td></tr>
<tr><td>EAM at end of terminated 50 Ω line</td><td class="r">1.5–2 Vpp</td><td class="r">~0.05–0.1 pJ/bit</td><td class="r">0.5–1 pJ/bit</td></tr>
<tr><td>Ring or EAM, lumped, 30 fF, 3D-stacked driver</td><td class="r">1–2 Vpp</td><td class="r">8–30 fJ/bit</td><td class="r">30–200 fJ/bit</td></tr>
</table>
<p>The ring's cheap drive comes with the costs discussed in the Optical modulators chapter: thermal tuning (often larger than the drive energy), wavelength locking loops, and a nonlinear, resonance-shaped transfer curve.</p>

<h2>CMOS versus SiGe drivers</h2>
<p>Two transistor technologies build these circuits, and the choice is a trade between voltage and integration.</p>
<table>
<tr><th></th><th>SiGe BiCMOS (HBT)</th><th>Advanced CMOS (FinFET, 7–3 nm)</th></tr>
<tr><td>Speed</td><td>f_T 300–500 GHz, f_max 400–700 GHz</td><td>f_T a few hundred GHz, falling relative to wiring parasitics</td></tr>
<tr><td>Voltage</td><td>BV_CEO 1.5–1.8 V; cascodes give 2–4 Vppd swings</td><td>Core devices 0.65–0.9 V; stacked or thick-oxide devices for more</td></tr>
<tr><td>Noise and gain</td><td>High g_m per current, low e_n; preferred for TIAs and linear drivers</td><td>Adequate; benefits from small input capacitance</td></tr>
<tr><td>Integration</td><td>Separate driver/TIA chips beside a DSP</td><td>Drivers and TIAs on the same die as SerDes, serializers and control</td></tr>
<tr><td>Natural load</td><td>50 Ω travelling-wave MZMs, EMLs</td><td>Rings, EAMs and other lumped loads at short distance</td></tr>
</table>
<p>The pattern is that SiGe wins where the load wants volts into 50 Ω and CMOS wins where the load is a small capacitor close by. CMOS drivers reach higher swings by stacking two or three devices between supplies of twice or three times the core voltage, or by driving both terminals of a ring in antiphase so the device sees twice the swing of either node. Pluggable modules today mostly use SiGe drivers and TIAs; co-packaged engines lean towards CMOS electronic chips stacked on the photonic die, with SiGe still common for MZM-based designs.</p>

<h2>Linear drivers for PAM4 and linear-drive optics</h2>
<p>An NRZ driver can switch its tail current fully; a PAM4 driver cannot. Four levels must stay evenly spaced, so the output stage operates as a linear (class A) amplifier with its tail current larger than the peak signal current, often by 1.5–2×, which costs power. Linearity is specified optically by the <b>level-separation mismatch ratio</b> (RLM), the smallest of the three eye spacings relative to the average; IEEE 802.3 optical PAM4 specifications typically require RLM of at least 0.95.</p>
<p>Nonlinearity enters from both the driver and the modulator. The MZM's sine-shaped curve compresses the outer levels: with \(V_\pi = 6.7\) V and 2 Vppd, the outer eyes come out about 5% smaller than the middle one, an RLM of about 0.98, and the effect grows quickly with swing. Drivers correct with gain compression in the opposite direction, with transmitter equalizer pre-distortion, or with segmented MZMs in which each electrode section is driven by a simple NRZ driver and the levels add optically.</p>
<p><b>Linear pluggable optics</b> (LPO) take the idea further. A conventional 800G or 1.6T module contains a DSP that retimes and equalizes every lane, consuming a large share of the module's 14–30 W. LPO removes it: the host switch's SerDes drives the module's linear driver directly through the host channel, and the linear TIA hands its output straight back to the host SerDes receiver. The module's power roughly halves and its latency drops, but the host SerDes must now equalize the electrical channel, the optics and the far-end electrical channel as one, and every element in between must be linear, with controlled gain and peaking. Interoperability between vendors becomes a specification problem, addressed by the LPO multi-source agreement and the linear-drive work in IEEE and OIF. Co-packaged optics is the limit of the same trend: once the electrical channel is millimetres long, the driver and TIA need almost no equalization of their own.</p>

<h2>pJ/bit budgets</h2>
<p>Energy per bit is power divided by data rate: 1 W at 1 Tb/s is 1 pJ/bit. It is the figure that decides whether a switch with 51.2 or 102.4 Tb/s of optical I/O is buildable. A useful budget for one 200 Gb/s lane of a co-packaged engine, transmit and receive together per bit carried, looks like this:</p>
<table>
<tr><th>Item</th><th class="r">MZM engine (pJ/bit)</th><th class="r">Ring engine (pJ/bit)</th></tr>
<tr><td>Laser, wall-plug, shared across lanes</td><td class="r">1–2.5</td><td class="r">0.5–1.5</td></tr>
<tr><td>Modulator driver incl. predrivers</td><td class="r">0.5–1.5</td><td class="r">0.05–0.3</td></tr>
<tr><td>Ring tuning and control</td><td class="r">—</td><td class="r">0.1–0.5</td></tr>
<tr><td>TIA and output buffer</td><td class="r">0.5–1</td><td class="r">0.3–0.8</td></tr>
<tr><td>Host-side short-reach SerDes</td><td class="r">0.5–2</td><td class="r">0.5–2</td></tr>
<tr><td>Total</td><td class="r">~3–7</td><td class="r">~1.5–5</td></tr>
</table>
<p>For comparison, a DSP-based pluggable module runs at roughly 15–20 pJ/bit on its own and the host's long-reach SerDes adds several pJ/bit more; linear pluggables sit near 8–12 pJ/bit for the module. Co-packaged products shipping in 2025–26 quote roughly 5–7 pJ/bit for the optical engine, with roadmap targets below 3 pJ/bit. These figures are ranges because vendors count differently: whether the laser's thermoelectric cooler, the host SerDes or the power conversion losses are included can change the answer by a factor of two. When comparing claims, the first question is always what is inside the boundary.</p>

<details class="worked"><summary>Worked problem: where a co-packaged transmitter's energy goes</summary>
<p>A 1.6 Tb/s engine uses eight 200G MZM lanes fed by one external laser running 300 mA at 1.8 V from a 3.3 V rail through a linear regulator, and each lane's driver dissipates 160 mW. Laser: 0.54 W in the laser plus 0.45 W in the regulator, 0.99 W, or 0.62 pJ/bit. Drivers: \(8 \times 0.16 = 1.28\) W, or 0.80 pJ/bit. Transmit total about 1.4 pJ/bit before the receiver and SerDes are counted. Moving the regulator to a 2.2 V rail saves 0.33 W, about 0.2 pJ/bit; switching the eight MZMs for rings driven from a stacked CMOS chip would remove most of the 0.8 pJ/bit but add tuning power. Most of the levers in this budget are circuit choices, not optical ones.</p>
</details>

<div class="box num"><b>Numbers to remember</b>Laser: \(P = \eta_s(I - I_{th})\), \(h\nu/q\) = 0.95 V at 1310 nm; DFB \(I_{th}\) 5–20 mA, \(\eta_s\) 0.2–0.4 W/A; VCSEL \(I_{th}\) ≈ 0.5–1 mA; \(T_0\) 50–100 K. CML into 50 Ω: back-terminated 50 Ω·I_t Vppd, open-collector 100 Ω·I_t. Lumped drive \(CV^2/4\): 7.5 fJ/bit for 30 fF at 1 V. Si MZM \(V_\pi L\) 1.5–3 V·cm; TFLN about 2–2.5 V·cm. 1 W per Tb/s = 1 pJ/bit. CPO engine about 5–7 pJ/bit today; DSP pluggable 15–20.</div>
<div class="box key"><b>Key idea</b>A driver's power is set less by the modulator than by the impedance it has to drive. A 50 Ω line forces milliamps of current and a termination that burns it, so travelling-wave MZM drivers spend hundreds of femtojoules per bit, almost all in the driver itself. A small capacitor a few tens of micrometres away costs only \(CV^2/4\), which is why short, stacked interconnect and lumped modulators are the route to low pJ/bit, while linearity requirements for PAM4 and linear-drive optics set how much of that saving survives.</div>
`,
  quiz: [
    { q: "A DFB laser has I_th = 10 mA and η_s = 0.3 W/A. It is driven with I_b = 35 mA and I_mod = 30 mA peak to peak. What is the extinction ratio?", o: ["3.0 dB", "4.8 dB", "6.0 dB", "9.0 dB"], a: 2, why: "P₁ = 0.3 × (50 − 10) = 12 mW and P₀ = 0.3 × (20 − 10) = 3 mW, a ratio of 4, which is 10·log₁₀4 = 6.0 dB." },
    { q: "Why is an automatic power control loop designed with a bandwidth of hertz to kilohertz?", o: ["Monitor photodiodes cannot respond faster", "A faster loop would follow the data pattern, shifting the bias during long runs of identical bits and distorting the signal", "To save power in the integrator", "Because laser threshold changes at the data rate"], a: 1, why: "The monitor sees the modulated light. The loop must average over many bits so that it corrects only slow drifts such as temperature and ageing, not the data itself." },
    { q: "One side of a back-terminated CML driver (50 Ω on chip) drives a 50 Ω line into a 50 Ω load. What tail current gives 1 V peak-to-peak single-ended swing?", o: ["40 mA", "20 mA", "10 mA", "80 mA"], a: 0, why: "The output node sees 50 Ω ∥ 50 Ω = 25 Ω, so 1 V / 25 Ω = 40 mA. An open-collector stage, seeing 50 Ω, would need 20 mA." },
    { q: "A lumped ring modulator of 40 fF is driven with a 1 V swing at 100 Gb/s with random data. What power does charging the ring draw from the driver's supply?", o: ["4 mW", "0.25 mW", "10 mW", "1 mW"], a: 3, why: "E = CV²/4 = 40 fF × 1 V² / 4 = 10 fJ/bit; times 10¹¹ bit/s gives 1 mW. Predrivers and tuning add more." },
    { q: "What does linear pluggable optics (LPO) remove from the module, and what does that demand?", o: ["The laser; the host must supply light", "The TIA; the photodiode drives the host directly", "The DSP retimer; the host SerDes must equalize the whole electrical-optical-electrical channel and the module's driver and TIA must be linear", "The modulator driver; the SerDes drives the modulator with no amplification"], a: 2, why: "LPO keeps linear drivers and TIAs but removes the DSP, roughly halving module power. The host SerDes now sees the optics as part of its channel, so linearity and controlled frequency response matter throughout." },
  ],
});
