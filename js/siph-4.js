MODULES.push({
  id: "detect",
  group: "Silicon photonics",
  title: "Photodetectors and fibre coupling",
  minutes: 45,
  summary: "Germanium detects the light silicon can't, and receiver noise sets how much light must arrive. The harder problem is coupling a sub-micron waveguide mode to a 9 µm fibre.",
  objectives: [
    "Explain why germanium is used for detection and compute a detector's ideal responsivity",
    "Estimate a PAM4 receiver's sensitivity from TIA noise and responsivity",
    "Compute fibre-to-chip coupling loss from mode sizes and misalignment",
    "Derive the grating-coupler phase-matching condition and explain why the grating's bandwidth is narrow",
    "Assemble a full transmit-and-receive lane and identify where the dB and pJ go",
  ],
  body: String.raw`
<h2>Photodetection</h2>
<h3>Why not silicon, and why germanium</h3>
<p>Silicon is transparent at 1310 nm, which is exactly why waveguides work, and exactly why silicon can't detect that light: a photon must have more energy than the bandgap to lift an electron into the conduction band. We need a material with a smaller gap that can be grown on silicon. Germanium is the answer:</p>
<ul>
<li>The germanium <b>indirect</b> gap is 0.66 eV (absorbs out to ~1.88 µm, but weakly, since indirect absorption needs a phonon).</li>
<li>The germanium <b>direct</b> gap is 0.80 eV (~1.55 µm). Photons above this are absorbed strongly, with absorption lengths around a micron at 1310 nm.</li>
<li>Germanium grown on silicon ends up under slight <b>tensile strain</b> (germanium shrinks less than silicon on cooling), which lowers the direct gap a little and extends strong absorption past 1550 nm.</li>
<li>Germanium is group IV like silicon, so CMOS fabs can grow germanium epitaxially in windows on the waveguide.</li>
</ul>
<p>In a <b>waveguide photodetector</b> the light travels along a germanium region 10–50 µm long, with contacts on the sides. Light is absorbed along the length while carriers only cross a short distance sideways, so you get both high efficiency and high speed.</p>

<h3>Responsivity</h3>
<p>If each absorbed photon produces one electron with probability \(\eta\) (the quantum efficiency), photocurrent per optical watt is</p>
$$\mathcal{R} = \frac{\eta\, q\, \lambda}{h c} \approx \eta\,\frac{\lambda[\mu\text{m}]}{1.24}\ \ \text{A/W}.$$
<p>At 1.31 µm the perfect detector gives 1.06 A/W. Real Ge waveguide detectors reach 0.8–1.0 A/W. Their bandwidth is set by carrier transit time across the intrinsic region and by RC; 50–100 GHz is achievable. The other figure that matters is <b>dark current</b>, a leakage that flows with no light and adds noise; dark current rises with temperature, another reason to keep optics cool next to a hot ASIC.</p>

<h3>What sets sensitivity</h3>
<p>A photodiode produces microamps. A <b>transimpedance amplifier (TIA)</b> on the electronic chip converts the photocurrent to a voltage. At these speeds the dominant noise is the TIA's own input-referred noise, characterized by a current noise density \(i_n\) (around 10–20 pA/√Hz). Over a bandwidth \(B\), the rms noise current is</p>
$$\sigma = i_n\sqrt{B}.$$
<p>For PAM4, the received optical modulation amplitude (OMA, the difference between the highest and lowest power levels) is split into three eyes. Each eye's half-height must exceed the noise by a factor \(Q\) set by the BER target (\(Q \approx 3.5\) for a pre-FEC BER around \(2\times10^{-4}\)):</p>
$$\frac{\mathcal{R}\cdot \text{OMA}}{3} \ge 2Q\sigma \quad\Rightarrow\quad \text{OMA}_\text{min} = \frac{6Q\,i_n\sqrt{B}}{\mathcal{R}}.$$

<details class="worked"><summary>Worked problem: receiver sensitivity for a 100G PAM4 lane</summary>
<p>TIA noise 20 pA/√Hz, bandwidth 50 GHz, responsivity 0.9 A/W, Q = 3.5.</p>
<p>\(\sigma = 20\times10^{-12}\times\sqrt{5\times10^{10}} \approx 4.5\ \mu\)A. \(\text{OMA}_\text{min} = 6\times3.5\times4.5\ \mu\text{A}/0.9 \approx 105\ \mu\)W, which is about −9.8 dBm. Real specs add margin for laser noise, crosstalk and eye distortion, landing around −6 to −8 dBm. That number is the floor of the link budget in the link-budget equation from Optical fundamentals; everything upstream has to deliver more than this.</p>
</details>

<h2>Fibre-to-chip coupling</h2>
<h3>Why coupling is hard: mode overlap</h3>
<p>Coupling efficiency between two guided modes is the overlap of their field profiles. For two Gaussian beams with mode radii \(w_1\) and \(w_2\), perfectly aligned:</p>
$$\eta = \left(\frac{2 w_1 w_2}{w_1^2 + w_2^2}\right)^2.$$
<p>Single-mode fibre at 1310 nm has a mode-field diameter of about 9.2 µm (\(w_1 = 4.6\) µm). A silicon wire's mode is roughly 0.5 µm across (\(w_2 \approx 0.25\) µm). Then \(\eta = (2.3/21.2)^2 \approx 0.012\), about <b>−19 dB</b>. Butt-coupling fibre to a bare silicon waveguide throws away 99% of the light. The whole engineering problem is to make the two modes the same size and shape.</p>
<p>Misalignment adds to this. A lateral offset \(d\) multiplies \(\eta\) by \(\exp\!\left(-2d^2/(w_1^2+w_2^2)\right)\). Between two 9.2 µm modes, a 1 µm offset costs about 0.2 dB and 2 µm about 0.8 dB; between two 3 µm modes, 1 µm already costs 1.9 dB. Smaller modes mean tighter tolerances, and tolerances of about a micron, which is why fibre attach drives CPO packaging (see Packaging and integration).</p>

<div class="lab-slot" data-lab="coupling"></div>

<h3>Solution 1: the edge coupler (inverse taper)</h3>
<p>Counter-intuitively, you enlarge the mode by making the waveguide <i>narrower</i>. As a silicon wire tapers from 450 nm down to a tip of ~150 nm, the wire can no longer confine the light, and the mode spills out into the surrounding oxide or a polymer overlay, growing to several microns. A slow (adiabatic) taper transforms the mode without losing power. The chip is diced and polished so the taper tip sits at the facet, and a fibre or fibre array is placed against the facet.</p>
<ul>
<li>Loss: typically 0.5–1.5 dB with a matched fibre (often a small-core or lensed fibre, or an intermediate mode converter).</li>
<li>Broadband (the taper works over hundreds of nm) and handles both polarizations reasonably.</li>
<li>Costs: the facet must be prepared, light only enters at chip edges (taking beachfront), and you can't test the chip on the wafer before dicing.</li>
</ul>

<h3>Solution 2: the grating coupler</h3>
<p>Etch a periodic grating into the top of the waveguide. Each tooth scatters a little light upward; if the scattered wavelets from all teeth add in phase in one direction, a beam emerges out of the chip's surface toward a fibre held above the grating. The condition for in-phase addition, from matching phase along the grating surface, is</p>
$$n_\text{eff}\,\frac{2\pi}{\lambda} - \frac{2\pi}{\Lambda} = n_c\,\frac{2\pi}{\lambda}\sin\theta \quad\Rightarrow\quad \Lambda = \frac{\lambda}{n_\text{eff} - n_c\sin\theta},$$
<p>where \(\Lambda\) is the grating period, \(n_c\) the index above the grating, and \(\theta\) the emission angle from vertical. With \(n_\text{eff} \approx 2.7\), \(\theta = 8°\) and \(\lambda = 1.31\) µm, \(\Lambda \approx 0.51\) µm. (Fibres are tilted ~8° so that reflections don't go straight back into the waveguide.)</p>
<p>Because \(\Lambda\) is fixed, changing \(\lambda\) changes the angle at which the beam leaves, and a fibre at a fixed angle only catches a band of tens of nm (1 dB bandwidth of roughly 20–40 nm). The grating also responds to one polarization. In exchange:</p>
<ul>
<li>Light enters and leaves anywhere on the chip surface, not just at edges.</li>
<li><b>Wafer-scale testing</b>: a probe fibre can measure every die before dicing, which is essential for known-good-die yield (see Packaging and integration).</li>
<li>Larger alignment tolerance (the beam is ~10 µm wide).</li>
<li>Loss of about 1.5–3 dB for simple designs, under 1 dB for advanced ones (bottom reflectors, apodized teeth).</li>
</ul>

<h2>A complete link</h2>
<p>Now everything from this section fits together. Follow one 200 Gb/s PAM4 lane in a CPO engine with an external laser:</p>
<table>
<tr><th>Stage</th><th>What happens</th><th class="r">Optical loss</th><th class="r">Energy</th></tr>
<tr><td>External laser</td><td>~+16 dBm CW, split 8 ways to 8 lanes</td><td class="r">−9 dB split</td><td class="r">laser wall-plug ~20%</td></tr>
<tr><td>Laser fibre into chip</td><td>PM fibre, edge or grating coupler</td><td class="r">1.5–3 dB</td><td class="r"></td></tr>
<tr><td>Waveguide routing</td><td>a few mm of wire, bends, splitters</td><td class="r">~0.5–1 dB</td><td class="r"></td></tr>
<tr><td>Modulator</td><td>Ring or MZM driven by the EIC</td><td class="r">3–6 dB (incl. extinction penalty)</td><td class="r">fJ–pJ/bit + tuning</td></tr>
<tr><td>Chip to fibre</td><td>Coupler out to the fibre array</td><td class="r">1–2 dB</td><td class="r"></td></tr>
<tr><td>Fibre and connectors</td><td>Package connector, faceplate, patch</td><td class="r">1–3 dB</td><td class="r"></td></tr>
<tr><td>Fibre into receiver chip</td><td>Coupler, polarization splitter-rotator</td><td class="r">1.5–3 dB</td><td class="r"></td></tr>
<tr><td>Ge detector + TIA</td><td>Responsivity ~0.9 A/W; needs ≳ −8 dBm OMA</td><td class="r"></td><td class="r">TIA, CDR/SerDes</td></tr>
</table>
<p>Summed, the losses between laser and detector are typically 12–20 dB. Those losses are why lasers are run hot (in power, not temperature), why every coupler's half-dB matters, and why the <a href="#/labs/budget">link budget lab</a> is built the way the lab is. The table also shows where the energy really goes: not the modulator's fJ/bit, but the laser making up for coupling and splitting losses, the electronics (drivers, TIAs, SerDes), and the heaters keeping rings on resonance.</p>

<div class="box key"><b>Key idea</b>Germanium solves detection cleanly; the receiver's noise floor sets how much light must arrive. The expensive part is the fibre interface: a 300× mode-size mismatch, solved by tapers or gratings, each costing a dB or two and dictating how the chip is tested and packaged. Those dB are paid for by the laser, which is where the next module picks up.</div>
`,
  quiz: [
    { q: "What's the ideal responsivity of a detector at 1.55 µm (η = 1)?", o: ["~0.8 A/W", "~1.25 A/W", "~1.55 A/W", "~0.5 A/W"], a: 1, why: "R = λ[µm]/1.24 = 1.55/1.24 ≈ 1.25 A/W." },
    { q: "Butt-coupling a 9.2 µm fibre mode to a 0.5 µm silicon mode loses roughly...", o: ["1 dB", "3 dB", "~19 dB", "~50 dB"], a: 2, why: "Gaussian overlap (2w₁w₂/(w₁²+w₂²))² ≈ 0.012 → about −19 dB." },
    { q: "How does an inverse taper enlarge the mode?", o: ["By widening the waveguide", "By narrowing the silicon until the silicon can't confine the light, so the mode spreads into the cladding", "By adding a lens", "By doping the tip"], a: 1, why: "A sub-wavelength tip weakly guides, letting the mode expand to microns." },
    { q: "Why is a grating coupler's optical bandwidth narrow?", o: ["Germanium absorbs outside the band", "The grating's fixed period phase-matches only near one wavelength at a given fibre angle", "The grating is multimode", "The fibre filters the light"], a: 1, why: "Λ = λ/(n_eff − n_c sinθ): change λ and the emission angle moves away from the fibre." },
    { q: "In a receiver dominated by TIA noise, doubling the bandwidth raises the required OMA by about...", o: ["3 dB", "1.5 dB", "6 dB", "0 dB"], a: 1, why: "σ ∝ √B, so OMA_min rises by √2, which is 1.5 dB." },
  ],
});
