// Signals and systems tree, part 2: noise, modulation and coherent detection.
MODULES.push({
  id: "sig-noise",
  group: "Signals and systems",
  title: "Noise",
  minutes: 50,
  summary: "Every receiver decision is made against a background of random fluctuation. This chapter treats noise as a random process described by a power spectral density, derives the thermal, shot, flicker and laser intensity noise of a photoreceiver, and follows the noise through the noise bandwidth and the Q factor to the bit error ratio.",
  objectives: [
    "Describe a stationary random process by the process's autocorrelation and power spectral density, and add independent noise sources correctly",
    "Derive and evaluate thermal (Johnson) noise 4kT/R, shot noise 2qI and relative intensity noise, and say which dominates a photoreceiver at a given optical power",
    "Compute an rms noise current from a noise density and a noise-equivalent bandwidth, and combine noise figures of cascaded stages with the Friis formula",
    "Define the Q factor for unequal noise on the two levels, convert Q to BER with BER = ½erfc(Q/√2), and compute a thermal-limited receiver sensitivity",
    "Explain why relative intensity noise produces a BER floor that no increase in optical power removes, and why PAM4 is far more sensitive to it than NRZ",
  ],
  body: String.raw`
<h2>The question</h2>
<p>An NRZ photoreceiver for a 25 Gb/s lane has a germanium photodiode with responsivity 0.8 A/W feeding a transimpedance amplifier. Raise the received optical power from −20 dBm and the bit error ratio falls steeply, by orders of magnitude per dB. Repeat the measurement with a PAM4 lane at 53 GBd using a laser with poorer intensity noise, and something else happens: above some power the BER stops improving at all and flattens at a floor, perhaps uncomfortably close to the FEC threshold. Where does the noise in each case come from, how does each source scale with optical power, and how does a noise current in pA/√Hz become a BER? This chapter answers all three, using the power spectral density from the Fourier analysis and bandwidth chapter and the Q factor that the Signaling and bit errors chapter uses.</p>

<h2>Noise as a random process</h2>
<p>A noise current \(n(t)\) is not a function we can write down; it is one realization drawn from an ensemble of possible waveforms, a <b>random process</b>. Two descriptions are enough for almost all receiver work.</p>
<ul>
<li>The <b>probability distribution</b> of the value at one instant. Most electronic noise is the sum of very many independent microscopic events (electron collisions, photon arrivals), so by the central limit theorem the distribution is Gaussian with mean zero and variance \(\sigma^2\).</li>
<li>The <b>autocorrelation</b> \(R_n(\tau) = \langle n(t)\,n(t+\tau)\rangle\), which says how quickly the process forgets its past. For a <b>stationary</b> process, \(R_n\) depends only on \(\tau\), not on \(t\).</li>
</ul>
<p>The Wiener–Khinchin theorem from the Fourier analysis and bandwidth chapter gives the <b>power spectral density</b> as the Fourier transform of the autocorrelation, \(S_n(f) = \int R_n(\tau)\,e^{-j2\pi f\tau}d\tau\). Setting \(\tau = 0\) in the inverse transform shows that the variance is the area under the PSD:</p>
$$\sigma^2 = R_n(0) = \int_0^\infty S_n(f)\,df .$$
<p>Engineers almost always use the <b>one-sided</b> PSD (positive frequencies only, twice the two-sided value), and quote noise as a density: A²/Hz, or its square root, A/√Hz. A density of 15 pA/√Hz means 225×10⁻²⁴ A² of variance in every hertz of bandwidth. Two rules follow from these definitions and do most of the work:</p>
<ul>
<li><b>Independent sources add in power.</b> The cross terms \(\langle n_1 n_2\rangle\) vanish, so \(\sigma^2 = \sigma_1^2 + \sigma_2^2 + \cdots\) and densities add the same way: 12 and 9 pA/√Hz combine to 15 pA/√Hz, not 21.</li>
<li><b>Filtering shapes the PSD.</b> An LTI receiver with transfer function \(H(f)\) gives \(S_\text{out} = |H(f)|^2 S_\text{in}\). For white noise of density \(S_0\) the output variance is \(S_0 B_N\), where \(B_N\) is the noise-equivalent bandwidth, 1.57 times the −3 dB bandwidth for a single pole.</li>
</ul>
<p>A process whose PSD is flat over the band of interest is called <b>white</b>; its autocorrelation is then a narrow spike, so samples taken one symbol apart are effectively independent. Thermal and shot noise are white to far beyond 100 GHz. Flicker noise and laser frequency noise are not.</p>

<h2>Thermal (Johnson) noise</h2>
<p>Johnson measured in 1927, and Nyquist derived in the same year, that any resistor at temperature \(T\) generates a fluctuating voltage from the thermal motion of the resistor's electrons. Nyquist's argument is thermodynamic. Connect two equal resistors \(R\) by a lossless transmission line of length \(L\) matched at both ends. In equilibrium each resistor delivers to the other exactly the power it absorbs. Short the line's ends suddenly: the energy trapped on the line sits in standing-wave modes spaced \(c/2L\) in frequency, so a bandwidth \(B\) holds \(2LB/c\) modes, each with energy \(kT\) by equipartition. That energy was delivered over the transit time \(L/c\) by the two resistors, so each resistor delivers a power \(kTB\) into a matched load. This <b>available noise power</b> \(kTB\) is independent of \(R\). A source of open-circuit voltage \(v_n\) delivers \(v_n^2/4R\) to a matched load, which gives</p>
$$\overline{v_n^2} = 4kTRB, \qquad \overline{i_n^2} = \frac{4kT}{R}B .$$
<p>The voltage form is a source in series with a noiseless \(R\); the current form, a source in parallel. At room temperature \(4kT = 1.66\times10^{-20}\) J. Useful values:</p>
<table>
<tr><th class="r">R</th><th class="r">Voltage density</th><th class="r">Current density</th></tr>
<tr><td class="r">50 Ω</td><td class="r">0.91 nV/√Hz</td><td class="r">18.2 pA/√Hz</td></tr>
<tr><td class="r">200 Ω</td><td class="r">1.82 nV/√Hz</td><td class="r">9.1 pA/√Hz</td></tr>
<tr><td class="r">1 kΩ</td><td class="r">4.07 nV/√Hz</td><td class="r">4.1 pA/√Hz</td></tr>
</table>
<p>In decibel form the available noise power is \(kT = -174\) dBm/Hz at 290 K, the number every RF noise budget starts from. The classical result holds while \(hf \ll kT\); at 300 K the crossover is near 6 THz, so for any electrical signal it is exact.</p>
<p>The table explains why photoreceivers use transimpedance amplifiers rather than a photodiode into 50 Ω. A 50 Ω load contributes 18 pA/√Hz on its own; a TIA's feedback resistor of a few hundred ohms contributes less, though the amplifier's transistors add their own noise. Well-designed TIAs for 50 GBd reach total input-referred densities of about 10 to 20 pA/√Hz. The transimpedance amplifier chapter of the Circuits and electronics tree treats the circuit; here the TIA is simply a white current-noise source \(i_\text{TIA}\) at the receiver input.</p>

<h2>Shot noise</h2>
<p>A photocurrent is a stream of discrete electrons, each released by an absorbed photon at a random time. If arrivals are independent (a Poisson process) at average rate \(\lambda = I/q\), the current is \(i(t) = \sum_k q\,\delta(t - t_k)\). The autocorrelation of such a train is a constant \(I^2\) (the mean) plus a spike \(\lambda q^2\,\delta(\tau)\) from each pulse correlating with itself (Campbell's theorem). The spike's transform is a flat two-sided PSD \(\lambda q^2 = qI\), so the one-sided density is</p>
$$\overline{i_\text{sh}^2} = 2qIB .$$
<p>This is the <b>Schottky formula</b>. Shot noise scales as the square root of the current, so the ratio of current to shot noise grows as \(\sqrt{I}\): a larger signal is relatively less noisy. For 100 µA, \(\sqrt{2qI} = 5.7\) pA/√Hz. Dark current \(I_d\) contributes in the same way, \(2qI_dB\), but with dark currents of nanoamps to a microamp in germanium detectors, dark-current shot noise is negligible at data rates and matters mainly in slow, low-light sensing.</p>
<p>Comparing with the TIA noise gives the first important crossover. Shot noise equals a current noise density \(i_\text{TIA}\) when</p>
$$I = \frac{i_\text{TIA}^2}{2q}: \qquad 15\ \text{pA}/\sqrt{\text{Hz}} \Rightarrow 0.70\ \text{mA}.$$
<p>That is about 0.9 mW of light at 0.8 A/W, far more than a short-reach receiver ever sees near its sensitivity limit. A PIN receiver for data communications is therefore <b>thermal-limited</b>: the noise is set by the electronics, not by the light. Two ways around this exist. An <b>avalanche photodiode</b> multiplies the photocurrent by a gain \(M\) before the TIA, at the price of an excess noise factor: the shot noise becomes \(2qM^2F I_p B\) with \(F = k_AM + (1-k_A)(2 - 1/M)\), where \(k_A\) is the ratio of hole to electron ionization coefficients (about 0.4 to 0.5 for InGaAs/InP, 0.1 or below for Ge-on-Si). The optimum \(M\), typically 5 to 15, gives 5 to 10 dB of sensitivity. Coherent detection, in the next chapter, uses a strong local oscillator to raise the shot noise deliberately above the TIA noise.</p>

<h2>Flicker (1/f) noise</h2>
<p>Many devices show an additional noise whose PSD rises toward low frequency roughly as \(1/f\): MOSFETs (carrier trapping at the gate oxide), resistors carrying current, laser frequency noise, and the drift of almost every physical sensor. A 1/f spectrum has equal power in every decade, since \(\int_{f_1}^{f_2} K/f\,df = K\ln(f_2/f_1)\), so it never integrates to something small by widening the observation time; it is the reason long averages stop improving and why instruments chop or modulate their signals. The <b>corner frequency</b> where flicker equals the white floor is typically 10 kHz to a few MHz for CMOS transistors.</p>
<figure>
<svg viewBox="0 0 720 210">
  <line x1="70" y1="170" x2="680" y2="170" stroke="#8a8a8a"/>
  <line x1="70" y1="170" x2="70" y2="20" stroke="#8a8a8a"/>
  <text x="640" y="192" class="m" font-size="12">log f</text>
  <text x="18" y="30" class="m" font-size="12">log S(f)</text>
  <polyline points="80,40 160,72 240,104 300,128 340,138 380,143 440,146 520,147 600,147 640,150 660,160 672,170" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <line x1="300" y1="147" x2="640" y2="147" stroke="#9b7bff" stroke-dasharray="4 4"/>
  <line x1="80" y1="40" x2="380" y2="160" stroke="#f5a524" stroke-dasharray="4 4"/>
  <line x1="330" y1="147" x2="330" y2="180" stroke="#8a8a8a" stroke-dasharray="3 3"/>
  <text x="300" y="198" class="m" font-size="12">1/f corner</text>
  <text x="120" y="110" font-size="12" fill="#f5a524">flicker ∝ 1/f</text>
  <text x="430" y="135" font-size="12" fill="#9b7bff">white: thermal + shot</text>
  <text x="560" y="125" class="m" font-size="12">receiver roll-off</text>
</svg>
<figcaption>A typical receiver noise spectrum. For a 50 GBd data receiver nearly all the noise power lies in the white region; for a lock-in measurement at 1 kHz the flicker region dominates.</figcaption>
</figure>
<p>For high-speed data, flicker noise is a small contribution: in a 25 GHz noise bandwidth, the band below a 1 MHz corner is 0.004% of the total. It matters indirectly through low-frequency wander of bias points, and directly in the slow measurements of the Optical sensing tree, where gyroscopes and spectrometers are designed around it.</p>

<h2>Relative intensity noise</h2>
<p>A laser's output power fluctuates. Spontaneous emission adds random photons to the lasing mode, and the laser's resonant dynamics (the relaxation oscillation of the Light sources chapter) amplify the fluctuation near the resonance, typically 5 to 20 GHz. The <b>relative intensity noise</b> is the PSD of the fractional power fluctuation:</p>
$$\text{RIN}(f) = \frac{S_{\delta P}(f)}{\bar P^{\,2}} \quad [\text{Hz}^{-1}, \text{ usually quoted in dB/Hz}].$$
<p>After detection the noise current is \(\delta i = \mathcal{R}\,\delta P\), so</p>
$$\overline{i_\text{RIN}^2} = \text{RIN}\cdot(\mathcal{R}\bar P)^2\,B .$$
<p>The scaling is the point. Thermal noise does not depend on optical power, shot noise grows as \(P\), and RIN noise grows as \(P^2\), exactly as fast as the signal power. Once RIN dominates, increasing the optical power raises signal and noise together, and the SNR stops improving. Good DFB lasers reach −150 to −160 dB/Hz away from the relaxation peak; uncooled directly modulated lasers are worse, and multimode fibre links add modal and reflection-induced noise. Short-reach Ethernet specifications for PAM4 typically allow a transmitter RIN of about −130 to −136 dB/Hz, referenced to the optical modulation amplitude. Reflections back into a laser without an isolator raise RIN by tens of dB, one reason integrated lasers in co-packaged engines need careful isolation or reflection-tolerant design.</p>
<table>
<tr><th>Source</th><th>Current variance</th><th>Scaling with P</th><th class="r">Typical density</th></tr>
<tr><td>Thermal (TIA)</td><td>\(i_\text{TIA}^2 B\)</td><td>independent</td><td class="r">10–20 pA/√Hz</td></tr>
<tr><td>Shot</td><td>\(2q\mathcal{R}PB\)</td><td>\(\propto P\)</td><td class="r">5.7 pA/√Hz at 100 µA</td></tr>
<tr><td>RIN</td><td>\(\text{RIN}\,(\mathcal{R}P)^2B\)</td><td>\(\propto P^2\)</td><td class="r">10 pA/√Hz at 100 µA, −140 dB/Hz</td></tr>
<tr><td>Flicker</td><td>\(K\ln(f_2/f_1)\)</td><td>device-dependent</td><td class="r">negligible at GHz</td></tr>
</table>

<h2>SNR and noise figure</h2>
<p>With the sources independent, the total input-referred variance at the decision point is</p>
$$\sigma^2 = \left[i_\text{TIA}^2 + 2q(I_p + I_d) + \text{RIN}\,I_p^2\right] B_N ,$$
<p>and the electrical SNR is the signal power divided by \(\sigma^2\). Use the noise-equivalent bandwidth, not the −3 dB bandwidth; for a single pole the difference is 2 dB of SNR.</p>
<p>RF engineers describe a stage's noise differently, by the <b>noise figure</b>: the factor by which the stage degrades the SNR of a signal coming from a source at the reference temperature \(T_0 = 290\) K,</p>
$$F = \frac{\text{SNR}_\text{in}}{\text{SNR}_\text{out}} = 1 + \frac{T_e}{T_0}, \qquad \text{NF} = 10\log_{10}F ,$$
<p>where \(T_e\) is the stage's equivalent input noise temperature. Each stage's own noise is referred back to the input by dividing by the gain before it, which gives the <b>Friis formula</b> for a cascade:</p>
$$F_\text{total} = F_1 + \frac{F_2 - 1}{G_1} + \frac{F_3 - 1}{G_1G_2} + \cdots$$
<p>The first stage dominates if its gain is high, which is why the low-noise amplifier comes first and why losses before it (a cable, a filter) add directly to the noise figure. A photodiode is not a 50 Ω thermal source, so noise figure is an awkward description of a photoreceiver, and datasheets give input-referred current noise instead. Noise figure returns where the photoreceiver feeds an RF chain, as in the Microwave photonics chapter, and in optical amplifiers: an ideal erbium-doped fibre amplifier at high gain has a noise figure of 3 dB, a quantum limit set by spontaneous emission, and practical amplifiers reach 4.5 to 6 dB. Amplified links are therefore described by optical SNR (OSNR, usually in a 0.1 nm reference bandwidth) rather than by receiver noise.</p>

<details class="worked"><summary>Worked problem: a cascade</summary>
<p>A photoreceiver output drives an amplifier with NF 2 dB and gain 20 dB, followed by a mixer with NF 10 dB. What is the noise figure of the amplifier and mixer together?</p>
<p>\(F_1 = 10^{0.2} = 1.585\), \(F_2 = 10\), \(G_1 = 100\). \(F = 1.585 + 9/100 = 1.675\), NF = 2.24 dB. The noisy mixer costs only 0.24 dB because 20 dB of gain precedes it. Swap the order and the cascade's NF is at least 10 dB.</p>
</details>

<h2>From noise to bit error ratio</h2>
<p>For on-off keying, the receiver compares the sampled current with a threshold \(I_\text{th}\). Let the "1" level have mean \(I_1\) and Gaussian noise \(\sigma_1\), and the "0" level \(I_0\) and \(\sigma_0\). The two need not be equal: shot and RIN noise grow with the level, so \(\sigma_1 > \sigma_0\). A "1" is misread if noise pulls it below threshold, with probability \(\tfrac12\text{erfc}\!\left[(I_1 - I_\text{th})/(\sqrt2\sigma_1)\right]\), and similarly for a "0". The threshold that minimizes the total, to an excellent approximation, makes the two arguments equal:</p>
$$\frac{I_1 - I_\text{th}}{\sigma_1} = \frac{I_\text{th} - I_0}{\sigma_0} \equiv Q \quad\Longrightarrow\quad Q = \frac{I_1 - I_0}{\sigma_1 + \sigma_0}, \qquad I_\text{th} = \frac{\sigma_0 I_1 + \sigma_1 I_0}{\sigma_0 + \sigma_1}.$$
<p>With equal error probabilities on both levels,</p>
$$\text{BER} = \tfrac12\,\text{erfc}\!\left(\frac{Q}{\sqrt2}\right).$$
<p>When \(\sigma_1 = \sigma_0 = \sigma\), \(Q = (I_1 - I_0)/2\sigma\), the half eye opening over the rms noise, which is the definition the Signaling and bit errors chapter uses; that chapter also tabulates the BER against Q, extends it to PAM4, and explains why FEC lets links run at Q ≈ 3.5 instead of 7. The optimum threshold sits below the midpoint when the "1" level is noisier, which is why receivers for amplified or RIN-limited links adjust the decision threshold. Q is often quoted in dB as \(20\log_{10}Q\): Q = 7 is 16.9 dB.</p>
<p>One consequence deserves to be stated plainly. In a thermal-limited receiver, \(\sigma\) is fixed and \(I_1 - I_0 = \mathcal{R}\cdot\text{OMA}\), so Q is proportional to optical power. Halving the required Q, from 7 to 3.5, lowers the required optical power by a factor of 2, which is 3 dB optical. The 6 dB of the Signaling and bit errors chapter is electrical SNR; a photodiode is square-law, so electrical dB are twice optical dB.</p>

<details class="worked" open><summary>Worked problem: sensitivity of a thermal-limited receiver</summary>
<p>25.8 Gb/s NRZ. TIA noise 12 pA/√Hz, noise bandwidth 20 GHz, responsivity 0.8 A/W, high extinction ratio. Find the OMA needed for BER 10⁻¹² (Q = 7) and for BER 2×10⁻⁴ (Q = 3.5).</p>
<p>\(\sigma = 12\times10^{-12}\times\sqrt{2\times10^{10}} = 1.70\) µA. For Q = 7: \(I_1 - I_0 = 2Q\sigma = 23.8\) µA, so OMA = 23.8/0.8 = 29.7 µW, which is −15.3 dBm. For Q = 3.5: 14.8 µW, −18.3 dBm.</p>
<p>Check the assumption. At the "1" level of 23.8 µA, shot noise is \(\sqrt{2q\times23.8\ \mu\text{A}\times2\times10^{10}} = 0.39\) µA, a variance 5% of the thermal term: thermal-limited, as assumed. The Photodetectors and fibre coupling chapter does the PAM4 version of this calculation, where the three eyes make the required OMA roughly three times larger.</p>
</details>

<h2>The RIN floor</h2>
<p>Now take the opposite limit, high received power with RIN dominating. Write \(r = \sqrt{\text{RIN}\cdot B_N}\), the rms fractional fluctuation, and assume the noise on each level scales with that level's power. For NRZ with \(I_0 \approx 0\), \(\sigma_1 = rI_1\) and \(\sigma_0 \approx 0\), so</p>
$$Q_\text{max} = \frac{I_1}{rI_1} = \frac{1}{\sqrt{\text{RIN}\cdot B_N}} ,$$
<p>independent of optical power. For PAM4 with levels at 0, ⅓, ⅔ and 1 of the top level, the top eye is the worst: its opening is ⅓, and the noise on its two edges adds, \(\sigma_1 + \sigma_{2/3} = (5/3)\,r\):</p>
$$Q_\text{max,PAM4} = \frac{1/3}{(5/3)\,r} = \frac{1}{5\sqrt{\text{RIN}\cdot B_N}} .$$
<p>PAM4 is five times, 14 dB, less tolerant of RIN than NRZ: the 9.5 dB from the shrunken eye and the rest from the noise growing with the upper levels.</p>

<details class="worked"><summary>Worked problem: does this laser close the eye?</summary>
<p>53 GBd PAM4, receiver noise bandwidth 30 GHz. Compare RIN of −130 and −136 dB/Hz.</p>
<p>−130 dB/Hz: \(\text{RIN}\cdot B_N = 10^{-13}\times3\times10^{10} = 3\times10^{-3}\), \(r = 0.055\). NRZ would have \(Q_\text{max} = 18\), harmless. PAM4: \(Q_\text{max} = 1/(5\times0.055) = 3.65\), a BER floor of about 1.3×10⁻⁴, already at the FEC threshold before any thermal noise, ISI or crosstalk is added. −136 dB/Hz: \(r = 0.027\), \(Q_\text{max} = 7.3\), and the RIN costs only a fraction of a dB. Six dB of laser RIN separates a working PAM4 link from a broken one, which is why PAM4 specifications tightened RIN limits and why RIN appears in every PAM4 transmitter datasheet. Real links with finite extinction ratio and some RIN at the "0" level fare a little worse.</p>
</details>

<h2>Putting the sources together</h2>
<p>Plot the required Q against received power for a real receiver and three regions appear. At low power, thermal noise dominates and Q rises in proportion to power: 1 dB of optical power gives 1 dB of Q, and the BER falls by orders of magnitude per dB. In the middle, shot noise grows in, which matters mostly for APD and coherent receivers. At high power, RIN (and, in practice, residual ISI and crosstalk, which also scale with signal) takes over and the BER flattens into a floor. The Signaling and bit errors chapter treats ISI, crosstalk and jitter as further contributions to the same \(\sigma\), and the SerDes and equalization chapter shows that an equalizer, while removing ISI, also reshapes and usually amplifies the noise PSD, so the noise bandwidth that matters is the one after equalization.</p>

<div class="box num"><b>Numbers to remember</b>\(4kT = 1.66\times10^{-20}\) J at 300 K; 50 Ω gives 18 pA/√Hz and 0.91 nV/√Hz. \(kT = -174\) dBm/Hz. Shot noise \(\sqrt{2qI}\): 5.7 pA/√Hz at 100 µA. Shot equals 15 pA/√Hz of TIA noise at 0.7 mA. EDFA noise figure ≥ 3 dB. Q = 7 ↔ 10⁻¹², Q = 3.5 ↔ 2×10⁻⁴. RIN floor: \(Q_\text{max} = 1/\sqrt{\text{RIN}\,B_N}\) for NRZ, five times lower for PAM4.</div>

<div class="box key"><b>Key idea</b>Noise is a random process described by its PSD; independent sources add in power, and the receiver's noise-equivalent bandwidth turns a density into an rms value. In a photoreceiver, thermal noise is independent of optical power, shot noise grows as \(P\) and RIN as \(P^2\), so the dominant source changes with power and RIN sets a floor that more light cannot lift. The Q factor, half the eye opening over rms noise, maps onto BER through \(\tfrac12\text{erfc}(Q/\sqrt2)\), and in a thermal-limited receiver Q is proportional to optical power.</div>
`,
  quiz: [
    { q: "What is the thermal current-noise density of a 200 Ω resistor at 300 K?", o: ["18.2 pA/√Hz", "4.1 pA/√Hz", "9.1 pA/√Hz", "1.8 nA/√Hz"], a: 2, why: "√(4kT/R) = √(1.66×10⁻²⁰/200) = 9.1 pA/√Hz. It falls as 1/√R, so 200 Ω is half the 50 Ω value of 18.2 pA/√Hz." },
    { q: "A TIA has 20 pA/√Hz of input noise. At what DC photocurrent does the photodiode's shot noise equal the TIA noise?", o: ["125 µA", "1.25 mA", "12.5 mA", "40 µA"], a: 1, why: "2qI = i_TIA² gives I = (20×10⁻¹²)²/(2×1.6×10⁻¹⁹) = 1.25 mA, far more than a PIN data receiver sees near sensitivity. Such receivers are thermal-limited." },
    { q: "A link is limited by laser RIN. Doubling the received optical power changes the Q factor by...", o: ["+3 dB", "+6 dB", "+1.5 dB", "Essentially nothing"], a: 3, why: "RIN noise current scales with power just as the signal does, so Q = 1/√(RIN·B_N) is independent of power. That is the BER floor." },
    { q: "A thermal-limited NRZ receiver meets BER 10⁻¹² (Q = 7). With FEC, the target becomes Q = 3.5. How much less optical power is needed?", o: ["3 dB", "6 dB", "1.5 dB", "12 dB"], a: 0, why: "In a thermal-limited receiver Q ∝ photocurrent ∝ optical power. Halving Q halves the optical power: 3 dB optical, which is 6 dB of electrical SNR." },
    { q: "An amplifier with NF 2 dB and gain 20 dB is followed by a stage with NF 10 dB. The cascade's noise figure is about...", o: ["12 dB", "10 dB", "2.2 dB", "6 dB"], a: 2, why: "Friis: F = 1.585 + (10 − 1)/100 = 1.675, which is 2.24 dB. The first stage's gain suppresses the second stage's noise." },
  ],
});

