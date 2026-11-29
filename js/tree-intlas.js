// Integrated photonics tree (int-platforms, int-design) and Lasers and PICs tree (las-rate, las-single, las-pic).

MODULES.push({
  id: "int-platforms",
  group: "Integrated photonics",
  title: "Platforms and materials",
  minutes: 45,
  summary: "A photonic chip is built in one material system, and that choice fixes the loss, the density, the wavelengths and which active devices are available. This chapter compares the main platforms (silicon, silicon nitride, indium phosphide, thin-film lithium niobate, silica and polymers) from first principles and shows how to choose among them, or combine them.",
  objectives: [
    "Explain how index contrast sets bend radius, footprint and sensitivity to roughness, using the guiding physics from the waveguide chapter",
    "Compare SOI, SiN, InP, TFLN and silica PLCs by loss, transparency window, active functions, wafer size and maturity",
    "Estimate a TFLN modulator's VπL from the Pockels coefficient and electrode geometry",
    "Choose a platform, or a combination of platforms, for a given communications, sensing or quantum application and justify the choice with numbers",
  ],
  body: String.raw`
<h2>What a platform is</h2>
<p>Suppose you want to build a chip that takes in light, splits the light into 64 paths, modulates each path at 100 GBd and detects the result. Before drawing a single waveguide you have to answer a question about materials: what is the waveguide core made of, what surrounds the core, and which of the needed functions (light generation, amplification, modulation, detection) can be made in the same wafer? The answer is a <b>photonic platform</b>: a material stack plus a fabrication process that a foundry can repeat, together with the set of devices that process can produce.</p>
<p>A platform has three layers of properties.</p>
<ul>
<li><b>The passive guide.</b> Core index \(n_1\), cladding index \(n_2\), and the dimensions the process can pattern. These set the propagation loss, the minimum bend radius, the transparency window and the power the guide can carry.</li>
<li><b>The active functions.</b> Whether the material can emit and amplify light (a direct bandgap), change index quickly with voltage (carriers or the Pockels effect), and absorb light for detection.</li>
<li><b>The manufacturing base.</b> Wafer diameter, lithography resolution, yield, the number of foundries offering the process, and how long the process has been in production.</li>
</ul>
<p>No single material wins all three. Silicon has the best manufacturing base and cannot lase; indium phosphide lases and has small, expensive wafers; silicon nitride has extraordinarily low loss and almost no fast active function. The rest of this chapter works through why, starting from the one number that controls most of the passive behaviour.</p>

<h2>What index contrast controls</h2>
<p>The Silicon waveguides chapter showed that a guide confines light by total internal reflection, and that the confinement strength depends on the index contrast. A convenient measure is the relative contrast</p>
$$\Delta = \frac{n_1^2 - n_2^2}{2 n_1^2} \approx \frac{n_1 - n_2}{n_1}\quad(\text{small contrast}).$$
<p>Three consequences follow from the contrast, and they explain most of the comparison table later in the chapter.</p>
<h3>Core size</h3>
<p>The single-mode condition for a slab, \(d < \lambda / (2\sqrt{n_1^2 - n_2^2})\), puts the core size inversely proportional to the numerical aperture \(\sqrt{n_1^2-n_2^2}\). Silicon in oxide (NA \(\approx 3.2\)) gives cores of a few hundred nanometres; silica PLCs with \(\Delta \approx 0.75\%\) (NA \(\approx 0.18\)) give cores of about 6 µm, close to a fibre mode.</p>
<h3>Bend radius</h3>
<p>A bent guide loses light because the field on the outside of the bend would have to travel faster than the local speed of light in the cladding to keep up with the phase front. The evanescent tail beyond a radius \(r_\text{rad}\) radiates, and the radiation rate grows as \(\exp(-\text{const}\cdot R\,\Delta^{3/2}/\lambda)\) in the weak-guidance limit (Marcuse's result). The practical rule: the minimum bend radius scales roughly as \(\Delta^{-3/2}\). Silicon bends at 2–5 µm, silicon nitride at tens to hundreds of micrometres depending on thickness, silica at millimetres. Bend radius sets circuit density, so a silicon chip can hold thousands of components per square millimetre where a silica chip holds a handful.</p>
<h3>Scattering loss</h3>
<p>Sidewall roughness with RMS amplitude \(\sigma\) scatters light at a rate that scales roughly as \(\sigma^2 (n_1^2 - n_2^2)^2\) times the field intensity at the sidewall (the Payne-Lacey model). High contrast squeezes the mode against the sidewalls and multiplies the effect of the same roughness. This is the deep reason silicon strip guides lose 1–3 dB/cm while low-contrast or thin, wide nitride guides reach below 1 dB/m: the physics of confinement trades density against loss.</p>

<details class="worked" open><summary>Worked problem: contrast and roughness</summary>
<p>Compare the roughness-driven scattering factor \((n_1^2 - n_2^2)^2\) for silicon in oxide (3.48, 1.44) and silicon nitride in oxide (2.00, 1.44).</p>
<p>Silicon: \(n_1^2 - n_2^2 = 12.11 - 2.07 = 10.04\), squared 100.8. Nitride: \(4.00 - 2.07 = 1.93\), squared 3.7. The ratio is about 27. For the same sidewall roughness and the same field intensity at the wall, nitride scatters roughly 27 times less. In practice nitride does better still, because nitride guides can be made wide and thin so that little of the mode touches the etched sidewall at all, at the price of larger bends.</p>
</details>

<h2>Silicon-on-insulator</h2>
<p>Silicon-on-insulator (SOI) was developed by the Silicon waveguides through Photodetectors and fibre coupling chapters, so only the platform-level summary belongs here. The core is crystalline silicon (220 nm thick in most foundries) on 2–3 µm of buried oxide. Silicon is transparent from about 1.1 µm (the bandgap) to beyond 3 µm, where the oxide cladding starts to absorb. The active toolbox is carrier-depletion modulators, thermo-optic heaters, and germanium photodetectors grown on the silicon. Silicon cannot lase, and the strong two-photon absorption of silicon at 1550 nm limits the optical power a silicon guide can carry to a few hundred milliwatts before nonlinear loss sets in.</p>
<p>The decisive advantage of SOI is manufacturing: 200 mm and 300 mm wafers, deep-ultraviolet lithography, process control inherited from CMOS, and several foundries offering mature processes. For datacentre transceivers and co-packaged optics, where volume and cost dominate, SOI is the default.</p>

<h2>Silicon nitride</h2>
<p>Silicon nitride (Si\(_3\)N\(_4\), \(n \approx 2.0\)) clad in oxide sits in the middle of the contrast range. The platform has four properties that make nitride the material of choice outside telecom datacom.</p>
<ul>
<li><b>Low loss.</b> Standard nitride processes give 0.1–0.5 dB/cm; specialised thick, annealed or thin, wide guides reach 0.1–1 dB/m, which enables ring resonators with intrinsic Q above \(10^7\).</li>
<li><b>Wide transparency.</b> The nitride bandgap is about 5 eV, so the guide is transparent from roughly 400 nm in the visible to about 2.3 µm. Silicon is opaque below 1.1 µm, so any application with visible or near-infrared light (biosensing, atomic and trapped-ion physics, displays, Raman spectroscopy) uses nitride or a similar wide-gap dielectric.</li>
<li><b>High power.</b> Nitride has negligible two-photon absorption at telecom wavelengths, so watts of continuous power can be carried.</li>
<li><b>Kerr nonlinearity.</b> Nitride has a third-order nonlinearity \(n_2 \approx 2.4\times10^{-19}\) m²/W, about twenty times weaker than silicon but without the two-photon absorption that cripples silicon at high power. Combined with low loss, the Kerr effect in a high-Q nitride ring generates <b>frequency combs</b> (microcombs), developed in the Single-frequency and tunable lasers chapter.</li>
</ul>
<p>The cost is that nitride has no fast index modulation: the thermo-optic coefficient is about 2.5×10⁻⁵ /K, seven times weaker than silicon, and there are no free-carrier effects to exploit. Tuning is slow and power-hungry, and modulation needs another material bonded or deposited on top (lithium niobate, piezoelectric films for stress tuning, or silicon in a multilayer stack). Thick, low-loss nitride also suffers film stress and cracking, which limited thickness until process tricks (trenching, multi-step deposition) were developed.</p>

<h2>Indium phosphide</h2>
<p>Indium phosphide (InP) and the alloys lattice-matched to InP (InGaAsP, InGaAlAs) are direct-bandgap semiconductors whose bandgap can be engineered across the 1.2–1.7 µm range by choosing the alloy composition. The direct gap is what the Light sources chapter identified as the requirement for an efficient emitter. On an InP wafer, a single process flow can therefore produce:</p>
<ul>
<li><b>Lasers</b> (DFB, DBR, tunable lasers) and <b>semiconductor optical amplifiers</b> (SOAs);</li>
<li><b>Modulators</b> using the quantum-confined Stark effect (electro-absorption modulators) or the combined Pockels and carrier effects in a Mach-Zehnder;</li>
<li><b>Photodetectors</b>, using a narrower-gap alloy (InGaAs) that absorbs at the signal wavelength;</li>
<li><b>Passive guides</b> in a transparent, wider-gap alloy.</li>
</ul>
<p>The passive guide is the weak point. The vertical contrast between InGaAsP (\(n \approx 3.35\)) and InP (\(n \approx 3.17\)) is small, so the mode is large in the vertical direction, the guides are typically deep-etched for lateral confinement, and losses of 1–3 dB/cm and bend radii of tens to hundreds of micrometres result. Wafers are 3 or 4 inches (with some 6-inch lines), processing is slower and lower-yield than silicon, and cost per square millimetre is one to two orders of magnitude higher. The III-V and heterogeneous PICs chapter covers how InP circuits are built and where InP wins anyway (coherent transmitters, tunable lasers, lasers integrated with modulators).</p>

<h2>Thin-film lithium niobate</h2>
<p>The Optical modulators chapter explained that silicon has no Pockels effect, because silicon's crystal has inversion symmetry. Lithium niobate (LiNbO\(_3\)) lacks inversion symmetry and has a large electro-optic coefficient, \(r_{33} \approx 31\) pm/V. A field \(E\) along the crystal's z axis changes the extraordinary index by</p>
$$\Delta n = \tfrac{1}{2}\, n_e^3\, r_{33}\, E .$$
<p>The effect is instantaneous on electronic timescales (no carriers to move), linear in voltage, and comes with no absorption. Bulk lithium niobate modulators, made by diffusing titanium into a lithium niobate crystal, have been the long-haul workhorse since the 1980s. The bulk guides have tiny contrast, so the electrodes sit far apart, the drive voltage is high and the devices are several centimetres long.</p>
<p><b>Thin-film lithium niobate</b> (TFLN, also called lithium niobate on insulator) bonds a film a few hundred nanometres thick onto oxide, then etches rib waveguides into the film. The contrast against oxide (2.14 against 1.44) now confines light to about a micrometre, so the electrodes can sit a few micrometres apart and the same voltage produces a much larger field. Research at Harvard in the Lončar group showed in 2017–2018 that dry-etched TFLN guides can reach losses near 0.03 dB/cm (ring Q of about \(10^7\)) and that TFLN Mach-Zehnder modulators can run at CMOS-compatible drive voltages with electro-optic bandwidths of 100 GHz and beyond. Several companies, including spin-outs from that research, have since commercialised TFLN modulators and foundry services, and as of the mid-2020s TFLN is the leading candidate for modulators at 200 GBd and above in coherent and short-reach links.</p>

<details class="worked"><summary>Worked problem: VπL of a TFLN modulator</summary>
<p>A TFLN Mach-Zehnder at 1550 nm has electrodes with a 5 µm gap on either side of each arm and an overlap factor \(\Gamma = 0.5\) between the applied field and the optical mode. Estimate VπL.</p>
<p>The field is \(E = V/g\), so the phase shift in one arm over length \(L\) is \(\Delta\phi = \frac{2\pi}{\lambda}\cdot\frac{1}{2}n_e^3 r_{33}\Gamma\frac{V}{g}L\). Setting \(\Delta\phi = \pi\) gives</p>
$$V_\pi L = \frac{\lambda g}{n_e^3 r_{33}\Gamma} = \frac{(1.55\times10^{-6})(5\times10^{-6})}{(9.8)(31\times10^{-12})(0.5)} \approx 0.051\ \text{V·m} = 5.1\ \text{V·cm}.$$
<p>Driving the two arms push-pull halves this to about 2.6 V·cm, in line with reported devices (2–3 V·cm). That is similar to a silicon depletion MZM, so the advantage is not voltage-length product. The advantage is that the lithium niobate phase shifter has about 0.2 dB/cm of optical loss instead of the 1–2 dB/mm of a doped silicon guide, a perfectly linear phase response, no amplitude chirp, and an electro-optic response with no RC limit inside the material, so the bandwidth is set by how well the electrode's microwave velocity matches the optical group velocity.</p>
</details>

<p>TFLN has limits: no light source or detector, a smaller wafer base (100–150 mm wafers as of the mid-2020s), lithium contamination concerns that keep the material out of many CMOS fabs, photorefractive and DC-drift effects that complicate bias control, and a younger yield and reliability record. The same χ⁽²⁾ nonlinearity that gives the Pockels effect also enables efficient frequency conversion in periodically poled guides, which matters for quantum and visible-light sources.</p>

<h2>Silica, glass and polymers</h2>
<p><b>Silica planar lightwave circuits</b> (PLCs) dope the core of a silica guide (germanium or phosphorus) to raise the index by 0.25–1.5%. The guides are nearly fibre-matched, lose below 0.05 dB/cm, couple to fibre with a fraction of a dB, and are transparent from the ultraviolet to about 1.6 µm. Silica PLCs have been the passive workhorse of telecom for decades: arrayed waveguide gratings for DWDM, splitters for passive optical networks, variable optical attenuators. The only active function is slow thermo-optic tuning, and bends of millimetres make chips several centimetres long.</p>
<p><b>Laser-written glass</b> uses femtosecond pulses to raise the index inside a glass block along a three-dimensional path. The contrast is small, but the guides can be routed in three dimensions, which suits fibre fan-outs and photonic lanterns.</p>
<p><b>Polymers</b> are cheap, can be spun onto almost any substrate, and some engineered electro-optic polymers show Pockels coefficients above 100 pm/V, three or more times lithium niobate. Polymer guides are also used as flexible optical interconnects on boards. Long-term thermal and photochemical stability has been the obstacle to wide adoption.</p>

<h2>Platform comparison</h2>
<p>The table gives typical values for production or near-production processes. Every entry has research exceptions; the point is the pattern.</p>
<table>
<tr><th>Platform</th><th class="r">Core / cladding index</th><th class="r">Loss (dB/cm)</th><th class="r">Min. bend radius</th><th>Active functions</th><th class="r">Wafer</th><th>Maturity</th></tr>
<tr><td>SOI</td><td class="r">3.48 / 1.44</td><td class="r">1–3 (strip), 0.1–0.5 (rib)</td><td class="r">2–5 µm</td><td>Carrier modulators, Ge detectors, heaters; no laser</td><td class="r">200–300 mm</td><td>High; many foundries</td></tr>
<tr><td>Silicon nitride</td><td class="r">2.0 / 1.44</td><td class="r">0.001–0.5</td><td class="r">20 µm–1 mm</td><td>Heaters, stress tuning; Kerr nonlinearity</td><td class="r">150–200 mm</td><td>Medium to high</td></tr>
<tr><td>InP</td><td class="r">3.35 / 3.17</td><td class="r">1–3</td><td class="r">10–200 µm</td><td>Lasers, SOAs, EAMs, MZMs, detectors</td><td class="r">75–150 mm</td><td>High for telecom; few foundries</td></tr>
<tr><td>TFLN</td><td class="r">2.14 / 1.44</td><td class="r">0.03–0.3</td><td class="r">30–100 µm</td><td>Pockels modulators, χ⁽²⁾ conversion; no laser or detector</td><td class="r">100–150 mm</td><td>Emerging</td></tr>
<tr><td>Silica PLC</td><td class="r">1.45–1.47 / 1.44</td><td class="r">&lt; 0.05</td><td class="r">1–5 mm</td><td>Heaters only</td><td class="r">150 mm</td><td>Very high</td></tr>
<tr><td>Polymer</td><td class="r">1.5–1.7 / 1.4–1.6</td><td class="r">0.3–1</td><td class="r">0.5–5 mm</td><td>EO polymer modulators, heaters</td><td class="r">Varies</td><td>Low to medium</td></tr>
</table>

<div class="box num"><b>Numbers to remember</b>Bend radius: silicon a few µm, nitride and TFLN tens of µm, InP about 100 µm, silica millimetres. Loss: silicon about 2 dB/cm, InP about 2 dB/cm, TFLN about 0.1 dB/cm, nitride 0.1 dB/cm down to 0.001 dB/cm, silica below 0.05 dB/cm.</div>

<h2>Combining platforms</h2>
<p>Because no platform does everything, much of the frontier is in putting two platforms on one chip. The approaches differ in when the two materials meet.</p>
<ul>
<li><b>Monolithic multilayer stacks</b> deposit one dielectric on another in the same fab. Silicon foundries now commonly add one or two nitride layers above the silicon, coupled by vertical tapers: the silicon layer carries modulators and detectors, the nitride layer carries low-loss routing, temperature-tolerant filters and high-power paths.</li>
<li><b>Heterogeneous integration</b> bonds unprocessed films or wafers of one material onto a processed wafer of another and continues processing on the combined stack. III-V on silicon for lasers, and lithium niobate or barium titanate on silicon or nitride for modulators, are the main examples. The bonded film is patterned with lithography, so alignment between materials is set by the lithography, not by a pick-and-place tool.</li>
<li><b>Hybrid integration</b> assembles finished chips from different platforms: a flip-chip InP laser on a silicon chip, or a TFLN modulator chip edge-coupled to a silicon chip. Each chip is made and tested in the best process for that chip; the price is an optical interface with alignment tolerance and coupling loss.</li>
</ul>
<p>The III-V and heterogeneous PICs chapter treats the laser case in detail. The general trade-off is the same throughout: heterogeneous integration gives density and wafer-scale assembly at the cost of process complexity and a shared yield; hybrid integration keeps the processes separate and tests each part before assembly at the cost of a per-unit alignment step.</p>

<h2>Choosing a platform</h2>
<p>Platform choice starts from the application's binding constraint, not from the material's appeal.</p>
<ul>
<li><b>Datacentre communications</b> (transceivers, co-packaged optics): cost per bit, volume and integration with electronics bind. SOI wins, with lasers supplied externally or integrated heterogeneously, and with TFLN or other Pockels materials entering where lane rates outrun silicon modulators.</li>
<li><b>Coherent long-haul and metro</b>: the tunable laser, the SOA and high-performance modulators bind. InP and SOI both ship in volume, often with an InP laser plus a silicon or InP modulator circuit; TFLN competes for the highest baud rates.</li>
<li><b>Sensing</b>: wavelength and loss bind. Visible and near-infrared biosensing, spectroscopy and atomic sensors use nitride; optical gyroscopes need long, low-loss paths, so nitride or silica; LiDAR uses SOI or nitride for beam steering with III-V lasers and amplifiers attached.</li>
<li><b>Quantum photonics</b>: loss binds above all, because every lost photon is an error and multi-photon rates scale as the transmission raised to the photon number. Nitride carries low-loss circuits; TFLN provides fast, low-loss switches and χ⁽²⁾ photon sources; silicon offers density and four-wave-mixing photon sources at the price of higher loss.</li>
</ul>

<details class="worked"><summary>Worked problem: loss in a quantum circuit</summary>
<p>A photonic quantum circuit routes each photon through 8 cm of waveguide. A measurement needs four photons to all survive. Compare SOI at 2 dB/cm with nitride at 0.1 dB/cm, ignoring coupling losses.</p>
<p>SOI: 16 dB per photon, transmission \(10^{-1.6} = 0.025\). Four photons: \(0.025^4 = 4\times10^{-7}\). Nitride: 0.8 dB per photon, transmission 0.83. Four photons: \(0.83^4 = 0.47\). The four-photon event rate differs by six orders of magnitude, which is why low-loss platforms dominate quantum photonics and why silicon quantum circuits are kept short.</p>
</details>

<details class="worked"><summary>Worked problem: footprint of a ring filter bank</summary>
<p>A WDM filter bank needs 16 rings with a free spectral range of at least 12 nm at 1550 nm. Find the ring radius in silicon (\(n_g = 4.2\)) and in nitride (\(n_g = 2.1\)), and check against each platform's bend limit.</p>
<p>From the Interferometers and resonators chapter, \(\text{FSR} = \lambda^2/(n_g L)\), so \(L = \lambda^2/(n_g\,\text{FSR})\). Silicon: \(L = (1.55\ \mu\text{m})^2/(4.2 \times 0.012\ \mu\text{m}) = 47.7\) µm, radius 7.6 µm, comfortably above the 2–5 µm bend limit. Nitride: \(L = 95\) µm, radius 15 µm, below the 20–100 µm bend limit of typical nitride, so the bend would radiate. A 12 nm FSR is a silicon specification; in nitride the designer must accept a smaller FSR (larger rings, fewer channels per FSR) or use a thick, high-confinement nitride process.</p>
</details>

<div class="box key"><b>Key idea</b>Index contrast trades density against loss, and the bandgap decides which active functions a material can host. Silicon wins on manufacturing, nitride on loss and wavelength range, InP on light generation and TFLN on modulation, so serious products increasingly combine two or more platforms on one chip or in one package.</div>
`,
  quiz: [
    { q: "Roughly how does the minimum bend radius of a waveguide scale with relative index contrast Δ?", o: ["As Δ", "As Δ^(−3/2)", "As Δ²", "Independent of Δ"], a: 1, why: "Radiation loss in a bend falls exponentially with R·Δ^(3/2), so the radius for a fixed loss scales as Δ^(−3/2): silicon bends in microns, silica in millimetres." },
    { q: "Why is silicon nitride, not silicon, used for circuits operating at 780 nm?", o: ["Nitride has a higher index", "Silicon absorbs below about 1.1 µm, and nitride is transparent down to about 400 nm", "Nitride has a Pockels effect", "Silicon cannot be patterned finely enough"], a: 1, why: "Silicon's 1.12 eV bandgap makes silicon opaque below about 1.1 µm; nitride's roughly 5 eV gap leaves nitride transparent into the visible." },
    { q: "A TFLN phase shifter has VπL = 5 V·cm in one arm. What Vπ does a 1 cm push-pull MZM need?", o: ["10 V", "5 V", "2.5 V", "1.25 V"], a: 2, why: "Push-pull doubles the phase difference per volt, halving VπL to 2.5 V·cm; over 1 cm, Vπ = 2.5 V." },
    { q: "Which platform can make lasers, amplifiers, modulators and detectors in one monolithic process?", o: ["SOI", "Silicon nitride", "Indium phosphide", "Silica PLC"], a: 2, why: "InP-based alloys have a direct, tunable bandgap, so gain, absorption and passive guides can all be made by choosing alloy compositions on one wafer." },
    { q: "A circuit has 10 cm of waveguide per photon. Two photons must survive. How much larger is the two-photon rate in nitride at 0.1 dB/cm than in SOI at 2 dB/cm?", o: ["About 60×", "About 600×", "About 6,000×", "About 60,000×"], a: 2, why: "SOI: 20 dB per photon, 40 dB for two. Nitride: 1 dB each, 2 dB for two. The difference is 38 dB, a factor of 10^3.8 ≈ 6,300." },
  ],
});

