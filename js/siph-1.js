MODULES.push({
  id: "guide",
  group: "Silicon photonics",
  title: "Silicon waveguides",
  minutes: 45,
  summary: "Why optical functions are integrated on silicon, and how a silicon waveguide confines light to a cross-section roughly 300 times smaller than a fibre's.",
  objectives: [
    "List the five jobs of an optical transceiver lane and explain why doing them with discrete parts doesn't scale",
    "Derive the single-mode condition for a slab waveguide and use the condition to explain the 220 nm silicon thickness",
    "Distinguish effective index from group index and say which one sets resonance spacing and delay",
    "Explain why high index contrast buys tight bends and costs propagation loss",
  ],
  body: String.raw`
<h2>Functions of an optical link</h2>
<p>Forget silicon for a moment. The electrical chapters ended with a stream of electrical bits at 100–200 Gb/s that has to reach another chip tens of metres away. Optical fundamentals showed that light in single-mode fibre carries that over hundreds of metres for about a fifth of a dB. Any optical lane has to do five things:</p>
<ol>
<li><b>Make light</b>: a laser at a known wavelength.</li>
<li><b>Put the data on the light</b>: a modulator that changes the light's intensity (or phase) at the symbol rate.</li>
<li><b>Route and combine the light</b>: split, merge, and multiplex wavelengths.</li>
<li><b>Get the light into and out of fibre</b>: couple a micron-scale beam into a 9 µm fibre core and back.</li>
<li><b>Turn the light back into current</b>: a photodetector, followed by an amplifier.</li>
</ol>
<p>A classic transceiver does these with <b>discrete parts</b>: a laser chip, a separate modulator, lenses, an isolator, a filter, a photodiode, each placed and aligned to sub-micron accuracy, often by moving the part while measuring light and then gluing the part in place. That assembly cost is paid <i>per lane</i>. With 512 lanes per switch, per-lane assembly stops scaling.</p>
<p>Electronics solved the same problem in 1959: instead of soldering transistors, draw all of them with lithography at once. Building the routing, modulation and detection functions as one <b>photonic integrated circuit (PIC)</b> does the same for optics. One lithography step aligns a thousand components perfectly to each other; only the interfaces to the outside world (laser in, fibre out) still need mechanical alignment.</p>

<h2>Why silicon</h2>
<p>You could integrate photonics in indium phosphide, and people do. InP has a direct bandgap, so InP makes lasers, and InP modulators are excellent. But InP wafers are 3–4 inches, fabs are small and few, and yields are modest. Silicon's argument is almost entirely industrial:</p>
<ul>
<li><b>Fabs exist.</b> 200 and 300 mm CMOS lines with nanometre-level lithography, decades of process control, and enormous capacity.</li>
<li><b>Silicon is transparent at the wavelengths that matter.</b> Photon energy \(E = hc/\lambda\), or \(E[\text{eV}] \approx 1.24/\lambda[\mu\text{m}]\). At 1.31 µm that's 0.95 eV, below silicon's 1.12 eV bandgap, so photons pass through without creating electron–hole pairs.</li>
<li><b>Silicon pairs with silicon dioxide.</b> \(n_\text{Si} \approx 3.48\) against \(n_{\text{SiO}_2} \approx 1.44\). That huge contrast, as we're about to see, makes circuits tiny.</li>
</ul>
<p>Silicon also has three serious gaps: silicon can't emit light efficiently (indirect bandgap), silicon has no linear electro-optic effect, and silicon's refractive index drifts with temperature. Keep these in mind; the next three modules are largely about engineering around them.</p>

<h2>Guided modes</h2>
<p>Snell's law at an interface between indices \(n_1 > n_2\) says \(n_1 \sin\theta_1 = n_2 \sin\theta_2\). Past the critical angle</p>
$$\sin\theta_c = \frac{n_2}{n_1}$$
<p>no transmitted ray exists and the light is totally reflected. For Si/SiO₂, \(\theta_c = \arcsin(1.44/3.48) \approx 24°\) from the normal; any ray steeper than that bounces forever between the two walls of a thin silicon layer. For glass fibre, with an index difference of about 0.4%, \(\theta_c \approx 85°\): only rays within a few degrees of the axis are guided.</p>

<figure>
<svg viewBox="0 0 720 210">
  <rect x="40" y="40" width="640" height="40" fill="#8a8a8a" opacity="0.15"/>
  <rect x="40" y="80" width="640" height="60" fill="#76b900" opacity="0.18"/>
  <rect x="40" y="140" width="640" height="40" fill="#8a8a8a" opacity="0.15"/>
  <text x="50" y="65" class="m" font-size="12">cladding, n₂ = 1.44 (SiO₂)</text>
  <text x="50" y="170" class="m" font-size="12">cladding, n₂ = 1.44 (SiO₂)</text>
  <text x="560" y="115" font-size="12">core, n₁ = 3.48 (Si)</text>
  <polyline points="80,135 160,85 240,135 320,85 400,135 480,85 540,118" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <line x1="160" y1="60" x2="160" y2="110" stroke="#8a8a8a" stroke-dasharray="3 3"/>
  <text x="168" y="100" font-size="12" class="m">θ &gt; θc</text>
  <text x="40" y="200" class="m" font-size="12">Each bounce is a total reflection; the ray's axial speed sets the effective index</text>
</svg>
<figcaption>Ray picture of a slab waveguide. Only certain bounce angles survive, which is what a "mode" is.</figcaption>
</figure>

<p>The ray picture is incomplete in one important way. Light is a wave, so after a round trip across the layer (down, reflect, up, reflect) the wave must add up in phase with itself, or the wave cancels itself out. This <b>transverse resonance condition</b> allows only a discrete set of bounce angles. Each allowed angle is a <b>mode</b>: a field shape across the guide that propagates unchanged.</p>

<h3>The effective index</h3>
<p>A mode bouncing at angle \(\theta\) advances along the guide with propagation constant \(\beta = k_0 n_1 \sin\theta\), where \(k_0 = 2\pi/\lambda\). We write that as</p>
$$\beta = k_0\, n_\text{eff}, \qquad n_2 < n_\text{eff} < n_1 .$$
<p>The <b>effective index</b> \(n_\text{eff}\) is the single number that tells you how fast the mode's phase advances along the guide. A grazing ray (\(\theta \to 90°\)) has \(n_\text{eff} \to n_1\): almost all of the mode's field is in the core. A ray near the critical angle has \(n_\text{eff} \to n_2\): the mode's field spreads into the cladding. Every phase-based device later in this course (interferometers, rings, gratings) is computed with \(n_\text{eff}\).</p>

<h3>Single-mode condition, and the 220 nm number</h3>
<p>If a guide supports several modes, each travels with a different \(n_\text{eff}\). Light split among them arrives at different times and interferes unpredictably, which wrecks interferometers. Integrated photonics therefore uses <b>single-mode</b> waveguides. For a symmetric slab of thickness \(d\), the second mode stops being guided when</p>
$$d < \frac{\lambda}{2\,\text{NA}}, \qquad \text{NA} = \sqrt{n_1^2 - n_2^2}.$$
<p>For Si in SiO₂, \(\text{NA} = \sqrt{3.48^2 - 1.44^2} \approx 3.17\). At 1550 nm the cutoff is \(1.55/(2 \times 3.17) \approx 245\) nm; at 1310 nm, about 207 nm. That's where the industry-standard <b>220 nm</b> silicon layer comes from: comfortably single-mode vertically in the C-band, right at the edge in the O-band. Laterally, the guide is etched to roughly 400–500 nm wide, again chosen to keep one mode per polarization.</p>
<p>Compare fibre: NA ≈ 0.12, so a single-mode core can be about 9 µm across. The mode area of a silicon wire is roughly 300 times smaller. That's the root of both silicon's greatest strength (density) and one of silicon's hardest problems (coupling to fibre, covered in Photodetectors and fibre coupling).</p>

<details class="worked"><summary>Worked problem: silicon nitride instead</summary>
<p>Silicon nitride (n ≈ 2.0) is also used for low-loss photonics. What's the single-mode slab thickness at 1310 nm in SiO₂?</p>
<p>\(\text{NA} = \sqrt{2.0^2 - 1.44^2} = \sqrt{4 - 2.07} \approx 1.39\), so \(d < 1.31/(2\times1.39) \approx 0.47\) µm. Lower contrast gives a bigger mode, gentler bends, and less sensitivity to sidewall roughness. Nitride trades density for loss.</p>
</details>

<div class="lab-slot" data-lab="slab"></div>

<h2>Phase and group index</h2>
<p>\(n_\text{eff}\) depends on wavelength strongly in a silicon wire, because as \(\lambda\) grows the mode spreads further into the low-index cladding. That strong dispersion makes separating two speeds essential:</p>
<ul>
<li>The <b>phase velocity</b> \(c/n_\text{eff}\): how fast wave crests move. Sets the phase accumulated over a length.</li>
<li>The <b>group velocity</b> \(c/n_g\): how fast a pulse, or a modulated envelope, moves. Sets delay, and the spacing of resonances.</li>
</ul>
$$n_g = n_\text{eff} - \lambda\,\frac{dn_\text{eff}}{d\lambda}$$
<p>For a 220 × 500 nm strip at 1550 nm, \(n_\text{eff} \approx 2.4\) but \(n_g \approx 4.2\). They differ by almost a factor of two, and using the wrong one gives a resonance spacing that's wrong by the same factor. Rule of thumb: <b>phase at one wavelength uses \(n_\text{eff}\); anything that compares two wavelengths, or measures time, uses \(n_g\)</b>.</p>

<h2>Consequences of high index contrast</h2>
<h3>Tight bends</h3>
<p>Around a bend, the outside of the mode must travel faster than the inside. Past some radius, the outer part would need to exceed the cladding's speed of light and radiates away. The stronger the confinement, the tighter the allowed bend: silicon wires turn with radii of a few µm, while glass fibre needs centimetres. That's why a ring resonator only 10 µm across is possible, and why a full transceiver fits in a few mm².</p>
<h3>Propagation loss</h3>
<p>Etched sidewalls are rough at the nanometre scale. Each bump scatters light, with strength that grows roughly as \((n_1^2 - n_2^2)^2\) times the field intensity at the wall. Silicon's huge contrast and tight mode make a silicon wire 10–100× more sensitive to roughness than low-contrast guides. Typical strip-waveguide loss is <b>1–3 dB/cm</b>, compared with about 0.0000035 dB/cm in fibre. On chip that's fine (light travels millimetres), but the high loss is why long delay lines and high-Q resonators use wider guides or silicon nitride.</p>
<h3>Polarization</h3>
<p>A 220 × 500 nm rectangle is not symmetric, so the two polarizations (TE, electric field mostly horizontal; TM, mostly vertical) have very different \(n_\text{eff}\). Practically every silicon circuit is designed for TE only. Light from fibre arrives in an unknown polarization, so receivers need a <b>polarization splitter-rotator</b> that turns TM into TE and processes both paths. External lasers solve the transmit side by feeding light through polarization-maintaining fibre (see Light sources).</p>

<h2>Fabrication platforms</h2>
<p>A silicon photonics process starts from silicon-on-insulator (SOI) wafers: 220 nm of crystalline silicon on 2–3 µm of buried oxide, which isolates the mode from the silicon substrate. On top of the waveguide layer, foundries add partial etches (for rib waveguides and grating couplers), implant doping (for modulators), grow germanium (for detectors), and deposit metal heaters and interconnect. Platforms include GlobalFoundries Fotonix (photonics and CMOS transistors on one wafer), TSMC's COUPE (a separate electronic die hybrid-bonded on top), Tower, Intel, imec and AIM Photonics. The rest of this section walks through those added layers one at a time.</p>

<div class="box key"><b>Key idea</b>A silicon waveguide is a single-mode guide with about 300× smaller cross-section than fibre, because Si/SiO₂ contrast is enormous. Everything follows from that: dense circuits and µm bends, but also higher loss, polarization sensitivity, and a painful mismatch with fibre.</div>
`,
  quiz: [
    { q: "Why does per-lane assembly of discrete optics become a problem for switches?", o: ["Lenses can't handle 200G", "Alignment cost is paid separately for each of hundreds of lanes", "Discrete lasers are not single-mode", "Fibre can't connect to discrete parts"], a: 1, why: "Lithography aligns integrated components for free; discrete parts each need active alignment, which scales with lane count." },
    { q: "Si/SiO₂ has NA ≈ 3.17. Roughly what slab thickness is the single-mode limit at 1550 nm?", o: ["~2.4 µm", "~245 nm", "~24 nm", "~9 µm"], a: 1, why: "d < λ/(2·NA) = 1.55/(6.34) ≈ 0.245 µm." },
    { q: "A ring's free spectral range is computed with which index?", o: ["Effective index", "Group index", "Cladding index", "Bulk silicon index"], a: 1, why: "FSR compares two wavelengths, so dispersion matters: FSR = λ²/(n_g L)." },
    { q: "What does an effective index close to the cladding index mean?", o: ["The mode is tightly confined in the core", "Much of the mode's field is in the cladding", "The guide is multimode", "The light is absorbed"], a: 1, why: "n_eff ranges from n_clad (field mostly outside) to n_core (field mostly inside)." },
    { q: "Why is silicon wire loss (1–3 dB/cm) so much higher than fibre's?", o: ["Silicon absorbs 1310 nm light", "High index contrast makes the mode very sensitive to sidewall roughness", "The wire is multimode", "Oxide absorbs light"], a: 1, why: "Scattering scales strongly with index contrast and with the field at the rough etched walls." },
  ],
});
