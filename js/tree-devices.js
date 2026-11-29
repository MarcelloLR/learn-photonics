// Semiconductor devices tree: bands, the pn junction, photodetectors, emitters, transistors.
MODULES.push({
  id: "dev-bands",
  group: "Semiconductor devices",
  title: "Bands, carriers and doping",
  minutes: 50,
  summary: "Why silicon cannot make a good laser, why a silicon camera is blind at 1550 nm, and why telecom lasers are made of four-element alloys all follow from the band structure of a crystal. This chapter builds bands from quantum mechanics, then adds carrier statistics, doping, current flow and recombination, the ingredients of every later device.",
  objectives: [
    "Explain how a periodic potential turns atomic levels into bands separated by gaps, and define effective mass from the band curvature",
    "Classify a semiconductor as direct or indirect and predict from that classification whether the material can emit light efficiently",
    "Convert between bandgap and wavelength, and pick a material or alloy for a given wavelength band",
    "Compute carrier densities, Fermi level position and resistivity of a doped semiconductor from n·p = ni²",
    "Estimate radiative, SRH and Auger rates and the internal quantum efficiency they imply",
  ],
  body: String.raw`
<h2>Three puzzles</h2>
<p>Three facts about photonic hardware look unrelated. Silicon photonic chips need a laser made of indium phosphide, bonded on or fed in by fibre, because silicon barely emits light. A silicon camera sensor sees a red laser pointer clearly but is blind to the 1550 nm light in a telecom fibre. And the laser inside a 1310 nm transceiver is made from a four-element alloy, InGaAsP, rather than from any pure compound. All three facts follow from one object: the <b>band structure</b> of a crystal, meaning the allowed electron energies as a function of crystal momentum.</p>
<p>This chapter builds the band picture from basic quantum mechanics, then adds the statistics of electrons and holes, doping, current flow and recombination. Those ingredients are enough to understand every device in the rest of the tree: the pn junction, photodetectors, light emitters and transistors.</p>

<h2>From atomic levels to bands</h2>
<p>Start with two identical atoms far apart. Each has the same discrete levels. Bring the atoms together and their outer wavefunctions overlap: the twofold-degenerate level splits into a bonding and an antibonding combination, separated by about twice the overlap (or hopping) energy \(t\). With \(N\) atoms in a row, the single level becomes \(N\) levels spread over a width of about \(4t\). For a crystal with \(N \sim 10^{23}\) atoms the levels are so dense that they form a continuous <b>band</b>. Each atomic orbital gives a band; between the bands lie energy ranges with no states at all, the <b>band gaps</b>.</p>
<p>The same result follows from the other direction, starting with free electrons and adding the crystal. In a crystal with lattice period \(a\) the potential obeys \(V(x+a) = V(x)\). Bloch's theorem then says the energy eigenstates have the form</p>
$$\psi_k(x) = e^{ikx}\,u_k(x), \qquad u_k(x+a) = u_k(x),$$
<p>a plane wave modulated by a function with the lattice period. The label \(\hbar k\) is the <b>crystal momentum</b>. Because \(k\) and \(k + 2\pi/a\) describe the same state, all distinct states lie in \(-\pi/a < k \le \pi/a\), the first <b>Brillouin zone</b>.</p>
<p>For a weak potential, \(E \approx \hbar^2k^2/2m\) as for a free electron, except near \(k = \pm\pi/a\). There the electron's wavelength is \(2a\), so waves reflected from successive atoms add in phase: the electron is Bragg-reflected. The forward and backward waves \(e^{\pm i\pi x/a}\) mix into two standing waves, \(\cos(\pi x/a)\) with charge piled on the ions and \(\sin(\pi x/a)\) with charge between them. The two standing waves have different potential energies, split by \(2|V_G|\), where \(V_G\) is the Fourier component of the crystal potential at \(G = 2\pi/a\). No travelling state exists between them: that interval is the gap. A Bragg grating in a DFB laser opens a stopband for photons by exactly the same mechanism (the LEDs and laser diodes chapter returns to gratings).</p>
<p>The tight-binding picture gives a closed-form band for a chain with one orbital per atom:</p>
$$E(k) = E_0 - 2t\cos(ka).$$
<p>The band is \(4t\) wide, as promised, with a minimum at \(k = 0\) and a maximum at the zone edge.</p>
<p>A band with \(N\) states holds \(2N\) electrons (two spins). A completely full band carries no current, because for every electron at \(k\) there is one at \(-k\) with opposite velocity. A material whose highest occupied band is full and separated from the next band by a gap is an insulator; if the gap is small enough (roughly 0.1–4 eV) that heat or light can lift some electrons across, the material is a <b>semiconductor</b>. The full band is the <b>valence band</b>, with top edge \(E_v\); the empty band above is the <b>conduction band</b>, with bottom edge \(E_c\); and \(E_g = E_c - E_v\) is the bandgap.</p>

<h2>Effective mass and holes</h2>
<p>Near the bottom of the conduction band, any smooth \(E(k)\) is parabolic:</p>
$$E(k) \approx E_c + \frac{\hbar^2 k^2}{2m^*}, \qquad \frac{1}{m^*} = \frac{1}{\hbar^2}\frac{d^2E}{dk^2}.$$
<p>The name <b>effective mass</b> is earned dynamically. A wave packet moves at the group velocity \(v = \hbar^{-1}\,dE/dk\), and an external force changes the crystal momentum as \(\hbar\,dk/dt = F\). Differentiating \(v\) gives \(dv/dt = \hbar^{-2}(d^2E/dk^2)\,F = F/m^*\): Newton's law, with the crystal's periodic force absorbed into \(m^*\). Expanding the tight-binding band gives \(m^* = \hbar^2/(2ta^2)\). For \(t = 1\) eV and \(a = 0.5\) nm this is \(0.15\,m_0\): wide bands (strong overlap) mean light carriers.</p>
<p>Near the top of the valence band the curvature is negative. When one electron is missing from an otherwise full band, the band's response to fields is that of a single particle with positive charge \(+q\) and positive mass \(m_h^* = -\hbar^2/(d^2E/dk^2)\). That quasiparticle is a <b>hole</b>. Semiconductor devices are bookkeeping of two carrier types: electrons near \(E_c\) and holes near \(E_v\).</p>

<h2>Direct and indirect gaps</h2>
<p>Real crystals are three-dimensional and have several bands, and the lowest point of the conduction band need not sit at the same \(k\) as the highest point of the valence band. The valence band maximum is at \(k = 0\) (the \(\Gamma\) point) in all common semiconductors. In GaAs, InP and GaN the conduction band minimum is also at \(\Gamma\): these are <b>direct-gap</b> materials. In silicon the conduction band minimum lies about 85% of the way to the zone edge along [100]; in germanium the minimum is at the zone edge along [111]. These are <b>indirect-gap</b> materials.</p>

<figure>
<svg viewBox="0 0 720 270">
  <line x1="60" y1="240" x2="300" y2="240" stroke="#8a8a8a"/><line x1="60" y1="240" x2="60" y2="20" stroke="#8a8a8a"/>
  <text x="290" y="256" class="m" font-size="12">k</text><text x="44" y="30" class="m" font-size="12">E</text>
  <path d="M80 30 Q180 150 280 30" fill="none" stroke="#2fd5b4" stroke-width="2.5"/>
  <path d="M80 230 Q180 110 280 230" fill="none" stroke="#9b7bff" stroke-width="2.5"/>
  <line x1="180" y1="168" x2="180" y2="96" stroke="#76b900" stroke-width="2.5"/>
  <polygon points="174,100 186,100 180,90" fill="#76b900"/>
  <text x="188" y="135" font-size="12">photon</text>
  <text x="230" y="60" class="m" font-size="12">conduction</text><text x="232" y="214" class="m" font-size="12">valence</text>
  <text x="100" y="262" font-size="13">direct gap (GaAs, InP)</text>
  <line x1="400" y1="240" x2="680" y2="240" stroke="#8a8a8a"/><line x1="400" y1="240" x2="400" y2="20" stroke="#8a8a8a"/>
  <text x="670" y="256" class="m" font-size="12">k</text><text x="384" y="30" class="m" font-size="12">E</text>
  <path d="M410 230 Q500 110 590 230" fill="none" stroke="#9b7bff" stroke-width="2.5"/>
  <path d="M500 40 Q590 140 680 40" fill="none" stroke="#2fd5b4" stroke-width="2.5"/>
  <line x1="590" y1="92" x2="506" y2="166" stroke="#f5a524" stroke-width="2" stroke-dasharray="6 4"/>
  <polygon points="502,170 514,166 506,158" fill="#f5a524"/>
  <text x="560" y="150" font-size="12">needs a phonon</text><text x="560" y="165" font-size="12">to supply Δk</text>
  <text x="440" y="262" font-size="13">indirect gap (Si, Ge)</text>
</svg>
<figcaption>Schematic band edges. In a direct-gap material an electron at the conduction band minimum can drop straight down by emitting a photon. In an indirect-gap material the transition also needs a large momentum change, which only a phonon can supply.</figcaption>
</figure>

<p>The distinction matters because a photon carries almost no momentum on the scale of the Brillouin zone. A 1 µm photon inside a material of index 3.5 has \(k_\text{ph} = 2\pi n/\lambda \approx 2.2\times10^{7}\ \text{m}^{-1}\). The zone edge in silicon (\(a = 0.543\) nm) is at \(\pi/a \approx 5.8\times10^{9}\ \text{m}^{-1}\), 260 times larger. Optical transitions are therefore vertical on an \(E\)–\(k\) diagram. In a direct-gap material an electron at the conduction band minimum and a hole at the valence band maximum share the same \(k\) and can recombine by emitting a photon. In an indirect-gap material they cannot, unless a lattice vibration (a phonon) is absorbed or emitted at the same time to make up the momentum. That is a second-order process, so the radiative rate is about four orders of magnitude lower: the radiative coefficient \(B\) (defined below) is about \(10^{-10}\ \text{cm}^3/\text{s}\) in GaAs and about \(10^{-14}\ \text{cm}^3/\text{s}\) in silicon. In silicon the excited electron almost always finds a non-radiative path first and gives up the electron's energy as heat.</p>
<p>The same selection rule weakens absorption. Just above the gap, GaAs absorbs with \(\alpha \approx 10^4\ \text{cm}^{-1}\) (an absorption length of 1 µm), while silicon at 1000 nm has \(\alpha \approx 60\ \text{cm}^{-1}\) (about 160 µm). Germanium is the useful exception: the indirect gap is 0.66 eV, but the direct gap at \(\Gamma\) is only 0.14 eV higher, at 0.80 eV, so germanium absorbs strongly out to about 1.55 µm. That is why germanium grown on silicon is the standard detector material in silicon photonics.</p>

<h2>Bandgap, wavelength and alloys</h2>
<p>A photon emitted across the gap has energy close to \(E_g\), and a photon with less energy than \(E_g\) is not absorbed. The conversion is</p>
$$\lambda = \frac{hc}{E} \quad\Rightarrow\quad \lambda\,[\mu\text{m}] \approx \frac{1.24}{E_g\,[\text{eV}]}.$$
<table>
<tr><th>Material</th><th>Gap type</th><th class="r">E_g at 300 K (eV)</th><th class="r">λ_g (µm)</th><th class="r">m_e*/m₀</th><th class="r">μ_n (cm²/V·s)</th><th>Role</th></tr>
<tr><td>Si</td><td>indirect</td><td class="r">1.12</td><td class="r">1.11</td><td class="r">0.26</td><td class="r">1400</td><td>Electronics, visible and 850 nm detectors, waveguides</td></tr>
<tr><td>Ge</td><td>indirect (direct at 0.80)</td><td class="r">0.66</td><td class="r">1.88</td><td class="r">0.12</td><td class="r">3900</td><td>1.3–1.55 µm detectors on silicon</td></tr>
<tr><td>GaAs</td><td>direct</td><td class="r">1.42</td><td class="r">0.87</td><td class="r">0.067</td><td class="r">8500</td><td>850 nm VCSELs, high-power 9xx nm pumps</td></tr>
<tr><td>InP</td><td>direct</td><td class="r">1.34</td><td class="r">0.92</td><td class="r">0.08</td><td class="r">5400</td><td>Substrate and cladding for telecom lasers</td></tr>
<tr><td>In₀.₅₃Ga₀.₄₇As</td><td>direct</td><td class="r">0.75</td><td class="r">1.65</td><td class="r">0.041</td><td class="r">~12000</td><td>Telecom detectors</td></tr>
<tr><td>InGaAsP (on InP)</td><td>direct</td><td class="r">0.75–1.35</td><td class="r">0.92–1.65</td><td class="r">0.04–0.08</td><td class="r">varies</td><td>1310 and 1550 nm lasers and modulators</td></tr>
<tr><td>GaN</td><td>direct</td><td class="r">3.4</td><td class="r">0.36</td><td class="r">0.20</td><td class="r">~1000</td><td>Blue and UV LEDs (as InGaN), power transistors</td></tr>
</table>
<p>No binary compound has a gap at 0.95 eV (1310 nm) or 0.80 eV (1550 nm), so lasers for those wavelengths are made of alloys. Mixing two compounds gives a lattice constant that varies linearly with composition (Vegard's law) and a gap that varies roughly linearly, with a small quadratic "bowing" correction. The catch is the substrate. A layer whose lattice constant differs from the substrate's is strained, and beyond a critical thickness of a few nanometres to tens of nanometres the strain relaxes through dislocations. Each dislocation is a line of broken bonds that acts as a non-radiative recombination centre, so lasers need lattice-matched (or carefully strained) layers.</p>
<p>A ternary alloy such as InGaAs has one composition knob, which must be spent on lattice matching: on InP that fixes In₀.₅₃Ga₀.₄₇As with \(E_g = 0.75\) eV. The quaternary In\(_{1-x}\)Ga\(_x\)As\(_y\)P\(_{1-y}\) has two knobs: one keeps the lattice matched to InP, the other dials the gap anywhere from 0.75 eV (InGaAs) to 1.35 eV (InP). That second knob is why the 1310 nm and 1550 nm laser industry is built on InP. AlGaInAs on InP plays the same role and is favoured for uncooled lasers because of larger conduction band offsets. For blue light, InGaN with about 15–20% indium gives emission near 450 nm.</p>
<p><b>Bandgap engineering</b> also uses intentional strain. Layers thinner than the critical thickness can be grown under compressive or tensile strain, which shifts the gap and reshapes the valence bands (lowering the transparency density of lasers, as the LEDs and laser diodes chapter explains). Tensile-strained germanium on silicon, for instance, has a direct gap near 0.77 eV and so absorbs slightly further into the L-band than bulk germanium.</p>
<p>The gap shrinks with temperature as the lattice expands, by about 0.3–0.5 meV/K in most III-Vs. Near 1.3 µm that moves the gain peak of a laser by \(\Delta\lambda = (\lambda^2/1.24)\,\Delta E \approx 0.5\) nm/K, a fact that drives the temperature design of every uncooled transceiver.</p>

<details class="worked" open><summary>Worked problem: which material for which band</summary>
<p>(a) What gap does a 1310 nm laser need, and can silicon detect the light? (b) A sensing company wants a detector for 2.0 µm. Which materials qualify?</p>
<p>(a) \(E_g = 1.24/1.31 = 0.95\) eV. That calls for In\(_{1-x}\)Ga\(_x\)As\(_y\)P\(_{1-y}\) lattice-matched to InP with \(y \approx 0.6\) (in practice the active layers are quantum wells, discussed later, so the bulk gap is a little smaller than 0.95 eV). Silicon's absorption edge is at \(1.24/1.12 = 1.11\) µm, so 1310 nm photons pass straight through silicon: the reason silicon waveguides are transparent at telecom wavelengths, and the reason silicon photonics needs germanium detectors.</p>
<p>(b) A 2.0 µm photon has 0.62 eV. Lattice-matched InGaAs (0.75 eV, cutoff 1.65 µm) is too wide. Options are extended-wavelength InGaAs with more indium (strained or on graded buffers, cutoff up to about 2.6 µm), HgCdTe tuned by composition, or InAs/GaSb superlattices. Each of those narrower-gap choices brings more dark current, which the Photodetectors chapter quantifies.</p>
</details>

<h2>Electrons and holes in equilibrium</h2>
<p>To design a device we need the number of electrons in the conduction band and holes in the valence band. Two ingredients give the number: how many states exist at each energy, and the probability that each state is occupied.</p>
<p>States in a box of volume \(V\) are spaced by \(2\pi/L\) in each direction of \(k\), so each state occupies \((2\pi)^3/V\) of \(k\)-space; with two spins and \(E = E_c + \hbar^2k^2/2m^*\), counting the states in a spherical shell gives the <b>density of states</b> per unit volume and energy,</p>
$$g_c(E) = \frac{1}{2\pi^2}\left(\frac{2m_e^*}{\hbar^2}\right)^{3/2}\sqrt{E - E_c}.$$
<p>Electrons are fermions, so the occupation probability at temperature \(T\) is the <b>Fermi-Dirac distribution</b></p>
$$f(E) = \frac{1}{1 + e^{(E - E_F)/kT}},$$
<p>where the Fermi level \(E_F\) is the energy at which occupation is one half. In a non-degenerate semiconductor \(E_F\) lies in the gap, several \(kT\) from either band edge, so \(f \approx e^{-(E-E_F)/kT}\) in the conduction band (Boltzmann statistics). Integrating \(g_c f\) over the band gives</p>
$$n = N_c\, e^{-(E_c - E_F)/kT}, \qquad N_c = 2\left(\frac{2\pi m_e^* kT}{h^2}\right)^{3/2},$$
<p>and by the same argument for empty states in the valence band, \(p = N_v\, e^{-(E_F - E_v)/kT}\). \(N_c\) and \(N_v\) are the effective densities of states: the band behaves as if all states sat at the band edge with that density. For silicon at 300 K, \(N_c \approx 2.8\times10^{19}\) and \(N_v \approx 1.0\times10^{19}\ \text{cm}^{-3}\).</p>
<p>Multiplying the two densities removes \(E_F\):</p>
$$n\,p = N_c N_v\, e^{-E_g/kT} \equiv n_i^2.$$
<p>This <b>law of mass action</b> holds in equilibrium whatever the doping. The physical reason is detailed balance: thermal generation of pairs proceeds at a rate that depends only on temperature, recombination needs an electron to meet a hole and so runs at a rate proportional to \(np\), and equilibrium sets the two rates equal. In a pure crystal \(n = p = n_i\), the <b>intrinsic carrier density</b>. For silicon the formula gives about \(7\times10^{9}\ \text{cm}^{-3}\); the accepted value at 300 K is close to \(1\times10^{10}\ \text{cm}^{-3}\), one free electron per \(5\times10^{12}\) atoms. GaAs, with a wider gap and lighter electrons, has \(n_i \approx 2\times10^{6}\ \text{cm}^{-3}\).</p>
<p>Because of the exponential, \(n_i\) is very sensitive to temperature. Differentiating \(\ln n_i\) gives \(\tfrac{3}{2T} + E_g/(2kT^2) \approx 0.077\ \text{K}^{-1}\) for silicon at 300 K: \(n_i\) doubles about every 9 K. Dark current in detectors scales with \(n_i\) or \(n_i^2\), which is why a detector's dark current is always quoted with a temperature.</p>

<h2>Doping</h2>
<p>Pure silicon is a poor conductor. Replace one silicon atom in a million with phosphorus, which has five valence electrons, and four electrons complete the bonds while the fifth is loosely bound to the P⁺ ion. The binding is a hydrogen atom with the electron mass replaced by \(m^*\) and the vacuum permittivity by \(\varepsilon_r\varepsilon_0\):</p>
$$E_d \approx 13.6\ \text{eV}\times\frac{m^*/m_0}{\varepsilon_r^2} = 13.6\times\frac{0.26}{11.7^2} \approx 26\ \text{meV}.$$
<p>The measured value for phosphorus is 45 meV, the same order and comparable to \(kT = 26\) meV, so at room temperature essentially every donor is ionized. Phosphorus and arsenic are <b>donors</b> and make n-type silicon; boron, with three valence electrons, is an <b>acceptor</b> and makes p-type silicon. In III-Vs, silicon or sulphur on the group-V site... more precisely silicon on a group-III site and sulphur or selenium on a group-V site act as donors, and zinc or beryllium on a group-III site as acceptors.</p>
<p>With donors at density \(N_D \gg n_i\), charge neutrality gives \(n \approx N_D\) and the law of mass action gives the minority density \(p = n_i^2/N_D\). The Fermi level moves toward the conduction band: \(E_c - E_F = kT\ln(N_c/N_D)\). The majority carriers set the conductivity; the minority carriers, though fewer by many orders of magnitude, set the current of a pn junction, as the next chapter shows.</p>

<h2>Drift and diffusion</h2>
<p>Carriers move for two reasons: an electric field pushes them, and a concentration gradient spreads them.</p>
<h3>Drift and mobility</h3>
<p>A carrier accelerates in a field \(E\) until a collision with a phonon or impurity randomizes the carrier's velocity, on average every \(\tau_m \sim 0.1\)–1 ps. The average drift velocity is \(v_d = (q\tau_m/m^*)E \equiv \mu E\), which defines the <b>mobility</b> \(\mu = q\tau_m/m^*\). Light effective mass means high mobility: compare 8500 cm²/V·s in GaAs with 1400 in silicon. The drift current density and conductivity are</p>
$$J_\text{drift} = q(n\mu_n + p\mu_p)E, \qquad \sigma = q(n\mu_n + p\mu_p).$$
<p>Linear drift holds only at modest fields. Above about \(10^4\) V/cm in silicon, carriers gain enough energy to emit optical phonons, and the velocity saturates near \(v_\text{sat} \approx 10^7\) cm/s. Saturated velocity sets the transit time of photodiodes and the current of short-channel transistors.</p>
<h3>Diffusion and the Einstein relation</h3>
<p>Random thermal motion moves carriers from high to low concentration at a rate given by Fick's law, with diffusion coefficient \(D\):</p>
$$J_n = q n\mu_n E + qD_n\frac{dn}{dx}, \qquad J_p = q p\mu_p E - qD_p\frac{dp}{dx}.$$
<p>Mobility and diffusion are not independent. Consider a sample with non-uniform doping in equilibrium. An electric field builds up inside, and the electron current must vanish everywhere. Boltzmann statistics in an electrostatic potential \(\phi\) give \(n \propto e^{q\phi/kT}\), so \(dn/dx = -(q/kT)\,nE\). Setting \(J_n = 0\):</p>
$$q n\mu_n E - qD_n\frac{q}{kT}nE = 0 \quad\Rightarrow\quad D = \mu\,\frac{kT}{q}.$$
<p>This is the <b>Einstein relation</b>. With \(kT/q = 25.9\) mV at 300 K, electrons in silicon have \(D_n = 1400\times0.0259 \approx 36\ \text{cm}^2/\text{s}\) and holes \(D_p \approx 12\ \text{cm}^2/\text{s}\). Both currents come from one microscopic quantity, the scattering time, so a fast-drifting carrier is also a fast-diffusing one.</p>

<details class="worked"><summary>Worked problem: a doped silicon contact layer</summary>
<p>Silicon is doped with \(N_D = 10^{16}\ \text{cm}^{-3}\) phosphorus. Find \(n\), \(p\), the Fermi level position and the resistivity. At this doping \(\mu_n \approx 1200\ \text{cm}^2/\text{V·s}\) (lower than the pure-crystal value because of impurity scattering).</p>
<p>\(n = 10^{16}\ \text{cm}^{-3}\); \(p = (10^{10})^2/10^{16} = 10^{4}\ \text{cm}^{-3}\), twelve orders of magnitude fewer holes. \(E_c - E_F = 0.0259\ln(2.8\times10^{19}/10^{16}) = 0.0259\times7.94 = 0.21\) eV. Resistivity \(\rho = 1/(qn\mu_n) = 1/(1.6\times10^{-19}\times10^{16}\times1200) = 0.52\ \Omega\cdot\text{cm}\). A 100 µm long, 10 µm wide, 0.2 µm thick strip of this material would have \(R = \rho L/(wt) = 0.52\times0.01/(10^{-3}\times2\times10^{-5}) = 260\) kΩ, which is why device contacts use doping near \(10^{19}\)–\(10^{20}\ \text{cm}^{-3}\) instead.</p>
</details>

<h2>Recombination and lifetimes</h2>
<p>Light or an injected current pushes \(np\) above \(n_i^2\). The excess decays through three channels, and the competition between the channels decides whether a device emits light, how much dark current a detector has, and how fast an LED can be modulated.</p>
<ul>
<li><b>Radiative recombination</b>: an electron and hole meet and emit a photon. The rate is \(R_\text{rad} = B(np - n_i^2)\). Because both carriers are needed, the rate is quadratic in density.</li>
<li><b>Shockley-Read-Hall (SRH) recombination</b>: a defect with a level deep in the gap captures an electron, then a hole, releasing the energy as phonons. For a trap density \(N_t\) with capture cross-section \(\sigma\) and thermal velocity \(v_\text{th}\), the minority-carrier lifetime is \(\tau_\text{SRH} = 1/(\sigma v_\text{th} N_t)\). With \(\sigma = 10^{-15}\ \text{cm}^2\), \(v_\text{th} = 10^7\) cm/s and \(N_t = 10^{12}\ \text{cm}^{-3}\), \(\tau = 100\) µs. Linear in carrier density, written \(An\).</li>
<li><b>Auger recombination</b>: the energy released by one electron-hole pair is handed to a third carrier, which is kicked high into the band and then cools by emitting phonons. Three carriers are involved, so the rate is \(Cn^3\). Auger processes are strongest in narrow-gap materials, and they are the main reason 1.3–1.55 µm lasers are more sensitive to temperature than 850 nm ones.</li>
</ul>
<p>Under high injection with \(n = p = N\) (the situation in an LED or laser active region), the total rate and the <b>internal quantum efficiency</b>, the fraction of recombination events that produce a photon, are</p>
$$R(N) = AN + BN^2 + CN^3, \qquad \eta_i = \frac{BN^2}{AN + BN^2 + CN^3}.$$
<p>The carrier lifetime is \(\tau(N) = N/R(N)\). In a low-injection doped region (for example holes injected into n-type material with \(N_D\) donors), radiative recombination gives \(\tau_\text{rad} = 1/(BN_D)\).</p>
<table>
<tr><th>Material</th><th class="r">A (s⁻¹)</th><th class="r">B (cm³/s)</th><th class="r">C (cm⁶/s)</th><th>Comment</th></tr>
<tr><td>InGaAsP, 1.3–1.55 µm</td><td class="r">~10⁸</td><td class="r">~10⁻¹⁰</td><td class="r">~10⁻²⁹</td><td>Auger significant at laser densities</td></tr>
<tr><td>GaAs</td><td class="r">~10⁸</td><td class="r">~10⁻¹⁰</td><td class="r">~10⁻³⁰</td><td>Weaker Auger (wider gap)</td></tr>
<tr><td>Si</td><td class="r">10⁴–10⁶</td><td class="r">~10⁻¹⁴</td><td class="r">~10⁻³⁰</td><td>Radiative channel negligible</td></tr>
</table>

<details class="worked"><summary>Worked problem: why silicon does not glow</summary>
<p>Compare the internal quantum efficiency of (a) an InGaAsP active layer at \(N = 2\times10^{18}\ \text{cm}^{-3}\) and (b) p-type silicon with \(N_A = 10^{17}\ \text{cm}^{-3}\) and an SRH lifetime of 10 µs (excellent material).</p>
<p>(a) \(AN = 2\times10^{26}\), \(BN^2 = 4\times10^{26}\), \(CN^3 = 8\times10^{25}\ \text{cm}^{-3}\text{s}^{-1}\). \(\eta_i = 4/6.8 = 59\%\), and the carrier lifetime is \(N/R = 2\times10^{18}/6.8\times10^{26} \approx 3\) ns. Above laser threshold, stimulated emission takes over and raises the useful fraction further.</p>
<p>(b) The radiative lifetime of injected electrons is \(1/(BN_A) = 1/(10^{-14}\times10^{17}) = 1\) ms. SRH removes them in 10 µs, so \(\eta_i \approx 10\ \mu\text{s}/1\ \text{ms} = 1\%\), and in processed CMOS material with microsecond lifetimes about 0.1%. A hundred-fold gap in efficiency, made worse by free-carrier absorption at laser densities, is why lasers for silicon photonics are III-V chips (see the Light sources chapter).</p>
</details>

<div class="box num"><b>Numbers to remember</b>λ[µm] ≈ 1.24/E_g[eV]. Si: E_g = 1.12 eV (indirect), n_i ≈ 10¹⁰ cm⁻³, μ_n ≈ 1400 cm²/V·s. GaAs: 1.42 eV (direct). InGaAs on InP: 0.75 eV. kT/q = 25.9 mV at 300 K. v_sat ≈ 10⁷ cm/s. B ≈ 10⁻¹⁰ cm³/s (direct) vs 10⁻¹⁴ cm³/s (Si).</div>

<div class="box key"><b>Key idea</b>A crystal's periodic potential turns atomic levels into bands; the gap sets the photon energy a material emits or absorbs, and whether the gap is direct decides whether emission is efficient. Doping sets the majority carriers, n·p = n_i² fixes the minority carriers, and the competition between radiative, SRH and Auger recombination decides what fraction of injected carriers becomes light.</div>
`,
  quiz: [
    { q: "An alloy has a bandgap of 0.75 eV. What is the longest wavelength the alloy absorbs?", o: ["0.93 µm", "1.31 µm", "1.65 µm", "2.10 µm"], a: 2, why: "λ ≈ 1.24/0.75 ≈ 1.65 µm. This is lattice-matched InGaAs, the standard telecom detector material." },
    { q: "Why is silicon a poor light emitter?", o: ["Silicon's gap is too small", "The gap is indirect, so radiative recombination needs a phonon and is about 10⁴ times slower than in GaAs", "Silicon has no holes", "Silicon's refractive index is too high"], a: 1, why: "Photons carry negligible crystal momentum; the conduction band minimum in Si sits far from k = 0, so a phonon must supply the difference, and non-radiative paths win." },
    { q: "Silicon is doped n-type with N_D = 10¹⁷ cm⁻³ (n_i = 10¹⁰ cm⁻³). What is the hole density?", o: ["10¹⁷ cm⁻³", "10¹⁰ cm⁻³", "10³ cm⁻³", "10⁻⁷ cm⁻³"], a: 2, why: "p = n_i²/N_D = 10²⁰/10¹⁷ = 10³ cm⁻³." },
    { q: "Holes in a material have mobility 400 cm²/V·s at 300 K. What is the hole diffusion coefficient?", o: ["0.1 cm²/s", "10.4 cm²/s", "400 cm²/s", "15,400 cm²/s"], a: 1, why: "Einstein relation: D = μ kT/q = 400 × 0.0259 ≈ 10.4 cm²/s." },
    { q: "In a 1550 nm laser active region, which recombination channel grows fastest as carrier density rises?", o: ["SRH (∝ N)", "Radiative (∝ N²)", "Auger (∝ N³)", "All grow equally"], a: 2, why: "Auger involves three carriers and scales as N³; the channel is strongest in narrow-gap materials and drives temperature sensitivity." },
  ],
});
