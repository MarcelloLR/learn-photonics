MODULES.push({
  id: "interfere",
  group: "Silicon photonics",
  title: "Interferometers and resonators",
  minutes: 45,
  summary: "Interference turns small phase shifts into large changes in power. The Mach-Zehnder interferometer and the ring resonator are the two circuits nearly every silicon photonic device builds on.",
  objectives: [
    "Compute the phase a waveguide imparts and explain why small index changes matter",
    "Derive the Mach-Zehnder transfer function and explain biasing",
    "Derive a ring's resonance condition, FSR, Q and photon lifetime, and explain critical coupling",
    "Explain the bandwidth trade-off that comes with a high-Q ring",
  ],
  body: String.raw`
<h2>Phase and interference</h2>
<p>A photodiode measures power, and a waveguide can't directly change the power passing through without absorbing some of the light. What a waveguide <i>can</i> change cheaply is <b>phase</b>, by changing the waveguide's index slightly. Interference is the mechanism that turns a phase difference into a power difference. Nearly every silicon photonic device (switch, filter, modulator, multiplexer) is an interferometer in disguise.</p>

<h3>Phase from a length of waveguide</h3>
<p>A mode travelling a length \(L\) picks up phase</p>
$$\phi = \beta L = \frac{2\pi}{\lambda}\, n_\text{eff}\, L .$$
<p>Change the index by \(\Delta n\) and the phase changes by \(\Delta\phi = 2\pi\,\Delta n\, L/\lambda\). To get a phase shift of \(\pi\), the amount needed to swing an interferometer from fully bright to fully dark:</p>
$$L_\pi = \frac{\lambda}{2\,\Delta n}.$$
<p>At 1.31 µm, \(\Delta n = 10^{-3}\) needs 0.65 mm; \(\Delta n = 10^{-4}\) needs 6.5 mm. Hold onto those numbers: next module shows that silicon's fast index changes are in exactly this \(10^{-4}\) range, which is why silicon modulators are either long or resonant.</p>

<h2>Directional couplers</h2>
<p>Bring two identical waveguides within a few hundred nm. Each mode's evanescent tail reaches into the other guide, and power sloshes back and forth between them. In coupled-mode theory, starting with all power in guide 1, after a coupling length \(L\):</p>
$$P_\text{cross} = \sin^2(\kappa L), \qquad P_\text{through} = \cos^2(\kappa L),$$
<p>where \(\kappa\) is the coupling coefficient, set by the gap. Choosing \(\kappa L = \pi/4\) gives a 50/50 splitter (a "3 dB coupler"). A detail that matters later: the crossed light picks up a 90° phase shift relative to the through light. Multimode interference (MMI) couplers do the same job with a wide section in which modes self-image, and are more tolerant of fabrication error.</p>

<h2>The Mach-Zehnder interferometer</h2>
<figure>
<svg viewBox="0 0 720 170">
  <path d="M20 85 H120 C160 85, 170 40, 210 40 H510 C550 40, 560 85, 600 85 H700" fill="none" stroke="#76b900" stroke-width="3"/>
  <path d="M120 85 C160 85, 170 130, 210 130 H510 C550 130, 560 85, 600 85" fill="none" stroke="#76b900" stroke-width="3"/>
  <rect x="270" y="26" width="180" height="28" fill="#9b7bff" opacity="0.35"/>
  <text x="300" y="20" font-size="12">phase shifter: Δφ</text>
  <text x="25" y="75" font-size="12" class="m">E_in</text><text x="640" y="75" font-size="12" class="m">E_out</text>
  <text x="100" y="115" font-size="12" class="m">split 50/50</text><text x="560" y="115" font-size="12" class="m">recombine</text>
  <text x="300" y="155" font-size="12" class="m">reference arm</text>
</svg>
<figcaption>Split, delay one arm's phase, recombine. Output power depends on the phase difference.</figcaption>
</figure>
<p>Split the input field \(E\) into two equal halves \(E/\sqrt{2}\), give one arm an extra phase \(\Delta\phi\), and recombine with another 50/50 junction. The output field is the average of the two arms:</p>
$$E_\text{out} = \frac{E}{2}\left(1 + e^{i\Delta\phi}\right) = E\, e^{i\Delta\phi/2}\cos\!\left(\frac{\Delta\phi}{2}\right)$$
$$\boxed{\;\frac{P_\text{out}}{P_\text{in}} = \cos^2\!\left(\frac{\Delta\phi}{2}\right)\;}$$
<p>At \(\Delta\phi = 0\) all light exits; at \(\Delta\phi = \pi\) none does (with a Y-junction combiner the light radiates away; with a 2×2 coupler the light leaves through the other port, which makes the MZI a switch). Three consequences:</p>
<ul>
<li><b>The MZI is broadband.</b> If both arms are the same length, \(\Delta\phi\) doesn't depend on wavelength. An MZI modulator works across the whole band and is tolerant of temperature, which shifts both arms together.</li>
<li><b>The MZI needs biasing.</b> For a modulator you want to sit at the steepest, most linear point, \(\Delta\phi = \pi/2\) (quadrature), where output is 50% and the slope \(dP/d\phi\) is largest. Fabrication leaves a random arm imbalance, so a heater sets the bias.</li>
<li><b>Make the arms unequal and the MZI becomes a filter.</b> With a length difference \(\Delta L\), \(\Delta\phi = 2\pi n_\text{eff}\Delta L/\lambda\) varies with wavelength, giving a periodic transmission whose period is \(\Delta\lambda = \lambda^2/(n_g \Delta L)\). Cascades of these are a common wavelength multiplexer.</li>
</ul>

<h2>The ring resonator</h2>
<p>An MZI uses two paths once. A ring uses one path many times. Place a closed loop of waveguide (circumference \(L = 2\pi R\)) beside a straight "bus" guide. At the coupling point, a fraction \(\kappa^2\) of the bus light crosses into the ring, and a fraction \(r^2 = 1-\kappa^2\) stays in the bus. Light in the ring circulates, losing a little each trip (round-trip amplitude transmission \(a\), with \(a=1\) meaning lossless), and leaks back out a little at each pass of the coupler.</p>
<figure>
<svg viewBox="0 0 720 200">
  <line x1="40" y1="160" x2="680" y2="160" stroke="#76b900" stroke-width="3"/>
  <circle cx="360" cy="90" r="60" fill="none" stroke="#76b900" stroke-width="3"/>
  <path d="M330 52 A 50 50 0 0 1 400 55" fill="none" stroke="#9b7bff" stroke-width="2" marker-end="url(#ah)"/>
  <defs><marker id="ah" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#9b7bff"/></marker></defs>
  <text x="50" y="150" class="m" font-size="12">input</text><text x="620" y="150" class="m" font-size="12">through</text>
  <text x="430" y="95" font-size="12">circumference L = 2πR, loss a</text>
  <text x="380" y="185" class="m" font-size="12">coupler: r (stay), κ (cross)</text>
</svg>
<figcaption>An all-pass ring. Light that leaks back out of the ring interferes with light that never entered.</figcaption>
</figure>
<p>The through port carries the sum of two things: light that never entered, and light that entered, went around some number of times, and leaked back. Summing that geometric series of round trips gives the all-pass ring's transmission:</p>
$$T(\phi) = \frac{a^2 - 2ar\cos\phi + r^2}{1 - 2ar\cos\phi + a^2 r^2}, \qquad \phi = \frac{2\pi}{\lambda} n_\text{eff} L .$$
<h3>Resonance</h3>
<p>When the round-trip phase is a whole number of cycles, \(\phi = 2\pi m\), light from every trip adds in phase and builds up inside the ring. That happens at</p>
$$\lambda_m = \frac{n_\text{eff}\, L}{m}, \qquad m = 1, 2, 3, \dots$$
<p>Near a resonance, the light leaking out of the ring is opposite in phase to the light passing by, so the through port dips.</p>
<h3>Critical coupling</h3>
<p>At resonance, \(T = (a - r)^2/(1 - ar)^2\). If the coupler's leakage exactly matches the ring's internal loss (\(r = a\)), \(T = 0\): every photon entering the ring is eventually absorbed, and the dip goes all the way to zero. This is <b>critical coupling</b>, which gives the deepest extinction. Couple more strongly (\(r < a\), over-coupled) and the dip is broader and shallower; couple more weakly (\(r > a\), under-coupled) and the dip is narrower and shallower. Designers set the gap to land near critical coupling.</p>
<h3>Free spectral range</h3>
<p>Adjacent resonances \(m\) and \(m+1\) are separated by</p>
$$\text{FSR} \approx \frac{\lambda^2}{n_g\, L}.$$
<p>(\(n_g\), not \(n_\text{eff}\), because the spacing compares two wavelengths: see last module.) A 5 µm-radius ring at 1310 nm with \(n_g = 4.2\): \(L = 31.4\) µm, FSR \(= 1.31^2/(4.2 \times 31.4)\) µm \(\approx 13\) nm. Small rings have wide FSRs, so a single ring can be placed in a WDM system without the ring's next resonance landing on a neighbouring channel.</p>
<h3>Linewidth, Q and finesse</h3>
<p>The dip's full width at half maximum, \(\delta\lambda\), defines the <b>quality factor</b> and <b>finesse</b>:</p>
$$Q = \frac{\lambda}{\delta\lambda}, \qquad \mathcal{F} = \frac{\text{FSR}}{\delta\lambda}.$$
<p>Finesse is roughly the number of round trips light makes before leaking out or being absorbed. Physically, Q measures stored energy over energy lost per cycle, and Q sets the <b>photon lifetime</b>, how long light lingers in the ring:</p>
$$\tau_p = \frac{Q\,\lambda}{2\pi c}.$$
<p>Q = 8000 at 1.31 µm gives \(\delta\lambda = 164\) pm and \(\tau_p \approx 5.6\) ps.</p>

<h3>The trade-off that defines ring modulators</h3>
<p>A sharp resonance is good for a modulator: a tiny index change moves the dip by more than the dip's own width, switching the light from blocked to passed. But the ring's output can't change faster than light can enter and leave the ring. The ring's optical bandwidth in frequency equals the resonance linewidth, \(\delta f = c\,\delta\lambda/\lambda^2 = c/(\lambda Q)\). For Q = 8000 that's about 29 GHz. Push Q to 40,000 and the ring becomes five times more sensitive but limits modulation to about 6 GHz. <b>High Q buys efficiency and costs speed.</b> Ring modulators for 100–200G lanes sit at Q of a few thousand, and engineers squeeze out extra speed with peaking tricks in the driver.</p>
<p>The same sharpness causes the thermal problem: silicon's index changes with temperature, so the dip wanders. Next module puts numbers on both.</p>

<div class="lab-slot" data-lab="ring"></div>

<details class="worked"><summary>Worked problem: does this ring fit an 8-channel WDM grid?</summary>
<p>You need eight channels at 200 GHz spacing near 1310 nm, one ring per channel, all on one bus. Each ring must have only one resonance within the band, so FSR must exceed the total span. Is a 5 µm-radius ring enough?</p>
<p>200 GHz at 1310 nm is \(\Delta\lambda = \lambda^2 \Delta f / c = (1.31\times10^{-6})^2 \times 2\times10^{11}/(3\times10^8) \approx 1.14\) nm. Eight channels span about \(8 \times 1.14 = 9.2\) nm. The 5 µm ring's FSR is about 13 nm, which is larger, so the 5 µm ring works with 3.8 nm to spare. A 10 µm ring (FSR ≈ 6.5 nm) would not.</p>
</details>

<div class="box key"><b>Key idea</b>Interferometers turn small phase changes into large power changes. The MZI uses interference once, broadly and robustly. The ring repeats the interference many times, compactly and sharply, at the price of narrow bandwidth, wavelength selectivity, and temperature sensitivity.</div>
`,
  quiz: [
    { q: "An MZI with balanced arms sits at Δφ = π/2. What fraction of input power exits?", o: ["0%", "50%", "100%", "25%"], a: 1, why: "cos²(π/4) = 0.5. This quadrature point is the usual modulator bias." },
    { q: "At 1.31 µm, what length gives a π phase shift for Δn = 2×10⁻⁴?", o: ["~0.33 mm", "~3.3 mm", "~33 µm", "~33 mm"], a: 1, why: "L_π = λ/(2Δn) = 1.31 µm / 4×10⁻⁴ ≈ 3.3 mm." },
    { q: "What does critical coupling (r = a) do?", o: ["Maximizes FSR", "Makes the through-port transmission go to zero at resonance", "Removes thermal sensitivity", "Doubles the Q"], a: 1, why: "When coupling equals internal loss, light leaking out exactly cancels light passing by." },
    { q: "A ring has Q = 20,000 at 1310 nm. Roughly what optical bandwidth limits the ring's modulation speed?", o: ["~115 GHz", "~11 GHz", "~1 GHz", "~1 THz"], a: 1, why: "δf = c/(λQ) = 3×10⁸ / (1.31×10⁻⁶ × 2×10⁴) ≈ 11 GHz." },
    { q: "Why does a smaller ring have a wider FSR?", o: ["A smaller ring has higher loss", "FSR = λ²/(n_g L), so shorter circumference means wider spacing", "A smaller ring is multimode", "A smaller ring is more strongly coupled"], a: 1, why: "Fewer wavelengths fit around a short loop, so successive resonance orders are further apart." },
  ],
});
