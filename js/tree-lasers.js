// Lasers and photonic integrated circuits tree: las-rate, las-single, las-pic.
// Follows the "lasers" chapter (Light sources) in content-3.js.

MODULES.push({
  id: "las-rate",
  group: "Lasers and photonic integrated circuits",
  title: "Rate equations and laser dynamics",
  minutes: 50,
  summary: "Two coupled rate equations, one for carriers and one for photons, explain almost everything a semiconductor laser does: the threshold, the slope of the light-current curve, how fast the laser can be modulated, why the output frequency chirps, where intensity noise comes from and why a laser switched on from zero current is late. This chapter derives each result and applies it to directly modulated lasers at 25 to 100 Gb/s.",
  objectives: [
    "Write the carrier and photon rate equations and derive the threshold current and the above-threshold light-current slope",
    "Derive the small-signal modulation response, the relaxation oscillation frequency and its damping, and use the K-factor to bound the bandwidth",
    "Explain the linewidth enhancement factor and compute transient chirp and its dispersion penalty",
    "Estimate RIN-limited SNR and the large-signal turn-on delay, and explain why directly modulated lasers are biased above threshold",
    "Relate these limits to the bandwidths of production DMLs for 25, 50 and 100 Gb/s per lane",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A 100 Gb/s PAM4 lane runs at 53.125 GBd. If you want to send it with a directly modulated laser (DML), simply by varying the drive current, the laser's optical output must follow a current waveform whose symbols last 18.8 ps. A semiconductor laser is not a resistor: inside the laser, electrons are injected into a reservoir, the reservoir feeds gain, the gain builds photons, and the photons drain the reservoir. The two populations trade energy back and forth, and that exchange rings at a characteristic frequency. How high can that frequency be pushed, what limits it, and what does the laser do to the optical frequency and the noise while it is being modulated? The Light sources chapter introduced the laser as a component; this chapter treats it as a dynamical system.</p>

<h2>Two reservoirs</h2>
<p>Describe the laser by two numbers: the carrier density \(N\) in the active region (electrons per cm³, equal to the hole density) and the photon density \(N_p\) in the lasing mode. Current \(I\) fills the carrier reservoir with internal efficiency \(\eta_i\) (the fraction of injected carriers that reach the active layer). Carriers leave by spontaneous emission, non-radiative recombination and stimulated emission. Photons are created by stimulated emission and lost through the mirrors and internal absorption.</p>
$$\frac{dN}{dt} = \frac{\eta_i I}{qV} - \frac{N}{\tau_n} - v_g\, g(N)\, N_p$$
$$\frac{dN_p}{dt} = \Gamma v_g\, g(N)\, N_p - \frac{N_p}{\tau_p} + \Gamma\beta_{sp} R_{sp}$$
<p>Here \(V\) is the active volume, \(\tau_n\) the carrier lifetime (0.5–2 ns in InP quantum wells near threshold, set by \(A N + B N^2 + C N^3\) recombination), \(v_g = c/n_g\) the group velocity, \(\Gamma\) the confinement factor (the fraction of the mode overlapping the gain medium, 0.03–0.1 for a multi-quantum-well stack), \(\tau_p\) the photon lifetime and \(\beta_{sp}R_{sp}\) the tiny fraction of spontaneous emission that falls into the lasing mode. The gain is close to linear over the operating range,</p>
$$g(N, N_p) = \frac{a\,(N - N_{tr})}{1 + \varepsilon N_p},$$
<p>with differential gain \(a = dg/dN\) (about \(5\times10^{-16}\) to \(1.5\times10^{-15}\) cm² for strained InGaAsP or AlGaInAs wells), transparency density \(N_{tr}\) (around \(1\text{–}2\times10^{18}\) cm\(^{-3}\)) and a gain compression coefficient \(\varepsilon\) (about \(10^{-17}\) cm³) that accounts for spectral hole burning and carrier heating at high photon density.</p>

<figure>
<svg viewBox="0 0 720 180">
  <g font-size="13">
    <rect x="40" y="60" width="130" height="56" rx="6" fill="none" stroke="#f5a524" stroke-width="2"/><text x="66" y="84">current I</text><text x="66" y="102" class="m" font-size="12">ηᵢ I / qV</text>
    <rect x="270" y="50" width="150" height="76" rx="6" fill="#9b7bff" opacity="0.25"/><text x="290" y="84">carriers N</text><text x="290" y="104" class="m" font-size="12">lifetime τₙ</text>
    <rect x="520" y="50" width="150" height="76" rx="6" fill="#76b900" opacity="0.3"/><text x="540" y="84">photons Nₚ</text><text x="540" y="104" class="m" font-size="12">lifetime τₚ</text>
  </g>
  <g stroke="#8a8a8a" stroke-width="2" fill="none">
    <path d="M170 88 H270"/><path d="M420 78 H520"/><path d="M345 126 V160"/><path d="M595 126 V160"/>
    <path d="M520 100 Q470 120 420 100" stroke-dasharray="4 3"/>
  </g>
  <g font-size="12" class="m">
    <text x="425" y="70">stimulated emission vg g Nₚ</text>
    <text x="430" y="135">gain depends on N</text>
    <text x="355" y="172">spontaneous, non-radiative</text>
    <text x="605" y="172">mirror and internal loss</text>
  </g>
</svg>
<figcaption>The rate equations as two coupled reservoirs. Stimulated emission moves energy from carriers to photons at a rate that depends on both populations, and that coupling produces the relaxation oscillation.</figcaption>
</figure>

<h2>Threshold and the light-current curve</h2>
<p>In steady state above threshold, the photon equation with spontaneous emission neglected gives \(\Gamma v_g g = 1/\tau_p\): modal gain equals total loss. Writing the loss as internal loss \(\alpha_i\) plus mirror loss \(\alpha_m\),</p>
$$\Gamma g_{th} = \alpha_i + \alpha_m, \qquad \alpha_m = \frac{1}{2L}\ln\frac{1}{R_1 R_2}, \qquad \frac{1}{\tau_p} = v_g(\alpha_i + \alpha_m).$$
<p>Because the gain is pinned at \(g_{th}\), the carrier density is pinned too, at \(N_{th}\). Every additional carrier injected above threshold is converted into a photon. Setting \(dN/dt = 0\) at threshold, where stimulated emission is still negligible, gives the threshold current,</p>
$$I_{th} = \frac{qV N_{th}}{\eta_i\, \tau_n(N_{th})}.$$
<p>Above threshold the carrier equation reads \(\eta_i (I - I_{th})/qV = v_g g_{th} N_p\), and the fraction of the generated photons that escape through the mirrors is \(\alpha_m/(\alpha_i+\alpha_m)\). The output power (both facets together) is therefore linear in current,</p>
$$P = \eta_d\,\frac{h\nu}{q}\,(I - I_{th}), \qquad \eta_d = \eta_i\,\frac{\alpha_m}{\alpha_i + \alpha_m}.$$
<p>The differential efficiency \(\eta_d\) is the slope in photons per electron; multiplied by \(h\nu/q\) (0.95 V at 1310 nm, 0.80 V at 1550 nm) it becomes the slope efficiency in W/A.</p>

<details class="worked" open><summary>Worked problem: a cleaved Fabry-Perot laser</summary>
<p>A 300 µm InP ridge laser at 1310 nm has cleaved facets (\(R = 0.32\) each), \(\alpha_i = 10\) cm\(^{-1}\), \(\eta_i = 0.8\) and \(n_g = 3.6\). Find the mirror loss, photon lifetime and slope efficiency per facet.</p>
<p>Mirror loss: \(\alpha_m = \ln(1/0.1024)/(2 \times 0.03\ \text{cm}) = 2.28/0.06 = 38\) cm\(^{-1}\). Total loss 48 cm\(^{-1}\), and with \(v_g = 8.33\times10^{9}\) cm/s, \(\tau_p = 1/(8.33\times10^9 \times 48) = 2.5\) ps. Differential efficiency \(\eta_d = 0.8 \times 38/48 = 0.63\). Slope efficiency: \(0.63 \times 0.95 = 0.60\) W/A for both facets, 0.30 W/A per facet. With a 5-well active layer 1.5 µm wide (\(V = 1.6\times10^{-11}\) cm³), \(N_{th} = 2\times10^{18}\) cm\(^{-3}\) and \(\tau_n = 1\) ns, \(I_{th} = 1.6\times10^{-19} \times 1.6\times10^{-11} \times 2\times10^{18}/(0.8\times10^{-9}) \approx 6\) mA, typical of a modern ridge laser.</p>
</details>

<p>Two practical consequences follow. First, the threshold scales with volume, so short cavities and few wells give low threshold, but short cavities have high mirror loss and need a higher \(N_{th}\). Second, temperature raises \(I_{th}\) roughly as \(\exp(T/T_0)\) and lowers \(\eta_d\) through Auger recombination, carrier leakage and intervalence-band absorption, all of which grow with temperature. The III-V and heterogeneous integration chapter returns to \(T_0\).</p>

<h2>Small-signal modulation response</h2>
<p>Bias the laser at \(I_0\) above threshold, add a small sinusoid \(i_1 e^{j\omega t}\), and linearise both equations about the steady state. Writing \(\delta N\) and \(\delta N_p\) for the small deviations, the carrier deviation changes the gain by \(a\,\delta N\), the photon deviation changes stimulated emission and, through \(\varepsilon\), the gain. Eliminating \(\delta N\) gives a second-order low-pass response:</p>
$$H(f) = \frac{\delta N_p(f)}{\delta N_p(0)} = \frac{f_r^2}{f_r^2 - f^2 + j f\,\gamma/2\pi}.$$
<p>This is a damped second-order resonator, the same transfer function as a series RLC low-pass filter, with natural frequency \(f_r\) and damping rate \(\gamma\). To leading order,</p>
$$\omega_r^2 = (2\pi f_r)^2 \approx \frac{v_g\, a\, N_p}{\tau_p}, \qquad \gamma = K f_r^2 + \gamma_0, \qquad K = 4\pi^2\left(\tau_p + \frac{\varepsilon}{v_g a}\right),$$
<p>where \(\gamma_0 \approx 1/\tau_n\) is a small offset. Physically, carriers raise the gain, the gain builds photons a little later, the photons deplete the carriers, the gain falls, the photons fall, and the cycle repeats. The stiffness of the spring is the differential gain times the photon density; the inertia is the photon lifetime.</p>
<p>Because \(N_p\) is proportional to \(I - I_{th}\), the relaxation frequency grows as the square root of the bias above threshold:</p>
$$f_r = D\sqrt{I - I_{th}}, \qquad D = \frac{1}{2\pi}\sqrt{\frac{\Gamma\, \eta_i\, v_g\, a}{qV}}.$$
<p>The D-factor collects the design levers: high differential gain (strained wells, p-doping, detuning the DFB wavelength to the short side of the gain peak where \(dg/dN\) is larger), high confinement and small volume. Edge-emitting high-speed DFBs reach D of 2–4 GHz/\(\sqrt{\text{mA}}\); VCSELs, with active volumes a hundred times smaller, reach 10–16 GHz/\(\sqrt{\text{mA}}\).</p>

<details class="worked"><summary>Worked problem: D-factor of a short DFB</summary>
<p>A 150 µm DFB has a 5-well active region (\(V = 7.9\times10^{-12}\) cm³), \(\Gamma = 0.08\), \(\eta_i = 0.8\), \(a = 1\times10^{-15}\) cm², \(v_g = 8.3\times10^9\) cm/s and \(\tau_p = 2\) ps. Find \(f_r\) at 40 mA above threshold.</p>
<p>The photon density per unit current above threshold is \(\Gamma\eta_i\tau_p/(qV) = 0.08\times0.8\times2\times10^{-12}/(1.6\times10^{-19}\times7.9\times10^{-12}) = 1.0\times10^{17}\) cm\(^{-3}\)/A, so at 40 mA \(N_p = 4.1\times10^{15}\) cm\(^{-3}\). Then \(\omega_r^2 = 8.3\times10^9 \times 10^{-15} \times 4.1\times10^{15}/(2\times10^{-12}) = 1.7\times10^{22}\) s\(^{-2}\), \(\omega_r = 1.3\times10^{11}\) s\(^{-1}\), \(f_r = 20.7\) GHz, and \(D = 20.7/\sqrt{40} = 3.3\) GHz/\(\sqrt{\text{mA}}\). Doubling \(f_r\) needs four times the current above threshold, which is why self-heating eventually caps \(f_r\).</p>
</details>

<h2>Damping and the K-factor limit</h2>
<p>The 3 dB bandwidth of the second-order response is about \(1.55 f_r\) when damping is light. As \(f_r\) rises, the damping \(\gamma = K f_r^2\) rises faster, the resonance peak flattens and the bandwidth eventually saturates. The maximum possible 3 dB bandwidth occurs when the response becomes critically flat:</p>
$$f_{3\text{dB,max}} = \frac{2\sqrt{2}\,\pi}{K} \approx \frac{8.9}{K}.$$
<p>K is measured by fitting the damping against \(f_r^2\). The photon lifetime term alone gives \(4\pi^2\tau_p \approx 0.08\) ns for \(\tau_p = 2\) ps; gain compression typically doubles or triples that, so measured values for good DFBs are 0.1–0.3 ns, corresponding to intrinsic limits of 30–90 GHz. In practice thermal saturation, where the active region heats until \(N_p\) can no longer be increased, and electrical parasitics (bond-pad capacitance, series resistance) usually bite first.</p>

<figure>
<svg viewBox="0 0 720 220">
  <g stroke="#8a8a8a" stroke-width="1" fill="none">
    <path d="M70 20 V190 H680"/>
    <path d="M70 95 H680" stroke-dasharray="3 4" opacity="0.6"/>
    <path d="M70 116 H680" stroke-dasharray="2 5" opacity="0.6"/>
  </g>
  <path d="M70 95 L76 95 L82 94 L88 93 L94 91 L100 89 L106 86 L112 83 L118 79 L124 74 L130 68 L136 61 L142 53 L148 43 L154 34 L160 26 L166 25 L172 33 L178 46 L184 60 L190 72 L196 84 L202 95 L208 104 L214 113 L220 121 L226 128 L232 135 L238 141 L244 147 L250 153 L256 158 L262 163 L268 168 L274 173 L280 177 L286 181" fill="none" stroke="#f5a524" stroke-width="2"/>
  <path d="M70 95 L76 95 L82 95 L88 94 L94 94 L100 94 L106 93 L112 92 L118 91 L124 90 L130 89 L136 88 L142 87 L148 85 L154 84 L160 82 L166 80 L172 78 L178 76 L184 74 L190 72 L196 70 L202 68 L208 66 L214 64 L220 62 L226 61 L232 61 L238 61 L244 62 L250 64 L256 66 L262 69 L268 72 L274 76 L280 80 L286 84 L292 89 L298 93 L304 97 L310 101 L316 106 L322 110 L328 114 L334 117 L340 121 L346 125 L352 128 L358 132 L364 135 L370 138 L376 141 L382 144 L388 147 L394 150 L400 153 L406 156 L412 159 L418 161 L424 164 L430 166 L436 169 L442 171 L448 173 L454 176 L460 178 L466 180 L472 182 L478 184" fill="none" stroke="#9b7bff" stroke-width="2"/>
  <path d="M70 95 L82 95 L94 95 L106 95 L118 94 L130 94 L142 93 L154 93 L166 92 L178 91 L190 91 L202 90 L214 89 L226 88 L238 88 L250 87 L262 86 L274 86 L286 86 L298 86 L310 87 L322 88 L334 89 L346 90 L358 92 L370 95 L382 97 L394 100 L406 103 L418 106 L430 110 L442 113 L454 117 L466 120 L478 123 L490 127 L502 130 L514 134 L526 137 L538 140 L550 144 L562 147 L574 150 L586 153 L598 156 L610 159 L622 162 L634 165 L646 168 L658 170 L670 173" fill="none" stroke="#2fd5b4" stroke-width="2"/>
  <g font-size="12" class="m">
    <text x="40" y="99">0 dB</text><text x="34" y="120">−3 dB</text><text x="34" y="29">+10</text>
    <text x="66" y="206">0</text><text x="184" y="206">10</text><text x="304" y="206">20</text><text x="424" y="206">30</text><text x="544" y="206">40</text><text x="660" y="206">50 GHz</text>
  </g>
  <g font-size="12">
    <text x="172" y="22" fill="#f5a524">fᵣ = 8 GHz</text>
    <text x="236" y="52" fill="#9b7bff">fᵣ = 15 GHz</text>
    <text x="300" y="78" fill="#2fd5b4">fᵣ = 25 GHz</text>
  </g>
</svg>
<figcaption>Small-signal response for K = 0.25 ns at three bias points. The 3 dB bandwidths are 12, 22 and 32 GHz; the peak drops from 10 dB to 1.3 dB as damping grows as fᵣ². The ceiling for this K is 8.9/K = 36 GHz.</figcaption>
</figure>

<p>Beyond the K limit, high-speed DML research uses effects outside the two-reservoir model. <b>Detuned loading</b> places the lasing mode on the slope of the DFB or DBR reflection spectrum, so that a gain change also changes the effective mirror loss and the photon lifetime, adding an extra spring. <b>Photon-photon resonance</b> couples the lasing mode to a second cavity mode or to a feedback section, adding a second resonance at the mode spacing, often 30–60 GHz, that lifts the response where the carrier-photon resonance has rolled off. Short-cavity membrane lasers on high-thermal-conductivity substrates and such resonance tricks have shown 3 dB bandwidths above 60 GHz, and above 100 GHz in the best research devices.</p>

<h2>DMLs at 25 to 100 Gb/s</h2>
<p>The table relates the lane rates of datacentre Ethernet to the bandwidth a DML needs. With a feed-forward equaliser at the receiver, PAM4 tolerates a transmitter bandwidth of roughly 0.5–0.7 times the symbol rate; NRZ needs about 0.7 times the bit rate.</p>
<table>
<tr><th>Lane rate</th><th>Format</th><th class="r">Symbol rate (GBd)</th><th class="r">DML bandwidth (GHz)</th><th>Typical uses (O-band)</th></tr>
<tr><td>25 Gb/s</td><td>NRZ</td><td class="r">25.78</td><td class="r">18–22</td><td>25G LR, 100G CWDM4 and LR4, 5G fronthaul</td></tr>
<tr><td>50 Gb/s</td><td>PAM4</td><td class="r">26.56</td><td class="r">18–22</td><td>50G LR, 200G FR4</td></tr>
<tr><td>100 Gb/s</td><td>PAM4</td><td class="r">53.13</td><td class="r">28–35</td><td>100G FR1 and LR1, 400G FR4 (DML or EML)</td></tr>
<tr><td>200 Gb/s</td><td>PAM4</td><td class="r">106–113</td><td class="r">50–65 needed</td><td>Mostly EML or silicon modulators; DMLs demonstrated</td></tr>
</table>
<p>Production 100G-per-lane DMLs reached the 28–35 GHz range by combining short cavities, high differential gain AlGaInAs wells, detuned loading and low-parasitic packaging, which puts them close to the K-limit for K near 0.25 ns. At 200 Gb/s per lane the electroabsorption-modulated laser (EML) and silicon or thin-film lithium niobate modulators dominate, because they decouple the modulation bandwidth from the carrier-photon dynamics. Co-packaged optics engines use a CW laser with an external modulator for the same reason, and for the chirp reason developed next.</p>

<h2>Chirp and the linewidth enhancement factor</h2>
<p>Changing the carrier density changes not only the gain but also the refractive index, through the plasma effect and the Kramers-Kronig relation between gain and index. The ratio is the <b>linewidth enhancement factor</b> or Henry \(\alpha\)-factor,</p>
$$\alpha = -\frac{4\pi}{\lambda}\,\frac{dn/dN}{dg/dN},$$
<p>about 4–6 for bulk active layers, 2–3 for quantum wells and 0–1.5 for quantum dots. A modulated carrier density therefore modulates the cavity's optical length and the lasing frequency. Solving the phase equation alongside the rate equations gives the frequency deviation</p>
$$\Delta\nu(t) = \frac{\alpha}{4\pi}\left(\frac{d}{dt}\ln P(t) + \kappa P(t)\right).$$
<p>The first term is <b>transient chirp</b>, which appears on every edge and grows with modulation speed. The second is <b>adiabatic chirp</b>, a steady frequency offset proportional to power, which comes from gain compression (\(\kappa\) is proportional to \(\varepsilon\)); between the 1 and 0 levels of a DML it typically amounts to several GHz. Through fibre dispersion, the chirp converts frequency to delay and closes the eye.</p>

<details class="worked"><summary>Worked problem: transient chirp at 25 Gb/s</summary>
<p>A quantum-well DML with \(\alpha = 3\) switches from a 0 level to a 1 level four times higher (6 dB extinction) in a 20 ps edge. Estimate the peak transient chirp and the resulting spread over 10 km of standard fibre at 1550 nm and at 1310 nm.</p>
<p>\(d\ln P/dt \approx \ln 4/(20\ \text{ps}) = 6.9\times10^{10}\) s\(^{-1}\), so \(\Delta\nu \approx (3/4\pi)\times6.9\times10^{10} = 16.5\) GHz. At 1550 nm this is \(\Delta\lambda = \lambda^2\Delta\nu/c = 0.13\) nm, and with \(D = 17\) ps/(nm·km) over 10 km the edge smears by about 22 ps, more than half a 40 ps bit. Near the zero-dispersion wavelength (1300–1324 nm) \(|D|\) is below 1 ps/(nm·km) and the spread is about 1 ps; even at the 1271 nm edge of the CWDM4 grid, where \(|D|\) approaches 5 ps/(nm·km), it is about 5 ps. This is why DMLs live in the O-band and why C-band links above 10 Gb/s use external modulators.</p>
</details>

<h2>Relative intensity noise</h2>
<p>Spontaneous emission into the lasing mode kicks the photon and carrier populations at random. The rate equations filter these kicks through the same second-order response, so the intensity noise spectrum peaks at \(f_r\). The <b>relative intensity noise</b> is defined as</p>
$$\text{RIN}(f) = \frac{S_{\delta P}(f)}{P_0^2}\quad[\text{dB/Hz}],$$
<p>the one-sided power spectral density of the power fluctuations normalised to the mean power squared. Because the noise sources grow more slowly than the signal, RIN falls steeply with power, roughly as \(P^{-3}\) near the relaxation peak, and the peak moves out with \(f_r\). Good DFBs well above threshold reach −150 to −160 dB/Hz at low frequency; near the relaxation peak RIN may be 10–20 dB worse. Optical reflections back into the laser raise RIN sharply, a point the Single-frequency and tunable lasers chapter picks up. Fabry-Perot lasers add <b>mode partition noise</b>: the total power is quiet but the power in each longitudinal mode fluctuates, and dispersion turns that into intensity noise at the receiver.</p>
<p>For a receiver of noise bandwidth \(B\), the RIN-limited electrical SNR is</p>
$$\text{SNR}_\text{RIN} \approx \frac{1}{\text{RIN}\cdot B}, \qquad \text{SNR}_\text{RIN}[\text{dB}] = -\text{RIN}[\text{dB/Hz}] - 10\log_{10}B.$$
<p>At RIN = −140 dB/Hz and \(B = 26.6\) GHz (half the 53 GBd symbol rate), \(10\log_{10}B = 104.2\) and SNR = 35.8 dB. That sounds generous, but a PAM4 eye has three sub-eyes each one third of the full amplitude, and RIN is signal-dependent (largest on the top level), so IEEE 802.3 PAM4 specifications cap transmitter RIN (measured relative to OMA) at about −136 dB/Hz for 100G-per-lane optics. Ring-based CPO engines that split one laser many ways inherit the source's RIN on every lane, so external laser modules are typically specified tighter, around −145 dB/Hz or better.</p>

<h2>Large-signal behaviour and turn-on delay</h2>
<p>The small-signal model fails when the current steps across threshold. Below threshold there is no stimulated emission, and the carrier equation is a simple RC-like charging with time constant \(\tau_n\). Starting from bias \(I_0 < I_{th}\) and stepping to \(I > I_{th}\), the carrier density rises as</p>
$$N(t) = \frac{\tau_n I}{qV} + \left(N_0 - \frac{\tau_n I}{qV}\right)e^{-t/\tau_n},$$
<p>and reaches \(N_{th}\) after the <b>turn-on delay</b></p>
$$t_d = \tau_n \ln\frac{I - I_0}{I - I_{th}}.$$
<p>Only then do photons build up, with an overshoot and ringing at \(f_r\). With \(\tau_n = 1\) ns, \(I_{th} = 10\) mA, \(I = 40\) mA and \(I_0 = 0\), \(t_d = 1\ \text{ns}\times\ln(40/30) = 288\) ps, seven bit periods at 25 Gb/s. Biasing at \(I_0 = 8\) mA cuts it to 65 ps, still longer than a bit. Worse, \(\tau_n\) depends on carrier density and the residual carriers left by the previous bit change \(N_0\), so the delay depends on the bit pattern: this is <b>pattern-dependent jitter</b>.</p>
<p>The cure is to keep the 0 level above threshold. Then the carrier density stays clamped near \(N_{th}\), there is no delay, and the dynamics are those of the relaxation oscillator. The cost is extinction ratio: a DML for PAM4 typically runs at 4–6 dB outer extinction ratio, and the lower levels, being closer to threshold, have lower \(N_p\) and therefore lower \(f_r\). For a 6 dB swing, \(P_0 = P_1/4\), so \(f_r\) at the 0 level is half that at the 1 level. The bottom PAM4 eye is slower and rings more, which is why DML transmitters apply asymmetric pre-emphasis and why PAM4 eyes from DMLs are visibly skewed.</p>

<div class="box num"><b>Numbers to remember</b>Photon lifetime 1–3 ps; carrier lifetime 0.5–2 ns. Slope efficiency 0.2–0.5 W/A per facet. D-factor 2–4 GHz/√mA for edge emitters. K-factor 0.1–0.3 ns, giving a bandwidth ceiling of 8.9/K = 30–90 GHz. f₃dB ≈ 1.55 fᵣ at light damping. α ≈ 2–3 for quantum wells, under 1.5 for quantum dots. DML bandwidth: about 20 GHz for 25 Gb/s NRZ and 50 Gb/s PAM4, about 30 GHz for 100 Gb/s PAM4. RIN-limited SNR = −RIN − 10 log B: 36 dB for −140 dB/Hz in 26 GHz.</div>

<div class="box key"><b>Key idea</b>A semiconductor laser is a two-reservoir oscillator. The square root of photon density times differential gain sets how fast it rings, gain compression and photon lifetime set how hard it is damped, and the α-factor ties every change of power to a change of frequency. Directly modulated lasers serve the O-band up to about 100 Gb/s per lane; beyond that, and wherever chirp matters, the laser runs CW and an external modulator does the work.</div>
`,
  quiz: [
    { q: "A 300 µm Fabry-Perot laser has cleaved facets with R = 0.32 on both ends. What is the mirror loss?", o: ["About 19 cm⁻¹", "About 38 cm⁻¹", "About 76 cm⁻¹", "About 3.8 cm⁻¹"], a: 1, why: "αm = ln(1/R₁R₂)/(2L) = ln(1/0.1024)/(0.06 cm) = 2.28/0.06 ≈ 38 cm⁻¹." },
    { q: "A DFB has fᵣ = 12 GHz at 20 mA above threshold. Ignoring heating, what is fᵣ at 80 mA above threshold?", o: ["48 GHz", "17 GHz", "24 GHz", "12 GHz"], a: 2, why: "fᵣ = D√(I − I_th). Four times the current above threshold gives twice the frequency: 24 GHz." },
    { q: "A laser has a measured K-factor of 0.2 ns. What is the damping-limited maximum 3 dB bandwidth?", o: ["About 44 GHz", "About 31 GHz", "About 63 GHz", "About 22 GHz"], a: 0, why: "f₃dB,max = 2√2π/K ≈ 8.89/K = 8.89/0.2 ns ≈ 44 GHz." },
    { q: "A transmitter has RIN of −140 dB/Hz and the receiver noise bandwidth is 25 GHz. What is the RIN-limited SNR?", o: ["About 26 dB", "About 36 dB", "About 46 dB", "About 140 dB"], a: 1, why: "SNR = −RIN − 10 log₁₀B = 140 − 104 = 36 dB. The trap is to forget the bandwidth (140 dB)." },
    { q: "Why is a directly modulated laser's 0 level kept above threshold, even at the cost of extinction ratio?", o: ["To reduce the α-factor", "To keep the facet below its damage threshold", "To make the K-factor smaller", "To avoid the turn-on delay and the pattern-dependent jitter it causes"], a: 3, why: "Below threshold the carriers must recharge to N_th through τₙ ≈ 1 ns before lasing restarts, a delay of tens to hundreds of ps that varies with the bit pattern. Above threshold N stays clamped." },
  ],
});

MODULES.push({
  id: "las-single",
  group: "Lasers and photonic integrated circuits",
  title: "Single-frequency and tunable lasers",
  minutes: 50,
  summary: "A Fabry-Perot laser oscillates on dozens of longitudinal modes at once. WDM links, coherent links and ring-based co-packaged optics all need one clean frequency, often a tunable one, and often many of them on a precise grid. This chapter derives how DFB, DBR, external-cavity and ring-Vernier lasers select a single mode, what sets their linewidth, side-mode suppression and mode hops, and how multi-wavelength sources for CPO are built.",
  objectives: [
    "Apply the longitudinal mode condition to find mode spacing and explain why a gain spectrum alone cannot select one mode",
    "Explain how a DFB grating selects a mode, why the uniform grating gives two modes and how a quarter-wave shift fixes it, and how DBR and sampled-grating lasers tune",
    "Design a two-ring Vernier filter: Vernier FSR, tuning magnification and the ring Q needed to suppress neighbouring modes",
    "Compute the Schawlow-Townes-Henry linewidth and its scaling with power, cavity length and the α-factor",
    "Compare DFB arrays, mode-locked lasers and microcombs as WDM sources for CPO against the per-line power a ring-modulator link needs",
  ],
  body: String.raw`
<h2>The question</h2>
<p>An optical engine with eight ring modulators on one bus waveguide needs eight wavelengths, 200 GHz (about 1.1 nm) apart in the O-band, each held to within a few tens of GHz of its grid slot and each carrying a milliwatt or more into the chip. A cleaved Fabry-Perot laser at 1310 nm emits on fifty or so modes spread over 30–40 nm, and the dominant mode wanders as current and temperature change. What turns a laser into a single-frequency source, how is that frequency moved on purpose, what limits its spectral purity, and how do you make eight or sixteen of them economically? The Light sources chapter named the DFB and the comb as candidates; this chapter supplies the physics.</p>

<h2>Longitudinal modes</h2>
<p>A resonator of length \(L\) with effective index \(n\) supports a standing wave when the round-trip phase is a multiple of \(2\pi\):</p>
$$2 n L = m\lambda_m, \qquad \Delta\lambda = \frac{\lambda^2}{2 n_g L}, \qquad \Delta\nu = \frac{c}{2 n_g L}.$$
<p>The group index \(n_g\) appears in the spacing because the index itself depends on wavelength. For \(L = 300\) µm, \(n_g = 3.6\) and \(\lambda = 1310\) nm, \(\Delta\lambda = 0.79\) nm (139 GHz). The material gain of an InP quantum-well stack is 30–50 nm wide and nearly flat near its peak, so many modes see almost the same net gain. The rate equations of the Rate equations and laser dynamics chapter, written for each mode, show that the mode with the highest net gain wins, but the margin between neighbours is a fraction of a cm\(^{-1}\). Any perturbation (a temperature change, a reflection, a current step) reshuffles the winner, and the dispersion of the fibre turns the resulting mode partition noise into errors. A single-frequency laser adds a filter that makes one mode's threshold gain clearly lower than all the others.</p>

<h2>Distributed feedback lasers</h2>
<p>A DFB laser etches a grating with period \(\Lambda\) along the whole gain section. Light is reflected coherently near the Bragg wavelength</p>
$$\lambda_B = 2 n_\text{eff}\Lambda,$$
<p>so for 1310 nm and \(n_\text{eff} = 3.2\), \(\Lambda = 205\) nm (first-order grating). The strength is the coupling coefficient \(\kappa\) (the fractional reflection per unit length), and the design parameter is the dimensionless product \(\kappa L\), usually 1–2. Coupled-mode theory shows that a uniform grating has a <b>stopband</b> around \(\lambda_B\), of width roughly \(\lambda^2\kappa/(\pi n_g)\) (about 0.8 nm for \(\kappa = 50\) cm\(^{-1}\)), in which waves cannot propagate.</p>
<p>The trap is that a uniform, index-coupled DFB with anti-reflection-coated facets has <i>no</i> mode at \(\lambda_B\). It has two modes of equal threshold, one at each edge of the stopband. Which one lases is decided by the random phase of the cleaved facets relative to the grating, so the single-mode yield of a uniform DFB is poor. The standard fix is a <b>quarter-wave shift</b>: the grating is interrupted at the centre by an extra \(\Lambda/2\) section, a quarter wavelength in the medium, which adds \(\pi\) of round-trip phase. The structure then behaves as two Bragg mirrors facing each other across a phase-matched defect, and a single mode appears at the centre of the stopband with a clearly lower threshold than the band-edge modes.</p>
<p>Two refinements matter in practice. A λ/4-shifted DFB with both facets AR-coated emits equally from both ends, wasting half the power, so high-power designs use asymmetric gratings or an AR/HR pair and accept some yield loss. And with strong coupling (\(\kappa L\) above about 2) the field is concentrated at the phase shift, depleting the carriers there (<b>spatial hole burning</b>), which changes the local index and can make a second mode lase at high current. Production DFBs typically reach a <b>side-mode suppression ratio</b> (SMSR) of 45–55 dB, against the 30 dB minimum common in IEEE 802.3 specifications.</p>
<p>The DFB wavelength follows the refractive index, which changes at about 0.08–0.1 nm/K at 1310 nm, without mode hops. The gain peak moves about five times faster (0.4–0.5 nm/K), so over a wide temperature range the gain peak walks off the grating wavelength. Designers detune the grating to the short-wavelength side of the room-temperature gain peak, so that at high temperature the gain peak arrives at the grating and also because the differential gain is larger on the short side.</p>

<details class="worked" open><summary>Worked problem: which grids can be uncooled?</summary>
<p>A 1310 nm DFB must work from 0 to 70 °C case temperature without a thermoelectric cooler. How far does the wavelength move, and which wavelength grids allow this?</p>
<p>At 0.09 nm/K over 70 K the wavelength moves about 6.3 nm, plus a manufacturing spread of 1–2 nm. The CWDM grid (20 nm spacing, used by 100G CWDM4 and 400G FR4) has passbands of ±6.5 nm, so uncooled DFBs fit. The LWDM grid of 100G LR4 (800 GHz, about 4.5 nm) and the 200 or 400 GHz grids proposed for CPO (1.1–2.3 nm) do not: those lasers need temperature control to a few kelvin, or a receiver and ring filters that track the laser, as the Multiplexing chapter describes.</p>
</details>

<h2>DBR and sampled-grating lasers</h2>
<p>A <b>distributed Bragg reflector</b> (DBR) laser separates the functions: a gain section, a passive phase section and a passive grating section, each with its own electrode. Injecting current into the passive grating lowers its index through the plasma effect, shifting the Bragg peak. The tuning range is \(\Delta\lambda/\lambda \approx \Delta n_\text{eff}/n_g\); with an effective index change of −0.02 and \(n_g = 3.7\), \(\Delta\lambda \approx 8\) nm at 1550 nm. The cavity modes move more slowly than the reflection peak, because only part of the cavity is tuned, so the laser hops from mode to mode as the peak passes them. The phase section adjusts the cavity's optical length to bring a mode back under the peak, giving quasi-continuous tuning.</p>
<p>Eight nanometres is too little to cover the C-band (35 nm). The <b>sampled-grating DBR</b> (SG-DBR) laser solves this with two gratings that are switched on and off periodically along their length. Each sampled grating reflects a comb of peaks, and the two combs have slightly different spacings. Only where a front peak and a back peak coincide is the round-trip reflection high enough to lase, and a small index change in one mirror moves the coincidence by a large wavelength step. This is the Vernier effect, and the same principle drives the ring-based lasers below. SG-DBR and related multi-section InP lasers tune over 40 nm or more and are standard in coherent transceiver modules.</p>

<h2>External-cavity and ring-Vernier lasers</h2>
<p>An <b>external-cavity laser</b> (ECL) puts the wavelength-selective element outside the gain chip: a semiconductor optical amplifier with one AR-coated facet faces a bulk grating (Littrow or Littman configuration), an etalon pair, or a filter on a photonic chip. The long, low-loss external cavity stores more photons per spontaneous emission event, which narrows the linewidth (next section), and the filter can be tuned without current injection, so it adds no carrier noise.</p>
<p>In integrated form the external filter is usually two ring resonators in a loop mirror on silicon or silicon nitride, butt-coupled or heterogeneously bonded to an InP gain section. Ring 1 has free spectral range \(\text{FSR}_1\), ring 2 has \(\text{FSR}_2\), and light is reflected strongly only where both rings resonate.</p>

<figure>
<svg viewBox="0 0 720 170">
  <g stroke="#9b7bff" stroke-width="2"><path d="M60 60 V42"/><path d="M100 60 V42"/><path d="M140 60 V30"/><path d="M180 60 V42"/><path d="M220 60 V42"/><path d="M260 60 V42"/><path d="M300 60 V42"/><path d="M340 60 V42"/><path d="M380 60 V42"/><path d="M420 60 V42"/><path d="M460 60 V42"/><path d="M500 60 V42"/><path d="M540 60 V42"/><path d="M580 60 V30"/><path d="M620 60 V42"/><path d="M660 60 V42"/></g>
  <g stroke="#2fd5b4" stroke-width="2"><path d="M52 120 V102"/><path d="M96 120 V102"/><path d="M140 120 V90"/><path d="M184 120 V102"/><path d="M228 120 V102"/><path d="M272 120 V102"/><path d="M316 120 V102"/><path d="M360 120 V102"/><path d="M404 120 V102"/><path d="M448 120 V102"/><path d="M492 120 V102"/><path d="M536 120 V102"/><path d="M580 120 V90"/><path d="M624 120 V102"/><path d="M668 120 V102"/></g>
  <g stroke="#8a8a8a" stroke-width="1" fill="none"><path d="M40 60 H690"/><path d="M40 120 H690"/><path d="M140 26 V124" stroke-dasharray="3 3"/><path d="M580 26 V124" stroke-dasharray="3 3"/><path d="M140 145 H580"/></g>
  <g font-size="12">
    <text x="600" y="40" fill="#9b7bff">ring 1, FSR₁ = 4.0 nm</text>
    <text x="600" y="100" fill="#2fd5b4">ring 2, FSR₂ = 4.4 nm</text>
    <text x="250" y="162" class="m">Vernier FSR = FSR₁FSR₂/|FSR₁ − FSR₂| = 44 nm</text>
    <text x="120" y="20" fill="#76b900">lasing</text><text x="560" y="20" fill="#76b900">next coincidence</text>
  </g>
</svg>
<figcaption>Two ring combs with slightly different spacings coincide only once every Vernier FSR. Shifting ring 1 by the spacing difference (0.4 nm) moves the coincidence by a whole ring-2 FSR (4.4 nm).</figcaption>
</figure>

<p>The coincidences repeat every</p>
$$\text{FSR}_V = \frac{\text{FSR}_1\,\text{FSR}_2}{|\text{FSR}_1 - \text{FSR}_2|},$$
<p>which sets the widest range the laser can cover without ambiguity. Shifting ring 1 by \(|\text{FSR}_1 - \text{FSR}_2|\) moves the coincidence to the adjacent ring-2 resonance, so the coincidence moves \(M = \text{FSR}_2/|\text{FSR}_1 - \text{FSR}_2|\) times faster than the ring itself. Thermal tuning of a silicon ring by a fraction of a nanometre thus tunes the laser over tens of nanometres.</p>

<details class="worked"><summary>Worked problem: a two-ring Vernier mirror</summary>
<p>Rings with FSR 4.0 nm and 4.4 nm at 1310 nm. Find the Vernier range, the magnification, and the ring linewidth needed to suppress the nearest unwanted coincidence.</p>
<p>\(\text{FSR}_V = 4.0\times4.4/0.4 = 44\) nm, enough for a 32-channel 200 GHz O-band grid (35 nm). \(M = 4.4/0.4 = 11\): a 0.4 nm thermal shift of ring 1 (about 5 K in silicon at 0.08 nm/K) jumps the laser by 4.4 nm. The nearest competing pair of resonances sits one ring FSR away, misaligned by 0.4 nm. For their product to be strongly suppressed, each ring's full width at half maximum must be well below 0.4 nm; a 0.1 nm linewidth (loaded \(Q = 1310/0.1 \approx 13{,}000\)) leaves the misaligned pair at roughly a tenth of the peak transmission per ring per pass. The cavity's longitudinal modes, spaced by \(c/(2 n_g L_\text{cav})\) (about 0.3 nm for a 2 mm optical round trip), must also be resolved, so a phase section is still needed to centre one cavity mode on the coincidence and avoid mode hops.</p>
</details>

<p>Silicon-nitride Vernier lasers with low-loss rings have reached intrinsic linewidths in the 100 Hz range and below, because the rings lengthen the effective cavity enormously near resonance. For CPO, ring-Vernier lasers are attractive mainly as tunable sources that can be locked to a grid, and as a route to integrating the laser on the same silicon chip as the ring modulators it feeds.</p>

<h2>Linewidth: Schawlow-Townes and the α-factor</h2>
<p>Each spontaneous photon added to the lasing mode has a random phase. The field's phase therefore performs a random walk, and the lineshape is Lorentzian with full width \(\Delta\nu\). Schawlow and Townes derived the width for a laser well above threshold; Henry showed in 1982 that in a semiconductor laser each spontaneous event also changes the carrier density, which through the α-factor changes the frequency, multiplying the width by \(1 + \alpha^2\):</p>
$$\Delta\nu = \frac{v_g^2\, h\nu\, n_{sp}\,\alpha_m\,(\alpha_i + \alpha_m)}{8\pi P_0}\,(1 + \alpha^2),$$
<p>where \(P_0\) is the power from one facet of a symmetric laser and \(n_{sp}\) (1.5–2.5) is the population inversion factor. The scaling is the useful part: linewidth falls as \(1/P_0\); because \(\alpha_m\) and \(\alpha_i + \alpha_m\) both fall as the cavity lengthens, it falls roughly as \(1/L^2\) at fixed power; and \(1 + \alpha^2\) is 10 for \(\alpha = 3\).</p>

<details class="worked"><summary>Worked problem: DFB linewidth</summary>
<p>A 1550 nm DFB has effective mirror loss 30 cm\(^{-1}\), total loss 45 cm\(^{-1}\), \(n_{sp} = 2\), \(n_g = 3.6\), \(\alpha = 3\) and 10 mW per facet. Estimate the linewidth.</p>
<p>\(v_g = 8.3\times10^7\) m/s, \(h\nu = 1.28\times10^{-19}\) J. The Schawlow-Townes part is \(1.28\times10^{-19}\times(8.3\times10^7)^2\times2\times3000\times4500/(8\pi\times0.01) = 96\) kHz. Multiplying by \(1+\alpha^2 = 10\) gives about 1 MHz, typical of a short telecom DFB. An external cavity whose optical length is ten times that of the gain chip reduces the width by roughly the square of that ratio, to about 10 kHz, which is why coherent links use ECLs or long multi-section lasers.</p>
</details>

<p>Measured linewidths also contain a low-frequency, non-Lorentzian part from current noise and temperature fluctuations, which is why datasheets distinguish the <b>intrinsic</b> (fast, Lorentzian) linewidth from the <b>integrated</b> linewidth. Linewidth matters for coherent links, where the carrier phase recovery and equalisation-enhanced phase noise set limits; commercial tunable lasers for coherent modules achieve 100 kHz or below. For intensity-modulated links, including CPO, a 1–10 MHz DFB linewidth is harmless; what matters is wavelength accuracy, SMSR, RIN and tolerance to reflections.</p>

<h2>Mode hops, reflections and side modes</h2>
<p>A <b>mode hop</b> is a sudden jump of the lasing wavelength to a neighbouring cavity mode, with a burst of intensity noise. It happens whenever the filter peak (grating, ring coincidence) and the cavity mode comb move at different rates and the filter walks by half a mode spacing relative to the lasing mode. In DBR and ECL lasers, temperature or current changes that tune the filter and the cavity unequally cause hops; the remedy is a phase section driven by a control loop that keeps the mode centred, monitored by a wavelength locker or by minimising the residual intensity noise. A DFB, where filter and cavity are the same structure, does not hop under temperature change.</p>
<p><b>Side-mode suppression</b> grows with the threshold-gain margin \(\Delta\alpha\) between the lasing mode and the strongest competitor and grows linearly with output power, because the lasing mode's stimulated emission rises while the side mode's spontaneous seeding stays fixed. A margin of a few cm\(^{-1}\) gives 40–50 dB at milliwatt powers. Near threshold SMSR is poor, which matters for directly modulated lasers whose 0 level sits close to threshold.</p>
<p><b>Optical feedback</b> from connectors, grating couplers and chip facets perturbs a laser in stages described by Tkach and Chraplyvy: weak feedback narrows or broadens the line slightly; around −45 to −30 dB of returned power a typical quantum-well DFB enters <b>coherence collapse</b>, with linewidth broadened to GHz and RIN raised by 20 dB or more. Discrete transceivers include an optical isolator. A laser integrated on a silicon chip has no practical isolator, so its tolerance to feedback becomes a design requirement; quantum-dot lasers, with small α-factor and strong damping, tolerate feedback 10–20 dB higher, which the III-V and heterogeneous integration chapter takes up.</p>

<h2>WDM and comb sources for CPO</h2>
<p>Ring-modulator CPO engines use dense wavelength multiplexing on each fibre, typically 8 or 16 wavelengths, so the light source must supply a grid of lines. The <b>CW-WDM MSA</b> (Continuous-Wave Wavelength Division Multiplexing Multi-Source Agreement) defines such grids for the O-band: 8, 16 or 32 wavelengths on 100, 200 or 400 GHz spacing near 1300 nm, together with specifications for per-line power, wavelength accuracy, power uniformity across lines, RIN and SMSR. Commercial remote laser sources built to it (Ayar Labs' SuperNova is one example) deliver a full grid to each of several fibres. The candidate technologies differ mainly in power per line.</p>
<table>
<tr><th>Source</th><th class="r">Line spacing</th><th class="r">Power per line</th><th>Strengths</th><th>Weaknesses</th></tr>
<tr><td>DFB array + multiplexer</td><td class="r">any grid</td><td class="r">10–50 mW</td><td>Mature, high power, each line controllable</td><td>N lasers to bond, sort and stabilise; mux loss</td></tr>
<tr><td>Quantum-dot mode-locked laser</td><td class="r">50–100 GHz (fixed by cavity)</td><td class="r">0.5–3 mW</td><td>One chip, one drive current, many lines</td><td>Uneven lines; per-line RIN much worse than total RIN</td></tr>
<tr><td>Kerr soliton microcomb (SiN)</td><td class="r">100 GHz–1 THz</td><td class="r">µW to ~1 mW</td><td>Lithographic spacing, many lines, coherent</td><td>Low pump-to-line efficiency, needs pump laser and control</td></tr>
<tr><td>Electro-optic comb</td><td class="r">10–40 GHz (RF)</td><td class="r">~1 mW over few lines</td><td>Spacing set by an RF oscillator</td><td>Few flat lines, RF power</td></tr>
</table>
<p>A trap with comb sources is per-line noise: the total output of a mode-locked laser can be quiet while individual lines fluctuate strongly, anticorrelated with each other (mode partition). Once a demultiplexing ring picks out one line, that line's RIN is what the receiver sees.</p>

<details class="worked"><summary>Worked problem: is a microcomb bright enough?</summary>
<p>Each ring modulator needs about 0 dBm at its input. Between source and modulator there are two PM-fibre connectors (0.5 dB each), a fibre-to-chip coupler (1.5 dB) and 2 dB of on-chip routing. Each source line is split four ways to four fibres (6 dB plus 0.5 dB excess). What power per line must the source deliver, and how does a microcomb compare?</p>
<p>Total loss: \(1 + 1.5 + 2 + 6.5 = 11\) dB, so the source needs +11 dBm (12.6 mW) per line. A Kerr comb pumped with 100 mW, converting 5% into 16 usable lines, gives 0.3 mW (−5 dBm) per line, 16 dB short. It would need an optical amplifier, which adds noise and power. A DFB array at 20–40 mW per line clears the budget with margin, which is why 2026 CPO laser sources are DFB-based and combs remain a research and long-term option.</p>
</details>

<div class="box num"><b>Numbers to remember</b>Mode spacing λ²/(2n_gL): 0.8 nm for a 300 µm InP laser. First-order DFB period about 200 nm at 1310 nm, κL ≈ 1–2. DFB tuning 0.08–0.1 nm/K, gain peak 0.4–0.5 nm/K. SMSR 45–55 dB (spec 30 dB). DBR tuning about 8 nm; SG-DBR and ring Vernier 40 nm or more. Vernier FSR = FSR₁FSR₂/ΔFSR. DFB linewidth about 1 MHz, ECL 10–100 kHz, SiN Vernier lasers below 1 kHz intrinsic. CW-WDM MSA: 8/16/32 lines at 100–400 GHz in the O-band.</div>

<div class="box key"><b>Key idea</b>A single-frequency laser is a gain medium plus a filter sharp enough to give one longitudinal mode a clear threshold advantage. The DFB builds the filter into the gain section and never hops; DBR, sampled-grating and ring-Vernier lasers separate the filter so it can be tuned, at the price of a phase control loop. Linewidth is set by spontaneous emission, multiplied by 1 + α², and falls with power and cavity length. For CPO the hard problem is not linewidth but delivering many accurately spaced, quiet, milliwatt-class lines.</div>
`,
  quiz: [
    { q: "What is the longitudinal mode spacing of a 300 µm InP laser at 1310 nm with group index 3.6?", o: ["About 0.08 nm", "About 0.4 nm", "About 1.6 nm", "About 0.8 nm"], a: 3, why: "Δλ = λ²/(2n_gL) = (1.31 µm)²/(2 × 3.6 × 300 µm) = 0.79 nm." },
    { q: "What does the quarter-wave shift in a DFB grating do?", o: ["Places a single lasing mode at the Bragg wavelength, removing the two-mode degeneracy at the stopband edges", "Doubles the stopband width", "Halves the grating period so a second-order grating can be used", "Makes the laser emit from only one facet"], a: 0, why: "A uniform index-coupled DFB has two equal-threshold modes at the stopband edges. The π round-trip phase shift creates a defect mode at the centre of the stopband." },
    { q: "Two rings in a Vernier mirror have FSRs of 5.0 nm and 5.5 nm. What is the Vernier FSR?", o: ["10.5 nm", "55 nm", "27.5 nm", "0.5 nm"], a: 1, why: "FSR_V = FSR₁FSR₂/|FSR₁ − FSR₂| = 27.5/0.5 = 55 nm." },
    { q: "A DFB has a 2 MHz linewidth at 5 mW. Ignoring other changes, what is its linewidth at 20 mW?", o: ["0.5 MHz", "1 MHz", "0.125 MHz", "8 MHz"], a: 0, why: "Schawlow-Townes-Henry linewidth scales as 1/P: four times the power gives a quarter of the width." },
    { q: "Why can uncooled 1310 nm DFBs serve the CWDM grid but not a 200 GHz CPO grid?", o: ["DFBs mode-hop on narrow grids", "The CWDM grid uses a different wavelength band", "At about 0.09 nm/K, a 70 K swing moves the laser about 6 nm, inside a ±6.5 nm CWDM passband but several times the 1.1 nm spacing of a 200 GHz grid", "The α-factor is larger at high temperature"], a: 2, why: "Thermal drift is about 6.3 nm over 0–70 °C. CWDM passbands are ±6.5 nm; 200 GHz channels are 1.1 nm apart." },
  ],
});

MODULES.push({
  id: "las-pic",
  group: "Lasers and photonic integrated circuits",
  title: "III-V and heterogeneous integration",
  minutes: 50,
  summary: "Silicon cannot lase, so every silicon photonic transmitter gets its light from a III-V material, either on an InP chip of its own, attached to the silicon chip, bonded into it, grown on it, or delivered by fibre from an external module. This chapter works through how each route is made, what it costs in coupling loss, heat and yield, why quantum dots change the story for growth on silicon, and how reliability and thermal physics push co-packaged optics toward external laser sources.",
  objectives: [
    "Describe how monolithic InP PICs integrate active and passive sections, and where InP PICs are the right answer",
    "Estimate the coupling loss of a flip-chip or transfer-printed laser from misalignment and mode mismatch, and explain how heterogeneous bonding avoids it",
    "Explain why quantum-dot active regions tolerate the dislocations of epitaxial growth on silicon, and list their other advantages",
    "Compute the thermal penalty of the buried oxide and of operating temperature, using thermal resistance and T₀",
    "Use Arrhenius acceleration and FIT rates to argue for or against integrating lasers in a CPO package, and budget an external laser source",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A 102.4 Tb/s co-packaged switch with 200 Gb/s lanes has 512 optical transmit lanes. Each needs a few milliwatts of clean CW light at its modulator, inside a package whose ASIC dissipates more than a kilowatt and whose optical engines sit at 70–90 °C. There are five ways to supply that light: build the transmitter in InP, attach finished laser chips to the silicon, bond III-V material onto the silicon and process it there, grow III-V directly on silicon, or put the lasers in a separate module and send the light in by fibre. The Light sources chapter tabulated these options; this chapter supplies the numbers that decide between them: coupling loss, thermal resistance, threshold drift, and failure rate.</p>

<h2>Monolithic InP PICs</h2>
<p>On an InP wafer, lasers, amplifiers, modulators, detectors and passive guides can all be made, as the Platforms and materials chapter explained. The difficulty is that each needs a different bandgap: the gain section absorbs strongly at its own emission wavelength, so the passive guide next to it must have a wider gap, the electroabsorption modulator a gap just above the photon energy, and the detector a narrower one. Four techniques put several bandgaps on one wafer.</p>
<table>
<tr><th>Technique</th><th>How</th><th>Trade-off</th></tr>
<tr><td>Butt-joint regrowth</td><td>Etch away the active layers where passive guides are wanted and regrow a different stack</td><td>Each region optimised independently; the regrown interface must be low-loss and low-reflection</td></tr>
<tr><td>Selective area growth</td><td>Oxide masks beside the growth area change local growth rate and composition, shifting the gap</td><td>One growth step; limited gap range, gradual transitions</td></tr>
<tr><td>Offset quantum wells</td><td>Active wells grown above a passive guide and etched off where not wanted</td><td>Simple; lower confinement and compromise performance</td></tr>
<tr><td>Quantum-well intermixing</td><td>Implantation or diffusion followed by annealing blurs the wells, raising the gap locally</td><td>Planar, no regrowth; damage and control of the shift</td></tr>
</table>
<p>The most-shipped monolithic InP PIC is the <b>electroabsorption-modulated laser</b> (EML): a DFB and an electroabsorption modulator on one chip, usually by butt-joint regrowth or selective area growth. EMLs carry most 100 and 200 Gb/s-per-lane pluggable transmitters because the modulator's bandwidth is set by its RC constant, not by the laser's relaxation oscillation. At the other end of complexity, InP coherent transmitters and receivers integrate tunable lasers, nested Mach-Zehnder modulators, SOAs and balanced detectors, and large-scale InP PICs (pioneered by Infinera, acquired by Nokia in 2025) put hundreds of functions on one die. Generic InP foundry processes, for example those of SMART Photonics and Fraunhofer HHI, offer multi-project wafers.</p>
<p>The limits are those of the substrate: 3- to 6-inch wafers, passive loss of 1–3 dB/cm, bends of tens to hundreds of micrometres, and a cost per square millimetre one to two orders of magnitude above silicon. For a CPO engine with hundreds of modulators, detectors and WDM filters, an all-InP chip is too large and too expensive. The usual answer is to use InP only for gain and to do everything else in silicon.</p>

<h2>Hybrid integration: flip-chip and transfer printing</h2>
<p><b>Flip-chip</b> attachment takes a finished, tested laser die, turns it epitaxy-side down, and solders it into an etched recess in the silicon chip so that the laser's output facet butt-couples into a silicon or nitride waveguide. Lithographically defined pedestals set the height to within about 0.1–0.3 µm; lateral position comes from the bonder (passive alignment to marks, ±0.5–1 µm) or from active alignment with the laser running. The advantage is <b>known-good die</b>: each laser is burned in and tested before it meets the expensive silicon chip. The cost is the optical interface.</p>

<figure>
<svg viewBox="0 0 720 200">
  <g font-size="12">
    <text x="20" y="20">flip-chip</text>
    <rect x="20" y="120" width="200" height="40" fill="#8a8a8a" opacity="0.3"/>
    <rect x="20" y="104" width="90" height="16" fill="#8a8a8a" opacity="0.3"/>
    <rect x="130" y="104" width="90" height="16" fill="#9b7bff" opacity="0.5"/>
    <rect x="30" y="60" width="90" height="34" fill="#f5a524" opacity="0.5"/>
    <rect x="30" y="94" width="90" height="10" fill="#f5a524"/>
    <text x="40" y="82">InP die</text><text x="150" y="98" class="m">Si guide</text><text x="60" y="176" class="m">Si substrate</text>
    <text x="250" y="20">heterogeneous (bonded)</text>
    <rect x="250" y="120" width="200" height="40" fill="#8a8a8a" opacity="0.3"/>
    <rect x="250" y="104" width="200" height="16" fill="#9b7bff" opacity="0.5"/>
    <path d="M300 104 L320 92 H380 L400 104 Z" fill="#f5a524" opacity="0.8"/>
    <text x="318" y="86">III-V film</text><text x="300" y="176" class="m">Si guide below, taper couples</text>
    <text x="480" y="20">grown (quantum dot)</text>
    <rect x="480" y="120" width="220" height="40" fill="#8a8a8a" opacity="0.3"/>
    <rect x="490" y="80" width="110" height="40" fill="#f5a524" opacity="0.5"/>
    <rect x="490" y="96" width="110" height="6" fill="#f5a524"/>
    <rect x="610" y="96" width="90" height="12" fill="#9b7bff" opacity="0.5"/>
    <text x="498" y="74">GaAs/InAs QD stack</text><text x="510" y="176" class="m">buffer on Si, butt-coupled</text>
  </g>
  <g stroke="#76b900" stroke-width="2" fill="none"><path d="M120 99 H150"/><path d="M600 99 H625"/><path d="M320 110 H380" stroke-dasharray="4 3"/></g>
</svg>
<figcaption>Three ways to put III-V gain on a silicon chip. Flip-chip and epitaxial growth butt-couple a laser facet to a waveguide; heterogeneous bonding places the gain film over the silicon guide and transfers the light through an adiabatic taper with no facet.</figcaption>
</figure>

<p>Two effects set the butt-coupling loss. Mode mismatch: an InP laser mode is about 1 µm by 2–3 µm, a silicon wire mode 0.5 by 0.3 µm, so a spot-size converter on one or both sides is needed. Misalignment: for two matched Gaussian modes of radius \(w\) offset laterally by \(d\), the power coupling is</p>
$$\eta = \exp\left(-\frac{d^2}{w^2}\right),$$
<p>and for mismatched radii \(w_1, w_2\) with no offset, \(\eta = \left(2 w_1 w_2/(w_1^2 + w_2^2)\right)^2\) for a circular mode.</p>

<details class="worked" open><summary>Worked problem: flip-chip alignment budget</summary>
<p>A laser and a silicon spot-size converter both have mode radius 1.5 µm. What loss results from 0.5 µm and 1 µm lateral offsets, and what if the converter is omitted and the silicon mode radius is 0.5 µm?</p>
<p>At 0.5 µm: \(\eta = e^{-0.111} = 0.895\), 0.48 dB. At 1 µm: \(\eta = e^{-0.444} = 0.64\), 1.9 dB. The loss rises quadratically in dB with offset, so the bonder's tolerance matters a great deal. Without the converter, \(2w_1w_2/(w_1^2+w_2^2) = 1.5/2.5 = 0.6\), squared 0.36, a 4.4 dB loss even when perfectly aligned. Add an angled-facet or AR-coating reflection budget and practical flip-chip couplings land at 1–3 dB.</p>
</details>

<p><b>Micro-transfer printing</b> (µTP) makes the hybrid approach wafer-scale. Laser or amplifier "coupons" are fabricated on the InP wafer above a sacrificial layer, which is etched away to leave them tethered. A patterned elastomer stamp picks up an array of coupons at once and prints them onto target sites on the silicon wafer, where they adhere and are then interconnected. Printing alignment is typically ±1–1.5 µm (3σ), and the coupons can be partly processed and tested on the source wafer, so µTP sits between flip-chip and full heterogeneous integration. It also uses III-V material efficiently: coupons are packed densely on the InP wafer and printed sparsely on the silicon one.</p>

<h2>Heterogeneous integration: bonding III-V on silicon</h2>
<p>In heterogeneous integration, unpatterned InP epitaxial dies or wafers are bonded, epitaxy down, onto a processed silicon-on-insulator wafer, either by direct molecular (oxide) bonding or with a thin adhesive such as BCB. The InP substrate is removed, leaving a III-V film 1–3 µm thick above the silicon waveguides, and the laser mesas are then defined by lithography aligned to the silicon layer. Alignment is therefore the lithographic overlay, tens of nanometres, not the bonder's micrometre.</p>
<p>The light is shared between the two layers. Where the III-V mesa sits above a wide silicon waveguide, the two guides form supermodes with part of the field in the III-V gain region; tapering the silicon width under the mesa moves the mode adiabatically between the layers with low loss (below 0.5 dB per transition) and almost no reflection, because there is no facet. The confinement factor in the quantum wells is set by the silicon width, typically a few percent, giving the designer a knob that trades gain against loss and power handling. Laser mirrors and filters (Bragg gratings, rings, loop mirrors) are made in the silicon, so DFB, DBR and ring-Vernier lasers, as in the Single-frequency and tunable lasers chapter, are all available.</p>
<p>Intel brought this to volume in its 100G and 400G silicon photonic transceivers, reporting by 2023 more than 8 million shipped PICs carrying more than 32 million on-chip lasers. OpenLight (spun out of Juniper with Synopsys in 2022) offers a heterogeneous InP-on-silicon process through Tower Semiconductor. The costs are a more complex fab flow (III-V material in a silicon line, with contamination controls), a shared yield (a bad laser can scrap a good silicon chip, and the reverse), and heat.</p>

<details class="worked"><summary>Worked problem: the buried oxide as a thermal barrier</summary>
<p>A heterogeneous laser dissipates 0.15 W. Heat must flow down through 2 µm of buried oxide (\(k = 1.4\) W/(m·K)) into the silicon substrate. Assume the heat spreads over an effective footprint of 20 µm by 500 µm. Estimate the temperature rise from the oxide alone, and compare with 2 µm of silicon (\(k = 148\) W/(m·K)).</p>
<p>\(R_{th} = t/(kA) = 2\times10^{-6}/(1.4\times1\times10^{-8}) = 143\) K/W, so \(\Delta T = 0.15\times143 = 21\) K. The same thickness of silicon would give 1.4 K/W and 0.2 K. The oxide that confines light in SOI is a hundred times worse a heat conductor, so heterogeneous lasers run hotter than the same laser on its native InP substrate. Designs add <b>thermal shunts</b>: openings in the oxide filled with silicon or metal beside the mesa, and metal heat spreaders over it, which reduce the thermal resistance substantially at the cost of process steps.</p>
</details>

<h2>Quantum-dot lasers grown on silicon</h2>
<p>Growing III-V directly on silicon would remove bonding altogether, but the lattices do not match: GaAs is 4% larger than silicon, InP 8%. Relaxation of that strain creates <b>threading dislocations</b> that run up through the buffer into the active region. State-of-the-art GaAs-on-silicon buffers reach about \(10^6\)–\(10^7\) dislocations per cm², against below \(10^4\) cm\(^{-2}\) for native substrates. In a quantum-well laser each dislocation is a non-radiative recombination line: carriers diffuse micrometres in the plane of the well and find one, the threshold rises, and under operation the dislocations climb and multiply, so quantum-well lasers on silicon die within hours to days.</p>
<p><b>Quantum dots</b> change this. InAs dots a few nanometres high and about 20 nm across, at densities of a few times \(10^{10}\) cm\(^{-2}\) per layer, confine carriers in all three dimensions. A carrier captured by a dot cannot diffuse to a dislocation, so only the few dots that sit directly on a dislocation are lost. Lasers at 1.3 µm grown on silicon have reached low thresholds, continuous-wave operation above 100 °C, and extrapolated lifetimes of more than a million hours at moderate temperatures in the best reports, though high-temperature lifetime data are thinner than for InP lasers.</p>
<p>Quantum dots bring other advantages that matter for silicon photonics:</p>
<ul>
<li><b>Temperature stability.</b> The wide energy spacing of dot states, helped by p-type modulation doping, gives \(T_0\) well above 100 K, compared with 50–70 K for InGaAsP wells.</li>
<li><b>Small α-factor</b> (below 1 in the best devices), giving narrower linewidth, low chirp and, together with strong damping, tolerance to optical feedback 10–20 dB higher than quantum-well DFBs. That eases the missing-isolator problem from the Single-frequency and tunable lasers chapter.</li>
<li><b>Broad, inhomogeneous gain</b>, useful for mode-locked comb lasers.</li>
</ul>
<p>The weaknesses are low gain per dot layer (so cavities are long and many layers are stacked), limited modulation speed, cracking and wafer bow from the thermal-expansion mismatch of a thick buffer, and the need to couple the laser, which sits several micrometres above the silicon device layer, into silicon waveguides, usually by growing in recessed pockets and butt-coupling. As of 2026 quantum-dot lasers on silicon are in early commercialisation, while quantum-dot lasers on native GaAs substrates are already sold.</p>

<h2>External laser sources for CPO</h2>
<p>An <b>external laser source</b> (ELS) module keeps the lasers off the switch package entirely. The OIF External Laser Small Form Factor Pluggable (ELSFP) implementation agreement defines a front-panel module containing high-power DFB lasers, their drivers and thermoelectric control, delivering light through a blind-mate polarisation-maintaining fibre connector. Each output fibre carries from tens to a few hundred milliwatts, so the modules need eye-safety interlocks and shutters. Broadcom's and Nvidia's CPO switches both use front-panel laser modules of this kind, with each laser split to feed several modulators.</p>

<details class="worked"><summary>Worked problem: ELS power budget and energy per bit</summary>
<p>An ELS laser delivers +20 dBm (100 mW) into PM fibre. Losses: front-panel connector 0.5 dB, engine connector 0.5 dB, fibre-to-chip coupler 1.5 dB, and a 1:8 splitter (9 dB plus 1 dB excess). What reaches each modulator, and what is the laser's electrical cost per bit for 200 Gb/s lanes, if the module achieves 25% wall-plug efficiency including thermal control?</p>
<p>Total loss is 12.5 dB, so each modulator receives \(20 - 12.5 = 7.5\) dBm, 5.6 mW, enough for a modulator plus downstream loss. Electrical input is \(100/0.25 = 400\) mW for 8 lanes, 50 mW per lane, or \(0.05/(200\times10^9) = 0.25\) pJ/bit. The laser is a significant but not dominant part of a CPO link budget of a few pJ/bit; every dB of coupling loss saved cuts this by 21%.</p>
</details>

<h2>Reliability</h2>
<p>Laser reliability is quantified by the <b>FIT</b> rate, failures per \(10^9\) device-hours, and qualified under Telcordia GR-468 style test regimes. Wear-out is accelerated by temperature, current and optical power density. The temperature dependence is usually modelled with an Arrhenius factor,</p>
$$AF = \exp\left[\frac{E_a}{k_B}\left(\frac{1}{T_\text{use}} - \frac{1}{T_\text{stress}}\right)\right],$$
<p>with activation energy \(E_a\) typically assumed between 0.35 and 0.7 eV for gradual degradation of InP lasers. The dominant failure mechanisms are gradual degradation of the active region (defect growth, increasing threshold), facet degradation (catastrophic optical damage is rarer in InP than in GaAs lasers but still occurs at high power), degradation of the bonding interface or solder in hybrid and heterogeneous devices, and, for epitaxial growth on silicon, dislocation-driven degradation.</p>

<details class="worked"><summary>Worked problem: what failure rate does a switch see?</summary>
<p>A switch package integrates 1024 lasers, each 50 FIT at operating conditions. How often does a laser in the package fail? And what acceleration does a stress test at 85 °C give relative to 55 °C use for \(E_a = 0.7\) eV?</p>
<p>Total rate: \(1024\times50 = 5.1\times10^4\) FIT, or \(5.1\times10^{-5}\) per hour; over 8760 h, 0.45 failures per year, one every 2.2 years per switch. A cluster of 10,000 switches would see roughly 12 laser failures a day, each potentially requiring the replacement of a package worth far more than the laser. For acceleration, \(E_a/k_B = 0.7/8.617\times10^{-5} = 8120\) K, and \(1/328.15 - 1/358.15 = 2.55\times10^{-4}\) K\(^{-1}\), so \(AF = e^{2.07} \approx 8\). One thousand hours of stress represents only about 8000 h of use, which is why qualification relies on higher stress, current acceleration and large sample sizes.</p>
</details>

<h2>Temperature: threshold, efficiency and wavelength</h2>
<p>Threshold current grows with temperature approximately as</p>
$$I_{th}(T) = I_{th}(T_1)\,\exp\left(\frac{T - T_1}{T_0}\right),$$
<p>with characteristic temperature \(T_0\) about 50–70 K for InGaAsP wells, 70–100 K for AlGaInAs wells and well above 100 K for p-doped quantum dots. With \(T_0 = 60\) K, heating from 25 to 85 °C multiplies the threshold by \(e^{60/60} = 2.7\); with \(T_0 = 150\) K the factor is 1.5. The slope efficiency also falls, so at fixed current the output drops on both counts, and the heat dissipated rises, a positive feedback that ends in thermal roll-over. The wavelength drifts too: 0.08–0.1 nm/K for a DFB, against roughly 0.07–0.08 nm/K for silicon ring resonances, so lasers and rings integrated in the same hot spot drift almost together while an external laser does not, which is one reason ring-based engines need wavelength locking loops on every ring.</p>
<p>These numbers settle the architectural argument the Light sources chapter made qualitatively. Inside a CPO package at 70–90 °C, an integrated laser has more than double its room-temperature threshold, lower efficiency, a shorter life by the Arrhenius factor, and no way to be replaced. In a front-panel ELS module at 40–50 °C with its own thermoelectric control, the same laser is efficient, long-lived and swappable. Integrated lasers win where package temperature can be held down, laser count per package is small, or the laser is integrated so cheaply and reliably (as quantum-dot or heterogeneous lasers may become) that redundancy on chip solves the serviceability problem.</p>

<table>
<tr><th>Approach</th><th class="r">Coupling loss to Si (dB)</th><th>Alignment</th><th>Thermal path</th><th>Pre-test</th><th>Maturity (2026)</th></tr>
<tr><td>External laser source</td><td class="r">3–5 (connectors and coupler)</td><td>Fibre attach</td><td>Separate module, cooled</td><td>Full module</td><td>In CPO production</td></tr>
<tr><td>Flip-chip</td><td class="r">1–3</td><td>±0.5–1 µm bonder</td><td>Good (solder to Si)</td><td>Yes, known-good die</td><td>Production</td></tr>
<tr><td>Micro-transfer printing</td><td class="r">1–3 (butt) or taper</td><td>±1–1.5 µm print</td><td>Moderate</td><td>Partial</td><td>Early production</td></tr>
<tr><td>Heterogeneous bonding</td><td class="r">below 0.5 per taper</td><td>Lithographic</td><td>Limited by oxide; needs shunts</td><td>After bonding</td><td>Volume (Intel), foundry offers</td></tr>
<tr><td>QD epitaxy on Si</td><td class="r">1–3 (butt)</td><td>Lithographic</td><td>Good (on Si)</td><td>After growth</td><td>Early commercialisation</td></tr>
</table>

<div class="box num"><b>Numbers to remember</b>Butt coupling: η = exp(−d²/w²), 1.9 dB for 1 µm offset at 1.5 µm mode radius. Flip-chip 1–3 dB; heterogeneous taper below 0.5 dB. SiO₂ conducts heat 100 times worse than Si (1.4 against 148 W/(m·K)). Lattice mismatch: GaAs/Si 4%, InP/Si 8%; dislocations 10⁶–10⁷ cm⁻² on Si. T₀: 50–70 K for InGaAsP wells, above 100 K for p-doped dots. Arrhenius factor about 8 from 55 to 85 °C at 0.7 eV. 1000 lasers at 50 FIT: one failure every two years per package.</div>

<div class="box key"><b>Key idea</b>Each integration route moves cost between coupling loss, heat, yield and serviceability. Monolithic InP is ideal for compact transmitters but too costly for large silicon circuits; hybrid keeps known-good lasers at the price of alignment; heterogeneous bonding gives lithographic alignment and facet-free coupling at the price of process complexity and an oxide heat barrier; quantum dots make growth on silicon viable. For today's CPO switches, the Arrhenius law and the FIT arithmetic favour lasers in a cool, replaceable external module.</div>
`,
  quiz: [
    { q: "A laser and a waveguide both have 1.5 µm mode radius. What coupling loss does a 1 µm lateral offset cause?", o: ["About 0.5 dB", "About 4.4 dB", "About 1.9 dB", "About 0.1 dB"], a: 2, why: "η = exp(−d²/w²) = exp(−0.444) = 0.64, or 1.9 dB." },
    { q: "Why do quantum-dot lasers survive growth on silicon when quantum-well lasers do not?", o: ["Quantum dots have no lattice mismatch with silicon", "Carriers captured by dots cannot diffuse in-plane to threading dislocations, so few carriers recombine non-radiatively", "Quantum dots emit at a wavelength silicon does not absorb", "Quantum dots remove dislocations during growth"], a: 1, why: "In a well, carriers diffuse micrometres and find a dislocation; 3D confinement in dots localises them, so only dots on a dislocation are lost." },
    { q: "A laser has T₀ = 60 K. By what factor does its threshold rise between 25 °C and 85 °C?", o: ["About 1.4", "About 7.4", "About 2.0", "About 2.7"], a: 3, why: "I_th ∝ exp(ΔT/T₀) = exp(60/60) = e ≈ 2.7." },
    { q: "What is the Arrhenius acceleration factor between 55 °C use and 85 °C stress for Eₐ = 0.7 eV?", o: ["About 8", "About 1.5", "About 30", "About 300"], a: 0, why: "Eₐ/k = 8120 K; 1/328.15 − 1/358.15 = 2.55 × 10⁻⁴ K⁻¹; exp(2.07) ≈ 8." },
    { q: "A package holds 1000 lasers, each 50 FIT. Roughly how many laser failures per package per year?", o: ["0.044", "0.44", "4.4", "44"], a: 1, why: "1000 × 50 FIT = 5 × 10⁴ failures per 10⁹ h = 5 × 10⁻⁵ per hour; × 8760 h ≈ 0.44 per year." },
  ],
});
