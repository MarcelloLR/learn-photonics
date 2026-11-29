// Semiconductor devices tree, part 2: the pn junction and photodetectors.
MODULES.push({
  id: "dev-pn",
  group: "Semiconductor devices",
  title: "The pn junction",
  minutes: 50,
  summary: "Almost every photonic device is a pn junction under some bias: reverse-biased in photodiodes and depletion modulators, forward-biased in lasers and LEDs. This chapter derives the built-in potential, the depletion width and junction capacitance, the diode equation and its dark-current terms, and the two ways a junction breaks down.",
  objectives: [
    "Derive the built-in potential of a junction from Fermi-level alignment and evaluate it for Si, Ge and InP",
    "Solve Poisson's equation for an abrupt junction to get the depletion width, peak field and capacitance versus reverse bias",
    "Use a 1/C² versus V plot to extract doping and built-in potential",
    "Derive the ideal diode equation and compare diffusion and generation contributions to reverse current",
    "Estimate avalanche breakdown voltage from a critical field and distinguish avalanche from Zener breakdown",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A silicon depletion modulator is a pn junction running along a waveguide; a germanium photodiode is a pn (or pin) junction under a volt or two of reverse bias; a laser is a pn junction driven hard forward. A designer of any of these needs the same few numbers. How wide is the region swept free of carriers, and how does it grow with reverse bias? What capacitance does that region present to the driver or the amplifier? How much current leaks through in the dark? And how much voltage can the junction take before it breaks down?</p>
<p>Take a concrete case: a lateral junction in a 220 nm silicon rib, doped \(5\times10^{17}\ \text{cm}^{-3}\) on both sides, driven between 0 and −2 V. By the end of this chapter we will be able to say that the depletion region grows from about 69 to 123 nm and that the junction capacitance falls from about 0.33 to 0.19 pF per millimetre of waveguide. Those are the two numbers that set the modulator's efficiency and its speed in the Optical modulators chapter.</p>

<h2>Built-in potential</h2>
<p>Join a p-type and an n-type region of the same crystal. Before contact, the Fermi level sits near the valence band on the p side and near the conduction band on the n side (the Bands, carriers and doping chapter gave \(E_c - E_F = kT\ln(N_c/N_D)\)). Holes diffuse from p to n and electrons from n to p, leaving behind uncompensated ionized acceptors (negative) on the p side and ionized donors (positive) on the n side. That fixed charge creates a field pointing from n to p which opposes further diffusion. Equilibrium is reached when the Fermi level is flat across the whole structure, because a gradient in \(E_F\) would mean a net current.</p>
<p>Flat \(E_F\) means the bands bend by exactly the original difference in Fermi levels. Far into each side, \(p_{p0} = N_A\) and \(n_{n0} = N_D\), and the minority densities are \(n_i^2/N_A\) and \(n_i^2/N_D\). Electrons obey Boltzmann statistics in the electrostatic potential, so the ratio of electron densities across the junction is \(e^{qV_{bi}/kT}\):</p>
$$\frac{n_{n0}}{n_{p0}} = \frac{N_D}{n_i^2/N_A} = e^{qV_{bi}/kT} \quad\Rightarrow\quad V_{bi} = \frac{kT}{q}\ln\frac{N_A N_D}{n_i^2}.$$
<p>The built-in potential grows only logarithmically with doping, but it depends strongly on the gap through \(n_i^2 \propto e^{-E_g/kT}\). For heavy doping on both sides \(qV_{bi}\) approaches \(E_g\), never exceeding it in a non-degenerate junction. \(V_{bi}\) cannot be measured with a voltmeter: contact potentials at the metal terminals cancel it exactly. It shows up instead in the capacitance and in the forward voltage at which current turns on.</p>

<table>
<tr><th>Material</th><th class="r">E_g (eV)</th><th class="r">ε_r</th><th class="r">n_i at 300 K (cm⁻³)</th><th class="r">V_bi, N_A = 10¹⁸, N_D = 10¹⁶ (V)</th></tr>
<tr><td>Ge</td><td class="r">0.66</td><td class="r">16.0</td><td class="r">2×10¹³</td><td class="r">0.44</td></tr>
<tr><td>Si</td><td class="r">1.12</td><td class="r">11.7</td><td class="r">1.0×10¹⁰</td><td class="r">0.83</td></tr>
<tr><td>InP</td><td class="r">1.34</td><td class="r">12.5</td><td class="r">~1.3×10⁷</td><td class="r">1.18</td></tr>
<tr><td>GaAs</td><td class="r">1.42</td><td class="r">12.9</td><td class="r">~2×10⁶</td><td class="r">1.27</td></tr>
</table>

<h2>The depletion approximation</h2>
<p>The transition from neutral p to neutral n material happens over a few Debye lengths at each edge (about 40 nm at \(10^{16}\ \text{cm}^{-3}\) in silicon, much less at higher doping). The <b>depletion approximation</b> replaces those soft edges with sharp ones: between \(-x_p\) and \(x_n\) there are no free carriers at all, and outside that region the material is neutral. The approximation works because the carrier density falls exponentially with potential, so a few \(kT\) of band bending is enough to empty a region.</p>
<p>Inside the region the charge density is \(-qN_A\) on the p side and \(+qN_D\) on the n side. Poisson's equation \(dE/dx = \rho/\varepsilon_s\) then gives a field that is piecewise linear, zero at both edges, with its peak magnitude at the metallurgical junction:</p>
$$|E_\text{max}| = \frac{qN_A x_p}{\varepsilon_s} = \frac{qN_D x_n}{\varepsilon_s}.$$
<p>The two expressions must agree, which is charge neutrality: \(N_A x_p = N_D x_n\). The depletion region extends further into the lightly doped side. Integrating the field once more gives the voltage across the region, the area of the field triangle, \(V_{bi} + V_R = \tfrac12 |E_\text{max}|\,W\), with \(W = x_n + x_p\) and \(V_R\) the applied reverse bias. Eliminating \(E_\text{max}\) and \(x_n/x_p\):</p>
$$W = \sqrt{\frac{2\varepsilon_s (V_{bi} + V_R)}{q}\left(\frac{1}{N_A} + \frac{1}{N_D}\right)}, \qquad |E_\text{max}| = \frac{2(V_{bi}+V_R)}{W}.$$

<figure>
<svg viewBox="0 0 720 260">
  <line x1="40" y1="70" x2="680" y2="70" stroke="#8a8a8a"/>
  <rect x="300" y="70" width="60" height="50" fill="#9b7bff" fill-opacity="0.35" stroke="#9b7bff"/>
  <rect x="360" y="40" width="0" height="30" fill="none"/>
  <rect x="360" y="52" width="180" height="18" fill="#2fd5b4" fill-opacity="0.35" stroke="#2fd5b4"/>
  <text x="290" y="140" font-size="12">−qN_A</text><text x="440" y="46" font-size="12">+qN_D</text>
  <text x="60" y="60" class="m" font-size="12">p (neutral)</text><text x="580" y="60" class="m" font-size="12">n (neutral)</text>
  <text x="20" y="74" class="m" font-size="12">ρ</text>
  <line x1="300" y1="30" x2="300" y2="240" stroke="#8a8a8a" stroke-dasharray="4 4"/>
  <line x1="540" y1="30" x2="540" y2="240" stroke="#8a8a8a" stroke-dasharray="4 4"/>
  <line x1="360" y1="30" x2="360" y2="240" stroke="#8a8a8a" stroke-dasharray="2 3"/>
  <text x="285" y="254" font-size="12">−x_p</text><text x="352" y="254" font-size="12">0</text><text x="532" y="254" font-size="12">x_n</text>
  <line x1="40" y1="230" x2="680" y2="230" stroke="#8a8a8a"/>
  <path d="M300 230 L360 165 L540 230" fill="#76b900" fill-opacity="0.2" stroke="#76b900" stroke-width="2.5"/>
  <text x="370" y="160" font-size="12">|E_max|</text>
  <text x="20" y="225" class="m" font-size="12">|E|</text>
  <text x="560" y="200" class="m" font-size="12">area under |E| = V_bi + V_R</text>
  <text x="560" y="140" class="m" font-size="12">N_A x_p = N_D x_n</text>
</svg>
<figcaption>Abrupt junction with \(N_A = 3N_D\). Top: the space charge is a negative block on the p side and a positive block, three times wider and one third as tall, on the n side. Bottom: the field magnitude rises linearly through each block and peaks at the junction; the area of the triangle is the total potential drop.</figcaption>
</figure>

<p>Three consequences follow. First, \(W \propto \sqrt{V_{bi}+V_R}\): quadrupling the total potential doubles the width. Second, for a <b>one-sided junction</b> (say \(N_A \gg N_D\)) the heavy side drops out and \(W \approx \sqrt{2\varepsilon_s(V_{bi}+V_R)/qN_D}\), almost all of it in the light side. Third, the peak field grows as \(\sqrt{V_{bi}+V_R}\) times \(\sqrt{N}\) of the lighter side; heavily doped junctions reach high fields at low voltage, which matters for breakdown and tunnelling below.</p>

<details class="worked" open><summary>Worked problem: a one-sided silicon junction</summary>
<p>Silicon with \(N_A = 10^{17}\) and \(N_D = 10^{16}\ \text{cm}^{-3}\), \(\varepsilon_s = 11.7\times8.854\times10^{-14} = 1.036\times10^{-12}\) F/cm. Find \(V_{bi}\), \(W\), \(E_\text{max}\) at 0 V and at 5 V reverse.</p>
<p>\(V_{bi} = 0.02585\ln(10^{33}/10^{20}) = 0.02585\times29.93 = 0.774\) V.</p>
<p>At 0 V: \(W = \sqrt{2\times1.036\times10^{-12}\times0.774/1.602\times10^{-19}\times1.1\times10^{-16}} = 3.32\times10^{-5}\) cm = 0.33 µm, of which \(x_n = W\,N_A/(N_A+N_D) = 0.30\) µm lies in the n side. \(E_\text{max} = 2\times0.774/3.32\times10^{-5} = 4.7\times10^{4}\) V/cm.</p>
<p>At 5 V reverse the total potential is 5.77 V, 7.46 times larger, so \(W\) grows by \(\sqrt{7.46} = 2.73\) to 0.91 µm and \(E_\text{max}\) to \(1.27\times10^{5}\) V/cm. Even with no applied bias the field is about 5 V/µm, strong enough to sweep a photogenerated carrier across in a few picoseconds: a photodiode works at zero bias, just more slowly and over a thinner region.</p>
</details>

<h2>Junction capacitance</h2>
<p>A small increase \(dV_R\) in reverse bias widens the depletion region and uncovers extra charge \(dQ = qN_D\,dx_n\) per unit area at one edge and an equal and opposite amount at the other. The junction behaves as a parallel-plate capacitor with plate spacing \(W\), whatever the doping profile:</p>
$$\frac{C_j}{A} = \frac{dQ}{dV_R} = \frac{\varepsilon_s}{W} = \sqrt{\frac{q\varepsilon_s}{2(V_{bi}+V_R)}\,\frac{N_A N_D}{N_A+N_D}}.$$
<p>The capacitance falls as \((V_{bi}+V_R)^{-1/2}\) for an abrupt junction. A linearly graded junction (doping varying linearly through zero) gives \(C \propto (V_{bi}+V_R)^{-1/3}\); a hyperabrupt profile, with doping falling away from the junction, gives a steeper dependence and is used in varactor diodes for voltage-controlled oscillators. A useful unit for photonic devices is fF/µm²: the 0.33 µm junction above has \(1.036\times10^{-12}/3.32\times10^{-5} = 3.1\times10^{-8}\) F/cm², or 0.31 fF/µm².</p>
<h3>C–V profiling</h3>
<p>Squaring and inverting the one-sided result gives a straight line:</p>
$$\frac{1}{(C_j/A)^2} = \frac{2(V_{bi}+V_R)}{q\varepsilon_s N}.$$
<p>Plot \(1/C^2\) against \(V_R\): the slope gives the doping \(N\) of the light side and the intercept on the voltage axis gives \(-V_{bi}\). For a non-uniform profile the local slope gives the doping at the depletion edge, \(N(W) = 2/(q\varepsilon_s A^2\,d(1/C^2)/dV)\), which is how the doping under a photodiode or modulator is checked on a production wafer. The method needs an accurate area and a frequency low enough that the series resistance does not distort the reading.</p>

<div class="lab-slot" data-lab="dev-pn"></div>

<details class="worked"><summary>Worked problem: capacitance of a depletion modulator</summary>
<p>Return to the opening question: a lateral silicon junction doped \(5\times10^{17}\ \text{cm}^{-3}\) on each side, with a junction 220 nm tall (ignoring the thinner slab and fringing fields).</p>
<p>\(V_{bi} = 0.02585\ln(2.5\times10^{35}/10^{20}) = 0.92\) V. At 0 V, \(W = \sqrt{2\varepsilon_s\times0.92/q\times(4\times10^{-18})} = 69\) nm; at 2 V reverse, the total potential is 2.92 V and \(W = 69\times\sqrt{2.92/0.92} = 123\) nm. The capacitance per unit area is \(\varepsilon_s/W\): 1.50 fF/µm² at 0 V, 0.84 fF/µm² at −2 V. Multiplying by the 0.22 µm height gives 0.33 fF/µm, or 0.33 pF/mm, at 0 V and 0.19 pF/mm at −2 V.</p>
<p>The depletion edge on each side moves by only \((123-69)/2 = 27\) nm for 2 V, which is why the index change is small and Mach-Zehnder modulators are millimetres long, while a 5 µm-radius ring with a 31 µm circumference presents only about 6–10 fF. The peak field at −2 V is \(2\times2.92/1.23\times10^{-5} = 4.7\times10^{5}\) V/cm, within a factor of two of the silicon breakdown field at this doping: modulator doping and drive swing cannot both be raised freely.</p>
</details>

<h2>The diode equation</h2>
<p>Apply a forward voltage \(V\). The barrier drops from \(V_{bi}\) to \(V_{bi} - V\), and the Boltzmann argument that gave \(V_{bi}\) now says the minority densities at the depletion edges rise by \(e^{qV/kT}\), the <b>law of the junction</b>:</p>
$$p_n(x_n) = \frac{n_i^2}{N_D}\,e^{qV/kT}, \qquad n_p(-x_p) = \frac{n_i^2}{N_A}\,e^{qV/kT}.$$
<p>The injected minority carriers diffuse into the neutral regions and recombine. With lifetime \(\tau_p\) and diffusion coefficient \(D_p\), the continuity equation \(D_p\,d^2\Delta p/dx^2 = \Delta p/\tau_p\) gives an excess that decays as \(e^{-x/L_p}\), with diffusion length \(L_p = \sqrt{D_p\tau_p}\). The hole current at the edge is \(qD_p\,\Delta p(x_n)/L_p\). Adding the electron current injected into the p side:</p>
$$I = I_0\left(e^{qV/kT} - 1\right), \qquad I_0 = qAn_i^2\left(\frac{D_p}{L_pN_D} + \frac{D_n}{L_nN_A}\right).$$
<p>This is the ideal (Shockley) diode equation. The \(-1\) term matters in reverse bias, where the current saturates at \(-I_0\): minority carriers within a diffusion length of the junction wander to the edge and are swept across by the field. Three features are worth noting. The current is carried by minority carriers, so the lightly doped side dominates \(I_0\). \(I_0 \propto n_i^2\), so it scales as \(e^{-E_g/kT}\) and depends steeply on temperature and gap. And in forward bias the current rises tenfold every \(kT\ln10/q = 59.5\) mV at 300 K.</p>
<h3>Generation current and ideality</h3>
<p>Real diodes have a second current. Inside the depletion region \(np \ll n_i^2\), so SRH centres generate pairs instead of recombining them, at a rate of about \(n_i/2\tau\), and the field sweeps them out. The reverse generation current is</p>
$$J_\text{gen} \approx \frac{qn_iW}{2\tau}.$$
<p>It scales with \(n_i\) rather than \(n_i^2\), so it dominates in wide-gap materials at room temperature, and it grows with reverse bias because \(W\) does. In forward bias the corresponding recombination current varies as \(e^{qV/2kT}\). A measured forward curve is therefore written \(I = I_0(e^{qV/nkT}-1)\) with an <b>ideality factor</b> \(n\) between 1 (diffusion) and 2 (depletion-region recombination). At high current, series resistance bends the curve further.</p>
<p>Forward bias also stores minority charge in the neutral regions, \(Q = I\tau\), which appears as a <b>diffusion capacitance</b> \(C_d = \tau\,dI/dV = \tau I/(nkT/q)\). At 1 mA and \(\tau = 1\) ns it is about 39 pF, far larger than any depletion capacitance. That is the reason carrier-injection modulators are slow and why a laser's direct modulation speed is limited by carrier lifetime and photon dynamics, as the LEDs and laser diodes chapter discusses.</p>

<details class="worked"><summary>Worked problem: diffusion versus generation in Si and Ge</summary>
<p>Use the junction above (\(N_A = 10^{17}\), \(N_D = 10^{16}\ \text{cm}^{-3}\)) with \(\tau_n = \tau_p = 1\) µs, \(D_p = 12\) and \(D_n = 21\ \text{cm}^2/\text{s}\).</p>
<p>\(L_p = \sqrt{12\times10^{-6}} = 35\) µm and \(L_n = 46\) µm. Hole term: \(qD_p(n_i^2/N_D)/L_p = 1.6\times10^{-19}\times12\times10^{4}/3.46\times10^{-3} = 5.6\times10^{-12}\ \text{A/cm}^2\); the electron term adds \(0.7\times10^{-12}\), so \(J_0 \approx 6.3\times10^{-12}\ \text{A/cm}^2\). At 0.6 V forward a 1 mm² diode carries \(6.3\times10^{-14}\times e^{0.6/0.02585} \approx 0.75\) mA.</p>
<p>The generation current at zero bias is \(qn_iW/2\tau = 1.6\times10^{-19}\times10^{10}\times3.3\times10^{-5}/2\times10^{-6} = 2.7\times10^{-8}\ \text{A/cm}^2\), about 4000 times the diffusion term. In silicon the reverse current is generation current. Repeat in germanium: \(n_i\) is 2000 times larger, so the generation current rises 2000-fold and the diffusion current four million-fold, and both compete. A germanium junction is intrinsically leaky, and its leakage has two temperature dependences: generation with activation energy near \(E_g/2\) and diffusion near \(E_g\). The dark-current consequences are taken up in the Photodetectors chapter.</p>
</details>

<h2>Breakdown</h2>
<p>Raise the reverse bias far enough and the current rises abruptly. Two mechanisms are responsible.</p>
<p><b>Avalanche breakdown.</b> A carrier crossing a high-field region gains energy faster than phonons can remove it; with more than roughly \(1.5E_g\) of kinetic energy it can knock a valence electron into the conduction band, creating a new electron-hole pair. The rates per unit length are the ionization coefficients \(\alpha_n\) and \(\alpha_p\), which rise steeply with field. Each new carrier can ionize in turn, and when the chain becomes self-sustaining the current diverges. In practice breakdown occurs when the peak field reaches a <b>critical field</b> \(E_\text{crit}\), roughly \(3\)–\(6\times10^{5}\) V/cm in silicon depending on doping, about \(1\)–\(2\times10^{5}\) V/cm in germanium and about \(5\)–\(7\times10^{5}\) V/cm in InP. Setting \(E_\text{max} = E_\text{crit}\) in a one-sided junction gives</p>
$$V_{BR} \approx \frac{\varepsilon_s E_\text{crit}^2}{2qN}.$$
<p>For silicon with \(N = 10^{16}\ \text{cm}^{-3}\) and \(E_\text{crit} \approx 4\times10^{5}\) V/cm this gives about 50 V (measured values are 50–60 V); at \(10^{15}\) it is several hundred volts. The same junction in germanium, with \(E_\text{crit} \approx 2\times10^{5}\) V/cm, breaks down near 18 V. The avalanche process is put to use in avalanche photodiodes, where a controlled gain of 5–20 is obtained just below breakdown.</p>
<p><b>Zener (tunnelling) breakdown.</b> In a junction doped above about \(10^{18}\ \text{cm}^{-3}\) on both sides, the depletion region is only a few tens of nanometres wide and the bands are tilted so steeply that a valence electron on the p side faces a conduction band state at the same energy on the n side, separated by a thin triangular barrier. The electron tunnels through. Tunnelling depends on barrier width rather than on accumulated energy, so it sets in at low voltage, typically below about \(4E_g/q\) (roughly 4–5 V in silicon). Avalanche dominates above about \(6E_g/q\); in between both contribute.</p>
<table>
<tr><th>Property</th><th>Avalanche</th><th>Zener (tunnelling)</th></tr>
<tr><td>Doping</td><td>moderate on at least one side</td><td>heavy on both sides</td></tr>
<tr><td>Typical V_BR in Si</td><td>above ~7 V, up to kV</td><td>below ~5 V</td></tr>
<tr><td>Temperature coefficient</td><td>positive (phonon scattering rises)</td><td>negative (gap shrinks)</td></tr>
<tr><td>Onset</td><td>sharp knee</td><td>soft</td></tr>
</table>
<p>Narrow-gap materials suffer from tunnelling at modest fields. In an InGaAs photodiode band-to-band tunnelling sets in near \(2\)–\(3\times10^{5}\) V/cm, which is why InGaAs/InP avalanche photodiodes keep the field in the InGaAs absorber low and put the avalanche in a separate InP layer. Junction edges also matter: field crowding at a curved edge or a sharp corner lowers the breakdown voltage, so practical devices use guard rings or bevelled mesas.</p>

<div class="box num"><b>Numbers to remember</b>V_bi = (kT/q) ln(N_A N_D/n_i²): about 0.8–0.9 V in Si, 0.4 V in Ge, 1.2 V in InP. W ∝ √(V_bi + V_R); one-sided Si at 10¹⁶ cm⁻³: W ≈ 0.33 µm at 0 V. C/A = ε/W ≈ 0.10 fF/µm² ÷ W[µm] in Si (0.31 fF/µm² at 0.33 µm). Forward current: 60 mV per decade at n = 1. Si critical field 3–6×10⁵ V/cm; V_BR ≈ 50–60 V at 10¹⁶ cm⁻³. Zener below ~4E_g/q.</div>

<div class="box key"><b>Key idea</b>Fermi-level alignment sets a built-in potential that depends on the gap; Poisson's equation with the depletion approximation turns that potential plus the applied bias into a width, a triangular field and a capacitance ε/W. Minority carriers injected or collected at the depletion edges give the exponential diode law, generation in the depletion region adds a leakage proportional to n_i, and a peak field near the critical value sets breakdown. Every detector, modulator and laser in the following chapters is one of these junctions in a particular regime.</div>
`,
  quiz: [
    { q: "A one-sided Si junction has W = 0.4 µm at a total potential (V_bi + V_R) of 1 V. What is W at a total potential of 9 V?", o: ["0.8 µm", "1.2 µm", "3.6 µm", "0.13 µm"], a: 1, why: "W ∝ √(V_bi + V_R); √9 = 3, so W = 1.2 µm." },
    { q: "Compared with a Si junction of identical doping (n_i = 10¹⁰ cm⁻³), how much lower is the built-in potential of a Ge junction (n_i = 2×10¹³ cm⁻³) at 300 K?", o: ["About 0.10 V", "About 0.20 V", "About 0.39 V", "About 0.46 V"], a: 2, why: "ΔV_bi = (kT/q) ln(n_i,Ge²/n_i,Si²) = 2 × 0.0259 × ln(2000) ≈ 0.39 V." },
    { q: "A 1/C² versus V_R plot of a one-sided junction is a straight line. What does its slope give?", o: ["The doping of the lightly doped side", "The built-in potential", "The doping of the heavily doped side", "The minority-carrier lifetime"], a: 0, why: "1/C² = 2(V_bi + V_R)/(qε_s N A²): the slope is set by N of the light side, into which the depletion region extends. The intercept gives V_bi." },
    { q: "In a silicon photodiode at room temperature, which current usually dominates the reverse leakage?", o: ["Diffusion current ∝ n_i²", "Zener tunnelling current", "Diffusion capacitance current", "Generation current in the depletion region ∝ n_i"], a: 3, why: "With n_i = 10¹⁰ cm⁻³ the generation term qn_iW/2τ exceeds the diffusion term by orders of magnitude (about 4000× in the worked example). In narrow-gap Ge the diffusion term catches up." },
    { q: "A diode's reverse breakdown voltage falls as temperature rises. Which mechanism is most likely?", o: ["Avalanche multiplication", "Zener (band-to-band) tunnelling", "Thermal runaway of diffusion current", "Punch-through of the depletion region"], a: 1, why: "The gap shrinks with temperature, thinning the tunnelling barrier, so Zener breakdown has a negative coefficient. Avalanche breakdown rises with temperature because phonon scattering takes more energy from carriers." },
  ],
});

MODULES.push({
  id: "dev-detectors",
  group: "Semiconductor devices",
  title: "Photodetectors",
  minutes: 50,
  summary: "A photodiode is a reverse-biased junction that turns each absorbed photon into a carrier pair and sweeps it out. This chapter covers absorption and responsivity, PIN and Ge-on-Si structures, the transit-time and RC limits to bandwidth, dark current, and the avalanche photodiode's gain and excess noise, ending with single-photon avalanche diodes.",
  objectives: [
    "Compute responsivity from quantum efficiency, absorber thickness and absorption coefficient, and choose an absorber material for a wavelength",
    "Estimate the transit-time and RC bandwidth limits of a PIN photodiode and find the thickness that balances them",
    "Identify the physical sources of dark current and judge when dark current matters for a receiver",
    "Compute an APD's excess noise factor from the ionization ratio and find the gain that maximizes SNR",
    "Explain Geiger-mode operation of a SPAD and the trade-offs between detection efficiency, dark counts and dead time",
  ],
  body: String.raw`
<h2>The question</h2>
<p>Three receivers need three different detectors. A 200 Gb/s PAM4 lane in a co-packaged optics engine needs a 1310 nm detector with about 1 A/W and more than 50 GHz of bandwidth, made in the same silicon process as the modulators. A 25 Gb/s passive optical network receiver at 1270 nm, at the end of 20 km of fibre and a 1:64 splitter, needs 5–10 dB more sensitivity than an amplifier-limited PIN can deliver. A LiDAR or quantum-communication receiver needs to register single photons with picosecond timing. All three are pn junctions from the previous chapter in different regimes: a PIN photodiode at a volt or two of reverse bias, an avalanche photodiode just below breakdown, and a single-photon avalanche diode above breakdown.</p>
<p>The Photodetectors and fibre coupling chapter of the Integrated photonics tree already covers the Ge waveguide detector as used in a silicon photonic link and the TIA-limited sensitivity of a PAM4 receiver. This chapter supplies the device physics underneath: what sets the responsivity, the speed, the dark current and the gain.</p>

<h2>Absorption and responsivity</h2>
<p>Light entering an absorber decays as \(P(z) = P_0e^{-\alpha z}\), where the absorption coefficient \(\alpha\) is large above the gap in a direct material and small near an indirect edge (the Bands, carriers and doping chapter explained why). A surface-normal photodiode with front reflectance \(R_f\) and absorber thickness \(d\) has an <b>external quantum efficiency</b></p>
$$\eta = (1 - R_f)\left(1 - e^{-\alpha d}\right)\eta_\text{coll},$$
<p>where \(\eta_\text{coll}\) is the fraction of generated pairs that reach the contacts before recombining. Pairs generated in the depleted region are collected almost perfectly; pairs generated in a neutral region must diffuse to the depletion edge, slowly and with some loss. Each collected pair delivers one electron of charge to the external circuit, so the photocurrent per watt, the <b>responsivity</b>, is</p>
$$\mathcal{R} = \frac{\eta q\lambda}{hc} = \eta\,\frac{\lambda[\mu\text{m}]}{1.24}\ \ \text{A/W}.$$
<p>The ideal values are 0.69 A/W at 850 nm, 1.06 A/W at 1310 nm and 1.25 A/W at 1550 nm. Responsivity rises with wavelength because each photon carries less energy, until the photon energy falls below the gap and \(\alpha\) collapses. A photodiode without gain cannot exceed \(\eta = 1\), so any quoted responsivity above \(\lambda/1.24\) signals gain or a measurement error.</p>
<table>
<tr><th>Absorber</th><th>Useful range</th><th class="r">α at key wavelength (cm⁻¹)</th><th class="r">1/α (µm)</th><th>Typical use</th></tr>
<tr><td>Si</td><td>400–1000 nm</td><td class="r">~500 at 850 nm</td><td class="r">~19</td><td>Visible, 850 nm at low speed, cameras, 905 nm LiDAR</td></tr>
<tr><td>GaAs</td><td>400–860 nm</td><td class="r">~10⁴ at 850 nm</td><td class="r">~1</td><td>850 nm multimode receivers</td></tr>
<tr><td>Ge (on Si)</td><td>800–1600 nm</td><td class="r">~7×10³ at 1310 nm</td><td class="r">~1.4</td><td>Silicon photonics receivers, O- and C-band</td></tr>
<tr><td>Ge (on Si)</td><td></td><td class="r">~2–4×10³ at 1550 nm</td><td class="r">3–5</td><td>Falls steeply in the L-band</td></tr>
<tr><td>In₀.₅₃Ga₀.₄₇As</td><td>900–1650 nm</td><td class="r">~7×10³ at 1550 nm</td><td class="r">~1.4</td><td>Telecom PINs and APDs, power monitors</td></tr>
</table>
<p>Two rows explain the industry. Silicon at 850 nm needs tens of microns of absorber, which is incompatible with high speed, so 850 nm multimode links use GaAs photodiodes. Germanium at 1550 nm sits near its direct edge, and the absorption there depends on the 0.2–0.25% tensile strain left in Ge grown on Si and on temperature: a waveguide detector a few tens of microns long absorbs fully at 1310 nm but loses responsivity beyond about 1580 nm.</p>

<h2>The PIN photodiode</h2>
<p>A plain pn junction makes a poor detector: its depletion region is thin, so much of the light is absorbed in neutral material, and those carriers arrive late by diffusion and produce a slow tail on the impulse response. The fix is to put a lightly doped (intrinsic) layer of thickness \(d\) between the p and n contacts. Under a volt or two of reverse bias the whole i-layer is depleted, with a nearly uniform field \(E \approx (V_{bi}+V_R)/d\) (Poisson's equation with almost no charge in the middle), large enough to drive both carriers at their saturation velocity. The depletion width no longer depends much on bias, so neither do the capacitance and the speed.</p>
<p>In an InGaAs PIN the absorber is the i-layer, sandwiched between InP layers which are transparent at 1550 nm (\(E_g = 1.34\) eV). Light can enter through the InP substrate or the top contact, and the wide-gap layers keep surface recombination and diffusion current low.</p>
<h3>Ge-on-Si</h3>
<p>Ge and Si differ in lattice constant by 4.2%, so germanium cannot be grown on silicon without dislocations. The standard process grows a thin low-temperature Ge seed layer (around 350–400 °C) that relaxes by forming misfit dislocations confined at the interface, then a thicker high-temperature layer, then cyclic anneals that let threading dislocations glide and annihilate. The result is about \(10^{6}\)–\(10^{7}\) threading dislocations per cm², each a line of SRH centres that adds dark current. Because Ge contracts more than Si on cooling from the growth temperature, the film ends up under 0.2–0.25% biaxial tensile strain, which narrows the direct gap from 0.80 eV to about 0.77 eV and extends the absorption edge by some tens of nanometres. Ge is grown selectively in oxide windows on the silicon waveguide, and the pin junction is formed either vertically (p+ silicon below, n+ Ge on top) or laterally with implanted contacts in the silicon or Ge on each side.</p>

<figure>
<svg viewBox="0 0 720 230">
  <rect x="60" y="150" width="600" height="40" fill="#8a8a8a" fill-opacity="0.15" stroke="#8a8a8a"/>
  <text x="70" y="176" class="m" font-size="12">buried oxide</text>
  <rect x="120" y="110" width="480" height="40" fill="#9b7bff" fill-opacity="0.25" stroke="#9b7bff"/>
  <text x="130" y="135" font-size="12">p+ Si</text><text x="530" y="135" font-size="12">p+ Si</text>
  <rect x="260" y="40" width="200" height="70" fill="#2fd5b4" fill-opacity="0.25" stroke="#2fd5b4" stroke-width="2"/>
  <text x="318" y="70" font-size="13">i-Ge absorber</text><text x="330" y="90" class="m" font-size="12">0.5–1 µm thick</text>
  <rect x="300" y="22" width="120" height="18" fill="#f5a524" fill-opacity="0.35" stroke="#f5a524"/>
  <text x="335" y="36" font-size="12">n+ Ge</text>
  <line x1="360" y1="22" x2="360" y2="8" stroke="#76b900" stroke-width="2"/><text x="370" y="14" class="m" font-size="12">cathode</text>
  <line x1="150" y1="110" x2="150" y2="60" stroke="#76b900" stroke-width="2"/><text x="100" y="54" class="m" font-size="12">anode</text>
  <line x1="570" y1="110" x2="570" y2="60" stroke="#76b900" stroke-width="2"/><text x="560" y="54" class="m" font-size="12">anode</text>
  <text x="80" y="215" class="m" font-size="12">light travels into the page along a Ge region 10–50 µm long; carriers drift vertically over ~0.5 µm</text>
</svg>
<figcaption>Cross-section of a vertical Ge-on-Si waveguide photodiode. The light path (along the waveguide) and the carrier path (vertical) are perpendicular, so absorption length and transit distance are set independently.</figcaption>
</figure>

<h2>Bandwidth: transit time and RC</h2>
<p>Two effects limit the speed of a PIN. The first is <b>transit time</b>: a carrier generated at the far side of the i-layer must drift across distance \(d\) at saturation velocity. For uniform absorption, the current impulse response is roughly a trapezoid lasting \(d/v\), and its 3 dB bandwidth is about</p>
$$f_\text{tr} \approx 0.45\,\frac{v_\text{sat}}{d}.$$
<p>The slower carrier, usually the hole, dominates; for InGaAs and Ge a working value of \(v \approx 5\)–\(6\times10^{6}\) cm/s gives \(f_\text{tr} \approx 25\) GHz for a 1 µm layer. The second is the <b>RC limit</b>: the diode is a parallel-plate capacitor \(C = \varepsilon A/d\) driving a load and its own series resistance,</p>
$$f_{RC} = \frac{1}{2\pi(R_s + R_L)C}, \qquad \frac{1}{f_{3\text{dB}}^2} \approx \frac{1}{f_\text{tr}^2} + \frac{1}{f_{RC}^2}.$$
<p>The two limits pull \(d\) in opposite directions. Thinning the absorber shortens the transit time but raises the capacitance and lowers \(\eta\). For a surface-normal device there is an optimum thickness, and above it the bandwidth-efficiency product is roughly fixed. Waveguide detectors break this trade by making the absorption length a lateral dimension (tens of microns) while the transit distance stays at a fraction of a micron, as the figure above shows. A Ge waveguide detector of 0.5 × 15 µm has a capacitance of a few femtofarads and reaches 50–70 GHz in production processes, with research devices above 100 GHz. In a receiver the TIA input stage sets the effective load, so the photodiode capacitance enters the TIA design in the Photodiode receivers and transimpedance amplifiers chapter.</p>

<details class="worked" open><summary>Worked problem: thickness of a surface-normal InGaAs PIN</summary>
<p>A 20 µm-diameter InGaAs PIN at 1550 nm (\(\alpha = 0.7\ \mu\text{m}^{-1}\), \(\varepsilon_r = 13.9\), \(v = 6\times10^{6}\) cm/s), AR-coated, with \(R_s + R_L = 60\ \Omega\). Compare \(d = 1\) µm and \(d = 2\) µm.</p>
<p>\(d = 1\) µm: \(C = 13.9\times8.854\times10^{-12}\times\pi(10^{-5})^2/10^{-6} = 39\) fF, so \(f_{RC} = 1/(2\pi\times60\times39\ \text{fF}) = 69\) GHz. \(f_\text{tr} = 0.45\times6\times10^{4}/10^{-6} = 27\) GHz. Combined: about 25 GHz. \(\eta = 1 - e^{-0.7} = 0.50\), so \(\mathcal{R} = 0.50\times1.25 = 0.63\) A/W.</p>
<p>\(d = 2\) µm: the capacitance halves, so \(f_{RC} = 137\) GHz, but \(f_\text{tr}\) halves to 13.5 GHz, and the combined bandwidth is 13 GHz. \(\eta = 1 - e^{-1.4} = 0.75\) and \(\mathcal{R} = 0.94\) A/W.</p>
<p>The thicker device trades half its bandwidth for 50% more responsivity, and the device is transit-limited in both cases. A back-illuminated device with a metal mirror on top doubles the optical path for the same \(d\), which is how commercial 25–50 GHz surface-normal PINs reach 0.7–0.9 A/W.</p>
</details>

<h2>Dark current</h2>
<p>With no light, a reverse-biased photodiode still passes a current \(I_d\). The previous chapter identified the bulk mechanisms, and real devices add two more:</p>
<ul>
<li><b>Diffusion</b> of minority carriers from neutral regions, \(\propto n_i^2 \propto e^{-E_g/kT}\). Important in narrow-gap materials and at high temperature.</li>
<li><b>Generation</b> through SRH centres in the depleted region, \(\propto n_iW/\tau\), with activation energy near \(E_g/2\). In Ge-on-Si the threading dislocations shorten \(\tau\) and dominate.</li>
<li><b>Surface and sidewall leakage</b> at etched or passivated edges, scaling with perimeter rather than area. Small, fast detectors often have more perimeter leakage than bulk leakage.</li>
<li><b>Tunnelling</b> (band-to-band or trap-assisted) at high field in narrow-gap material, rising steeply with bias.</li>
</ul>
<p>Typical values: an InGaAs PIN of tens of microns in diameter passes well under 1 nA at −5 V; a Ge-on-Si waveguide detector passes 1–100 nA at −1 to −2 V, rising roughly twofold every 8–15 °C. Next to a switch ASIC running at 85–105 °C, a detector specified at a few nanoamps at 25 °C may leak a microamp.</p>
<p>Dark current matters through its shot noise, \(i_n^2 = 2qI_dB\), and through the offset it adds. For a high-speed receiver it is almost always negligible: 10 nA over 50 GHz gives \(\sqrt{2\times1.6\times10^{-19}\times10^{-8}\times5\times10^{10}} = 13\) nA rms, against several microamps of TIA noise. It becomes important in three cases: low-bandwidth, high-impedance receivers such as power monitors and sensors, where the TIA noise is tiny; APDs, where the dark current is multiplied along with the signal; and SPADs, where each thermally generated carrier can trigger a false count.</p>

<h2>Avalanche photodiodes</h2>
<p>When the amplifier noise dominates, as in the TIA-limited receiver of the Photodetectors and fibre coupling chapter, amplifying the photocurrent inside the detector before it reaches the amplifier raises the SNR. An <b>avalanche photodiode (APD)</b> does that by operating just below the breakdown voltage of the previous chapter. Photogenerated carriers enter a high-field multiplication region (around \(5\times10^{5}\) V/cm), where impact ionization multiplies each primary pair into an average of \(M\) pairs. Gains of 5–20 are typical in communication receivers. The gain rises steeply as the bias approaches breakdown, roughly \(M \approx 1/(1-(V/V_{BR})^m)\), and depends on temperature, so APD receivers adjust the bias with temperature to hold \(M\) constant.</p>
<p>Modern APDs use a <b>separate absorption, charge and multiplication (SACM)</b> structure. The absorber (InGaAs or Ge) is kept at a low field to avoid tunnelling, a thin, precisely doped charge layer steps the field up, and multiplication takes place in a wide-gap layer: InP or InAlAs on InP substrates, or silicon in Ge-on-Si APDs.</p>
<h3>Excess noise</h3>
<p>Multiplication is a random process: each primary carrier produces a different number of secondaries. The shot noise is therefore multiplied by more than \(M\):</p>
$$i_n^2 = 2q(I_\text{ph} + I_{d,m})M^2F(M)B,$$
<p>where \(I_{d,m}\) is the part of the dark current that passes through the multiplication region. The <b>excess noise factor</b> \(F\) depends on the ratio \(k\) of the ionization coefficients of the two carriers. For injection of the carrier that ionizes more strongly, McIntyre's result is</p>
$$F(M) = kM + (1-k)\left(2 - \frac{1}{M}\right).$$
<p>If only one carrier type ionizes (\(k = 0\)), \(F\) tends to 2: the avalanche runs in one direction and stays orderly. If both ionize equally (\(k = 1\)), \(F = M\): feedback between electrons and holes makes the gain fluctuate wildly, and the response is also slow, because the avalanche takes many transits to die out. The gain-bandwidth product is therefore highest when \(k\) is small.</p>
<table>
<tr><th>Multiplication material</th><th class="r">k</th><th class="r">F at M = 10</th><th class="r">Gain-bandwidth product (GHz)</th><th>Notes</th></tr>
<tr><td>Si</td><td class="r">0.02–0.05</td><td class="r">2.1–2.4</td><td class="r">200–350 (in Ge-on-Si SACM)</td><td>Electrons ionize; lowest noise</td></tr>
<tr><td>InAlAs</td><td class="r">0.15–0.25</td><td class="r">3.2–4.2</td><td class="r">150–300</td><td>Electron-initiated, used for 25G and 50G APDs</td></tr>
<tr><td>InP</td><td class="r">0.4–0.5</td><td class="r">5–6</td><td class="r">~80–150</td><td>Holes ionize more; mature 10G technology</td></tr>
<tr><td>Ge</td><td class="r">0.7–0.9</td><td class="r">7.6–9.2</td><td class="r">low</td><td>Poor multiplier, hence Ge absorbs and Si multiplies</td></tr>
</table>

<details class="worked"><summary>Worked problem: the optimum APD gain</summary>
<p>A 25 Gb/s receiver has TIA noise 15 pA/√Hz over 18 GHz, so \(\sigma_\text{TIA} = 15\times10^{-12}\times\sqrt{1.8\times10^{10}} = 2.0\ \mu\)A. Received power 10 µW, unity-gain responsivity 0.9 A/W, so \(I_\text{ph} = 9\ \mu\)A. Neglect dark current. Compare a PIN with an InP-multiplier APD (\(k = 0.5\)).</p>
<p>PIN: shot noise \(\sqrt{2qI_\text{ph}B} = 0.23\ \mu\)A, total noise \(\sqrt{2.0^2 + 0.23^2} = 2.0\ \mu\)A, signal-to-noise current ratio \(9/2.0 = 4.4\). The amplifier dominates.</p>
<p>APD at \(M = 7\): \(F = 3.5 + 0.5\times(2 - 1/7) = 4.43\). Multiplied shot noise \(0.23\times7\times\sqrt{4.43} = 3.4\ \mu\)A, total \(\sqrt{2.0^2 + 3.4^2} = 3.9\ \mu\)A, signal \(63\ \mu\)A, ratio 16.1. At \(M = 10\) the ratio falls back to 15.2 and at \(M = 20\) to 11.8, because the multiplied shot noise grows faster than the signal.</p>
<p>The optimum is where the multiplied shot noise is somewhat larger than the amplifier noise. The SNR gain of 3.6 corresponds to a 5.6 dB improvement in optical sensitivity, since in the amplifier-limited regime the current SNR scales with optical power. With a silicon multiplier (\(k = 0.02\)) the optimum moves to \(M \approx 18\) and the ratio reaches about 25, a 7.5 dB improvement: the reason Ge-on-Si APDs are attractive for PON and longer-reach links.</p>
</details>

<h2>Single-photon avalanche diodes</h2>
<p>Bias an avalanche diode a few volts above breakdown, the <b>excess bias</b>, and it becomes bistable. With no free carriers it sits quietly; a single photogenerated carrier can trigger a self-sustaining avalanche that rises to milliamps in under a nanosecond. This <b>Geiger mode</b> turns one photon into a large digital pulse. The avalanche must then be <b>quenched</b>, by a series resistor that drops the bias below breakdown (passive quenching) or by a fast circuit that senses the avalanche and pulls the bias down (active quenching), and the bias is restored after a <b>dead time</b> of roughly 10–100 ns.</p>
<p>The figures of merit are different from those of a linear detector:</p>
<ul>
<li><b>Photon detection efficiency (PDE)</b>: absorption times avalanche triggering probability. Silicon SPADs reach 50–70% near 500–600 nm and roughly 5–30% at 905–940 nm, the LiDAR bands. InGaAs/InP SPADs reach 20–30% at 1550 nm.</li>
<li><b>Dark count rate</b>: thermally generated or tunnelling carriers trigger avalanches just as photons do. Silicon SPADs reach below 100 counts/s for a small device at room temperature; InGaAs/InP SPADs need cooling to 220–240 K to reach about 10³–10⁴ counts/s.</li>
<li><b>Afterpulsing</b>: carriers trapped during an avalanche are released later and trigger false counts, which forces longer dead times, especially in InGaAs/InP.</li>
<li><b>Timing jitter</b>: tens of picoseconds, which allows time-of-flight ranging to centimetres.</li>
</ul>
<p>SPAD arrays in CMOS are now standard in short-range LiDAR and proximity sensors (see the LiDAR chapter), and SPADs serve quantum key distribution and time-correlated photon counting. Where the highest efficiency at 1550 nm is needed, superconducting nanowire detectors reach more than 90% with very low dark counts, at the cost of cooling to about 1–3 K.</p>

<div class="box num"><b>Numbers to remember</b>R = ηλ[µm]/1.24 A/W: ideal 0.69 (850 nm), 1.06 (1310 nm), 1.25 (1550 nm). 1/α ≈ 1–1.5 µm for InGaAs at 1550 and Ge at 1310; ~19 µm for Si at 850. Transit limit f ≈ 0.45 v_sat/d ≈ 25 GHz for a 1 µm i-layer. Ge-on-Si waveguide PD: 0.8–1.0 A/W, 50–70 GHz, 1–100 nA dark. APD: M = 5–20; F = kM + (1−k)(2 − 1/M); k ≈ 0.02 (Si), 0.2 (InAlAs), 0.5 (InP). SPAD: 10–100 ns dead time, tens of ps jitter.</div>

<div class="box key"><b>Key idea</b>A photodiode is a reverse-biased junction whose responsivity is set by how much light the depleted region absorbs and whose speed is set by carrier transit and RC charging. Surface-normal devices trade efficiency against bandwidth; waveguide detectors decouple the two. Dark current rarely limits fast receivers but matters for monitors, APDs and SPADs. Avalanche gain helps only while the amplifier dominates the noise, and its usefulness is set by the ionization ratio k through the excess noise factor.</div>
`,
  quiz: [
    { q: "A detector is quoted at 1.4 A/W at 1310 nm with no internal gain. What should you conclude?", o: ["It has an excellent anti-reflection coating", "The figure is impossible: the ideal limit at 1310 nm is about 1.06 A/W", "It must be a Ge detector", "Responsivity always exceeds 1 A/W in the infrared"], a: 1, why: "R = ηλ/1.24 with η ≤ 1 gives at most 1.31/1.24 = 1.06 A/W. Anything higher requires gain or is a measurement error." },
    { q: "A surface-normal PIN has an i-layer of 1 µm and a transit-limited bandwidth of 25 GHz. Its RC limit is far higher. Doubling the i-layer to 2 µm will roughly...", o: ["Double the bandwidth", "Leave the bandwidth unchanged", "Halve the bandwidth and raise η", "Halve the capacitance and double the bandwidth"], a: 2, why: "Transit time scales with d, so f_tr halves to about 12.5 GHz; the capacitance halving does not help because the device is transit-limited. Thicker absorber raises η." },
    { q: "An APD uses a multiplier with k = 0.2 at gain M = 10. What is the excess noise factor?", o: ["2.0", "5.9", "10", "3.5"], a: 3, why: "F = kM + (1−k)(2 − 1/M) = 2 + 0.8 × 1.9 = 3.52." },
    { q: "Why do Ge-on-Si APDs absorb in germanium but multiply in silicon?", o: ["Silicon absorbs 1310 nm light more strongly", "Germanium cannot sustain any electric field", "Silicon's ionization ratio k ≈ 0.02 gives much lower excess noise and higher gain-bandwidth than Ge's k ≈ 0.8", "Silicon has a smaller bandgap"], a: 2, why: "Low k means F stays near 2 at useful gain and the avalanche builds up quickly. Germanium's k is close to 1, giving F ≈ M and poor speed." },
    { q: "In a 50 GHz receiver with TIA noise of a few µA rms, a Ge detector's dark current rises from 10 nA to 100 nA when hot. What happens to the sensitivity?", o: ["It is essentially unchanged", "It degrades by 10 dB", "It degrades by 3 dB", "The receiver fails"], a: 0, why: "Dark-current shot noise √(2qI_dB) rises from 13 nA to 40 nA rms, still negligible next to µA of TIA noise. Dark current matters for slow, high-impedance receivers, APDs and SPADs." },
  ],
});
