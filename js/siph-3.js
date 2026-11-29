MODULES.push({
  id: "modulate",
  group: "Silicon photonics",
  title: "Optical modulators",
  minutes: 50,
  summary: "There is only one fast way to change silicon's refractive index, and the effect is weak. This chapter derives how weak, and how Mach-Zehnder, ring and electro-absorption modulators each make the weak effect usable.",
  objectives: [
    "Rank the ways to change silicon's refractive index by size and speed, and explain why there is no Pockels effect",
    "Use the Soref-Bennett equations and the depletion-width formula to estimate a modulator's index change and capacitance",
    "Derive VπL, energy per bit and bandwidth for MZM and ring modulators",
    "Quantify a ring's thermal drift and the heater power needed to hold the ring on resonance",
  ],
  body: String.raw`
<h2>Requirements</h2>
<p>Last module showed that an interferometer converts a phase shift into an intensity change, and that a \(\pi\) shift needs \(L_\pi = \lambda/(2\Delta n)\). So the whole modulator question is: <b>what is the largest index change \(\Delta n\) we can make in silicon, at 50–100 GHz, with about a volt?</b> The answer sets the length, the capacitance, the drive energy, and ultimately the pJ/bit of the whole link.</p>

<h2>Index-change mechanisms</h2>
<table>
<tr><th>Effect</th><th>Physics</th><th class="r">Typical Δn in Si</th><th>Speed</th><th>Verdict</th></tr>
<tr><td>Pockels (linear electro-optic)</td><td>Δn ∝ E, from χ⁽²⁾</td><td class="r">0</td><td>fs</td><td>Absent: silicon's crystal is centrosymmetric, so χ⁽²⁾ = 0</td></tr>
<tr><td>Kerr</td><td>Δn ∝ E², from χ⁽³⁾</td><td class="r">~10⁻⁶ at huge fields</td><td>fs</td><td>Too weak at practical voltages</td></tr>
<tr><td>Thermo-optic</td><td>dn/dT ≈ 1.86×10⁻⁴ /K</td><td class="r">10⁻³ for 5 K</td><td>µs</td><td>Large but slow: used for tuning and biasing, not data</td></tr>
<tr><td>Free-carrier (plasma dispersion)</td><td>Carriers change n and α</td><td class="r">10⁻⁴–10⁻³</td><td>ps (depletion)</td><td>The only fast, usable effect</td></tr>
<tr><td>Franz-Keldysh (in GeSi)</td><td>Field shifts absorption edge</td><td class="r">Δα, not Δn</td><td>ps</td><td>Used in electro-absorption modulators</td></tr>
</table>
<p>The Pockels row is the deep reason silicon modulators are awkward. In a crystal with inversion symmetry, flipping the electric field must produce the same physics, so a response linear in \(E\) is forbidden. Lithium niobate and barium titanate lack that symmetry, which is why they come back in the Outlook chapter as future modulator materials.</p>

<h2>Free-carrier dispersion</h2>
<p>Free electrons and holes behave like a plasma that responds to light's electric field, lowering the refractive index and adding absorption (the Drude model). Soref and Bennett fit measured silicon data at 1550 nm to:</p>
$$\Delta n = -\left[8.8\times10^{-22}\,\Delta N + 8.5\times10^{-18}\,(\Delta P)^{0.8}\right]$$
$$\Delta\alpha = 8.5\times10^{-18}\,\Delta N + 6.0\times10^{-18}\,\Delta P \quad [\text{cm}^{-1}]$$
<p>with \(\Delta N, \Delta P\) in cm⁻³. Free-carrier effects scale roughly as \(\lambda^2\), so at 1310 nm both are about 30% weaker. Two things to read off:</p>
<ul>
<li><b>Holes are more efficient than electrons</b> for index change per unit of added loss. At \(10^{18}\) cm⁻³, holes give \(\Delta n \approx 2.1\times10^{-3}\), electrons \(8.8\times10^{-4}\).</li>
<li><b>Index change always comes with loss.</b> You can't have carriers in the waveguide for modulation without them also absorbing light. Doping is a trade between efficiency and insertion loss.</li>
</ul>

<h2>Depletion-mode pn junctions</h2>
<p>There are two ways to change the carrier density in the waveguide:</p>
<ul>
<li><b>Injection</b> (forward-biased PIN): pump carriers in. Large \(\Delta n\), but turning off means waiting for carriers to recombine, about a nanosecond in silicon, so injection is limited to a few GHz without heavy pre-emphasis.</li>
<li><b>Depletion</b> (reverse-biased pn): build the junction across the waveguide and use voltage to sweep carriers <i>out</i> of a region. No recombination is involved; the speed limit is the RC time of the junction, so tens of GHz are possible. This is what nearly every high-speed silicon modulator uses.</li>
</ul>

<figure>
<svg viewBox="0 0 720 220">
  <rect x="60" y="150" width="600" height="30" fill="#8a8a8a" opacity="0.18"/>
  <text x="70" y="170" class="m" font-size="12">buried oxide</text>
  <rect x="100" y="120" width="520" height="30" fill="#8a8a8a" opacity="0.35"/>
  <rect x="270" y="60" width="90" height="90" fill="#9b7bff" opacity="0.45"/>
  <rect x="360" y="60" width="90" height="90" fill="#2fd5b4" opacity="0.45"/>
  <rect x="340" y="60" width="40" height="90" fill="#000" opacity="0.55"/>
  <text x="285" y="105" font-size="13">p</text><text x="420" y="105" font-size="13">n</text>
  <text x="330" y="50" font-size="12">depletion w(V)</text>
  <rect x="110" y="95" width="60" height="25" fill="#f5a524" opacity="0.6"/><text x="114" y="112" font-size="11">p++ contact</text>
  <rect x="550" y="95" width="60" height="25" fill="#f5a524" opacity="0.6"/><text x="554" y="112" font-size="11">n++ contact</text>
  <ellipse cx="360" cy="105" rx="70" ry="38" fill="none" stroke="#76b900" stroke-width="2" stroke-dasharray="5 4"/>
  <text x="440" y="200" class="m" font-size="12">dashed: optical mode; rib slab carries current to the contacts</text>
</svg>
<figcaption>Rib-waveguide depletion modulator in cross-section. Reverse bias widens the carrier-free region in the middle of the optical mode.</figcaption>
</figure>

<h3>Depletion width</h3>
<p>From the textbook abrupt-junction result, the carrier-free width at reverse bias \(V\) is</p>
$$w(V) = \sqrt{\frac{2\varepsilon_s\,(V_{bi} + V)}{q}\cdot\frac{N_A + N_D}{N_A N_D}}$$
<p>with \(\varepsilon_s = 11.7\,\varepsilon_0\) and built-in voltage \(V_{bi} \approx 0.9\) V. For \(N_A = N_D = 5\times10^{17}\) cm⁻³:</p>
<ul>
<li>At 0 V: \(w \approx 68\) nm.</li>
<li>At 2 V reverse: \(w \approx 122\) nm.</li>
</ul>
<p>So a 2 V swing clears carriers from about 54 nm of a 500 nm-wide waveguide, with half from the p side (holes removed) and half from the n side (electrons removed).</p>

<h3>From carriers removed to effective index change</h3>
<p>Plug \(5\times10^{17}\) into Soref: removing those holes changes the local index by \(1.2\times10^{-3}\), electrons by \(4.4\times10^{-4}\). Only the swept slice of the waveguide changes, so a rough overlap estimate is</p>
$$\Delta n_\text{eff} \approx \Gamma\,\frac{\tfrac{\Delta w}{2}\,\Delta n_P + \tfrac{\Delta w}{2}\,\Delta n_N}{W} \approx \frac{27\,\text{nm}\times(1.2\times10^{-3} + 4.4\times10^{-4})}{500\,\text{nm}} \approx 9\times10^{-5}$$
<p>for \(\Gamma \approx 1\) (the junction sits at the mode's peak, which partly offsets the field outside the core). There's the \(10^{-4}\) promised last module. At 1310 nm, with the 0.7× wavelength factor, \(\Delta n_\text{eff} \approx 6\text{–}9\times10^{-5}\) per 2 V.</p>

<h3>Capacitance and energy</h3>
<p>The depletion region is a parallel-plate capacitor of plate area \(h \times L\) (slab height times length) and gap \(w\):</p>
$$C = \frac{\varepsilon_s\, h\, L}{w} \approx \frac{(1.04\times10^{-10})(220\,\text{nm})}{68\,\text{nm}} \approx 0.33\ \text{pF/mm}.$$
<p>Charging a capacitor to \(V\) and then discharging the capacitor costs \(CV^2\) per full cycle. With random NRZ data, a 0→1 transition happens on a quarter of bits, so</p>
$$E_\text{bit} \approx \frac{C V^2}{4}.$$
<p>This one formula explains why <b>smaller modulators use less energy</b>: energy scales with capacitance, which scales with junction length.</p>

<div class="lab-slot" data-lab="depletion"></div>

<h2>Mach-Zehnder modulators</h2>
<p>Put depletion phase shifters in both arms of an MZI (driven push-pull, one arm up and one down, doubling \(\Delta\phi\)). The figure of merit is \(V_\pi L\), the voltage-length product for a \(\pi\) shift. With \(\Delta n_\text{eff} \approx 6.5\times10^{-5}\) for 2 V in one arm at 1.31 µm, \(L_\pi \approx 1.31/(2\times6.5\times10^{-5})\) µm \(\approx 10\) mm at 2 V, so \(V_\pi L \approx 2\) V·cm. Real silicon MZMs are 1.5–3 V·cm.</p>
<ul>
<li><b>Length forces a travelling-wave design.</b> A 3 mm device with ~1 pF can't be driven as a lumped capacitor at 50 GHz (the device's RC with a 50 Ω driver is 50 ps). Instead the electrodes form an RF transmission line running alongside the optical guide, so the electrical wave and the light travel together. Bandwidth is then set by <b>RF loss</b> along the line and <b>velocity mismatch</b> between microwave and optical group velocities.</li>
<li><b>Energy goes into the termination.</b> The line ends in a resistor (≈50 Ω or lower) that dissipates the drive power: about \((V_{pp}/2)^2/Z\). For 2 Vpp into 50 Ω, 20 mW. At 100 Gb/s that's 0.2 pJ/bit in the termination, and several times more in the driver that supplies the drive power.</li>
<li><b>Loss</b>: doping absorbs. 3 mm of doped waveguide typically costs 2–5 dB of insertion loss, which the laser has to make up.</li>
<li><b>Upside</b>: broadband, tolerant of temperature, well understood. Broadcom's CPO engines have used MZM-style modulators.</li>
</ul>

<div class="lab-slot" data-lab="mzm"></div>

<h2>Ring modulators</h2>
<p>Put the junction around a ring instead. Now an index change shifts the resonance:</p>
$$\delta\lambda_\text{res} = \frac{\lambda\, \Delta n_\text{eff}}{n_g}.$$
<p>With the straightforward lateral junction above (and about 80% of the ring's circumference doped), \(0.8 \times 1310 \times 6.5\times10^{-5}/4.2 \approx 16\) pm for 2 V, about 8 pm/V. Against a Q = 8000 linewidth of 164 pm, that's a tenth of a linewidth: barely any modulation. Production ring modulators use junctions wrapped into L-, U- or interdigitated shapes that put far more of the junction under the mode, reaching roughly 20–50 pm/V, and use Q and drive voltage to close the rest of the gap. The payoff:</p>
<ul>
<li><b>Capacitance</b>: a 5 µm-radius ring has ~30 µm of junction: roughly 10–30 fF including parasitics, about 100× less than an MZM.</li>
<li><b>Energy</b>: \(CV^2/4\) with 20 fF at 1 V is 5 fJ/bit. The ring can be driven directly by a CMOS-style driver with no termination.</li>
<li><b>Bandwidth</b>: limited by both the RC time (small, since C is tiny) and the photon lifetime (last module: \(\delta f = c/\lambda Q\)). Q must be kept to a few thousand for 100+ Gb/s.</li>
<li><b>Built-in WDM</b>: each ring only touches the wavelength at the ring's own resonance, so a row of rings on one bus each modulate a different wavelength.</li>
</ul>

<h3>The thermal bill</h3>
<p>The resonance also moves with temperature:</p>
$$\frac{d\lambda_\text{res}}{dT} \approx \frac{\lambda}{n_g}\,\Gamma\,\frac{dn_\text{Si}}{dT} \approx \frac{1310 \times 0.9 \times 1.86\times10^{-4}}{4.2} \approx 0.05\text{–}0.06\ \text{nm/K}$$
<p>(about 0.07–0.08 nm/K at 1550 nm). Half the linewidth of a Q = 8000 ring is 82 pm, so <b>1.5 K of drift</b> takes the ring off the operating point. A switch ASIC next door swings by tens of kelvin with traffic.</p>
<p>Worse, fabrication isn't perfect: a 1 nm variation in silicon thickness shifts resonances by roughly 1 nm, so every ring starts at a random wavelength offset. The fix is an integrated heater on each ring plus a feedback loop that watches a monitor photodiode. Heater efficiency is typically 0.1–0.3 nm/mW, so correcting a 1 nm offset costs about 5 mW per ring, continuously. At 200 Gb/s that's 25 fJ/bit, <b>five times the modulation energy itself</b>. Ring-based CPO lives or dies by the tuning power, control loops, and ideas like thermal isolation trenches and shared heaters.</p>

<h2>Electro-absorption modulators</h2>
<p>Germanium-silicon alloys have an absorption edge near telecom wavelengths. An electric field tilts the bands and lets photons slightly below the gap be absorbed with the field's help (the Franz-Keldysh effect), so voltage switches absorption on and off directly. EAMs are short (tens of µm), low capacitance and fast, and need no interferometer or resonance. The catch: they work only in a band of roughly 20–40 nm set by the alloy composition, with limited extinction ratio and some insertion loss even when "on". O-band devices need different alloys from C-band ones.</p>

<h2>Comparison</h2>
<table>
<tr><th></th><th>MZM</th><th>Ring</th><th>EAM</th></tr>
<tr><td>Size</td><td>mm</td><td>~10 µm</td><td>~50 µm</td></tr>
<tr><td>Capacitance</td><td>~pF (travelling wave)</td><td>~10–30 fF</td><td>~10–50 fF</td></tr>
<tr><td>Drive energy</td><td>~pJ/bit incl. driver</td><td>~fJ/bit (plus tuning)</td><td>~10s fJ/bit</td></tr>
<tr><td>Optical bandwidth</td><td>Broadband</td><td>One resonance</td><td>~20–40 nm band</td></tr>
<tr><td>Thermal sensitivity</td><td>Low</td><td>High (needs locking)</td><td>Moderate</td></tr>
<tr><td>WDM</td><td>Needs separate mux</td><td>Built in</td><td>Needs separate mux</td></tr>
</table>

<details class="worked"><summary>Worked problem: what does a ring cost per bit, really?</summary>
<p>A ring modulator has 25 fF total capacitance, is driven with 1.2 Vpp at 112 Gb/s, and the ring's heater draws 4 mW on average. What is the ring's energy per bit?</p>
<p>Switching: \(CV^2/4 = 25\times10^{-15}\times1.44/4 = 9\) fJ. Heater: \(4\times10^{-3}/112\times10^9 = 36\) fJ. Total about 45 fJ/bit, 80% of the total from thermal tuning. The driver and the laser (see Light sources) add far more; the modulator itself is not where CPO's energy goes, but the modulator's tuning can be.</p>
</details>

<div class="box key"><b>Key idea</b>Silicon's only fast knob is free carriers, worth about 10⁻⁴ in index. MZMs accept millimetre lengths and pay in capacitance and drive power; rings use resonance to make that 10⁻⁴ count and pay in bandwidth and thermal control. Which bill you prefer is one of the main architectural splits in CPO.</div>
`,
  quiz: [
    { q: "Why does silicon have no Pockels effect?", o: ["Silicon is an indirect-bandgap semiconductor", "Silicon's crystal is centrosymmetric, so χ⁽²⁾ vanishes", "Silicon is opaque at 1310 nm", "Silicon's index is too high"], a: 1, why: "Inversion symmetry forbids a response linear in the applied field." },
    { q: "Why are depletion modulators much faster than injection modulators?", o: ["They use more carriers", "No recombination is needed; speed is set by RC, not carrier lifetime", "They run at higher voltage", "They're longer"], a: 1, why: "Depletion sweeps carriers out with the field; injection must wait ~1 ns for recombination." },
    { q: "A modulator has 300 fF and is driven with 2 V NRZ. Energy per bit?", o: ["~0.3 pJ", "~1.2 pJ", "~30 fJ", "~0.6 pJ"], a: 0, why: "CV²/4 = 300 fF × 4 V² / 4 = 300 fJ = 0.3 pJ." },
    { q: "A ring at 1310 nm drifts 0.055 nm/K and has a 160 pm linewidth. About how much warming moves the ring by half a linewidth?", o: ["~0.15 K", "~1.5 K", "~15 K", "~150 K"], a: 1, why: "80 pm / 55 pm/K ≈ 1.5 K." },
    { q: "In a ring modulator, what usually dominates energy per bit?", o: ["Junction switching (CV²/4)", "Thermal tuning to hold resonance", "Termination resistor", "Free-carrier absorption"], a: 1, why: "Switching is a few fJ; heaters correcting fabrication and temperature offsets typically cost tens of fJ/bit." },
  ],
});
