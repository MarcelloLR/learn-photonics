// Semiconductor devices tree, part 3: light emitters (dev-emitters) and the MOSFET (dev-mos).
MODULES.push({
  id: "dev-emitters",
  group: "Semiconductor devices",
  title: "LEDs and laser diodes",
  minutes: 50,
  summary: "Forward-bias a junction of a direct-gap material and electrons and holes recombine into photons. This chapter follows that light from spontaneous emission in an LED to stimulated emission in a laser: heterostructures and quantum wells, internal and external efficiency, threshold and slope efficiency, Fabry-Pérot, DFB and VCSEL cavities, and why lasers dislike heat.",
  objectives: [
    "Explain why direct-gap heterostructures and quantum wells make efficient emitters and silicon does not",
    "Separate internal, extraction, external and wall-plug efficiency and estimate each for an LED and a laser",
    "Derive the threshold condition and the above-threshold L-I relation, and compute mirror loss and slope efficiency",
    "Compare Fabry-Pérot, DFB and VCSEL cavities by mode spacing, spectral purity and threshold",
    "Use the T0 model and wavelength drift coefficients to predict how a laser behaves from 25 °C to 85 °C",
  ],
  body: String.raw`
<h2>The question</h2>
<p>Take one InGaAsP wafer that emits at 1310 nm. Make an LED from it and drive it with 50 mA: perhaps 50 µW reaches a single-mode fibre, and the spectrum is 60 nm wide. Make a laser diode from the same wafer, cleave it into a 300 µm bar and drive it with the same 50 mA: 10–15 mW comes out of one facet, most of which can be coupled into the fibre, in a spectrum a few nanometres wide or, with a grating, a single line. Heat the laser from 25 °C to 85 °C and the current needed just to start lasing may triple.</p>
<p>Three questions follow. Where do the photons come from, and why so many more from the laser? What sets the current at which lasing starts and the slope above it? And why is temperature such a problem? The Bands, carriers and doping chapter supplied the ingredients (direct gaps, the recombination coefficients \(A\), \(B\), \(C\)), and the pn junction chapter supplied the forward-biased diode that injects carriers. This chapter assembles them into emitters. The dynamics (modulation, relaxation oscillations, noise) belong to the Lasers and photonic integrated circuits tree; the system choices (external versus integrated lasers) belong to the Light sources chapter.</p>

<h2>Radiative recombination and spontaneous emission</h2>
<p>Under forward bias a pn junction injects electrons into the p side and holes into the n side. In a direct-gap material an electron near the conduction band edge and a hole near the valence band edge can recombine vertically on the \(E\)–\(k\) diagram and emit a photon of energy close to \(E_g\). The rate per unit volume is \(BNP\), with \(B \approx 10^{-10}\ \text{cm}^3/\text{s}\) in III-Vs. Electrons and holes are spread thermally over a few \(kT\) above their band edges, so the emitted spectrum peaks near \(E_g + kT/2\) and is about \(1.8kT\) wide. At 300 K that is 47 meV, which at 1310 nm corresponds to</p>
$$\Delta\lambda = \frac{\lambda^2}{hc}\,\Delta E = \frac{(1.31)^2}{1.24}\times0.047\ \mu\text{m} \approx 65\ \text{nm}.$$
<p>Each spontaneous photon is emitted in a random direction with a random phase. That is fine for illumination and displays but poor for fibre: the light fills every angle and every wavelength the junction offers.</p>
<p>Silicon fails at the first step. The indirect gap makes \(B\) about \(10^{4}\) times smaller, so the radiative lifetime at realistic densities is milliseconds while defects remove carriers in microseconds. The worked problem in the Bands, carriers and doping chapter found an internal efficiency near 0.1–1% for silicon against more than 50% for InGaAsP. Free-carrier absorption at the high densities a laser needs makes silicon worse still. Germanium, strained germanium and germanium-tin alloys narrow the gap between direct and indirect valleys and do emit, but in 2026 none is a practical laser, which is why silicon photonics imports its light from III-V chips.</p>

<h2>Double heterostructures and quantum wells</h2>
<p>A simple homojunction wastes carriers: injected minorities diffuse a few micrometres before recombining, so the recombination is spread thinly, and the photons are generated in material that absorbs them. The <b>double heterostructure</b> fixes both problems. A thin layer of narrow-gap material (the active region, for example InGaAsP with \(E_g = 0.95\) eV) is sandwiched between n-type and p-type layers of wider-gap material (InP, 1.34 eV). Two effects follow.</p>
<ul>
<li><b>Carrier confinement.</b> The band offsets at the two interfaces form a potential well for electrons and holes. Injected carriers fall in and cannot diffuse out, so the carrier density in a 0.1 µm layer is tens of times higher than it would be in a 3 µm diffusion region at the same current. Since the radiative rate scales as \(N^2\), concentration wins.</li>
<li><b>Optical confinement.</b> A narrower gap goes with a higher refractive index (about 3.4–3.5 for the active layer against 3.17 for InP at 1310 nm), so the active layer is also the core of a slab waveguide. The optical mode overlaps the region with the carriers. The <b>confinement factor</b> \(\Gamma\) is the fraction of modal power inside the active layer: about 0.3 for a 0.15 µm bulk layer.</li>
</ul>
<p>Make the active layer thinner than the electron's de Broglie wavelength (tens of nanometres) and motion perpendicular to the layer is quantized. For an infinitely deep well of width \(L_z\),</p>
$$E_n = \frac{\hbar^2\pi^2 n^2}{2m^*L_z^2}.$$
<p>For electrons in InGaAs (\(m^* = 0.041\,m_0\)) and \(L_z = 8\) nm this gives \(E_1 = 0.14\) eV; finite barriers roughly halve the shift. The density of states of a <b>quantum well</b> becomes a staircase that is flat from the first subband edge, instead of rising from zero as \(\sqrt{E}\). Carriers therefore pile up at the band edge, where the gain is wanted, and the carrier density needed to reach transparency drops. The emission wavelength can also be tuned by well width as well as by alloy composition. Adding compressive strain of about 1% splits the heavy and light hole bands and lightens the top valence band, which lowers the transparency density further. Nearly every modern laser diode is a strained multiple-quantum-well (MQW) device with 4–10 wells, each 5–8 nm, between barriers of intermediate gap. Each well holds only about 1% of the optical mode, so an MQW stack has \(\Gamma \approx 5\)–10%.</p>
<p>The choice of barrier alloy matters for temperature. In InGaAsP on InP only about 40% of the gap difference falls in the conduction band, so hot electrons escape over a shallow barrier. AlGaInAs on InP puts about 70% there, which is why uncooled lasers increasingly use it.</p>

<h2>Four efficiencies</h2>
<p>Emitter performance is a chain of fractions, and it pays to keep them apart.</p>
<ul>
<li><b>Injection efficiency</b> \(\eta_\text{inj}\): the fraction of terminal current that recombines in the active region rather than leaking around it or over the barriers. Typically 0.7–0.95.</li>
<li><b>Radiative efficiency</b> \(\eta_\text{rad} = BN^2/(AN + BN^2 + CN^3)\), from the Bands, carriers and doping chapter. The product \(\eta_\text{inj}\eta_\text{rad}\) is the <b>internal quantum efficiency</b> \(\eta_i\).</li>
<li><b>Extraction efficiency</b> \(\eta_\text{extr}\): the fraction of internally generated photons that leave the chip.</li>
<li><b>External quantum efficiency</b> \(\eta_\text{ext} = \eta_i\,\eta_\text{extr}\), photons out per electron in, and <b>wall-plug efficiency</b> \(\eta_\text{wp} = P_\text{opt}/(IV)\), which also charges for the voltage drop above \(h\nu/q\) in series resistance and heterobarriers.</li>
</ul>
<p>Extraction is the LED's weak point. A photon emitted inside a material of index \(n = 3.5\) escapes a flat surface only if it hits within the critical angle \(\theta_c = \arcsin(1/n) = 16.6°\). The fraction of isotropic emission inside that cone is \((1 - \cos\theta_c)/2 = 2.1\%\), and Fresnel reflection, \(R = ((n-1)/(n+1))^2 = 0.31\), removes a further third: about 1.5% per face. The rest is trapped and mostly reabsorbed. Display and lighting LEDs recover most of it with textured surfaces, shaped chips and back reflectors, and GaN LEDs now extract well over 70%. For fibre links there is a second loss: a single-mode fibre accepts a tiny étendue, so an LED couples microwatts at best.</p>

<details class="worked"><summary>Worked problem: an LED and its speed</summary>
<p>A 1310 nm planar LED has \(\eta_i = 0.6\) and one emitting face with 1.5% extraction. Find the optical power at 50 mA, and the modulation bandwidth if the carrier lifetime is 3 ns.</p>
<p>Photon energy \(h\nu = 1.24/1.31 = 0.95\) eV, so each electron at unity efficiency would give 0.95 W/A. \(P = \eta_i\,\eta_\text{extr}\,(h\nu/q)\,I = 0.6\times0.015\times0.95\times0.05 = 0.43\) mW out of the face, of which a single-mode fibre might capture 1–10%.</p>
<p>An LED's light follows the carrier population, which responds to current with time constant \(\tau\). The 3 dB bandwidth is \(f_\text{3dB} = 1/(2\pi\tau) = 1/(2\pi\times3\ \text{ns}) = 53\) MHz. This is why LEDs left telecom long ago. Highly doped GaN microLEDs with sub-nanosecond lifetimes reach roughly 1–5 GHz and are now being developed for short, massively parallel chip-to-chip links over imaging fibre bundles, where hundreds of slow channels replace a few fast ones.</p>
</details>

<h2>Gain and the threshold condition</h2>
<p>An incoming photon can also stimulate recombination, producing a second photon with the same direction, frequency and phase. Absorption is the reverse process. Net <b>gain</b> appears when stimulated emission beats absorption, which requires the quasi-Fermi levels to be separated by more than the photon energy, \(E_{Fc} - E_{Fv} > h\nu > E_g\) (the Bernard-Duraffourg condition). The carrier density at which the material just becomes transparent is the <b>transparency density</b> \(N_\text{tr}\), about \(1\)–\(2\times10^{18}\ \text{cm}^{-3}\) in bulk III-Vs and lower in strained wells. Above it, quantum-well gain is well described by</p>
$$g(N) = g_0 \ln\frac{N}{N_\text{tr}},$$
<p>with \(g_0\) of order 1000–2000 cm⁻¹. The logarithm reflects the staircase density of states: adding carriers yields diminishing returns once the first subband is inverted.</p>
<p>A laser puts the gain medium inside a cavity. For a Fabry-Pérot cavity of length \(L\) with facet reflectivities \(R_1\), \(R_2\), modal gain \(\Gamma g\) and internal loss \(\alpha_i\) (free-carrier absorption and scattering), a wave survives one round trip unchanged when</p>
$$R_1R_2\,e^{2(\Gamma g - \alpha_i)L} = 1 \quad\Rightarrow\quad \Gamma g_\text{th} = \alpha_i + \alpha_m, \qquad \alpha_m = \frac{1}{2L}\ln\frac{1}{R_1R_2}.$$
<p>The <b>mirror loss</b> \(\alpha_m\) spreads the output coupling over the cavity length. A cleaved InP facet has \(R = 0.32\), so a 300 µm laser has \(\alpha_m = \ln(1/0.32)/0.03\ \text{cm} = 38\ \text{cm}^{-1}\). Once \(g\) reaches \(g_\text{th}\) the carrier density <b>clamps</b> at \(N_\text{th}\): any further current is converted into stimulated photons rather than more carriers, because more carriers would make the round-trip gain exceed unity. Below threshold the device is an inefficient edge-emitting LED; above it, spontaneous emission still occurs at the clamped rate, but every additional electron goes into the lasing mode with efficiency \(\eta_i\).</p>
<p>The threshold current supplies recombination at the clamped density:</p>
$$I_\text{th} = \frac{qV_\text{act}N_\text{th}}{\eta_\text{inj}\,\tau(N_\text{th})}.$$

<details class="worked" open><summary>Worked problem: threshold of a ridge laser</summary>
<p>A 1310 nm ridge laser has five 6 nm wells (30 nm total), a 2 µm ridge and a 300 µm cleaved cavity. \(\alpha_i = 10\ \text{cm}^{-1}\), \(\Gamma = 0.05\), \(g_0 = 1500\ \text{cm}^{-1}\), \(N_\text{tr} = 1.5\times10^{18}\ \text{cm}^{-3}\). The carrier lifetime near threshold is 3 ns and \(\eta_\text{inj} = 0.8\). Estimate \(N_\text{th}\) and \(I_\text{th}\).</p>
<p>Required material gain: \(g_\text{th} = (10 + 38)/0.05 = 960\ \text{cm}^{-1}\). Then \(N_\text{th} = N_\text{tr}\,e^{g_\text{th}/g_0} = 1.5\times10^{18}\times e^{0.64} = 2.8\times10^{18}\ \text{cm}^{-3}\).</p>
<p>Active volume: \(2\times10^{-4}\times3\times10^{-2}\times3\times10^{-6} = 1.8\times10^{-11}\ \text{cm}^3\). \(I_\text{th} = 1.6\times10^{-19}\times1.8\times10^{-11}\times2.8\times10^{18}/(0.8\times3\times10^{-9}) = 3.4\) mA.</p>
<p>Real devices of this size sit at 5–15 mA at room temperature, because current spreads beyond the ridge and Auger shortens the lifetime more than assumed. The calculation still shows the levers: smaller volume, lower loss and higher \(\Gamma\) all cut threshold, and a VCSEL takes the volume lever to its extreme.</p>
</details>

<h2>The L-I curve and slope efficiency</h2>
<p>Above threshold, of each extra electron injected, \(\eta_i\) becomes a stimulated photon, and that photon leaves through a mirror with probability \(\alpha_m/(\alpha_i + \alpha_m)\) rather than being absorbed. The output power from both facets is therefore</p>
$$P = \eta_d\,\frac{h\nu}{q}\,(I - I_\text{th}), \qquad \eta_d = \eta_i\,\frac{\alpha_m}{\alpha_i + \alpha_m},$$
<p>where \(\eta_d\) is the <b>external differential quantum efficiency</b> and \(dP/dI\) the <b>slope efficiency</b> in W/A. Plotting \(P\) against \(I\) gives the <b>L-I curve</b>: a nearly flat LED-like foot, a sharp knee at \(I_\text{th}\), and a straight line above it that eventually bends over ("rolls over") as self-heating raises the junction temperature.</p>

<figure>
<svg viewBox="0 0 720 260">
  <line x1="60" y1="225" x2="690" y2="225" stroke="#8a8a8a"/><line x1="60" y1="225" x2="60" y2="20" stroke="#8a8a8a"/>
  <text x="640" y="248" class="m" font-size="12">current I</text>
  <text x="14" y="30" class="m" font-size="12">power P</text>
  <polyline points="60,225 150,221 165,218" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <path d="M165 218 L520 60 Q570 40 620 44" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <polyline points="60,225 250,220 275,217" fill="none" stroke="#f5a524" stroke-width="2.5"/>
  <path d="M275 217 L560 120 Q620 104 670 112" fill="none" stroke="#f5a524" stroke-width="2.5"/>
  <line x1="165" y1="225" x2="165" y2="232" stroke="#8a8a8a"/><text x="140" y="246" font-size="12">I_th(25 °C)</text>
  <line x1="275" y1="225" x2="275" y2="232" stroke="#8a8a8a"/><text x="250" y="246" font-size="12">I_th(85 °C)</text>
  <text x="380" y="110" font-size="12">25 °C</text><text x="470" y="185" font-size="12">85 °C</text>
  <text x="330" y="70" class="m" font-size="12">slope = η_d hν/q</text>
  <text x="560" y="34" class="m" font-size="12">thermal rollover</text>
</svg>
<figcaption>Schematic L-I curves at two temperatures. Heating raises the threshold, reduces the slope and brings rollover to lower current.</figcaption>
</figure>

<p>With the numbers of the threshold example, \(\eta_d = 0.8\times38/48 = 0.63\), split equally between two identical facets. Each facet then has a slope of \(0.32\times0.95 = 0.30\) W/A. Practical lasers coat the rear facet to high reflectivity (90% or more) and the front to low reflectivity, sending most of the light one way. A 1310 nm DFB typically shows 0.3–0.5 W/A from the front facet.</p>
<table>
<tr><th>Quantity at 60 mA, 25 °C</th><th class="r">Value</th><th>Note</th></tr>
<tr><td>Threshold current</td><td class="r">10 mA</td><td>Typical, including leakage</td></tr>
<tr><td>Front-facet slope</td><td class="r">0.30 W/A</td><td>From the example</td></tr>
<tr><td>Output power</td><td class="r">15 mW</td><td>0.30 × (60 − 10) mA</td></tr>
<tr><td>Forward voltage</td><td class="r">1.25 V</td><td>0.95 V junction plus 5 Ω × 60 mA</td></tr>
<tr><td>Electrical power</td><td class="r">75 mW</td><td></td></tr>
<tr><td>Wall-plug efficiency</td><td class="r">20%</td><td>Rest is heat in the chip</td></tr>
</table>
<p>The 20% figure is the one the Light sources chapter uses when budgeting laser power for co-packaged optics. High-power lasers for external laser sources push towards 30–40% with long cavities, low-loss waveguides and good heat sinking.</p>

<h2>Fabry-Pérot and DFB cavities</h2>
<p>A Fabry-Pérot cavity supports longitudinal modes wherever a whole number of half-wavelengths fits in the cavity. Their spacing is</p>
$$\Delta\lambda = \frac{\lambda^2}{2n_gL},$$
<p>with group index \(n_g \approx 3.6\). For a 300 µm laser at 1310 nm, \(\Delta\lambda = 1.31^2/(2\times3.6\times300)\ \mu\text{m} = 0.79\) nm. The gain spectrum is tens of nanometres wide and very flat near its peak, so several modes reach threshold together and their powers fluctuate against each other. In fibre with chromatic dispersion those modes travel at different speeds, which limits a Fabry-Pérot laser to short reaches.</p>
<p>The <b>distributed feedback</b> (DFB) laser replaces the facets as the wavelength-selective element with a grating etched along the waveguide. Reflections add in phase only at the Bragg wavelength,</p>
$$\lambda_B = 2n_\text{eff}\Lambda,$$
<p>so for 1310 nm and \(n_\text{eff} = 3.2\) the grating period is \(\Lambda = 205\) nm. A uniform grating has two degenerate modes at the edges of its stopband (the photonic analogue of the band gap in the Bands, carriers and doping chapter); a quarter-wave phase shift in the middle of the grating, or asymmetric facet coatings, selects one. A good DFB has a side-mode suppression ratio above 40 dB and a linewidth of roughly 1–10 MHz. DFBs are the workhorse of single-mode transceivers, CWDM and DWDM sources and external laser modules. Coupling strength, phase shifts, linewidth and tunable alternatives (DBR and ring-based lasers) are the subject of the single-frequency lasers chapter in the Lasers and photonic integrated circuits tree.</p>

<h2>VCSELs</h2>
<p>The <b>vertical-cavity surface-emitting laser</b> (VCSEL) turns the cavity through 90°. Light bounces between two distributed Bragg reflectors (DBRs) grown above and below a short active region of two to five quantum wells, and leaves through the top surface. The gain path per pass is only tens of nanometres, so the mirrors must reflect better than 99.5%. A quarter-wave stack with indices \(n_H\), \(n_L\) and \(N\) pairs gives approximately</p>
$$R \approx \left(\frac{1 - (n_L/n_H)^{2N}}{1 + (n_L/n_H)^{2N}}\right)^2.$$
<p>For GaAs/AlAs at 850 nm (3.52 and 2.95), \((n_L/n_H)^{50} = 1.5\times10^{-4}\) for 25 pairs, and \(R \approx 0.9994\). A selectively oxidized AlGaAs layer forms an aperture a few micrometres wide that funnels current and guides the light. The tiny active volume gives thresholds below 1 mA. The cavity is about one wavelength long, so the longitudinal modes are spaced by tens of nanometres and only one fits the gain; the aperture usually supports several transverse modes, which suits multimode fibre.</p>
<p>VCSELs can be tested on the wafer before dicing, are made in two-dimensional arrays and couple easily into multimode fibre. 850 nm GaAs VCSELs dominate short-reach links up to roughly 50–100 m, at 100 Gb/s per lane (PAM4) in current products with 200 Gb/s per lane in development. Long-wavelength VCSELs on InP exist but have less mature mirrors and thermal behaviour.</p>

<h2>Temperature: T0 and wavelength drift</h2>
<p>Heating hurts a laser in several ways at once. Carriers spread to higher energies over the broadened Fermi distribution, so more are needed for the same gain; Auger recombination grows; electrons leak over the barriers; and internal loss rises. Empirically the threshold rises exponentially,</p>
$$I_\text{th}(T) = I_\text{th}(T_\text{ref})\,e^{(T - T_\text{ref})/T_0},$$
<p>with a <b>characteristic temperature</b> \(T_0\). Larger is better. The slope efficiency also falls, often modelled with a second constant \(T_1\).</p>
<table>
<tr><th>Active region</th><th class="r">T0 (K)</th><th class="r">I_th(85 °C)/I_th(25 °C)</th></tr>
<tr><td>InGaAsP MQW, 1310 or 1550 nm</td><td class="r">50–70</td><td class="r">2.4–3.3</td></tr>
<tr><td>AlGaInAs MQW, 1310 nm</td><td class="r">70–100</td><td class="r">1.8–2.4</td></tr>
<tr><td>GaAs or InGaAs MQW, 850–980 nm</td><td class="r">100–200</td><td class="r">1.3–1.8</td></tr>
<tr><td>InAs quantum dots, 1310 nm</td><td class="r">above 150</td><td class="r">below 1.5</td></tr>
</table>
<p>The wavelength moves too. The gain peak tracks the bandgap, about 0.4–0.5 nm/K near 1310 nm. A Fabry-Pérot laser follows the gain peak and hops between modes. A DFB's wavelength is set by the grating, so it moves only with the refractive index, about 0.08–0.1 nm/K. Over 25–85 °C a DFB drifts about 5–6 nm. That fits within a 20 nm CWDM channel, so uncooled DFBs serve CWDM, while a 100 GHz (0.8 nm) DWDM grid or a WDM ring-modulator engine needs a thermoelectric cooler or wavelength locking. Meanwhile the gain peak moves 25–30 nm past the fixed grating wavelength, which is another reason DFB threshold and slope degrade at high temperature.</p>

<details class="worked"><summary>Worked problem: an uncooled laser at 85 °C</summary>
<p>An InGaAsP DFB has \(I_\text{th} = 10\) mA and front slope 0.30 W/A at 25 °C, \(T_0 = 60\) K, and the slope falls by 30% at 85 °C. The module must deliver 10 mW at 85 °C. What current does it need at each temperature?</p>
<p>At 25 °C: \(I = 10 + 10/0.30 = 43\) mA. At 85 °C: \(I_\text{th} = 10\,e^{60/60} = 27\) mA and the slope is 0.21 W/A, so \(I = 27 + 10/0.21 = 75\) mA. The extra heat from the higher current warms the junction further, so the margin to rollover shrinks. This feedback loop is the physical reason the Light sources chapter argues for keeping lasers away from a hot switch ASIC.</p>
</details>

<p>This chapter has treated the laser in steady state. How the photon and carrier populations exchange energy when the current is modulated, which sets direct-modulation bandwidth, chirp and relative intensity noise, is the rate-equations chapter of the Lasers and photonic integrated circuits tree. How lasers are combined with modulators and waveguides on one chip, or bonded to silicon, is the photonic integrated circuits chapter there.</p>

<div class="box num"><b>Numbers to remember</b>Spontaneous linewidth ≈ 1.8kT ≈ 65 nm at 1310 nm. Escape cone from n = 3.5: about 2%. Cleaved facet R = 0.32; α_m ≈ 38 cm⁻¹ for 300 µm. FP mode spacing ≈ 0.8 nm for 300 µm. DFB grating period ≈ 200 nm at 1310 nm. Slope 0.3–0.5 W/A; wall-plug 20–40%. T0: 50–70 K (InGaAsP), 70–100 K (AlGaInAs), above 100 K (GaAs). Drift: gain peak 0.4–0.5 nm/K, DFB 0.08–0.1 nm/K. VCSEL threshold below 1 mA, DBR R above 99.5%.</div>

<div class="box key"><b>Key idea</b>Heterostructures and quantum wells concentrate carriers and light in the same thin layer, so a direct-gap junction emits efficiently. A laser adds feedback: once modal gain equals internal plus mirror loss, the carrier density clamps and every additional electron becomes a coherent photon with efficiency η_i α_m/(α_i + α_m). Threshold, slope and wavelength all depend on temperature, which shapes how lasers are packaged.</div>
`,
  quiz: [
    { q: "A cleaved Fabry-Pérot laser is 300 µm long with R = 0.32 on both facets. What is the mirror loss?", o: ["3.8 cm⁻¹", "19 cm⁻¹", "38 cm⁻¹", "114 cm⁻¹"], a: 2, why: "α_m = (1/2L) ln(1/R²) = (1/L) ln(1/R) = ln(3.125)/0.03 cm = 1.14/0.03 ≈ 38 cm⁻¹." },
    { q: "A 1550 nm laser has a front-facet slope efficiency of 0.25 W/A. What external differential quantum efficiency does that facet represent?", o: ["25%", "20%", "80%", "31%"], a: 3, why: "hν/q = 1.24/1.55 = 0.80 V, so η_d = 0.25/0.80 ≈ 0.31. Quoting the slope in W/A as if it were a quantum efficiency is the trap." },
    { q: "A Fabry-Pérot laser at 1550 nm is 250 µm long with group index 3.6. What is the longitudinal mode spacing?", o: ["1.3 nm", "0.67 nm", "2.7 nm", "13 nm"], a: 0, why: "Δλ = λ²/(2 n_g L) = (1.55 µm)²/(2 × 3.6 × 250 µm) = 1.34 nm." },
    { q: "A laser has I_th = 8 mA at 25 °C and T0 = 50 K. Estimate I_th at 85 °C.", o: ["9.6 mA", "27 mA", "16 mA", "53 mA"], a: 1, why: "I_th = 8 × exp(60/50) = 8 × 3.32 ≈ 27 mA. A linear guess or doubling underestimates the exponential." },
    { q: "Why does a planar 1310 nm LED deliver only about 1–2% of its internal photons from its top face?", o: ["The internal quantum efficiency is about 2%", "Stimulated emission is absent", "Indirect-gap absorption in InP", "Total internal reflection confines all but a cone of about 17° half-angle, and Fresnel loss removes a further third"], a: 3, why: "θc = arcsin(1/3.5) ≈ 16.6°, the cone holds (1 − cos θc)/2 ≈ 2.1% of isotropic emission, and T ≈ 0.69 leaves about 1.5%." },
  ],
});