MODULES.push({
  id: "int-design",
  group: "Integrated photonics",
  title: "Design, fabrication and test",
  minutes: 45,
  summary: "Turning a photonic circuit idea into working chips takes a design flow borrowed from electronics, a foundry process the designer does not control, and a test strategy that catches bad parts before they reach expensive packaging. This chapter follows that path and puts numbers on the variability, cost and schedule that shape every photonics company's plans.",
  objectives: [
    "Describe the design flow from specification through mode solving, FDTD, circuit simulation, layout and DRC to tapeout",
    "Explain what a PDK and an MPW run provide and estimate how long a design iteration takes",
    "Compute the resonance shift of a ring from width and thickness errors and size a heater to recover yield",
    "Justify wafer-level testing and known-good-die screening with a cost-per-good-module calculation",
  ],
  body: String.raw`
<h2>From idea to wafer</h2>
<p>Suppose the platform is chosen (silicon-on-insulator, from the Platforms and materials chapter) and the target is an 8-channel WDM transmitter: eight ring modulators on a bus, a grating coupler at each end, and monitor photodiodes. You will not make the chip yourself. A foundry will make the chip from a set of drawn polygons you send, months later, with dimensions that differ from the drawing by a few nanometres in ways you cannot predict die by die. The design problem is therefore three problems at once: make the circuit work at the nominal dimensions, make the circuit still work when the dimensions are wrong, and make the chips testable so that the bad ones are found cheaply. Electronics solved the same problems decades ago, and photonics borrowed most of the solution.</p>

<h2>The design flow</h2>
<figure>
<svg viewBox="0 0 720 170">
  <g font-size="12">
    <rect x="10" y="30" width="95" height="44" rx="6" fill="#8a8a8a" opacity="0.25"/><text x="22" y="56">Specification</text>
    <rect x="125" y="30" width="105" height="44" rx="6" fill="#9b7bff" opacity="0.35"/><text x="134" y="50">Component</text><text x="134" y="66" class="m">mode solver, FDTD</text>
    <rect x="250" y="30" width="105" height="44" rx="6" fill="#9b7bff" opacity="0.35"/><text x="262" y="50">Circuit</text><text x="262" y="66" class="m">S-matrices</text>
    <rect x="375" y="30" width="95" height="44" rx="6" fill="#2fd5b4" opacity="0.35"/><text x="390" y="56">Layout</text>
    <rect x="490" y="30" width="95" height="44" rx="6" fill="#2fd5b4" opacity="0.35"/><text x="500" y="50">DRC, LVS</text><text x="500" y="66" class="m">checks</text>
    <rect x="605" y="30" width="105" height="44" rx="6" fill="#76b900" opacity="0.4"/><text x="625" y="56">Tapeout</text>
    <rect x="490" y="110" width="95" height="44" rx="6" fill="#f5a524" opacity="0.4"/><text x="500" y="136">Fabrication</text>
    <rect x="250" y="110" width="105" height="44" rx="6" fill="#f5a524" opacity="0.4"/><text x="260" y="130">Wafer test</text><text x="260" y="146" class="m">model update</text>
  </g>
  <g stroke="#8a8a8a" stroke-width="1.5" fill="none">
    <path d="M105 52 H125"/><path d="M230 52 H250"/><path d="M355 52 H375"/><path d="M470 52 H490"/><path d="M585 52 H605"/>
    <path d="M657 74 V132 H585"/><path d="M490 132 H355"/><path d="M250 132 H177 V74"/>
  </g>
  <text x="380" y="100" class="m" font-size="11">3–6 months per fabrication run</text>
</svg>
<figcaption>The photonic design flow. The loop back from wafer test to component models is what makes the second and third design iterations converge.</figcaption>
</figure>
<h3>Specification</h3>
<p>The flow starts from numbers: wavelength grid, insertion loss budget per element, extinction ratio, bandwidth, tuning power, footprint, and the operating temperature range. A link budget like the one in Fibre optics and link budgets turns a system requirement (bit error rate at a given reach) into these component targets.</p>
<h3>Component design</h3>
<p>Each building block is designed with electromagnetic solvers, chosen by what the block needs.</p>
<ul>
<li><b>Mode solvers</b> find the eigenmodes of a waveguide cross-section: solve Maxwell's equations for fields of the form \(\mathbf{E}(x,y)e^{i(\beta z - \omega t)}\) on a mesh, returning \(n_\text{eff} = \beta/k_0\), group index and mode profile. The Silicon waveguides chapter solved the slab version analytically; real cross-sections need finite-difference or finite-element numerics. Seconds per run, so mode solvers are used to sweep width and thickness.</li>
<li><b>FDTD</b> (finite-difference time-domain) steps Maxwell's curl equations forward in time on a 3D grid. FDTD handles anything (grating couplers, tapers, Y-junctions, scattering at a defect) but the grid must resolve a fraction of the wavelength in the highest-index material, so a 10 µm × 10 µm × 2 µm device can take minutes to hours. FDTD is used for small, irregular structures.</li>
<li><b>Eigenmode expansion</b> (EME) slices a structure along the propagation direction, expands the field in each slice into local modes, and matches the modes at each interface. EME is fast for long, slowly varying structures such as tapers and multimode interference couplers, where FDTD would be wasteful.</li>
</ul>
<h3>Circuit simulation</h3>
<p>A full chip is far too large for FDTD, so each component is reduced to a <b>scattering matrix</b>: a frequency-dependent matrix \(S(\omega)\) relating outgoing mode amplitudes to incoming ones at the component's ports. A directional coupler is a 4-port matrix; a waveguide of length \(L\) is a 2-port with \(S_{21} = e^{i\beta(\omega)L - \alpha L/2}\). The circuit simulator connects the matrices along the netlist and solves for the response of the whole circuit, wavelength by wavelength, in milliseconds. Electrical engineers will recognise the method from the S-parameters used for high-speed electrical channels. Because the matrices can be parameterised by width and thickness, circuit simulation is also where Monte Carlo variability analysis happens.</p>
<h3>Layout, verification and tapeout</h3>
<p>The circuit becomes polygons on mask layers (waveguide etch, partial etch, implants, germanium, heater metal, vias, pads) in the GDSII or OASIS file format. Photonic layout differs from electronic layout in one way that matters: waveguides are curved, and curves drawn as polygons must be smooth enough that the vertex discretisation does not scatter light. Layout is often written as code (Python libraries generate parameterised cells) rather than drawn by hand.</p>
<p><b>Design rule checking</b> (DRC) verifies the layout against the foundry's manufacturing rules: minimum feature widths and gaps, minimum enclosure of one layer by another, density limits for chemical-mechanical polishing. A layout that fails DRC will not be accepted, or will be made with defects. <b>Layout versus schematic</b> (LVS) checks that the drawn connections match the intended circuit. After both pass, the design is frozen and sent to the foundry: the <b>tapeout</b>.</p>

<h2>Process design kits</h2>
<p>A foundry turns your polygons into devices with a process the foundry controls and you do not see. A <b>process design kit</b> (PDK) is the contract between the two sides. The PDK contains:</p>
<ul>
<li>the layer map and design rules, with DRC decks for the layout tools;</li>
<li>a library of validated components (strip and rib waveguides, bends, grating and edge couplers, splitters, modulators, germanium photodetectors, heaters, pads) with fixed layouts and measured performance;</li>
<li>compact models for each component, so the circuit simulator can use them;</li>
<li>statistics: typical and corner values of loss, responsivity, \(V_\pi L\), and the variation of film thickness and linewidth.</li>
</ul>
<p>A team that builds a circuit only from PDK components can expect first-pass success on the parts the foundry has characterised. Custom components carry design risk and need test structures on the same die to diagnose them. Startups commonly take the PDK library for couplers and detectors and spend design effort on the one or two components that differentiate the product.</p>

<h2>Foundry access and multi-project wafers</h2>
<p>A full mask set for a dedicated run on a 300 mm photonics process costs, as of the mid-2020s, on the order of a few hundred thousand to over a million dollars, far beyond a prototype budget. A <b>multi-project wafer</b> (MPW) run shares one mask set among many customers: each buys a block of the reticle (often a few to tens of square millimetres) and receives a few dozen dies. The cost per block is typically one to two orders of magnitude below a dedicated run.</p>
<p>MPW access is offered by research foundries (imec in Belgium, AIM Photonics in the United States, and university and national-laboratory lines) and by commercial foundries running silicon, nitride, InP and TFLN processes, sometimes through aggregators that collect designs from many customers. The constraints: a fixed schedule of a few runs per year, the foundry's standard process only, a limited number of dies, and no control over which part of the wafer your die comes from.</p>

<details class="worked" open><summary>Worked problem: the schedule of a photonic chip</summary>
<p>A startup needs three design iterations to reach a product-quality transmitter. Each iteration takes 6 weeks of design, waits on average 6 weeks for the next MPW shuttle deadline, spends 5 months in fabrication, and needs 6 weeks of test and analysis. How long until the third-generation chips are characterised?</p>
<p>Per iteration: 1.5 + 1.5 + 5 + 1.5 = 9.5 months. Three iterations in series: 28.5 months, well over two years before the first packaged product samples. Two levers shorten the critical path: overlapping iterations (taping out the next version before the last one is tested, using test structures to de-risk ahead), and putting several design variants on each tapeout so that one run answers several questions. Hardware photonics companies plan financing around this cadence; a software-style iterate-weekly plan does not exist at the chip level.</p>
</details>

<h2>Fabrication variability</h2>
<p>Every dimension on a wafer differs from the drawing. The silicon film thickness of a nominal 220 nm SOI wafer varies by a few nanometres across a 300 mm wafer; etched linewidths vary by a few nanometres with lithography dose, focus and local pattern density. For electronics a 2 nm error on a 220 nm feature is harmless. For a resonant optical device the error is fatal without correction, because a resonance condition is a phase condition, and phase accumulates over the whole device.</p>
<h3>Resonance shift from a dimension error</h3>
<p>A ring resonates where \(n_\text{eff}(\lambda)\,L = m\lambda\). Perturb the width \(w\) at fixed \(m\) and \(L\): \(\Delta n_\text{eff}\,L = m\,\Delta\lambda - L\,\frac{\partial n_\text{eff}}{\partial\lambda}\Delta\lambda\). Using \(n_g = n_\text{eff} - \lambda\,\partial n_\text{eff}/\partial\lambda\),</p>
$$\Delta\lambda = \frac{\lambda}{n_g}\,\frac{\partial n_\text{eff}}{\partial w}\,\Delta w .$$
<p>The same form holds for thickness. For a 500 nm × 220 nm silicon strip at 1550 nm, mode solvers give \(\partial n_\text{eff}/\partial w \approx 2.5\times10^{-3}\) per nm and \(\partial n_\text{eff}/\partial t \approx 4\times10^{-3}\) per nm, so with \(n_g \approx 4.2\):</p>
$$\frac{d\lambda}{dw} \approx 0.9\ \text{nm/nm},\qquad \frac{d\lambda}{dt} \approx 1.5\ \text{nm/nm}.$$
<p>A ring linewidth at Q = 10,000 is 0.15 nm. A single nanometre of width error moves the resonance by six linewidths. The same arithmetic applies to directional couplers (the coupling length depends exponentially on the gap and the evanescent decay length), to Mach-Zehnder arms of unequal width, and to AWG channel positions.</p>

<details class="worked"><summary>Worked problem: heater budget for a ring</summary>
<p>Across a wafer, width has \(\sigma_w = 3\) nm and thickness \(\sigma_t = 1.5\) nm, independent. Using the sensitivities above, what tuning range covers ±2σ of resonance positions, and what heater power does the worst case cost with a heater efficiency of 0.25 nm/mW?</p>
<p>Resonance spread: \(\sigma_\lambda = \sqrt{(0.9\times3)^2 + (1.5\times1.5)^2} = \sqrt{7.29 + 5.06} = 3.5\) nm. A heater can only red-shift the resonance, so the design is biased: the nominal resonance is placed about 2σ (7 nm) blue of the target, and the heater must cover 0 to 4σ, about 14 nm. But a ring with a free spectral range below 14 nm never needs more than one FSR of tuning, because any resonance order will do for a modulator on a fixed laser line. With FSR = 10 nm, the worst-case shift is 10 nm, which costs 40 mW, and the average about half that. Spread across 1,000 rings in a co-packaged engine, tuning alone would dissipate 20 W. Real designs lower the bill with wider waveguides (smaller \(\partial n_\text{eff}/\partial w\)), better process control, trimming after fabrication, and wavelength-agnostic architectures that let each ring lock to whichever laser line is nearest.</p>
</details>

<div class="lab-slot" data-lab="int-var"></div>

<h3>Design for robustness</h3>
<p>Several design habits reduce sensitivity to the process instead of correcting the result afterwards:</p>
<ul>
<li><b>Wide waveguides</b> where single-mode behaviour is not required: a 2 µm wide multimode section has a width sensitivity several times smaller than a 450 nm strip, so delay lines and long arms are drawn wide and tapered down only at bends.</li>
<li><b>Balanced interferometers</b>: two arms with identical geometry see the same width error and cancel the error to first order.</li>
<li><b>Adiabatic couplers</b> instead of directional couplers, trading length for a split ratio that is nearly independent of gap.</li>
<li><b>Corner analysis</b>: simulate each design at the foundry's fast and slow process corners (for example width ±10 nm, thickness ±5 nm) and require the specification to hold at all corners, as electronics designers do.</li>
<li><b>Test structures</b> on every die (cut-back loss spirals, ring arrays of several widths, coupler sweeps) so each wafer's actual parameters can be extracted and fed back into the models.</li>
</ul>

<h2>Wafer-level test</h2>
<p>Packaging (fibre attach, wire bonding or flip-chip, a lid, sometimes a laser) often costs more than the die itself. Packaging a bad die wastes the packaging cost, so photonic dies are tested on the wafer before dicing, exactly as electronic dies are.</p>
<p>The grating couplers from the Photodetectors and fibre coupling chapter make this possible. A grating couples light out of the wafer surface, so a fibre held above the wafer at about 10° from vertical can inject and collect light at any die without dicing or polishing an edge. A <b>wafer prober</b> holds the wafer on a temperature-controlled chuck, moves fibre arrays and electrical probe cards to each die, and runs a test sequence: insertion loss spectra through grating-coupler loops, ring resonance positions, photodetector dark current and responsivity, modulator DC and small-signal response, heater resistance. Optical alignment is the slow step, because each fibre position is optimised by a search in several axes; automated systems use fibre arrays and alignment loops to bring this to seconds per die.</p>
<p>The output is a wafer map: which dies pass, and how measured parameters vary across the wafer. Passing dies are <b>known-good die</b> (KGD), the only ones that proceed to packaging. Edge-coupled products can still be tested on wafer by including sacrificial grating couplers that are cut off at dicing, or by etching facets on the wafer.</p>

<details class="worked"><summary>Worked problem: what known-good-die testing is worth</summary>
<p>A die costs $20, packaging costs $60, and 80% of dies are good. Wafer-level test costs $3 per die and catches all bad dies. Compare the cost per good packaged module with and without the test.</p>
<p>Without test: every die is packaged, and only 80% of modules work. Cost per good module = (20 + 60)/0.8 = $100. With test: each die costs 20 + 3 = $23, only good dies are packaged, so the cost per good die is 23/0.8 = $28.75, plus $60 packaging = $88.75. Testing saves about 11%, and the saving grows as yield falls or packaging cost rises. In co-packaged optics, where one bad optical engine can scrap a package holding a switch ASIC worth thousands of dollars, KGD screening is mandatory, as the Packaging and integration chapter emphasises.</p>
</details>

<h2>Packaging handoff and the cost structure</h2>
<p>Passing wafer test is not the end. The design must also respect the packaging house's rules: pad pitch and placement for wire bonds or bumps, fibre-attach regions free of metal and with the right edge or grating geometry, thermal paths for heaters, keep-out zones for lids and underfill. These rules belong in the design from the first layout, because a die that cannot be packaged in volume is a research result, not a product. Packaging and integration covers the methods; the design-side lesson is to agree on the package before tapeout.</p>
<p>The economic structure of a photonic chip follows from the flow:</p>
<ul>
<li><b>Fixed costs</b> dominate early: design tools and engineers, masks, MPW blocks, test equipment. A team typically spends years and many millions of dollars before revenue.</li>
<li><b>Iteration time</b> is set by fabrication, months per run, so the number of design learning cycles per year is small. Simulation accuracy and test-structure strategy decide how many cycles a product needs.</li>
<li><b>Per-unit cost</b> at volume is dominated by packaging, test and assembly yield rather than by silicon area, which is the opposite of mainstream electronics.</li>
</ul>

<div class="box key"><b>Key idea</b>Photonic chips are designed with electronics-style tools, but resonant optics are far more sensitive to nanometre errors than transistors are, and fabrication takes months per run. Successful designs plan for variability (robust geometries plus tuning), test every die on the wafer before packaging, and count design iterations in months, not weeks.</div>
`,
  quiz: [
    { q: "Which simulation method is best suited to a long, slowly varying taper?", o: ["3D FDTD", "Eigenmode expansion", "Circuit S-matrix simulation only", "DRC"], a: 1, why: "EME expands the field in local modes slice by slice and handles long, slowly varying structures efficiently, where FDTD would need an enormous grid." },
    { q: "A ring at 1550 nm has n_g = 4.2 and ∂n_eff/∂w = 2.5×10⁻³ per nm. A 2 nm width error shifts the resonance by about:", o: ["0.2 nm", "0.9 nm", "1.8 nm", "9 nm"], a: 2, why: "Δλ = (λ/n_g)(∂n_eff/∂w)Δw = (1550/4.2)(2.5×10⁻³)(2) ≈ 1.8 nm." },
    { q: "Why can a ring modulator's heater range be capped at one free spectral range?", o: ["Heaters cannot exceed one FSR", "Any resonance order can be used to modulate a fixed laser line", "The FSR equals the fabrication variation", "Larger shifts damage the ring"], a: 1, why: "Resonances repeat every FSR, so the heater only needs to move the nearest order onto the laser line, never more than one FSR." },
    { q: "Dies cost $10, packaging $40, die yield 50%, and wafer test costs $2 per die. Cost per good module with testing?", o: ["$64", "$100", "$52", "$84"], a: 0, why: "With test: (10 + 2)/0.5 = $24 per good die, plus $40 packaging = $64. Without test: (10 + 40)/0.5 = $100." },
    { q: "What does an MPW run trade away in exchange for lower cost?", o: ["Access to the PDK", "Schedule flexibility, process customisation and die count", "The ability to use grating couplers", "Design rule checks"], a: 1, why: "MPW customers share a fixed schedule and the foundry's standard process, and receive a limited number of dies." },
  ],
});