MODULES.push({
  id: "sig-mod",
  group: "Signals and systems",
  title: "Modulation and coherent detection",
  minutes: 55,
  summary: "A photodiode detects power and throws away the optical phase. This chapter counts the bandwidth and spectral efficiency of baseband formats, builds IQ modulation and QAM from the complex envelope, and then shows how mixing with a local oscillator recovers the full optical field: balanced detection, the 90° hybrid, the shot-noise limit, and the laser linewidth the scheme demands. It ends with where coherent sits against IM-DD, LPO and CPO in data centres.",
  objectives: [
    "Compute the minimum bandwidth and spectral efficiency of PAM and QAM formats, with and without raised-cosine roll-off and polarization multiplexing",
    "Write a passband signal as the real part of a complex envelope, relate QAM constellations to distance and SNR, and convert between EVM, SNR and BER",
    "Derive the beat term of coherent detection, and explain how balanced detection and a 90° hybrid recover I and Q while rejecting LO intensity noise",
    "Show that a shot-noise-limited coherent receiver's SNR equals the detected photons per symbol, and estimate the laser linewidth a format tolerates",
    "Explain why intra-data-centre links use IM-DD, where 400ZR and 800ZR coherent modules are used, and what coherent-lite proposes",
  ],
  body: String.raw`
<h2>The question</h2>
<p>Two 800 Gb/s pluggable modules can look almost identical from the front panel. One, an 800G DR-class module, sends PAM4 on several parallel fibres or wavelengths over 500 m to 2 km and draws roughly 13 to 16 W. The other, an 800ZR module, sends a single wavelength over 80 to 120 km of fibre with amplifiers, fits in a 150 GHz slot of the dense WDM grid, and draws roughly 25 to 30 W. The second encodes 8 bits in every symbol, against PAM4's 2, by using the phase and polarization of the light as well as its intensity. How does a receiver detect phase at 193 THz, what does that cost, and why do short links inside data centres, including the LPO and co-packaged designs of the Co-packaged optics tree, refuse to pay it?</p>

<h2>Baseband formats, bandwidth and spectral efficiency</h2>
<p>The Signaling and bit errors chapter introduced NRZ and PAM4 and their SNR penalty; this section counts the spectrum they use. A real baseband signal at symbol rate \(R_s\) needs a bandwidth of at least the Nyquist frequency \(R_s/2\). Practical pulses use a <b>raised-cosine</b> spectrum with roll-off \(\beta\) (0 to 1), which has no inter-symbol interference at the sampling instants and occupies</p>
$$B_\text{baseband} = \frac{(1+\beta)R_s}{2}.$$
<p>Rectangular NRZ pulses are cruder, with a sinc² spectrum whose first null lies at \(R_s\). The <b>spectral efficiency</b> \(\eta = R_b/B\) in b/s/Hz measures how well a format uses bandwidth. Baseband \(M\)-PAM with Nyquist pulses reaches \(2\log_2M/(1+\beta)\).</p>
<p>Intensity modulation of light is less efficient than these numbers suggest. The detected quantity is power, which is real and non-negative, so the optical field carries the modulation as two mirror-image sidebands on either side of a strong carrier, occupying about \((1+\beta)R_s\) of optical spectrum and using only one of the field's two quadratures and one of its two polarizations. Inside a data centre this waste is irrelevant: fibre is cheap, wavelengths sit 20 nm (about 3.5 THz) apart on the CWDM grid, and spectral efficiency measured against the fibre's bandwidth is well under 0.1 b/s/Hz. It becomes decisive on the long, expensive, amplified fibres between data centres, where the usable spectrum of one amplifier band is about 4.8 THz and every hertz is rented.</p>

<h2>IQ modulation and the complex envelope</h2>
<p>Any narrowband passband signal at carrier frequency \(f_c\) can be written with two independent real baseband signals \(I(t)\) and \(Q(t)\):</p>
$$s(t) = I(t)\cos 2\pi f_ct - Q(t)\sin 2\pi f_ct = \operatorname{Re}\!\left\{A(t)\,e^{j2\pi f_ct}\right\}, \qquad A = I + jQ .$$
<p>The complex number \(A(t)\) is the <b>complex envelope</b>. Cosine and sine at the same frequency are orthogonal over many cycles, so \(I\) and \(Q\) occupy the same band without interfering, and the passband signal occupies \((1+\beta)R_s\) centred on \(f_c\) while carrying two real symbol streams. Measured against occupied passband bandwidth, an IQ format with \(\log_2M\) bits per complex symbol reaches \(\log_2M/(1+\beta)\) b/s/Hz per polarization. Light has two orthogonal polarizations, and <b>dual-polarization</b> (DP) formats use both, doubling the rate again.</p>
<p>For light, \(A(t)\) is the slowly varying envelope of the optical field, \(E = \operatorname{Re}\{A(t)e^{j2\pi f_ct}\}\) with \(f_c \approx 193\) THz at 1550 nm. The transmitter imposes \(I\) and \(Q\) with an <b>IQ modulator</b>: two Mach–Zehnder modulators biased at null, each producing a real field proportional to its drive, combined with a 90° optical phase shift between them. The Optical modulators chapter describes the device. Each Mach–Zehnder is driven from a DAC, which is where the Sampling and data conversion chapter's DAC resolution and bandwidth enter.</p>

<h2>QAM and the constellation diagram</h2>
<p>A <b>constellation diagram</b> plots the allowed values of \(A\) in the complex plane. Choosing \(I\) and \(Q\) each from \(\sqrt M\) equally spaced levels gives square <b>M-QAM</b>: QPSK (4-QAM, 2 bits per symbol), 16-QAM (4 bits), 64-QAM (6 bits). Each quadrature of 16-QAM is a PAM4 signal. At the receiver, every received symbol is a point; noise turns each ideal point into a cloud, and the detector picks the nearest ideal point.</p>
<figure>
<svg viewBox="0 0 720 260">
  <line x1="40" y1="130" x2="300" y2="130" stroke="#8a8a8a"/>
  <line x1="170" y1="20" x2="170" y2="240" stroke="#8a8a8a"/>
  <text x="288" y="148" class="m" font-size="12">I</text><text x="178" y="30" class="m" font-size="12">Q</text>
  <circle cx="120" cy="80" r="9" fill="#76b900" opacity="0.35"/><circle cx="220" cy="80" r="9" fill="#76b900" opacity="0.35"/>
  <circle cx="120" cy="180" r="9" fill="#76b900" opacity="0.35"/><circle cx="220" cy="180" r="9" fill="#76b900" opacity="0.35"/>
  <circle cx="120" cy="80" r="3" fill="#76b900"/><circle cx="220" cy="80" r="3" fill="#76b900"/>
  <circle cx="120" cy="180" r="3" fill="#76b900"/><circle cx="220" cy="180" r="3" fill="#76b900"/>
  <text x="120" y="230" font-size="13">QPSK: 2 bits/symbol</text>
  <line x1="410" y1="130" x2="690" y2="130" stroke="#8a8a8a"/>
  <line x1="550" y1="20" x2="550" y2="240" stroke="#8a8a8a"/>
  <text x="678" y="148" class="m" font-size="12">I</text><text x="558" y="30" class="m" font-size="12">Q</text>
  <g fill="#9b7bff">
  <circle cx="460" cy="40" r="3"/><circle cx="520" cy="40" r="3"/><circle cx="580" cy="40" r="3"/><circle cx="640" cy="40" r="3"/>
  <circle cx="460" cy="100" r="3"/><circle cx="520" cy="100" r="3"/><circle cx="580" cy="100" r="3"/><circle cx="640" cy="100" r="3"/>
  <circle cx="460" cy="160" r="3"/><circle cx="520" cy="160" r="3"/><circle cx="580" cy="160" r="3"/><circle cx="640" cy="160" r="3"/>
  <circle cx="460" cy="220" r="3"/><circle cx="520" cy="220" r="3"/><circle cx="580" cy="220" r="3"/><circle cx="640" cy="220" r="3"/>
  </g>
  <line x1="580" y1="100" x2="640" y2="40" stroke="#f5a524" stroke-width="2"/>
  <line x1="550" y1="130" x2="640" y2="40" stroke="#2fd5b4" stroke-dasharray="4 3"/>
  <text x="600" y="62" font-size="11" fill="#f5a524">error e</text>
  <text x="470" y="252" font-size="13">16-QAM: 4 bits/symbol</text>
</svg>
<figcaption>Constellations at the same average power. 16-QAM packs twice the bits per symbol but its points are much closer together. The error vector (orange) runs from the ideal point to the received point; EVM compares its rms length with the rms signal amplitude (dashed).</figcaption>
</figure>
<p>What matters for errors is the spacing \(d\) between neighbouring points at a given average symbol energy \(E_s\). For square M-QAM with levels \(\pm d/2, \pm 3d/2, \dots\) on each axis, the average energy is \(E_s = (M-1)d^2/6\), so</p>
$$d = \sqrt{\frac{6E_s}{M-1}} .$$
<p>QPSK has \(d^2 = 2E_s\), 16-QAM \(0.4E_s\), 64-QAM \(0.095E_s\). At equal SNR, 16-QAM's points are 7.0 dB closer (in \(d^2\)) than QPSK's and 64-QAM's 13.2 dB closer: each doubling of bits per symbol costs roughly 6 dB of SNR once \(M\) is large, the same arithmetic as the PAM penalty in the Signaling and bit errors chapter.</p>
<p>With Gaussian noise of variance \(N_0/2\) per quadrature and SNR \(= E_s/N_0\) (the SNR in a bandwidth equal to the symbol rate), the Q factor per quadrature is half the spacing over the noise, \(Q = \sqrt{3\,\text{SNR}/(M-1)}\). For QPSK this is simply \(Q = \sqrt{\text{SNR}}\) and \(\text{BER} = \tfrac12\text{erfc}(Q/\sqrt2)\), the NRZ formula of the Noise chapter applied to each quadrature. For 16-QAM each quadrature is PAM4: its symbol error ratio is the \(\tfrac34\text{erfc}(Q/\sqrt2)\) of the Signaling and bit errors chapter, and with Gray coding each symbol error flips one of the two bits on that axis, so</p>
$$\text{BER}_\text{16-QAM} \approx \tfrac38\,\text{erfc}\!\left(\frac{Q}{\sqrt2}\right), \qquad Q = \sqrt{\frac{\text{SNR}}{5}} .$$
<table>
<tr><th>Format</th><th class="r">bits/symbol</th><th class="r">SNR for BER 10⁻³</th><th class="r">SNR for BER 1.25×10⁻²</th></tr>
<tr><td>QPSK</td><td class="r">2</td><td class="r">9.8 dB</td><td class="r">7.0 dB</td></tr>
<tr><td>16-QAM</td><td class="r">4</td><td class="r">16.5 dB</td><td class="r">13.5 dB</td></tr>
<tr><td>64-QAM</td><td class="r">6</td><td class="r">22.5 dB</td><td class="r">19.4 dB</td></tr>
</table>
<p>The right-hand column matters because coherent links use strong soft-decision FEC: 400ZR's concatenated FEC corrects a pre-FEC BER of about 1.25×10⁻², and stronger FEC in long-haul products tolerates 2 to 4×10⁻². Real transceivers need 1.5 to 3 dB more SNR than the table for implementation penalties. The Shannon capacity per complex symbol, \(\log_2(1+\text{SNR})\), is 4.5 bits at 13.5 dB; 16-QAM carrying about 3.5 net bits after FEC overhead would need only about 10 dB at the Shannon limit, a gap of roughly 3 dB that probabilistic constellation shaping and stronger FEC in long-haul products narrow.</p>

<h3>Error vector magnitude</h3>
<p>Instruments summarize a constellation by the <b>error vector magnitude</b>, the rms distance from each received point to the nearest ideal point, normalized to the rms amplitude of the ideal constellation:</p>
$$\text{EVM}_\text{rms} = \sqrt{\frac{\langle|A_\text{rx} - A_\text{ideal}|^2\rangle}{\langle|A_\text{ideal}|^2\rangle}}, \qquad \text{SNR} \approx \frac{1}{\text{EVM}_\text{rms}^2}.$$
<p>The second relation holds when the errors are Gaussian and decisions are mostly correct. EVM of 10% corresponds to 20 dB SNR; 16-QAM at the 13.5 dB of the table has an EVM of 21%. Some standards normalize to the peak rather than the average constellation power; for 16-QAM the peak-to-average ratio is 1.8, so the peak-normalized EVM is smaller by a factor 1.34. Always check which is quoted. EVM lumps together noise, residual ISI, IQ imbalance and phase noise, which is its convenience and its limitation: the shape of the cloud (round for noise, arc-shaped for phase noise, skewed for IQ imbalance) diagnoses which.</p>

<h2>Direct detection throws away the phase</h2>
<p>A photodiode delivers \(i = \mathcal{R}P \propto |A|^2\). Every 16-QAM point on the same ring gives the same current; QPSK, all of whose points have equal magnitude, gives a constant current carrying no information at all. Direct detection is limited to the magnitude, which is why IM-DD formats are PAM. The Linear systems and convolution chapter noted that the photodiode is quadratic in the field; coherent detection makes that quadratic term useful.</p>

<h2>Mixing with a local oscillator</h2>
<p>Add to the signal a strong continuous-wave field from a second laser, the <b>local oscillator</b> (LO), at frequency \(f_\text{LO}\) and power \(P_\text{LO}\), co-polarized with the signal. The detector sees</p>
$$P = |E_s + E_\text{LO}|^2 = P_s + P_\text{LO} + 2\sqrt{P_sP_\text{LO}}\cos\!\left(2\pi f_\text{IF}t + \phi_s - \phi_\text{LO}\right), \qquad f_\text{IF} = f_s - f_\text{LO}.$$
<p>The third term, the <b>beat</b>, is linear in the signal field and carries both its amplitude \(\sqrt{P_s}\) and its phase \(\phi_s\). The square law, which is nonlinear, has turned the optical field into an electrical signal that is linear in that field: the detector acts as a mixer, multiplying the signal by the LO, and the multiplication shifts the spectrum down from 193 THz to \(f_\text{IF}\), exactly as the Fourier analysis and bandwidth chapter said multiplication must. The beat is also amplified by \(\sqrt{P_\text{LO}}\): with a 10 mW LO and a 1 µW signal, the beat amplitude is \(2\sqrt{10^{-2}\times10^{-6}} = 200\) µW, against 1 µW for direct detection.</p>
<p>The choice of \(f_\text{IF}\) names the scheme. <b>Heterodyne</b> detection puts \(f_\text{IF}\) above the signal bandwidth and needs electronics twice as fast. <b>Homodyne</b> locks the LO to the signal's frequency and phase with an optical phase-locked loop, which is hard at these speeds. Modern systems use <b>intradyne</b> detection: a free-running LO within a few GHz of the signal, with the remaining frequency offset and phase drift removed digitally.</p>

<h2>Balanced detection</h2>
<p>Combine signal and LO in a 50/50 coupler, whose two outputs are \((E_s + E_\text{LO})/\sqrt2\) and \((E_s - E_\text{LO})/\sqrt2\), and detect each with a photodiode. Subtracting the two currents gives</p>
$$i_+ - i_- = 2\mathcal{R}\sqrt{P_sP_\text{LO}}\cos(2\pi f_\text{IF}t + \Delta\phi).$$
<p>The terms \(P_s\) and \(P_\text{LO}\) appear equally in both outputs and cancel. That removes the large DC current from the LO, the signal-signal term \(|E_s|^2\) (which would otherwise appear as interference), and above all the LO's intensity noise, which is common to both photodiodes. The beat terms have opposite signs and add. The cancellation is only as good as the match between the two paths, expressed as a <b>common-mode rejection ratio</b> (CMRR), typically 20 to 30 dB in integrated receivers.</p>

<details class="worked"><summary>Worked problem: why the LO needs balanced detection</summary>
<p>A 10 dBm LO with RIN −145 dB/Hz is detected at 0.8 A/W. Compare its RIN and shot-noise current densities, single-ended and with 20 dB CMRR.</p>
<p>\(I_\text{LO} = 8\) mA. RIN density: \(\sqrt{10^{-14.5}}\times8\ \text{mA} = 450\) pA/√Hz. Shot density: \(\sqrt{2q\times8\ \text{mA}} = 51\) pA/√Hz. Single-ended, the LO's RIN exceeds its shot noise by 19 dB and would swamp the receiver. With 20 dB CMRR the RIN current falls tenfold to 45 pA/√Hz, comparable with the shot noise, which does not cancel because the shot noise in the two photodiodes is independent. Balanced detection is what makes a strong LO usable.</p>
</details>

<h2>The 90° hybrid and the full receiver</h2>
<p>A single balanced pair measures \(\cos\Delta\phi\), one quadrature. To get both, an optical <b>90° hybrid</b> mixes the signal with four copies of the LO shifted by 0°, 180°, 90° and 270°. The 0/180 pair feeds one balanced detector and gives \(I \propto \operatorname{Re}\{A\,e^{-j\phi_\text{LO}}\}\); the 90/270 pair gives \(Q \propto \operatorname{Im}\{A\,e^{-j\phi_\text{LO}}\}\). In silicon photonics the hybrid is usually a 2×4 or 4×4 multimode interference coupler or a network of 2×2 couplers and a phase shifter, a few hundred micrometres long.</p>
<figure>
<svg viewBox="0 0 720 230">
  <rect x="20" y="40" width="80" height="34" rx="5" fill="none" stroke="#76b900" stroke-width="2"/><text x="34" y="62" font-size="12">signal</text>
  <rect x="20" y="150" width="80" height="34" rx="5" fill="none" stroke="#f5a524" stroke-width="2"/><text x="30" y="172" font-size="12">LO laser</text>
  <rect x="160" y="30" width="80" height="50" rx="5" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="178" y="60" font-size="12">PBS</text>
  <rect x="160" y="140" width="80" height="50" rx="5" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="172" y="170" font-size="12">splitter</text>
  <rect x="300" y="20" width="110" height="80" rx="5" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="312" y="55" font-size="12">90° hybrid</text><text x="330" y="75" class="m" font-size="11">X pol.</text>
  <rect x="300" y="130" width="110" height="80" rx="5" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="312" y="165" font-size="12">90° hybrid</text><text x="330" y="185" class="m" font-size="11">Y pol.</text>
  <line x1="100" y1="57" x2="160" y2="55" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="100" y1="167" x2="160" y2="165" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="240" y1="45" x2="300" y2="40" stroke="#8a8a8a" stroke-width="2"/><line x1="240" y1="65" x2="300" y2="150" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="240" y1="155" x2="300" y2="80" stroke="#8a8a8a" stroke-width="2"/><line x1="240" y1="175" x2="300" y2="190" stroke="#8a8a8a" stroke-width="2"/>
  <rect x="450" y="25" width="80" height="30" rx="4" fill="none" stroke="#8a8a8a"/><text x="458" y="45" font-size="11">balanced PD</text>
  <rect x="450" y="65" width="80" height="30" rx="4" fill="none" stroke="#8a8a8a"/><text x="458" y="85" font-size="11">balanced PD</text>
  <rect x="450" y="135" width="80" height="30" rx="4" fill="none" stroke="#8a8a8a"/><text x="458" y="155" font-size="11">balanced PD</text>
  <rect x="450" y="175" width="80" height="30" rx="4" fill="none" stroke="#8a8a8a"/><text x="458" y="195" font-size="11">balanced PD</text>
  <line x1="410" y1="40" x2="450" y2="40" stroke="#8a8a8a"/><line x1="410" y1="80" x2="450" y2="80" stroke="#8a8a8a"/>
  <line x1="410" y1="150" x2="450" y2="150" stroke="#8a8a8a"/><line x1="410" y1="190" x2="450" y2="190" stroke="#8a8a8a"/>
  <text x="540" y="45" font-size="12">I_X</text><text x="540" y="85" font-size="12">Q_X</text><text x="540" y="155" font-size="12">I_Y</text><text x="540" y="195" font-size="12">Q_Y</text>
  <rect x="590" y="25" width="110" height="180" rx="6" fill="none" stroke="#76b900" stroke-width="2"/>
  <text x="602" y="100" font-size="12">TIAs, 4 ADCs</text><text x="602" y="120" font-size="12">and DSP</text>
</svg>
<figcaption>A polarization-diversity intradyne receiver. Eight photodiodes in four balanced pairs produce the four real signals I and Q for each polarization, which the DSP processes as two complex streams.</figcaption>
</figure>
<p>The received signal's polarization drifts randomly in fibre, so the receiver splits it into two fixed polarizations with a polarization beam splitter and uses two hybrids. Its four outputs, \(I_X, Q_X, I_Y, Q_Y\), are the four ADC lanes that opened the Sampling and data conversion chapter. Because the receiver now has the complete field, linear impairments become linear filters that DSP can invert. The DSP compensates chromatic dispersion (an all-pass filter on the field, as the Linear systems and convolution chapter described), unscrambles polarization rotation with a 2×2 adaptive equalizer, corrects the frequency offset between signal and LO, and recovers the carrier phase symbol by symbol. Compensating 100 km of fibre dispersion, which would destroy any IM-DD signal at these rates, is routine.</p>

<h2>The shot-noise limit</h2>
<p>With a strong LO, the dominant noise is the shot noise of the LO's own photocurrent, \(2q\mathcal{R}P_\text{LO}\) per hertz across the receiver's photodiodes. Both signal power and noise are proportional to \(P_\text{LO}\), so \(P_\text{LO}\) cancels from the SNR. Carrying the factors through the hybrid (each quadrature receives half of the signal and half of the LO) and taking each quadrature's noise bandwidth as the Nyquist value \(R_s/2\) gives, per polarization,</p>
$$\text{SNR} = \frac{\mathcal{R}P_s}{qR_s} = \frac{\eta P_s}{h\nu R_s} = \eta\times(\text{photons per symbol}).$$
<p>A shot-noise-limited coherent receiver's SNR is simply the number of detected signal photons per symbol. The LO has to be strong enough that its shot noise beats the TIA noise: from the Noise chapter, 15 pA/√Hz needs about 0.7 mA of LO current per balanced pair, so LO powers near +10 dBm are typical.</p>

<details class="worked" open><summary>Worked problem: coherent against direct detection</summary>
<p>A single-polarization 16-QAM signal at 60 GBd must reach the 13.5 dB SNR of the FEC threshold. What signal power does an ideal receiver need at 1550 nm, and how does that compare with an IM-DD receiver?</p>
<p>13.5 dB is 22.4 photons per symbol. \(h\nu = 1.28\times10^{-19}\) J, so \(P_s = 22.4\times1.28\times10^{-19}\times6\times10^{10} = 1.7\times10^{-7}\) W, −37.6 dBm. Dual polarization at the same symbol rate doubles the power, −34.6 dBm, for about 480 Gb/s of raw line rate. Practical receivers sit 10 dB or more above the ideal because of TIA noise, LO RIN, hybrid loss and DSP penalties. Against the −15 to −18 dBm sensitivity of the thermal-limited NRZ receiver in the Noise chapter, which carries far fewer bits per symbol, the coherent receiver still wins by well over 10 dB. In practice ZR links put amplifiers in the line and are limited by OSNR rather than receiver sensitivity, but the advantage explains why coherent detection reaches where IM-DD cannot.</p>
</details>

<h2>Phase noise and laser linewidth</h2>
<p>A laser's phase is not fixed; spontaneous emission kicks it randomly, and the phase performs a random walk (a Wiener process). Its variance grows linearly with time, \(\langle\Delta\phi^2(\tau)\rangle = 2\pi\Delta\nu\,\tau\), where \(\Delta\nu\) is the full width at half maximum of the laser's Lorentzian line. The intradyne receiver sees the phase difference between signal laser and LO, so the relevant linewidth is the sum \(\Delta\nu_s + \Delta\nu_\text{LO}\). Phase noise rotates the whole constellation, smearing each cloud along an arc.</p>
<p>The DSP tracks the phase by averaging over a block of tens of symbols, so what matters is how far the phase walks during the averaging window, which depends on the dimensionless product \(\Delta\nu\,T_s\) of summed linewidth and symbol period. Rules of thumb for about 1 dB of penalty with good carrier recovery: \(\Delta\nu T_s \lesssim 10^{-4}\) to a few ×10⁻⁴ for QPSK, about 10⁻⁴ for 16-QAM, and a few ×10⁻⁵ for 64-QAM, whose points are closer in angle. At 60 GBd, \(10^{-4}\) allows 6 MHz of summed linewidth; at 120 GBd, 12 MHz. Higher baud rates are more tolerant because the phase moves less per symbol.</p>
<table>
<tr><th>Laser</th><th class="r">Typical linewidth</th><th>Use</th></tr>
<tr><td>DFB laser</td><td class="r">1–10 MHz</td><td>IM-DD; marginal for high-order QAM</td></tr>
<tr><td>Tunable external-cavity or ITLA</td><td class="r">~100 kHz to a few hundred kHz</td><td>Coherent transmitters and LOs</td></tr>
<tr><td>Fibre or high-coherence lasers</td><td class="r">Hz to kHz</td><td>Sensing, metrology</td></tr>
</table>
<p>Coherent products use lasers far narrower than the rule of thumb requires. The margin pays for cycle slips (the carrier recovery jumping by a quarter turn), for the interaction of LO phase noise with electronic dispersion compensation over long fibre, and for frequency noise with a 1/f component that a Lorentzian model misses. The tunable narrow-linewidth laser is one of the most expensive parts of a coherent module. IM-DD links are almost indifferent to linewidth, except through dispersion, which converts phase and frequency noise into intensity noise.</p>

<details class="worked"><summary>Worked problem: how far does the phase walk?</summary>
<p>Two DFB lasers of 2 MHz each are used for 16-QAM at 60 GBd. Carrier recovery averages over 50 symbols. Estimate the phase wander.</p>
<p>\(\Delta\nu T_s = 4\times10^6/6\times10^{10} = 6.7\times10^{-5}\). Per symbol, \(\sigma_\phi = \sqrt{2\pi\times6.7\times10^{-5}} = 20\) mrad, 1.2°. Over 50 symbols the walk grows as \(\sqrt{50}\), to about 8°. The two points of 16-QAM's outer ring nearest to each other in angle, at 18.4° and 45°, are 26.6° apart, so a decision boundary is about 13° away: 8° of wander at the edges of the averaging window is a serious penalty. With 100 kHz lasers the per-symbol figure falls by a factor of \(\sqrt{20}\), to 0.26°, and the problem disappears.</p>
</details>

<h2>Coherent and IM-DD in data centres</h2>
<p>Coherent detection buys sensitivity, spectral efficiency and complete electronic compensation of linear impairments. It costs a narrow-linewidth tunable laser (and the LO, often the same laser split in two), an IQ modulator for each polarization, eight photodiodes, four ADCs and four DACs running above 100 GS/s for 800G, and a DSP doing dispersion compensation, adaptive equalization and carrier recovery. Inside a data centre, reaches are under 2 km, the O-band keeps dispersion small (the Linear systems and convolution chapter), and fibre is plentiful, so none of coherent detection's benefits is needed and all of its costs remain.</p>
<table>
<tr><th>Interface</th><th>Format</th><th class="r">Reach</th><th class="r">Module power</th><th class="r">Energy</th></tr>
<tr><td>800G DR/FR-class, DSP</td><td>PAM4, 100–200G per lane</td><td class="r">0.5–2 km</td><td class="r">~13–16 W</td><td class="r">~16–20 pJ/b</td></tr>
<tr><td>800G LPO</td><td>PAM4, no module DSP</td><td class="r">≤ 0.5–2 km</td><td class="r">~6–8 W</td><td class="r">~7–10 pJ/b</td></tr>
<tr><td>CPO engine</td><td>PAM4 or NRZ</td><td class="r">≤ 0.5–2 km</td><td class="r">—</td><td class="r">~4–6 pJ/b</td></tr>
<tr><td>400ZR</td><td>DP-16QAM, ~60 GBd</td><td class="r">80–120 km</td><td class="r">~15–20 W</td><td class="r">~40–50 pJ/b</td></tr>
<tr><td>800ZR</td><td>DP-16QAM, ~118 GBd</td><td class="r">80–120 km</td><td class="r">~25–30 W</td><td class="r">~30–37 pJ/b</td></tr>
</table>
<p>The figures are representative of 2025–2026 products and vary by vendor; the System trade-offs chapter gives the power breakdown for the IM-DD rows. The direction is the point. LPO removes the DSP from the module and CPO shortens the electrical channel so that the host SerDes can be lighter, both moves toward less signal processing near the optics. Coherent moves the other way, putting more processing into every link. A coherent link therefore cannot simply be made "linear" in the LPO sense: carrier recovery and polarization demultiplexing are not optional, although analog coherent receivers that do them with optical or analog-electronic loops are a research and early-product topic.</p>
<p>The boundary is set by fibre scarcity and reach. For data-centre interconnect over tens of km, where fibre pairs are leased and amplified, DWDM coherent pluggables such as 400ZR and 800ZR plug straight into routers and switches, and 800ZR's DP-16QAM at about 118 GBd places 800 Gb/s in 150 GHz, about 5.3 b/s/Hz net. Between 2 and roughly 40 km, on campuses and in metro access, the two approaches compete. <b>Coherent-lite</b> designs for this middle ground drop what the shorter reach does not need: O-band operation with little dispersion to compensate, a simpler DSP, fixed rather than tunable wavelengths, relaxed linewidth, and in some proposals a <b>self-homodyne</b> scheme that sends an unmodulated copy of the transmit laser alongside the signal as the LO, so that the laser's phase noise cancels and an ordinary DFB will do. Single-wavelength 800G interfaces for about 10 to 40 km, worked on in OIF and in IEEE 802.3dj, are where coherent and IM-DD meet most directly. Whether coherent-lite moves inside the data centre depends on how far IM-DD can scale: at 400G per lane, PAM4 needs over 200 GBd and the bandwidth, equalization and RIN penalties of the Noise chapter grow, which is the opening coherent-lite proponents point to.</p>

<div class="box num"><b>Numbers to remember</b>Minimum baseband bandwidth \(R_s/2\); passband IQ occupies \((1+\beta)R_s\). 16-QAM needs 7 dB more SNR than QPSK; about 13.5 dB SNR at BER 1.25×10⁻². EVM 10% ≈ 20 dB SNR. Shot-noise-limited coherent SNR = photons per symbol; \(h\nu = 1.28\times10^{-19}\) J at 1550 nm. Linewidth tolerance \(\Delta\nu T_s \approx 10^{-4}\) for 16-QAM. 800ZR: DP-16QAM, ~118 GBd, 150 GHz, ~25–30 W.</div>

<div class="box key"><b>Key idea</b>An IQ signal is the real part of a complex envelope, and QAM uses both quadratures and both polarizations to carry several bits per symbol at the cost of closer constellation points. Direct detection measures only \(|A|^2\); mixing with a strong local oscillator makes the photocurrent linear in the field, and balanced detection plus a 90° hybrid recovers I and Q while cancelling LO intensity noise. The price is a narrow-linewidth laser and heavy DSP, which long, fibre-scarce links pay gladly and short data-centre links, driven toward LPO and CPO, do not.</div>
`,
  quiz: [
    { q: "A DP-16QAM signal runs at 60 GBd. What is the raw line rate?", o: ["240 Gb/s", "120 Gb/s", "480 Gb/s", "960 Gb/s"], a: 2, why: "16-QAM carries 4 bits per symbol per polarization; two polarizations give 8 bits per symbol, and 8 × 60 GBd = 480 Gb/s." },
    { q: "At equal average power, how much closer (in d²) are adjacent 16-QAM points than QPSK points?", o: ["3 dB", "7 dB", "6 dB", "9.5 dB"], a: 1, why: "d² = 6E_s/(M−1): 2E_s for QPSK, 0.4E_s for 16-QAM. The ratio 5 is 7.0 dB." },
    { q: "In a balanced coherent receiver, which term is NOT cancelled by subtracting the two photocurrents?", o: ["LO intensity noise", "The DC LO photocurrent", "The signal-LO beat term", "The signal-signal term |E_s|²"], a: 2, why: "The beat appears with opposite signs at the two coupler outputs, so subtraction doubles it while the common-mode terms cancel." },
    { q: "A shot-noise-limited coherent receiver (η = 1) measures SNR = 20 dB on a 50 GBd single-polarization signal at 1550 nm. The signal power is about...", o: ["−42 dBm", "−22 dBm", "−52 dBm", "−32 dBm"], a: 3, why: "SNR = photons per symbol = 100. P = 100 × 1.28×10⁻¹⁹ J × 5×10¹⁰ /s = 6.4×10⁻⁷ W, about −32 dBm." },
    { q: "Doubling the symbol rate of a coherent link with the same lasers changes the linewidth tolerance problem how?", o: ["It gets easier, because Δν·T_s halves", "It gets twice as hard", "No change", "It gets four times harder"], a: 0, why: "The phase walks less in a shorter symbol, so Δν·T_s halves and the same lasers become more acceptable." },
  ],
});