MODULES.push({
  id: "dev-mos",
  group: "Semiconductor devices",
  title: "The MOSFET",
  minutes: 50,
  summary: "Every SerDes, modulator driver, transimpedance amplifier and switch ASIC in a co-packaged optics system is built from MOSFETs. This chapter derives the MOS capacitor and threshold voltage, the square-law and velocity-saturated currents, transconductance and fT, follows scaling from planar devices to FinFETs and gate-all-around nanosheets, and ends with the CV² energy of CMOS, why the process node matters for photonic electronics, and the MOS capacitor used as an optical modulator.",
  objectives: [
    "Describe accumulation, depletion and inversion in a MOS capacitor and calculate the oxide capacitance and threshold voltage",
    "Derive the square-law drain current and its velocity-saturated limit, and compute gm and fT in each regime",
    "Explain why the subthreshold slope stopped voltage scaling and why FinFET and gate-all-around geometries were needed",
    "Calculate CMOS switching energy and power from CV² and relate them to SerDes and driver energy per bit",
    "Explain how a SISCAP modulator uses accumulation charge and what it trades for its low VπL",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A ring modulator in a co-packaged optical engine needs about 1 V of swing across a junction of 20–50 fF at 100–200 Gb/s. The SerDes that delivers the data runs from a supply below 1 V, and a switch ASIC has hundreds of them. How much current can a transistor deliver, how fast can it switch, how much energy does each bit cost, and why do the answers improve from a 28 nm node to a 3 nm node? Those questions all reduce to one device, the metal-oxide-semiconductor field-effect transistor, and its capacitor-like heart.</p>
<p>The Bands, carriers and doping chapter supplied carrier statistics and velocity saturation, and the pn junction chapter supplied depletion regions. Here a gate voltage, instead of a junction, controls the carriers.</p>

<h2>The MOS capacitor</h2>
<p>Put a thin insulator (originally SiO₂, now hafnium-based high-k dielectrics) on p-type silicon and cover it with a conducting gate. The structure is a capacitor whose lower plate is the semiconductor itself, and the semiconductor plate's charge changes character with gate voltage \(V_G\).</p>
<ul>
<li><b>Accumulation</b> (\(V_G\) below the flat-band voltage \(V_{FB}\)): the negative gate pulls majority holes to the surface. The capacitance per area is the oxide capacitance, \(C_\text{ox} = \varepsilon_\text{ox}/t_\text{ox}\).</li>
<li><b>Depletion</b> (\(V_G\) a little above \(V_{FB}\)): holes are pushed away, leaving ionized acceptors in a layer of width \(W\). The depletion capacitance \(\varepsilon_s/W\) appears in series with \(C_\text{ox}\), and the total falls.</li>
<li><b>Inversion</b> (\(V_G\) above the threshold \(V_T\)): the surface potential has bent the bands so far that the surface is as n-type as the bulk is p-type, \(\psi_s = 2\phi_F\) with \(\phi_F = (kT/q)\ln(N_A/n_i)\). A thin sheet of electrons, the <b>inversion layer</b>, forms at the interface. Beyond this point the depletion width stops growing and extra gate charge is mirrored by electrons, \(Q_i = -C_\text{ox}(V_G - V_T)\).</li>
</ul>
<p>Charge balance at the onset of inversion gives the threshold voltage:</p>
$$V_T = V_{FB} + 2\phi_F + \frac{\sqrt{2\varepsilon_s qN_A\,(2\phi_F)}}{C_\text{ox}}.$$
<p>The three terms are the voltage to flatten the bands, the band bending to invert, and the oxide drop needed to hold the depletion charge.</p>

<details class="worked" open><summary>Worked problem: oxide capacitance and threshold</summary>
<p>(a) Find \(C_\text{ox}\) for 10 nm SiO₂ and for an equivalent oxide thickness (EOT) of 1 nm. (b) Find \(V_T\) for \(N_A = 10^{17}\ \text{cm}^{-3}\), 10 nm oxide and an n⁺ polysilicon gate.</p>
<p>(a) \(C_\text{ox} = 3.9\times8.85\times10^{-14}/10^{-6}\ \text{cm} = 3.45\times10^{-7}\ \text{F/cm}^2\) (0.345 µF/cm²). At 1 nm EOT, ten times more, 3.45 µF/cm². Modern gate stacks reach 1 nm EOT with a 2–3 nm HfO₂ layer (\(\varepsilon_r \approx 20\)), which leaks far less than 1 nm of SiO₂ would by tunnelling.</p>
<p>(b) \(\phi_F = 0.0259\ln(10^{17}/10^{10}) = 0.417\) V, so \(2\phi_F = 0.835\) V. Depletion charge: \(\sqrt{2\times1.04\times10^{-12}\times1.6\times10^{-19}\times10^{17}\times0.835} = 1.66\times10^{-7}\ \text{C/cm}^2\), which needs \(1.66\times10^{-7}/3.45\times10^{-7} = 0.48\) V across the oxide. The maximum depletion width is \(Q/(qN_A) = 104\) nm. For an n⁺ poly gate, \(V_{FB} \approx -(0.56 + 0.417) = -0.98\) V (ignoring oxide charge). So \(V_T \approx -0.98 + 0.835 + 0.48 = 0.34\) V. Engineers set \(V_T\) through doping and, in modern devices, through the choice of gate metal work function.</p>
</details>

<h2>Drain current: the square law</h2>
<p>Add n⁺ source and drain regions on either side of the gate and the inversion layer becomes a channel of length \(L\) and width \(W\). With a drain-source voltage \(V_{DS}\), the channel potential \(V(x)\) rises from 0 at the source to \(V_{DS}\) at the drain, and the local inversion charge is \(Q_i(x) = C_\text{ox}(V_{GS} - V_T - V(x))\). At low fields the current is drift, \(I_D = W\mu Q_i\,dV/dx\). Integrating along the channel,</p>
$$I_D = \mu C_\text{ox}\frac{W}{L}\left[(V_{GS} - V_T)V_{DS} - \frac{V_{DS}^2}{2}\right].$$
<p>For small \(V_{DS}\) the transistor is a gate-controlled resistor (the linear or triode region). When \(V_{DS}\) reaches the overdrive \(V_{ov} = V_{GS} - V_T\), the inversion charge at the drain end vanishes (pinch-off) and the current saturates at</p>
$$I_D = \frac{\mu C_\text{ox}}{2}\frac{W}{L}V_{ov}^2.$$
<p>The <b>transconductance</b>, the small-signal gain of the device, is \(g_m = \partial I_D/\partial V_{GS} = \mu C_\text{ox}(W/L)V_{ov} = 2I_D/V_{ov}\). For a given current, a small overdrive gives more \(g_m\), which is why analogue designers think in terms of \(g_m/I_D\). The limit is weak inversion, where the current is diffusion of a sparse channel charge and rises exponentially, and \(g_m/I_D\) peaks near \(1/(n\,kT/q) \approx 25\)–30 V⁻¹ with \(n \approx 1.2\)–1.5.</p>

<h2>Short channels and velocity saturation</h2>
<p>The square law assumes the carrier velocity is \(\mu E\). The lateral field in the channel is roughly \(V_{ov}/L\). For \(L = 20\) nm and \(V_{ov} = 0.4\) V that is \(2\times10^{5}\) V/cm, while velocity saturates once \(\mu E\) approaches \(v_\text{sat} \approx 10^7\) cm/s, at about \(3\times10^4\) V/cm for an inversion-layer mobility of 300–400 cm²/V·s. In every modern logic transistor, carriers therefore move at close to a limiting velocity over most of the channel. In the fully saturated limit the current is charge times velocity:</p>
$$I_D \approx W C_\text{ox} V_{ov}\, v_\text{sat}, \qquad g_m \approx W C_\text{ox} v_\text{sat}.$$
<p>The current is now linear in \(V_{ov}\) and independent of \(L\), and \(g_m\) is independent of bias. Real devices sit between the two laws, and in very short channels the carriers can briefly exceed \(v_\text{sat}\) (velocity overshoot), so an effective injection velocity of about \(10^7\) cm/s is used instead.</p>

<details class="worked"><summary>Worked problem: on-current and transconductance per micrometre</summary>
<p>(a) An older-node device has \(\mu = 350\ \text{cm}^2/\text{V·s}\), \(t_\text{ox} = 4\) nm, \(W/L = 10\), \(V_{ov} = 0.3\) V. Find \(I_D\) and \(g_m\) from the square law. (b) A modern device has an effective \(C_\text{ox} = 2\ \mu\text{F/cm}^2\) (including the inversion layer thickness) and \(V_{ov} = 0.45\) V. Find \(I_D\) and \(g_m\) per µm of width in the velocity-saturated limit.</p>
<p>(a) \(C_\text{ox} = 8.6\times10^{-7}\ \text{F/cm}^2\), \(\mu C_\text{ox} = 300\ \mu\text{A/V}^2\). \(I_D = 150\times10\times0.09 = 135\ \mu\text{A}\), \(g_m = 2\times135/0.3 = 0.9\) mS.</p>
<p>(b) In SI units, \(C_\text{ox} = 0.02\ \text{F/m}^2\) and \(v_\text{sat} = 10^5\) m/s. \(I_D/W = 0.02\times0.45\times10^5 = 900\) A/m, or 0.9 mA/µm. \(g_m/W = 0.02\times10^5 = 2000\) S/m, or 2 mS/µm. Leading-edge transistors deliver roughly 1–2 mA/µm and 2–3 mS/µm, normalized to effective width, so the simple model is close.</p>
</details>

<h2>How fast: the transit frequency</h2>
<p>The figure of merit for analogue and RF speed is the <b>transit frequency</b> \(f_T\), the frequency at which the current gain of the device with its output shorted falls to one. Input current charges the gate capacitance \(C_{gg} \approx WLC_\text{ox}\) (plus overlap and fringe parasitics), so</p>
$$f_T = \frac{g_m}{2\pi C_{gg}}.$$
<p>For the square law with \(C_{gg} = \tfrac{2}{3}WLC_\text{ox}\) in saturation, \(f_T = 3\mu V_{ov}/(4\pi L^2)\). For velocity saturation, \(f_T \approx v_\text{sat}/(2\pi L)\), which is the inverse of the time a carrier takes to cross the channel.</p>
<table>
<tr><th>Device</th><th class="r">L</th><th class="r">Intrinsic f_T</th><th>Note</th></tr>
<tr><td>Long channel, μ = 400 cm²/V·s, V_ov = 0.2 V</td><td class="r">1 µm</td><td class="r">1.9 GHz</td><td>Square law, scales as 1/L²</td></tr>
<tr><td>Velocity-saturated</td><td class="r">20 nm</td><td class="r">800 GHz</td><td>v_sat/(2πL)</td></tr>
<tr><td>Measured FinFET or FD-SOI, with parasitics</td><td class="r">14–20 nm</td><td class="r">250–400 GHz</td><td>Fringe and overlap capacitance dominate</td></tr>
<tr><td>SiGe HBT (for comparison)</td><td class="r">n/a</td><td class="r">300–500 GHz</td><td>Higher breakdown voltage</td></tr>
</table>
<p>The gap between the second and third rows matters: once the gate is 15 nm long, the capacitance from the gate to the contacts and fins rivals the useful channel capacitance, so further scaling raises \(f_T\) only slowly. A related figure, \(f_\text{max}\), includes gate resistance and output conductance and sets the highest frequency at which the device gives power gain.</p>

<h2>Scaling, leakage, FinFETs and gate-all-around</h2>
<p>From the 1970s to about 2005, <b>Dennard scaling</b> shrank every dimension and the supply voltage by a factor \(\kappa\) per generation: density rose as \(\kappa^2\), gate delay fell as \(1/\kappa\), and power density stayed constant. It ended because the threshold voltage cannot follow. Below threshold the current falls exponentially with a slope fixed by thermodynamics:</p>
$$S = n\,\frac{kT}{q}\ln 10 \ge 60\ \text{mV/decade at 300 K}.$$
<p>Lowering \(V_T\) by 120 mV raises the off-current a hundred-fold even for an ideal device. With billions of transistors per chip, \(V_T\) stalled near 0.2–0.35 V and the supply near 0.65–0.9 V. Since then performance has come from geometry and materials instead of voltage.</p>
<p>The second problem is electrostatic. In a short channel the drain field reaches through to the source and lowers the barrier the gate is supposed to control (drain-induced barrier lowering), so the device leaks and \(V_T\) depends on \(L\). The cure is to make the channel thin and surround it with gate, so the gate's field dominates. The progression was:</p>
<ul>
<li><b>Planar bulk</b>, then <b>fully depleted SOI</b> with a thin silicon body on buried oxide (still used for RF and low-power chips at 22 nm and 12 nm).</li>
<li><b>FinFET</b> (Intel from 22 nm in 2011, foundries from 16/14 nm): the channel is a vertical fin about 5–7 nm thick, gated on three sides. Width comes in quantized fins.</li>
<li><b>Gate-all-around (GAA) nanosheets</b> (Samsung 3 nm from 2022, TSMC N2 and Intel 18A in production from late 2025): stacked horizontal sheets fully surrounded by gate, with sheet width adjustable. Next come stacked n-over-p devices (CFET) and backside power delivery.</li>
</ul>

<figure>
<svg viewBox="0 0 720 200">
  <rect x="40" y="120" width="160" height="40" fill="none" stroke="#8a8a8a"/>
  <rect x="80" y="100" width="80" height="20" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <line x1="80" y1="122" x2="160" y2="122" stroke="#2fd5b4" stroke-width="3"/>
  <text x="50" y="185" font-size="13">planar: gate on one side</text>
  <rect x="260" y="140" width="200" height="20" fill="none" stroke="#8a8a8a"/>
  <rect x="345" y="70" width="30" height="70" fill="none" stroke="#2fd5b4" stroke-width="2.5"/>
  <path d="M325 140 L325 55 L395 55 L395 140" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <text x="290" y="185" font-size="13">FinFET: gate on three sides</text>
  <rect x="520" y="140" width="170" height="20" fill="none" stroke="#8a8a8a"/>
  <rect x="560" y="45" width="90" height="90" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <rect x="575" y="60" width="60" height="12" fill="none" stroke="#2fd5b4" stroke-width="2.5"/>
  <rect x="575" y="85" width="60" height="12" fill="none" stroke="#2fd5b4" stroke-width="2.5"/>
  <rect x="575" y="110" width="60" height="12" fill="none" stroke="#2fd5b4" stroke-width="2.5"/>
  <text x="530" y="185" font-size="13">GAA: gate surrounds sheets</text>
  <text x="200" y="30" class="m" font-size="12">green: gate; teal: channel; grey: substrate or oxide</text>
</svg>
<figcaption>Cross-sections looking along the channel. Each step gives the gate more control over a thinner channel, allowing shorter gates without excess leakage.</figcaption>
</figure>

<p>Node names are no longer physical dimensions. A "3 nm" process has a contacted gate pitch of roughly 45–50 nm, a tightest metal pitch around 21–24 nm and physical gate lengths of order 12–16 nm. What improves per node is density (about 1.3–1.6× for logic), energy per operation and wiring, more than raw transistor speed.</p>

<h2>The CMOS inverter and CV² energy</h2>
<p>Complementary MOS pairs an n-channel pull-down with a p-channel pull-up. With the input high, the nMOS conducts and the pMOS is off; with the input low, the reverse. In either steady state no path connects supply to ground, so static power is only leakage. All the switching energy goes into charging and discharging the load capacitance \(C\) (the next gates, the wires and the drain junctions).</p>
<p>When the output rises from 0 to \(V_{DD}\), the supply delivers charge \(CV_{DD}\) at voltage \(V_{DD}\), energy \(CV_{DD}^2\). Half is stored on the capacitor and half is dissipated in the pMOS, whatever its resistance. On the falling edge the stored half is dissipated in the nMOS. So each full cycle costs \(CV_{DD}^2\), and a node switching with activity factor \(\alpha\) at clock \(f\) dissipates</p>
$$P = \alpha\,C\,V_{DD}^2\,f.$$
<p>The gate delay is about the time to move charge \(CV_{DD}\) with the on-current, \(t_p \approx CV_{DD}/(2I_\text{on})\). For \(C = 1\) fF, \(V_{DD} = 0.75\) V and \(I_\text{on} = 100\ \mu\text{A}\), \(t_p \approx 4\) ps and the energy per transition from the supply is \(CV_{DD}^2 = 0.56\) fJ. Scaling helps both: smaller transistors and wires reduce \(C\), and \(V_{DD}\) has fallen slowly from about 1.0 V at 28 nm to about 0.7 V at 3 nm. Energy enters squared in voltage, so that change alone halves the energy.</p>

<details class="worked"><summary>Worked problem: driving a ring modulator</summary>
<p>A ring modulator junction of 30 fF, plus 20 fF of pad, bump and wiring, is driven with a 1 V swing at 112 Gb/s NRZ with random data. Estimate the switching energy per bit and power.</p>
<p>Random NRZ data makes a 0-to-1 transition on a quarter of bits, each drawing \(CV^2\) from the supply, so the energy per bit is \(CV^2/4 = 50\ \text{fF}\times1/4 = 12.5\) fJ/bit, and the power is \(12.5\ \text{fJ}\times112\times10^{9} = 1.4\) mW. The pre-driver stages that build up to this load, the serializer and clocking add several times more. Halving the parasitic capacitance through 3D stacking of the electronic and photonic chips saves as much as halving the junction itself, which is why packaging and process node are argued together.</p>
</details>

<h2>Why the node matters for SerDes and photonic drivers</h2>
<p>A SerDes (the SerDes and equalization chapter) is dominated by circuits whose energy scales with \(CV^2\) and whose speed needs \(f_T\) far above the symbol rate: serializers, multi-tap equalizers, data converters and DSP in ADC-based receivers, and clock generation. Long-reach 112–224 Gb/s SerDes in 5 and 3 nm processes cost roughly 3–7 pJ/bit, much of it in DSP that shrinks with each node. Co-packaged optics removes the long electrical channel so that simpler, lower-energy interfaces can be used, but the remaining electronics still benefit from advanced nodes.</p>
<p>Photonic drivers add a conflict. Thin-oxide core transistors tolerate only about 0.8–1 V across their terminals, while a travelling-wave Mach-Zehnder modulator in silicon (the Optical modulators chapter) wants 2–4 V peak-to-peak. Designers respond in three ways: stack transistors (cascodes) or use thick-oxide devices at the cost of speed; use SiGe BiCMOS drivers, whose HBTs combine \(f_T\) of 300–500 GHz with breakdown near 1.5–2 V; or choose modulators that work with about 1 V swing, such as ring modulators, so the driver can be an inverter in the same advanced node as the SerDes. Monolithic electronic-photonic processes (for example 45 nm SOI with photonics) put both on one die but give up the advanced node; most co-packaged engines instead bond an electronic die in a 7 nm-class or finer process to a separate photonic die.</p>

<h2>The MOS capacitor as a modulator: SISCAP</h2>
<p>The MOS capacitor's accumulation charge can also modulate light. In a <b>silicon-insulator-silicon capacitor</b> (SISCAP) modulator, a thin gate oxide (about 5–10 nm) runs through the middle of a waveguide between n-type silicon below and p-type polysilicon above. Forward bias accumulates electrons on one side of the oxide and holes on the other, each in a layer a few nanometres thick, right at the peak of the optical mode. Through the plasma dispersion effect (the Optical modulators chapter) the free carriers lower the refractive index.</p>
<p>The charge per area is \(C_\text{ox}\Delta V\). For 5 nm oxide, \(C_\text{ox} = 6.9\times10^{-7}\ \text{F/cm}^2\), and a 2 V swing stores \(1.4\times10^{-6}\ \text{C/cm}^2\), about \(9\times10^{12}\) carriers per cm² on each side. A reverse-biased pn depletion modulator moves charge only at the edge of a depletion region whose width changes slowly with voltage. Because the SISCAP's charge sits exactly where the mode is, and because the oxide is so thin, it achieves a \(V_\pi L\) of roughly 0.2–0.5 V·cm against 1.5–2.5 V·cm for depletion modulators.</p>
<p>The cost is capacitance. A capacitor with \(\sim 10^{-6}\ \text{F/cm}^2\) is large per unit length, so the modulator needs more drive current, and the polysilicon arm adds resistance and optical loss. The RC bandwidth is therefore harder to raise than in a depletion device. SISCAP modulators have been used in commercial silicon transceivers, and the same idea appears in III-V/silicon MOS capacitor modulators, where a III-V layer above the oxide gives a larger index change per carrier.</p>

<div class="box num"><b>Numbers to remember</b>C_ox = 3.45 µF/cm² at 1 nm EOT (0.345 at 10 nm). Subthreshold slope ≥ 60 mV/decade at 300 K. V_T ≈ 0.2–0.35 V, V_DD ≈ 0.7 V at 3 nm. On-current about 1–2 mA/µm, g_m about 2–3 mS/µm. Intrinsic f_T ≈ v_sat/(2πL) ≈ 800 GHz at 20 nm; measured 250–400 GHz. Energy CV² per charge-discharge cycle, CV²/4 per bit for random NRZ. Core devices tolerate about 1 V. SISCAP V_πL ≈ 0.2–0.5 V·cm.</div>

<div class="box key"><b>Key idea</b>A gate voltage induces an inversion charge C_ox(V_GS − V_T), and the transistor current is that charge times its velocity, μE in long channels and close to v_sat in short ones. Thermodynamics fixes the subthreshold slope, so voltage stopped scaling and progress shifted to gate geometry (FinFET, then gate-all-around) and lower capacitance. Every switched node costs CV², which is why process node, supply voltage and parasitic capacitance decide the energy per bit of SerDes and photonic drivers.</div>
`,
  quiz: [
    { q: "What is the oxide capacitance per area for an equivalent oxide thickness of 1 nm?", o: ["0.345 µF/cm²", "3.45 µF/cm²", "34.5 µF/cm²", "0.0345 µF/cm²"], a: 1, why: "C_ox = 3.9 × 8.85 × 10⁻¹⁴ F/cm ÷ 10⁻⁷ cm = 3.45 × 10⁻⁶ F/cm²." },
    { q: "A CMOS node of 2 fF is charged from 0 to 0.75 V. How much energy is drawn from the supply?", o: ["1.1 fJ", "0.56 fJ", "2.25 fJ", "0.28 fJ"], a: 0, why: "The supply delivers Q = CV at voltage V, so E = CV² = 2 fF × 0.5625 V² = 1.125 fJ. Half is stored and half dissipated; ½CV² is only the stored part." },
    { q: "For a velocity-saturated channel with v_sat = 10⁷ cm/s and L = 15 nm, what is the intrinsic f_T, and how does it compare with measured values?", o: ["About 100 GHz, higher than measured", "About 10 THz, matching measurement", "About 1 THz, roughly three to four times what is measured because of parasitic capacitance", "About 1 THz, matching measurement"], a: 2, why: "f_T = v_sat/(2πL) = 10⁵/(2π × 1.5 × 10⁻⁸) ≈ 1.06 THz; overlap and fringe capacitance pull measured f_T down to a few hundred GHz." },
    { q: "With an ideal subthreshold slope at 300 K, lowering V_T by 120 mV increases the off-current by about", o: ["2×", "4×", "10×", "100×"], a: 3, why: "S = (kT/q) ln 10 ≈ 60 mV/decade, so 120 mV is two decades, a factor of 100. This is why V_T and V_DD stopped scaling." },
    { q: "A SISCAP modulator has a much smaller VπL than a pn depletion modulator. What does it trade away?", o: ["It needs a III-V laser on chip", "It only works at 1550 nm", "Much higher capacitance per length, which raises drive current and makes RC bandwidth harder", "It cannot be built on SOI"], a: 2, why: "The thin oxide puts a large C_ox (about 10⁻⁶ F/cm²) along the whole modulator, so the efficiency comes with a large capacitive load." },
  ],
});
