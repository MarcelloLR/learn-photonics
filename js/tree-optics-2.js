// Tree: Optics and photonics fundamentals, continued. Chapters opt-coherence, opt-matter, opt-eo.
// opt-waves and opt-beams live in tree-optics.js; the tree's last chapter, "optics", lives in optics.js.

MODULES.push({
  id: "opt-coherence",
  group: "Optics and photonics fundamentals",
  title: "Interference and coherence",
  minutes: 50,
  summary: "Interference turns optical phase, which no detector can see, into power, which every detector can. This chapter derives two-beam interference, the Michelson, Mach–Zehnder and Fabry–Pérot interferometers, and then asks when light is coherent enough to interfere at all: temporal coherence and linewidth, spatial coherence, and thin films.",
  objectives: [
    "Compute fringe visibility and the power swing produced by coherent and incoherent addition of two beams",
    "Derive the Fabry–Pérot transmission and compute free spectral range, finesse, linewidth and Q for etalons and laser cavities",
    "Relate source linewidth to coherence time and coherence length, and predict whether a given path difference produces fringes",
    "Estimate the spatial coherence width of a source from its angular size and connect it to étendue and spatial modes",
    "Use thin-film interference to measure film thickness and to explain anti-reflection coatings and Bragg mirrors",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A test engineer measures the transmission of a bare silicon chip with two light sources. With a narrow-linewidth tunable laser the transmission ripples by more than 5 dB with a period of 0.057 nm. With a superluminescent diode (SLED) and an optical spectrum analyser the same chip shows a smooth curve. Nothing about the chip changed. The difference is the light: the laser's waves stay in step with themselves over tens of metres, while the SLED's lose step after about 40 µm. Whether two pieces of light interfere depends on the light as much as on the optics.</p>
<p>The Electromagnetic waves and polarization chapter showed that detectors respond to intensity and discard phase. Interference is the only way to read optical phase, and nearly every photonic device (modulator, filter, sensor, coherent receiver, laser cavity) relies on it. This chapter derives the general interferometers and then the conditions for light to interfere. The Interferometers and resonators chapter applies the results to directional couplers, Mach–Zehnder modulators and rings on a silicon chip.</p>

<h2>Two-beam interference</h2>
<p>Two fields of the same polarization and frequency arrive at a detector, \(E_1e^{i\phi_1}\) and \(E_2e^{i\phi_2}\). The intensity is proportional to \(|E_1e^{i\phi_1}+E_2e^{i\phi_2}|^2\), so</p>
$$I=I_1+I_2+2\sqrt{I_1I_2}\,\cos(\phi_2-\phi_1).$$
<p>The cross term is the interference. The intensity swings between \((\sqrt{I_1}+\sqrt{I_2})^2\) and \((\sqrt{I_1}-\sqrt{I_2})^2\) as the phase difference changes, and averages to \(I_1+I_2\): interference redistributes energy (between output ports, or between bright and dark fringes) but never creates or destroys it. The contrast is described by the <b>visibility</b></p>
$$V=\frac{I_\text{max}-I_\text{min}}{I_\text{max}+I_\text{min}}=\frac{2\sqrt{I_1I_2}}{I_1+I_2}\,|\gamma|,$$
<p>where \(|\gamma|\le1\) is the degree of coherence between the two beams, treated below. With fully coherent beams, equal powers give \(V=1\), and a 10:1 power ratio still gives \(V=2\sqrt{10}/11=0.58\). Interference is very sensitive to a weak second beam, because the cross term scales with the field, not the power. Orthogonal polarizations do not interfere at all, which is why polarization drift in fibre fades the fringes of a fibre interferometer.</p>

<details class="worked" open><summary>Worked problem: coherent and incoherent crosstalk</summary>
<p>An optical switch leaks −20 dB of an unwanted signal into a channel. If the leaked light is at the same wavelength and coherent with the wanted signal, how much does the received power vary as the relative phase drifts? What if the leaked light is incoherent with it?</p>
<p>The field ratio is \(\sqrt{0.01}=0.1\). Coherent addition gives powers between \((1+0.1)^2=1.21\) and \((1-0.1)^2=0.81\), a swing of \(10\log_{10}(1.21/0.81)=1.74\) dB peak to peak. Incoherent addition simply adds powers: \(1+0.01\), a constant 0.04 dB. The same −20 dB leak is forty times worse in decibel terms when it can interfere. That is why in-band coherent crosstalk and multipath interference (two reflections that send a delayed copy of the signal forward) are budgeted separately, and so strictly, in coherent and PAM4 links.</p>
</details>

<h2>The Michelson interferometer</h2>
<p>A beamsplitter divides a beam into two arms ending in mirrors; the returning beams recombine on the same beamsplitter. If one mirror moves by \(d\), the path difference changes by \(2d\) and the phase by \(4\pi d/\lambda\), so the output passes through one full fringe for every \(\lambda/2\) of mirror motion: 316 nm for a helium–neon laser at 632.8 nm. Counting fringes, and interpolating within a fringe, gives displacement resolution well below a nanometre, which is how wafer-stepper stages and machine tools are positioned. The gravitational-wave detectors are Michelsons with 4 km arms and resonant cavities in each arm, sensing strains near \(10^{-21}\).</p>
<p>Scan the mirror and record the output against path difference, and the record is the Fourier transform of the source spectrum (the next section shows why). That is Fourier-transform spectroscopy: a maximum path difference of 1 cm resolves about 1 cm⁻¹, or 30 GHz, and the same principle underlies optical coherence tomography and the swept-source and Fourier-domain instruments in the Optical sensing tree.</p>

<h2>The Mach–Zehnder interferometer</h2>
<p>The Mach–Zehnder interferometer (MZI) splits the light at one coupler and recombines it at a second, so the two arms are separate and each can be modified independently. With lossless 50/50 couplers, energy conservation forces the two outputs to be complementary:</p>
$$P_1=P_\text{in}\cos^2\!\left(\frac{\Delta\phi}{2}\right),\qquad P_2=P_\text{in}\sin^2\!\left(\frac{\Delta\phi}{2}\right),\qquad \Delta\phi=\frac{2\pi}{\lambda}\left(n_1L_1-n_2L_2\right).$$
<p>Complementarity is a consequence of the coupler's matrix being unitary, which in turn requires the 90° phase between the cross and bar outputs of a symmetric coupler. Changing either the index or the length of one arm moves power between the ports. With equal arms the response is nearly wavelength-independent, which suits modulators and switches. With a length difference \(\Delta L\) the response is periodic in frequency with</p>
$$\text{FSR}=\frac{c}{n_g\,\Delta L},$$
<p>using the group index, because the free spectral range is a derivative of phase with respect to frequency. A 25 GHz delay-line interferometer needs \(\Delta L=c/(n_g\cdot25\text{ GHz})\): 8.2 mm in fibre (\(n_g=1.47\)) or 2.9 mm in a silicon waveguide (\(n_g=4.2\)). The Interferometers and resonators chapter builds modulators and filters from this structure; the physics question left for here is what happens when \(n_g\Delta L\) becomes long compared with the light's coherence length, which is the subject of the temporal-coherence section.</p>

<h2>The Fabry–Pérot interferometer</h2>
<p>Two parallel mirrors with amplitude reflectivity \(r\) (power reflectance \(R=r^2\)) a distance \(L\) apart form a cavity. Light inside bounces back and forth; each round trip adds a phase \(\delta=4\pi nL\cos\theta/\lambda\) and multiplies the amplitude by \(R\). Summing the transmitted partial waves is a geometric series:</p>
$$E_t=E_0\,(1-R)\sum_{m=0}^\infty R^m e^{im\delta}=\frac{E_0(1-R)}{1-Re^{i\delta}},\qquad T=\frac{1}{1+F\sin^2(\delta/2)},\qquad F=\frac{4R}{(1-R)^2}.$$
<p>This Airy function reaches \(T=1\) whenever \(\delta=2\pi m\), however high the mirror reflectance: at resonance the waves leaking back through the input mirror cancel the direct reflection exactly. Off resonance the transmission falls to \(1/(1+F)\). Three quantities describe the comb of resonances.</p>
<ul>
<li><b>Free spectral range</b>, the resonance spacing: \(\text{FSR}=c/(2n_gL)\) in frequency, or \(\lambda^2/(2n_gL)\) in wavelength.</li>
<li><b>Finesse</b>, the ratio of spacing to width: \(\mathcal{F}=\text{FSR}/\delta\nu=\pi\sqrt{R}/(1-R)\). For high reflectance, \(\mathcal{F}\approx\pi/(1-R)\), and \(\mathcal{F}/2\pi\) is roughly the number of round trips before a photon escapes.</li>
<li><b>Quality factor and photon lifetime</b>: \(Q=\nu/\delta\nu\) and \(\tau_p=1/(2\pi\,\delta\nu)\).</li>
</ul>
<p>Internal loss acts like an extra reduction in \(R\): it broadens the resonances and, unlike mirror transmission, also lowers the peak. A ring resonator is a travelling-wave version of the same cavity, with the FSR set by the round-trip length \(L_\text{ring}\) rather than \(2L\).</p>

<figure>
<svg viewBox="0 0 720 230">
  <line x1="60" y1="190" x2="700" y2="190" stroke="var(--line)"/>
  <line x1="60" y1="40" x2="60" y2="190" stroke="var(--line)"/>
  <text x="18" y="54" class="m" font-size="12">T = 1</text>
  <path d="M60,151 L76,150 L92,148 L108,144 L124,138 L140,129 L156,116 L172,99 L188,78 L204,58 L220,50 L236,58 L252,78 L268,99 L284,116 L300,129 L316,138 L332,144 L348,148 L364,150 L380,151 L396,150 L412,148 L428,144 L444,138 L460,129 L476,116 L492,99 L508,78 L524,58 L540,50 L556,58 L572,78 L588,99 L604,116 L620,129 L636,138 L652,144 L668,148 L684,150 L700,151" fill="none" stroke="#f5a524" stroke-width="2"/>
  <path d="M60,190 L108,190 L112,189 L164,189 L168,188 L176,188 L180,187 L184,187 L188,186 L192,185 L196,183 L200,180 L204,176 L208,167 L212,146 L216,100 L220,50 L224,100 L228,146 L232,167 L236,176 L240,180 L244,183 L248,185 L252,186 L256,187 L260,187 L264,188 L272,188 L276,189 L328,189 L332,190 L428,190 L432,189 L484,189 L488,188 L496,188 L500,187 L504,187 L508,186 L512,185 L516,183 L520,180 L524,176 L528,167 L532,146 L536,100 L540,50 L544,100 L548,146 L552,167 L556,176 L560,180 L564,183 L568,185 L572,186 L576,187 L580,187 L584,188 L592,188 L596,189 L648,189 L652,190 L700,190" fill="none" stroke="#76b900" stroke-width="2"/>
  <line x1="220" y1="30" x2="540" y2="30" stroke="#9b7bff"/>
  <text x="350" y="24" font-size="12">FSR = c/2n_gL</text>
  <text x="560" y="70" font-size="12" fill="#76b900">R = 0.9, 𝓕 ≈ 30</text>
  <text x="560" y="130" font-size="12" fill="#f5a524">R = 0.31, 𝓕 ≈ 2.5</text>
  <text x="300" y="214" class="m" font-size="12">round-trip phase δ (two orders shown)</text>
</svg>
<figcaption>Fabry–Pérot transmission for a bare silicon facet pair (R = 0.31) and a moderate mirror pair (R = 0.9). Peaks always reach T = 1 in a lossless cavity; reflectance sets only their width and the floor between them.</figcaption>
</figure>

<details class="worked"><summary>Worked problem: an etalon, a chip and a laser</summary>
<p>(a) An air-spaced etalon has \(L=15\) mm and mirrors with \(R=0.97\). Find FSR, finesse, linewidth, Q and photon lifetime at 1550 nm. (b) What ripple does the bare 5 mm silicon chip of the opening question show? (c) What is the longitudinal-mode spacing of a 300 µm InP Fabry–Pérot laser with \(n_g=3.7\)?</p>
<p>(a) \(\text{FSR}=3\times10^8/(2\times0.015)=10\) GHz. \(\mathcal{F}=\pi\sqrt{0.97}/0.03=103\), so \(\delta\nu=97\) MHz. At 193.4 THz, \(Q=2.0\times10^6\) and \(\tau_p=1/(2\pi\times97\text{ MHz})=1.6\) ns.</p>
<p>(b) With \(R=0.31\), \(F=4(0.31)/(0.69)^2=2.6\), so a lossless chip swings between \(T=1\) and \(1/3.6=0.28\): 5.6 dB. Propagation loss and imperfect facets reduce the swing in practice, but several dB is typical. The period is \(\lambda^2/(2n_gL)=0.057\) nm.</p>
<p>(c) \(\lambda^2/(2n_gL)=(1.55\ \mu\text{m})^2/(2\times3.7\times300\ \mu\text{m})=1.08\) nm, or 135 GHz. The gain spectrum spans tens of nanometres, so a cleaved-facet laser oscillates on many of these modes at once. Single-frequency lasers add a grating (DFB, DBR) or an external filter to select one, as the Light sources chapter describes.</p>
</details>

<h2>Temporal coherence and linewidth</h2>
<p>No real source is monochromatic. Its phase wanders, randomly, on a time scale called the <b>coherence time</b> \(\tau_c\). In an interferometer with delay \(\tau\) between the arms, the two beams are copies of the same field at different times. If \(\tau\ll\tau_c\) their phase difference is fixed and the fringes are sharp; if \(\tau\gg\tau_c\) the phase difference wanders over the detector's integration time and the cross term averages to zero. Formally, the fringe visibility follows the normalized autocorrelation of the field, \(\gamma(\tau)=\langle E^*(t)E(t+\tau)\rangle/\langle|E|^2\rangle\), and by the Wiener–Khinchin theorem \(\gamma(\tau)\) is the Fourier transform of the normalized power spectrum. A wide spectrum means a short autocorrelation, exactly as a short pulse has a wide spectrum (the Fourier analysis and bandwidth chapter).</p>
<p>Single-frequency lasers have a Lorentzian line of full width \(\Delta\nu\), produced by the random phase kicks of spontaneous emission. Then \(|\gamma(\tau)|=e^{-\pi\Delta\nu|\tau|}\), and the coherence length, the path difference at which visibility falls to \(1/e\), is</p>
$$\tau_c=\frac{1}{\pi\Delta\nu},\qquad L_c=c\,\tau_c=\frac{c}{\pi\,\Delta\nu}\quad(\text{in vacuum; divide by }n_g\text{ in a medium}).$$
<p>For a broadband source the useful estimate is \(L_c\approx\lambda^2/\Delta\lambda\), using \(\Delta\nu=c\,\Delta\lambda/\lambda^2\). The prefactor depends on the lineshape and on which definition of coherence length is in use, and ranges from about 0.3 to 1, so quote coherence lengths to a factor of two unless the definition is stated.</p>
<table>
<tr><th>Source</th><th class="r">Linewidth</th><th class="r">Coherence length</th></tr>
<tr><td>Filtered daylight, 400–700 nm</td><td class="r">300 nm</td><td class="r">≈1 µm</td></tr>
<tr><td>LED, 850 nm</td><td class="r">40 nm</td><td class="r">≈20 µm</td></tr>
<tr><td>SLED, 1310 nm</td><td class="r">40 nm</td><td class="r">≈40 µm</td></tr>
<tr><td>Multimode Fabry–Pérot laser</td><td class="r">2–5 nm envelope</td><td class="r">≈0.5 mm, with revivals</td></tr>
<tr><td>DFB laser, 1550 nm</td><td class="r">0.1–2 MHz</td><td class="r">50 m – 1 km</td></tr>
<tr><td>External-cavity laser</td><td class="r">1–100 kHz</td><td class="r">1–100 km</td></tr>
<tr><td>Cavity-stabilized laser</td><td class="r">≈1 Hz</td><td class="r">≈10⁵ km</td></tr>
</table>
<p>The multimode laser's coherence returns at path differences equal to multiples of the cavity round trip \(2n_gL\), because its modes are phase-related at that delay. Note the conversion at 1550 nm: 1 MHz is 8 fm in wavelength, far below the resolution of any grating spectrometer (about 10–20 pm). Laser linewidths are measured interferometrically, by delayed self-heterodyne or by beating against a reference laser, as described in the Optical power and spectrum measurement chapter.</p>
<p>Linewidth sets hard limits in systems. A coherent receiver must track the laser's phase noise, so higher-order formats need narrower lasers (sub-100 kHz for the densest constellations). FMCW lidar loses fringe contrast for targets beyond roughly half the coherence length. Distributed acoustic sensing compares light scattered from points kilometres apart and needs kilohertz linewidths. Conversely, short coherence is sometimes the goal: optical coherence tomography uses SLEDs or swept sources so that only reflections within about \(L_c/2\) of the reference path interfere, which sets its depth resolution of a few micrometres.</p>

<details class="worked"><summary>Worked problem: why the SLED hides the chip ripple</summary>
<p>For the 5 mm chip with \(n_g=4.2\), the light that has made one extra round trip is delayed by an optical path \(2n_gL=42\) mm. A DFB laser of 1 MHz has \(L_c=c/(\pi\times10^6)=95\) m, a thousand times longer, so the multiply reflected waves add coherently and the Airy ripple appears in full. A 40 nm SLED at 1310 nm has \(L_c\approx40\) µm, a thousand times shorter, so they add in power. The incoherent sum of the multiple reflections gives a constant</p>
$$T_\text{incoh}=\frac{(1-R)^2}{1-R^2}=\frac{0.69^2}{1-0.31^2}=0.53,$$
<p>which is the average of the coherent ripple over one period. Both measurements are correct; they answer different questions. For narrow-linewidth systems, the laser-measured ripple is the one that matters.</p>
</details>

<h2>Spatial coherence</h2>
<p>Temporal coherence compares a field with itself at another time. <b>Spatial coherence</b> compares the field at two points across the beam at the same time, which is what Young's double-slit experiment tests: fringes appear only if the two slits sample fields with a fixed phase relation. An extended incoherent source of angular size \(\theta_s\), seen from the slits, produces fringes only if the slit separation is below the <b>coherence width</b></p>
$$d_c\approx\frac{\lambda}{\theta_s}.$$
<p>The physical picture: each point of the source makes its own fringe pattern, shifted by an amount proportional to that point's angle. When the shifts span a full fringe the patterns wash out. The exact statement, the van Cittert–Zernike theorem, says the degree of spatial coherence is the Fourier transform of the source's intensity distribution, the spatial counterpart of Wiener–Khinchin.</p>
<p>The Sun subtends 9.3 mrad, so sunlight at 550 nm is coherent over about 60 µm. A star is far smaller in angle: in 1920 Michelson and Pease mounted mirrors on a beam above the Mount Wilson telescope and found the fringes from Betelgeuse vanished at a separation of about 3 m, giving the first measurement of a stellar diameter, about 0.047 arcseconds. A single-mode laser or the output of a single-mode fibre is spatially coherent across its entire beam.</p>
<p>The link to the Rays, beams and imaging chapter is direct. A beam of étendue \(G\) (area times solid angle) contains about \(G/\lambda^2\) spatially coherent patches, or spatial modes. A single-mode fibre accepts one mode, which is why only spatially coherent light couples efficiently into it, and why an LED with millions of modes cannot. In a multimode fibre, many modes with random relative phases interfere at the output to form <b>speckle</b>, a granular pattern that shifts whenever the fibre moves. Spatial and temporal coherence are independent: a white-light point source is spatially coherent but temporally incoherent, and a multimode laser beam can be the reverse.</p>

<h2>Thin films</h2>
<p>A transparent film of index \(n_f\) and thickness \(d\) on a substrate reflects light from both surfaces. The second reflection travels an extra optical path \(2n_fd\cos\theta_f\), and each reflection adds a phase of 0 or \(\pi\) depending on whether the index rises or falls across that interface. For a low-index film on a higher-index substrate (oxide on silicon), both reflections pick up \(\pi\), and at normal incidence the reflections add constructively when</p>
$$2n_fd=m\lambda,\qquad\text{fringe spacing in wavenumber: }\ \Delta\!\left(\frac{1}{\lambda}\right)=\frac{1}{2n_fd}.$$
<p>Thin films show colour in white light only because the film is thinner than daylight's coherence length of about 1 µm: a soap bubble or a 300 nm oxide on a wafer shows vivid colours, while a 3 mm window pane, with a round-trip path a thousand times the coherence length, shows none. A laser, with a coherence length of metres, makes even the window pane interfere, which is why uncoated windows and cover glasses in laser systems produce fringes and etalon ripple.</p>

<details class="worked"><summary>Worked problem: measuring an oxide thickness</summary>
<p>A reflectometer illuminates thermal oxide (\(n=1.46\)) on silicon and records reflectance from 400 to 800 nm. It counts 3.7 fringes. What is the thickness?</p>
<p>The wavenumber span is \(1/0.4-1/0.8=1.25\ \mu\text{m}^{-1}\). Each fringe spans \(1/(2n_fd)\), so \(2n_fd=3.7/1.25=2.96\) µm and \(d=1.01\) µm. Fitting the full spectrum rather than counting fringes (and including the dispersion of oxide and silicon) gives thickness to about a nanometre, which is how fabs check the buried oxide and cladding layers of silicon photonics wafers between process steps.</p>
</details>

<p>Coatings engineer the same interference. The quarter-wave anti-reflection layer of the Electromagnetic waves and polarization chapter makes the two reflections cancel. Alternate quarter-wave layers of high and low index and every interface reflection returns in phase, building a <b>Bragg mirror</b>. For \(N\) high–low pairs on a substrate of index \(n_s\), illuminated from index \(n_0\),</p>
$$R=\left(\frac{n_0\,n_L^{2N}-n_s\,n_H^{2N}}{n_0\,n_L^{2N}+n_s\,n_H^{2N}}\right)^2,\qquad \frac{\Delta\lambda}{\lambda}=\frac{4}{\pi}\arcsin\!\left(\frac{n_H-n_L}{n_H+n_L}\right).$$
<table>
<tr><th>Stack</th><th class="r">Pairs</th><th class="r">R</th><th class="r">Stop band at 1550 nm</th></tr>
<tr><td>Si / SiO₂ on silica, in air</td><td class="r">3</td><td class="r">98.6%</td><td class="r">≈840 nm</td></tr>
<tr><td>Ta₂O₅ / SiO₂ (n 2.1 / 1.44)</td><td class="r">15</td><td class="r">&gt;99.9%</td><td class="r">≈370 nm</td></tr>
<tr><td>GaAs / AlGaAs (Δn ≈ 0.5), VCSEL mirror</td><td class="r">20–35</td><td class="r">99.5–99.9%</td><td class="r">≈100 nm at 850 nm</td></tr>
</table>
<p>A large index contrast gives high reflectance with few layers and a wide stop band; a small contrast needs many layers and gives a narrow one. Dielectric thin-film filters with hundreds of layers made the first dense WDM multiplexers, and the waveguide versions (distributed Bragg reflectors and DFB gratings) are the wavelength selectors in single-frequency lasers.</p>

<div class="box num"><b>Numbers to remember</b>Visibility \(2\sqrt{I_1I_2}/(I_1+I_2)\); −20 dB coherent crosstalk gives 1.7 dB peak-to-peak. Fabry–Pérot: \(\text{FSR}=c/2n_gL\), \(\mathcal{F}=\pi\sqrt R/(1-R)\), \(\delta\nu=\text{FSR}/\mathcal{F}\). Coherence length \(c/\pi\Delta\nu\) (laser) or about \(\lambda^2/\Delta\lambda\) (broadband): 1 MHz DFB about 100 m, SLED about 40 µm, daylight about 1 µm. Spatial coherence width \(\lambda/\theta_s\), about 60 µm for sunlight. 1 MHz at 1550 nm = 8 fm.</div>

<div class="box key"><b>Key idea</b>Interference converts phase into power, but only for light that is coherent with itself over the path difference involved (temporal coherence) and across the region sampled (spatial coherence). Coherence is the Fourier transform of the spectrum in time and of the source shape in space, so linewidth and étendue decide whether an interferometer, cavity or stray reflection shows fringes.</div>
`,
  quiz: [
    { q: "A solid glass etalon (n = n_g = 1.5) is 2 mm thick. What is its free spectral range?", o: ["100 GHz", "25 GHz", "50 GHz", "75 GHz"], a: 2, why: "FSR = c/(2 n_g L) = 3×10⁸ / (2 × 1.5 × 0.002) = 50 GHz." },
    { q: "A DFB laser has a Lorentzian linewidth of 2 MHz. What is its coherence length in vacuum?", o: ["About 4.8 cm", "About 48 m", "About 4.8 km", "About 0.48 m"], a: 1, why: "L_c = c/(πΔν) = 3×10⁸ / (π × 2×10⁶) ≈ 48 m." },
    { q: "A Fabry–Pérot cavity has two mirrors with R = 0.95 and an FSR of 100 GHz. What is the resonance linewidth?", o: ["160 MHz", "5 GHz", "16 GHz", "1.6 GHz"], a: 3, why: "Finesse = π√0.95/0.05 ≈ 61, so δν = 100 GHz / 61 ≈ 1.6 GHz. Using 1/(1 − R) = 20 without the factor π gives the 5 GHz trap." },
    { q: "Two fully coherent beams with an intensity ratio of 9:1 interfere. What is the fringe visibility?", o: ["0.6", "0.9", "0.1", "0.3"], a: 0, why: "V = 2√(I₁I₂)/(I₁ + I₂) = 2 × 3 / 10 = 0.6. The weak beam's field, not its power, sets the contrast." },
    { q: "A soap film shows colours in daylight, but a 3 mm window pane does not. Why?", o: ["The window's index is too close to air", "The pane's round-trip path is far longer than the coherence length of daylight (about 1 µm), so its reflections add in power", "Glass absorbs the reflected colours", "The soap film is birefringent"], a: 1, why: "Daylight's broad spectrum gives a coherence length near 1 µm. A film thinner than that produces fringes in wavelength; a millimetre pane does not, though a laser would make it interfere." },
  ],
});

MODULES.push({
  id: "opt-matter",
  group: "Optics and photonics fundamentals",
  title: "Light–matter interaction",
  minutes: 50,
  summary: "The refractive index, the absorption edge and optical gain all come from how bound and free charges respond to an oscillating field. This chapter builds the Lorentz oscillator, derives dispersion and absorption from it, links them with Kramers–Kronig, and then treats emission and gain with two-level systems and Einstein coefficients.",
  objectives: [
    "Derive the complex refractive index from the Lorentz oscillator and explain normal dispersion, anomalous dispersion and the Sellmeier equation",
    "Convert between absorption coefficient, extinction coefficient and dB/cm, and predict which semiconductors absorb at 850, 1310 and 1550 nm",
    "Use the Kramers–Kronig relations qualitatively to predict the index change that accompanies an absorption change",
    "Derive the Einstein relations and explain why thermal sources emit almost no stimulated emission",
    "Compute gain from cross-section and population inversion, and explain why a two-level system cannot be inverted by optical pumping",
  ],
  body: String.raw`
<h2>The question</h2>
<p>Silicon is opaque to 850 nm light, so a silicon photodiode detects it, yet transparent at 1310 and 1550 nm, so silicon carries those wavelengths in waveguides. Fused silica has an index of 1.444 at 1550 nm and 1.453 at 850 nm. Erbium ions in a few metres of fibre amplify a 1550 nm signal by 30 dB. An injected current changes silicon's index by \(10^{-3}\) and its loss at the same time. Each of these is a statement about how electrons, bound or free, respond to an optical field. A single model, a charge on a spring, explains the index and its dispersion; a second, an atom with two energy levels, explains emission and gain.</p>

<h2>The Lorentz oscillator</h2>
<p>Model a bound electron as a charge \(-e\) of mass \(m\) on a spring of resonant frequency \(\omega_0\), with damping rate \(\gamma\), driven by the field \(E\,e^{-i\omega t}\):</p>
$$m\left(\ddot x+\gamma\dot x+\omega_0^2x\right)=-eE\,e^{-i\omega t}\quad\Rightarrow\quad x=\frac{-eE/m}{\omega_0^2-\omega^2-i\gamma\omega}.$$
<p>\(N\) such oscillators per unit volume give a polarization \(P=-Nex=\varepsilon_0\chi E\), with susceptibility</p>
$$\chi(\omega)=\frac{\omega_p^2}{\omega_0^2-\omega^2-i\gamma\omega},\qquad \omega_p^2=\frac{Ne^2}{\varepsilon_0m}.$$
<p>The relative permittivity is \(1+\chi\), and its square root is the <b>complex refractive index</b> \(\tilde n=n+i\kappa\). A plane wave \(e^{i(\tilde n\omega z/c-\omega t)}\) decays in amplitude as \(e^{-\kappa\omega z/c}\), so the intensity falls as \(e^{-\alpha z}\) with</p>
$$\alpha=\frac{2\omega\kappa}{c}=\frac{4\pi\kappa}{\lambda},\qquad \text{loss in dB/cm}=4.34\,\alpha\ [\text{cm}^{-1}].$$
<p>The real part of \(\chi\) shapes the index and the imaginary part the absorption. Far below resonance the electron follows the field in phase and adds to the polarization, so \(n>1\). Near resonance the response is large and the phase lag produces absorption, a Lorentzian of width \(\gamma\). Above resonance the electron moves out of phase with the field and the index dips below the background. Real materials have several resonances: electronic ones in the ultraviolet and lattice (phonon) ones in the infrared, with a transparency window between them.</p>

<figure>
<svg viewBox="0 0 720 230">
  <line x1="60" y1="120" x2="700" y2="120" stroke="var(--line)"/>
  <line x1="380" y1="10" x2="380" y2="200" stroke="var(--muted)" stroke-dasharray="4 4"/>
  <path d="M60,109 L92,109 L100,108 L124,108 L132,107 L156,107 L164,106 L172,106 L180,105 L188,105 L196,104 L204,104 L212,103 L220,103 L228,102 L236,101 L244,100 L252,99 L260,98 L268,97 L276,95 L284,94 L292,92 L300,89 L308,87 L316,84 L324,80 L332,76 L340,71 L348,65 L356,62 L364,64 L372,82 L380,120 L388,156 L396,172 L404,174 L412,170 L420,164 L428,159 L436,155 L444,151 L452,148 L460,146 L468,144 L476,142 L484,140 L492,139 L500,137 L508,136 L516,135 L524,134 L532,133 L540,133 L548,132 L556,131 L564,131 L572,130 L588,130 L596,129 L604,129 L612,128 L628,128 L636,127 L668,127 L676,126 L700,126" fill="none" stroke="#76b900" stroke-width="2"/>
  <path d="M60,120 L84,120 L92,119 L196,119 L204,118 L236,118 L244,117 L260,117 L268,116 L276,115 L284,115 L292,114 L300,113 L308,111 L316,109 L324,106 L332,101 L340,95 L348,85 L356,69 L364,47 L372,20 L380,8 L388,23 L396,49 L404,71 L412,86 L420,96 L428,102 L436,106 L444,109 L452,111 L460,113 L468,114 L476,115 L484,116 L492,116 L500,117 L516,117 L524,118 L556,118 L564,119 L684,119 L692,120 L700,120" fill="none" stroke="#f5a524" stroke-width="2"/>
  <text x="386" y="20" font-size="12">ω₀</text>
  <text x="120" y="96" font-size="12" fill="#76b900">n − n_bg: rises toward resonance</text>
  <text x="430" y="40" font-size="12" fill="#f5a524">κ: absorption line, width γ</text>
  <text x="300" y="196" font-size="12" fill="#76b900">anomalous dispersion across the line</text>
  <text x="560" y="220" class="m" font-size="12">frequency ω →</text>
</svg>
<figcaption>Real and imaginary parts of the index near one Lorentz resonance. Below resonance the index rises with frequency (normal dispersion); across the absorption line it falls (anomalous dispersion).</figcaption>
</figure>

<h2>Dispersion and the Sellmeier equation</h2>
<p>In a transparency window, \(\gamma\) is negligible and each resonance \(j\) contributes a real term. Writing frequencies as wavelengths turns the sum into the <b>Sellmeier equation</b>:</p>
$$n^2(\lambda)=1+\sum_j\frac{B_j\,\lambda^2}{\lambda^2-\lambda_j^2}.$$
<p>For fused silica the standard fit uses two ultraviolet terms (\(\lambda_j=0.068\) and 0.116 µm) and one infrared term (9.9 µm), with \(B_j=0.696,\ 0.408,\ 0.897\). The ultraviolet resonances push \(n\) up as the wavelength shortens, and the infrared one pulls \(n\) down as the wavelength lengthens. The result is <b>normal dispersion</b>, \(dn/d\lambda<0\), throughout the window, and so a group index \(n_g=n-\lambda\,dn/d\lambda\) above the phase index (the Electromagnetic waves and polarization chapter):</p>
<table>
<tr><th>Wavelength</th><th class="r">n (silica)</th><th class="r">n_g (silica)</th><th class="r">Material D (ps/nm·km)</th></tr>
<tr><td>850 nm</td><td class="r">1.4525</td><td class="r">1.4657</td><td class="r">−84</td></tr>
<tr><td>1310 nm</td><td class="r">1.4468</td><td class="r">1.4616</td><td class="r">−4</td></tr>
<tr><td>1550 nm</td><td class="r">1.4440</td><td class="r">1.4626</td><td class="r">+22</td></tr>
</table>
<p>The group index passes through a minimum near 1.27 µm, where the curvature contributions of the ultraviolet and infrared resonances cancel: that is the zero of material dispersion. Standard fibre adds waveguide dispersion, which moves the zero to about 1310 nm and reduces the value at 1550 nm to 17 ps/(nm·km), the number used in the Fibre optics and link budgets chapter. The sign convention for \(D\) here is the fibre one, negative where shorter wavelengths travel faster.</p>
<p>Two limits of the oscillator matter later. For free carriers there is no restoring force, \(\omega_0=0\), and the model becomes the Drude model, which gives a negative index change proportional to carrier density and to \(\lambda^2\); the Electro-optic and nonlinear effects chapter uses this to explain silicon's plasma-dispersion modulators. For metals the plasma frequency lies in the ultraviolet, \(\varepsilon\) is negative at optical frequencies, and light reflects, which is why metal electrodes must be kept a micrometre or more away from a waveguide mode.</p>

<h2>Absorption in semiconductors</h2>
<p>In a semiconductor, the relevant resonance is a continuum: a photon is absorbed if its energy exceeds the bandgap, lifting an electron from the valence band to the conduction band (the Bands, carriers and doping chapter). Photon energy in electronvolts is \(1.240/\lambda[\mu\text{m}]\): 1.46 eV at 850 nm, 0.95 eV at 1310 nm and 0.80 eV at 1550 nm.</p>
<table>
<tr><th>Material</th><th class="r">Gap (eV)</th><th class="r">α at 850 nm</th><th class="r">α at 1310 nm</th><th class="r">α at 1550 nm</th></tr>
<tr><td>Silicon (indirect)</td><td class="r">1.12</td><td class="r">≈500 cm⁻¹</td><td class="r">≈0</td><td class="r">≈0</td></tr>
<tr><td>Germanium (direct gap 0.80)</td><td class="r">0.66</td><td class="r">≈5×10⁴ cm⁻¹</td><td class="r">≈7×10³ cm⁻¹</td><td class="r">≈5×10² cm⁻¹ bulk; 10³–4×10³ strained Ge-on-Si</td></tr>
<tr><td>In₀.₅₃Ga₀.₄₇As (direct)</td><td class="r">0.75</td><td class="r">≈2×10⁴ cm⁻¹</td><td class="r">≈1×10⁴ cm⁻¹</td><td class="r">≈7×10³ cm⁻¹</td></tr>
</table>
<p>Silicon's indirect gap means absorption near the edge needs a phonon to supply momentum, so it is weak: at 850 nm the absorption length \(1/\alpha\) is about 20 µm, which is why silicon photodiodes for 850 nm are thick or slow. Direct-gap materials absorb strongly just above the gap, a few micrometres absorbing most of the light. Germanium sits at the edge of its direct gap at 1550 nm, so its response falls off there; the tensile strain that arises when germanium is grown on silicon shrinks the gap slightly and extends useful absorption toward 1600 nm. The Photodetectors and fibre coupling chapter builds detectors from these numbers.</p>

<h2>Kramers–Kronig: absorption and index are linked</h2>
<p>The oscillator's response cannot precede the field that drives it. That causality, and nothing else, forces the real and imaginary parts of \(\chi(\omega)\) to be Hilbert transforms of each other. In terms of index and absorption coefficient,</p>
$$n(\omega)-1=\frac{c}{\pi}\,\mathcal{P}\!\!\int_0^\infty\frac{\alpha(\omega')}{\omega'^2-\omega^2}\,d\omega'.$$
<p>The formula reads intuitively. An absorption band at frequency \(\omega'\) above the operating frequency contributes positively to the index (the denominator is positive); a band below contributes negatively. The transparency of silica at 1550 nm with \(n=1.444\) is the long-range effect of its strong ultraviolet absorption. Three consequences follow:</p>
<ul>
<li><b>No index without absorption somewhere.</b> A material with \(n\neq1\) must absorb at some frequency. A transparent window is always bounded by absorption.</li>
<li><b>Change the absorption and the index changes too.</b> Moving an absorption edge (with an electric field, carriers or temperature) changes the index at nearby wavelengths, with a sign set by whether the absorption grows above or below the operating frequency. Soref and Bennett obtained silicon's free-carrier index change exactly this way, by integrating measured absorption changes.</li>
<li><b>Gain is negative absorption.</b> Pumping a laser medium changes its gain spectrum, so the index changes as well. In semiconductor lasers that coupling is the linewidth enhancement factor, \(\alpha_H\approx2\text{–}5\), which broadens the linewidth by \(1+\alpha_H^2\) and chirps directly modulated lasers.</li>
</ul>

<details class="worked"><summary>Worked problem: how much index does a resonance buy?</summary>
<p>A Lorentzian absorption line peaks at \(\alpha_\text{max}=2000\) cm⁻¹ at 1550 nm. Roughly how large is the index excursion it produces nearby?</p>
<p>For a weak Lorentzian, the real part of \(\chi\) peaks at half the imaginary part's peak, one half-width away from line centre, so \(\Delta n_\text{max}=\kappa_\text{max}/2\). With \(\kappa=\alpha\lambda/4\pi\), \(\Delta n_\text{max}=\alpha_\text{max}\lambda/8\pi=2\times10^5\times1.55\times10^{-6}/25.1=0.012\). The index change is large, but it sits next to strong absorption. Electro-absorption and electro-refraction near a band edge face this trade constantly: the closer to the edge, the larger the index change per volt, and the larger the loss.</p>
</details>

<h2>Two-level systems and Einstein coefficients</h2>
<p>The oscillator explains passive response but not emission. For that, model the medium as atoms with a lower level 1 and an upper level 2, separated by \(h\nu\), with populations \(N_1\) and \(N_2\) and degeneracies \(g_1,g_2\). Einstein identified three processes:</p>
<ul>
<li><b>Absorption</b>, rate \(B_{12}\rho(\nu)N_1\), where \(\rho(\nu)\) is the radiation energy density per unit frequency.</li>
<li><b>Stimulated emission</b>, rate \(B_{21}\rho(\nu)N_2\). The emitted photon joins the stimulating field's mode, with the same frequency, direction, polarization and phase. This is the amplification in every laser and amplifier.</li>
<li><b>Spontaneous emission</b>, rate \(A_{21}N_2\), independent of the field, into any mode. Its lifetime is \(\tau_\text{sp}=1/A_{21}\).</li>
</ul>
<p>In thermal equilibrium the rates balance, the populations follow Boltzmann, \(N_2/N_1=(g_2/g_1)e^{-h\nu/kT}\), and \(\rho\) must equal Planck's blackbody spectrum in a medium of index \(n\), \(\rho=\frac{8\pi h\nu^3n^3}{c^3}\big/\left(e^{h\nu/kT}-1\right)\). Requiring this for every temperature gives the <b>Einstein relations</b></p>
$$g_1B_{12}=g_2B_{21},\qquad \frac{A_{21}}{B_{21}}=\frac{8\pi h\nu^3n^3}{c^3}.$$
<p>These are properties of the atom, not of equilibrium, so they hold for lasers too. They say three things. Absorption and stimulated emission are the same process run in opposite directions, so a medium amplifies only when the upper level is more populated (per degenerate state) than the lower. The ratio of stimulated to spontaneous emission in thermal light is \(1/(e^{h\nu/kT}-1)\): at 1550 nm and 300 K, \(h\nu/kT=31\) and the ratio is \(4\times10^{-14}\), and even at the Sun's 5800 K it is only 0.25. Thermal sources emit almost entirely spontaneously, which is why lasers need a non-equilibrium population. And the \(\nu^3\) factor makes spontaneous emission ever more dominant at short wavelengths, one reason ultraviolet and X-ray lasers are hard.</p>

<h2>Gain and population inversion</h2>
<p>A beam of intensity \(I\) at frequency \(\nu\) passing through the medium gains from stimulated emission and loses to absorption. Writing the rates per photon with a <b>cross-section</b> \(\sigma(\nu)\),</p>
$$\frac{dI}{dz}=g\,I,\qquad g(\nu)=\sigma(\nu)\left(N_2-\frac{g_2}{g_1}N_1\right),\qquad \sigma(\nu)=\frac{\lambda^2}{8\pi n^2}\,A_{21}\,\hat g(\nu),$$
<p>where \(\hat g(\nu)\) is the normalized lineshape (its peak is roughly \(1/\Delta\nu\)). Gain requires <b>population inversion</b>, \(N_2>(g_2/g_1)N_1\); at equality the medium is transparent. A long spontaneous lifetime means a small cross-section, but it also means the excited state stores energy for longer, so modest pump power maintains the inversion.</p>
<p>Two levels alone cannot be inverted by optical pumping. The pump drives absorption and stimulated emission at equal rates per atom, so as the pump grows \(N_2\) approaches \(N_1\) and stops: the transition saturates to transparency. Practical gain media use a third or fourth level. Erbium in silica is pumped at 980 nm into a higher level that relaxes in microseconds to the 1530–1565 nm upper level, or pumped directly at 1480 nm into the top of that band. Semiconductors are inverted electrically: injected electrons and holes fill the band edges, and gain appears at photon energies between the bandgap and the separation of the electron and hole quasi-Fermi levels (the Bernard–Duraffourg condition), typically once the carrier density exceeds a transparency density of \(1\text{–}2\times10^{18}\) cm⁻³ in InGaAsP.</p>
<table>
<tr><th>Medium</th><th class="r">λ</th><th class="r">τ_sp</th><th class="r">Peak σ (cm²)</th><th>Pumping</th></tr>
<tr><td>Er³⁺ in silica</td><td class="r">1530–1565 nm</td><td class="r">≈10 ms</td><td class="r">≈5×10⁻²¹</td><td>Optical, 980 or 1480 nm</td></tr>
<tr><td>Nd³⁺ in YAG</td><td class="r">1064 nm</td><td class="r">230 µs</td><td class="r">≈3×10⁻¹⁹</td><td>Optical, 808 nm</td></tr>
<tr><td>InGaAsP quantum wells</td><td class="r">1.3–1.6 µm</td><td class="r">≈1 ns</td><td class="r">(≈10³ cm⁻¹ material gain)</td><td>Current injection</td></tr>
<tr><td>Silicon (indirect)</td><td class="r">1.1 µm</td><td class="r">≈ms radiative</td><td class="r">negligible</td><td>Non-radiative recombination wins</td></tr>
</table>

<details class="worked"><summary>Worked problem: erbium gain and saturation</summary>
<p>Estimate the erbium emission cross-section from \(\tau_\text{sp}=10\) ms and a linewidth of about 4 THz, then the gain of a fibre with \(N=10^{25}\) m⁻³ ions at 70% inversion, and the saturation power in a 30 µm² mode.</p>
<p>Cross-section: with \(\hat g\approx1/\Delta\nu=2.5\times10^{-13}\) s, \(n=1.45\) and \(\lambda=1.53\) µm, \(\sigma=\frac{(1.53\times10^{-6})^2}{8\pi(1.45)^2}\times100\times2.5\times10^{-13}\approx1\times10^{-24}\) m², or \(10^{-20}\) cm², within a factor of two of the measured \(5\times10^{-21}\) cm².</p>
<p>Gain: at 1530 nm erbium's absorption and emission cross-sections are nearly equal, so \(g=\sigma(N_2-N_1)=5\times10^{-25}\times10^{25}\times(0.7-0.3)=2\) m⁻¹, or 8.7 dB/m. Three metres give 26 dB, about what an EDFA delivers.</p>
<p>Saturation: the gain halves when the signal's stimulated emission rate matches the spontaneous decay, at \(I_\text{sat}=h\nu/(\sigma\tau)=1.3\times10^{-19}/(5\times10^{-25}\times0.01)=2.6\times10^7\) W/m², which in a 30 µm² mode is about 0.8 mW. The 10 ms lifetime also means the gain cannot follow individual bits at gigahertz rates: the amplifier sees only average power and adds no patterning. A semiconductor optical amplifier, with a lifetime near a nanosecond, does follow the data, which causes pattern effects and crosstalk between channels.</p>
</details>

<p>A laser adds feedback to gain. Oscillation starts when the round-trip gain equals the round-trip loss, \(\Gamma g_\text{th}=\alpha_i+\frac{1}{2L}\ln\frac{1}{R_1R_2}\), where \(\Gamma\) is the fraction of the mode overlapping the gain medium. A 300 µm cleaved InP laser (\(R=0.3\), \(\alpha_i=10\) cm⁻¹) needs a modal gain of about 50 cm⁻¹; with \(\Gamma\approx0.05\) from a few quantum wells, that is a material gain near 1000 cm⁻¹. The Light sources chapter develops the rate equations from here.</p>

<div class="box num"><b>Numbers to remember</b>\(\alpha=4\pi\kappa/\lambda\); dB/cm = 4.34 α[cm⁻¹]. Photon energy 1.240/λ[µm] eV: 0.80 eV at 1550 nm. Silica n = 1.444, n_g = 1.463 at 1550 nm; material dispersion zero near 1.27 µm. Silicon absorbs below 1.1 µm (≈500 cm⁻¹ at 850 nm). Stimulated/spontaneous in thermal light at 1550 nm and 300 K: \(4\times10^{-14}\). Er³⁺: τ ≈ 10 ms, σ ≈ 5×10⁻²¹ cm².</div>

<div class="box key"><b>Key idea</b>The refractive index is the in-phase response of bound charges and absorption the out-of-phase response, so causality (Kramers–Kronig) ties every change in absorption to a change in index. Emission and absorption are one process run in two directions; gain exists only with population inversion, which a non-equilibrium pump (a third level, or injected current) must maintain.</div>
`,
  quiz: [
    { q: "Which detector material can absorb 1310 nm light band-to-band, and why?", o: ["Silicon, because 1310 nm photons carry 1.12 eV", "Germanium or InGaAs, because a 1310 nm photon carries 0.95 eV, less than silicon's 1.12 eV gap but more than theirs", "Either, because both are semiconductors", "Neither; only InP absorbs at 1310 nm"], a: 1, why: "E = 1.240/1.31 = 0.95 eV, below silicon's gap and above those of Ge (0.66 eV indirect, 0.80 eV direct) and InGaAs (0.75 eV)." },
    { q: "A waveguide loses 3 dB/cm. What is its absorption coefficient α?", o: ["0.69 cm⁻¹", "3 cm⁻¹", "1.3 cm⁻¹", "0.30 cm⁻¹"], a: 0, why: "α = (dB/cm)/4.34 = 3/4.34 = 0.69 cm⁻¹." },
    { q: "For transitions with the same B coefficient in the same medium, how does the spontaneous rate A at 775 nm compare with that at 1550 nm?", o: ["2× larger", "4× larger", "8× larger", "16× larger"], a: 2, why: "A/B ∝ ν³. Halving the wavelength doubles ν, so A rises by 2³ = 8." },
    { q: "Why can't a pure two-level system be inverted by optical pumping on its own transition?", o: ["The pump photons are too energetic", "Spontaneous emission is too slow", "The upper level has lower degeneracy", "The pump drives absorption and stimulated emission equally, so the populations saturate toward equality and the medium becomes transparent"], a: 3, why: "With B₁₂ g₁ = B₂₁ g₂, an intense pump equalizes the per-state populations. Gain needs a third level or electrical injection." },
    { q: "A Lorentzian absorption line peaks at α = 2000 cm⁻¹ at 1550 nm. What is the approximate peak index excursion near it?", o: ["0.0012", "0.012", "0.12", "0.025"], a: 1, why: "Δn_max ≈ κ_max/2 = αλ/(8π) = 2×10⁵ m⁻¹ × 1.55×10⁻⁶ m / 25.1 ≈ 0.012. The 0.025 option is κ_max itself." },
  ],
});

MODULES.push({
  id: "opt-eo",
  group: "Optics and photonics fundamentals",
  title: "Electro-optic and nonlinear effects",
  minutes: 55,
  summary: "Every modulator, tuner and frequency converter changes a material's optical response with a voltage, a current, heat or light itself. This chapter covers the physics of those levers: the Pockels and Kerr effects, free-carrier plasma dispersion, the thermo-optic effect, Franz–Keldysh and the quantum-confined Stark effect, and the second- and third-order nonlinearities behind second-harmonic generation and four-wave mixing.",
  objectives: [
    "Compute the index change and Vπ·L of a Pockels modulator from the electro-optic coefficient, gap and overlap",
    "Explain why centrosymmetric materials such as silicon have no Pockels effect, and estimate the weaker Kerr and plasma-dispersion alternatives",
    "Derive the Drude free-carrier index change, compare it with the Soref–Bennett fit, and quantify the thermo-optic effect in silicon",
    "Describe Franz–Keldysh and the quantum-confined Stark effect as field-controlled absorption edges",
    "Estimate nonlinear phase, second-harmonic phase matching and four-wave-mixing efficiency from χ⁽²⁾, χ⁽³⁾ and dispersion",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A Mach–Zehnder modulator needs a phase difference of \(\pi\) between its arms. At 1550 nm that takes \(\Delta n\,L=\lambda/2=0.78\) µm: an index change of \(10^{-3}\) over 0.78 mm, or \(10^{-4}\) over 7.8 mm. The Interference and coherence chapter showed how to turn phase into power; the question here is which physical effects can change the index by \(10^{-4}\) to \(10^{-3}\), how fast, and at what cost in voltage, loss and power. The candidates are a short list: an applied field acting on the bound electrons (Pockels and Kerr effects), free carriers (plasma dispersion), heat (thermo-optic effect), and a field acting on an absorption edge (Franz–Keldysh and the quantum-confined Stark effect). The same nonlinear susceptibilities, driven by optical rather than electrical fields, also let light change its own frequency.</p>

<h2>The nonlinear susceptibility</h2>
<p>The Light–matter interaction chapter treated the polarization as proportional to the field. That holds while the field is small compared with the atomic field binding the electrons, about \(5\times10^{11}\) V/m. More generally,</p>
$$P=\varepsilon_0\left(\chi^{(1)}E+\chi^{(2)}E^2+\chi^{(3)}E^3+\cdots\right),$$
<p>with each order smaller by roughly the ratio of the applied field to the atomic field. Here \(E\) may be the sum of a slow applied field and the optical field. A static field \(E_0\) multiplying the optical field \(E_\omega\) in the \(\chi^{(2)}\) term gives a change in susceptibility proportional to \(E_0\): the <b>Pockels effect</b>. In the \(\chi^{(3)}\) term it gives a change proportional to \(E_0^2\): the <b>Kerr effect</b>. If instead two optical fields multiply, the result oscillates at sum and difference frequencies: second-harmonic generation, four-wave mixing and their relatives.</p>
<p>Symmetry decides which terms exist. In a crystal with inversion symmetry, reversing \(E\) must reverse \(P\), and the even-order terms must vanish: \(\chi^{(2)}=0\). Silicon, germanium, silicon nitride (amorphous) and silica are centrosymmetric, so none has a Pockels effect or second-harmonic generation in bulk. Lithium niobate, gallium arsenide, indium phosphide and barium titanate lack inversion symmetry and have both. \(\chi^{(3)}\) is allowed in every material.</p>

<h2>The Pockels effect</h2>
<p>In an anisotropic crystal the applied field changes the inverse permittivity tensor linearly, \(\Delta(1/n^2)_{i}=\sum_jr_{ij}E_j\), where the \(r_{ij}\) are the <b>electro-optic coefficients</b>. For lithium niobate, the largest is \(r_{33}\approx31\) pm/V: a field along the crystal's c-axis (z) changes the index for light polarized along the same axis. With \(\Delta(1/n^2)=-2\Delta n/n^3\),</p>
$$\Delta n_e=-\tfrac12\,n_e^3\,r_{33}\,E_z.$$
<p>With \(n_e=2.14\) at 1550 nm, \(n_e^3=9.8\), and one volt per micrometre gives \(\Delta n=0.5\times9.8\times31\times10^{-12}\times10^6=1.5\times10^{-4}\). The ordinary index responds through \(r_{13}\approx10\) pm/V, about a third as strongly, which is why lithium niobate modulators orient the crystal so the optical mode and the applied field both lie along z (TE modes on x-cut wafers).</p>
<p>In a modulator, a voltage \(V\) across an electrode gap \(d\) produces a field \(V/d\), of which only a fraction \(\Gamma\) (the electro-optic overlap, typically 0.3–0.7) acts on the optical mode. Setting the phase \(\pi\,n_e^3r_{33}\Gamma VL/(\lambda d)\) equal to \(\pi\), and halving for push-pull drive of both arms,</p>
$$V_\pi L=\frac{\lambda\,d}{2\,n_e^3\,r_{33}\,\Gamma}.$$
<p>Thin-film lithium niobate (TFLN), with \(d\approx5\) µm and \(\Gamma\approx0.6\), gives \(V_\pi L\approx2.1\) V·cm; bulk titanium-diffused waveguides have weaker confinement, wider gaps and smaller overlap, and land near 10 V·cm. The Pockels effect is electronic and ionic, with a response time far below a picosecond, adds no absorption, and produces pure phase modulation, so lithium niobate modulators are limited by their electrodes (velocity matching and microwave loss) rather than by the material. Bandwidths above 100 GHz are routine in TFLN.</p>
<table>
<tr><th>Platform</th><th>Mechanism</th><th class="r">V_π·L (V·cm)</th><th>Comment</th></tr>
<tr><td>Bulk LiNbO₃ (Ti-diffused)</td><td>Pockels, r₃₃</td><td class="r">≈8–15</td><td>Telecom workhorse for decades; centimetres long</td></tr>
<tr><td>Thin-film LiNbO₃</td><td>Pockels, r₃₃</td><td class="r">≈2–3</td><td>Low loss, &gt;100 GHz, pure phase</td></tr>
<tr><td>Silicon depletion pn</td><td>Plasma dispersion</td><td class="r">≈1.5–3</td><td>CMOS-compatible; loss and nonlinearity from carriers</td></tr>
<tr><td>InP quantum wells</td><td>QCSE-enhanced electro-refraction</td><td class="r">≈0.5–1.5</td><td>Compact; wavelength-sensitive, some absorption</td></tr>
<tr><td>BaTiO₃ on silicon</td><td>Pockels, r₄₂ of hundreds of pm/V</td><td class="r">&lt;1 (research)</td><td>Large coefficient; film quality and stability still maturing</td></tr>
</table>
<p>Lower \(V_\pi L\) is not the whole figure of merit. Silicon's number looks competitive with TFLN, but its carriers add several dB/cm of loss and a nonlinear voltage response, so the comparison that matters is \(V_\pi\cdot\alpha L\) (voltage times insertion loss) together with bandwidth. The Optical modulators chapter makes that comparison for real devices.</p>

<details class="worked" open><summary>Worked problem: a thin-film lithium niobate modulator</summary>
<p>A push-pull TFLN Mach–Zehnder has a 5 µm gap, \(\Gamma=0.6\) and 1 cm electrodes. What is \(V_\pi\), and what peak-to-peak drive gives a phase swing of \(0.5\pi\) for linear PAM4?</p>
<p>\(V_\pi L=\frac{1.55\times10^{-6}\times5\times10^{-6}}{2\times9.8\times31\times10^{-12}\times0.6}=0.021\) V·m, so \(V_\pi=2.1\) V for 1 cm. A swing of \(0.5V_\pi\approx1.1\) V peak to peak is within reach of a CMOS-adjacent driver, which is why TFLN has become a serious option for 200 Gb/s-per-lane transmitters. A bulk device with \(V_\pi L=10\) V·cm would need 5 cm of electrode for the same drive.</p>
</details>

<h2>The Kerr effect</h2>
<p>Through \(\chi^{(3)}\), a static field \(E_0\) changes the susceptibility by \(3\chi^{(3)}E_0^2\), giving \(\Delta n=3\chi^{(3)}E_0^2/2n\). Silicon's \(\chi^{(3)}\approx2\times10^{-19}\) m²/V² gives \(\Delta n\approx10^{-5}\) at \(10^7\) V/m (10 V/µm), close to breakdown. The DC Kerr effect exists, and biasing it with a large static field produces an effective \(\chi^{(2)}\) that research groups have used for modulation, but it is not a practical primary mechanism in silicon.</p>
<p>The optical field itself also drives the Kerr effect. The <b>optical Kerr effect</b> makes the index depend on intensity, \(n=n_0+n_2I\), and a guided mode of power \(P\) accumulates a nonlinear phase</p>
$$\phi_\text{NL}=\gamma\,P\,L_\text{eff},\qquad \gamma=\frac{2\pi n_2}{\lambda A_\text{eff}},\qquad L_\text{eff}=\frac{1-e^{-\alpha L}}{\alpha}.$$
<table>
<tr><th>Material</th><th class="r">n₂ (m²/W)</th><th>Typical guide</th><th class="r">γ</th></tr>
<tr><td>Fused silica</td><td class="r">2.6×10⁻²⁰</td><td>SMF, A_eff 80 µm²</td><td class="r">1.3 /W/km</td></tr>
<tr><td>Silicon nitride</td><td class="r">≈2.5×10⁻¹⁹</td><td>Strip, A_eff ≈1 µm²</td><td class="r">≈1 /W/m</td></tr>
<tr><td>Silicon</td><td class="r">≈4.5×10⁻¹⁸</td><td>Wire, A_eff ≈0.1 µm²</td><td class="r">≈200 /W/m</td></tr>
</table>
<p>In fibre, 100 mW over an effective length of 22 km (0.2 dB/km) gives \(\phi_\text{NL}=1.3\times0.1\times22\approx2.8\) rad, enough to distort a signal through self-phase modulation and to imprint one channel's power on another's phase (cross-phase modulation). This is why fibre launch powers are capped at a few dBm per channel. In silicon, \(\gamma\) is 10⁵ times larger, but two-photon absorption (\(\beta\approx0.7\) cm/GW at 1550 nm) and the free carriers it generates limit useful nonlinear phase; silicon nitride, with no two-photon absorption at telecom wavelengths and losses below 0.1 dB/cm, has become the platform for Kerr frequency combs.</p>

<h2>Free-carrier plasma dispersion</h2>
<p>Silicon has no Pockels effect, so its fast modulators change the index by adding or removing free carriers. The Lorentz oscillator with no restoring force (\(\omega_0=0\)) is the Drude model. For a carrier density \(\Delta N\) with effective mass \(m^*\), and with damping small compared with the optical frequency, the index change is</p>
$$\Delta n\approx-\frac{e^2\lambda^2}{8\pi^2c^2\varepsilon_0\,n}\left(\frac{\Delta N}{m_e^*}+\frac{\Delta P}{m_h^*}\right).$$
<p>The sign is negative (free carriers respond out of phase, as above any resonance), the effect scales as \(\lambda^2\), and it is proportional to carrier density. For electrons in silicon (\(m^*=0.26m_0\)) at \(10^{18}\) cm⁻³ and 1550 nm, the formula gives \(\Delta n=-1.2\times10^{-3}\). Carriers also absorb, because their motion is damped by scattering, and this free-carrier absorption is the loss that always accompanies the index change.</p>
<p>Measured values depart from the simple model, most strongly for holes, so designers use the empirical fits of Soref and Bennett (1987), obtained by applying Kramers–Kronig to measured absorption spectra. At 1550 nm, with densities in cm⁻³,</p>
$$\Delta n=-\left[8.8\times10^{-22}\Delta N+8.5\times10^{-18}(\Delta P)^{0.8}\right],\qquad \Delta\alpha=8.5\times10^{-18}\Delta N+6.0\times10^{-18}\Delta P\ \ [\text{cm}^{-1}].$$
<p>At \(10^{18}\) cm⁻³ electrons give \(8.8\times10^{-4}\), close to Drude, but holes give \(2.1\times10^{-3}\), about 2.7 times the Drude estimate with \(m_h^*=0.39m_0\), with less absorption per unit index change. Later refits change the coefficients by tens of percent and extend them to other wavelengths, but the conclusions hold: holes are the more efficient carrier, index change always comes with loss, and the effect is weaker at 1310 nm by roughly \((1310/1550)^2\approx0.7\).</p>

<details class="worked"><summary>Worked problem: the cost of a carrier-based π shift</summary>
<p>Suppose a 1 mm phase shifter could add holes alone, uniformly over the optical mode. What density gives a \(\pi\) shift at 1550 nm, and what loss comes with it? Repeat with electrons.</p>
<p>A \(\pi\) shift in 1 mm needs \(\Delta n=\lambda/2L=7.75\times10^{-4}\). Holes: \(8.5\times10^{-18}P^{0.8}=7.75\times10^{-4}\) gives \(P=2.8\times10^{17}\) cm⁻³, and \(\Delta\alpha=6\times10^{-18}\times2.8\times10^{17}=1.7\) cm⁻¹, or 0.73 dB over the millimetre. Electrons: \(N=7.75\times10^{-4}/8.8\times10^{-22}=8.8\times10^{17}\) cm⁻³ and \(\Delta\alpha=7.5\) cm⁻¹, or 3.2 dB. Holes are about four times better. Real devices cannot place carriers so neatly: a depletion modulator moves both kinds, only in a thin slice of the mode, which is why its \(\Delta n_\text{eff}\) is nearer \(10^{-4}\) and why the Optical modulators chapter's devices are millimetres long. Speed depends on how carriers are moved: injection waits about a nanosecond for recombination, while depletion is limited only by the junction's RC time.</p>
</details>

<h2>The thermo-optic effect</h2>
<p>Temperature shifts the band edges and expands the lattice, and the index follows. Silicon's thermo-optic coefficient is large, \(dn/dT\approx1.8\times10^{-4}\) K⁻¹ at 1550 nm, roughly twenty times silica's.</p>
<table>
<tr><th>Material</th><th class="r">dn/dT (K⁻¹)</th></tr>
<tr><td>Silicon</td><td class="r">1.8×10⁻⁴</td></tr>
<tr><td>Indium phosphide</td><td class="r">≈2×10⁻⁴</td></tr>
<tr><td>Lithium niobate (e)</td><td class="r">≈3–4×10⁻⁵</td></tr>
<tr><td>Silicon nitride</td><td class="r">≈2.5×10⁻⁵</td></tr>
<tr><td>Fused silica</td><td class="r">≈1×10⁻⁵</td></tr>
<tr><td>Polymers</td><td class="r">≈−1 to −3×10⁻⁴</td></tr>
</table>
<p>A \(\pi\) shift in silicon needs \(\Delta T\cdot L=\lambda/(2\,dn/dT)=4.3\) K·mm: a 100 µm heater must raise the waveguide by 43 K, and a 1 mm one by 4.3 K. Metal or doped-silicon heaters do this with 20–30 mW per \(\pi\), falling below 5 mW when trenches or undercuts isolate the waveguide thermally, at the cost of slower response. Time constants run from about a microsecond to hundreds of microseconds, so the thermo-optic effect sets bias points and tunes resonances rather than carrying data. The same coefficient is a liability: a silicon ring's resonance drifts by about \(\lambda\,(dn_\text{eff}/dT)/n_g\approx70\text{–}80\) pm/K, comparable to its linewidth for a 1 K change, which is why rings need closed-loop thermal control. Silicon nitride rings drift several times less, and claddings with negative \(dn/dT\) can make a waveguide nearly athermal.</p>

<h2>Electro-absorption: Franz–Keldysh and the QCSE</h2>
<p>A field can also change the absorption directly. In a bulk semiconductor, a strong field tilts the bands; an electron's wavefunction then leaks into the gap, and a photon slightly below the bandgap can be absorbed with the field's help. This <b>Franz–Keldysh effect</b> extends an exponential absorption tail below the edge, growing with field. Germanium–silicon alloys with about 1% silicon place the direct edge just above 1550 nm, so a few volts across a short waveguide section switch absorption by several dB. That is the GeSi electro-absorption modulator of the Optical modulators chapter.</p>
<p>In a quantum well the effect is sharper. Electrons and holes confined in a well a few nanometres wide bind into excitons that survive at room temperature and produce a strong, narrow absorption peak at the edge. A field across the well pushes the electron and hole to opposite sides, lowering the transition energy (a red shift that grows as the square of the field and roughly the fourth power of well width) while the barriers keep the exciton bound. This <b>quantum-confined Stark effect</b> (QCSE) shifts the edge by around 10–20 meV for 100 kV/cm in a 10 nm well, which near 1550 nm is tens of nanometres. Indium phosphide electro-absorption modulated lasers (EMLs), a DFB laser and a QCSE modulator on one chip, use it, and so do germanium/silicon–germanium quantum-well modulators on silicon.</p>
<p>By Kramers–Kronig, any change in absorption is accompanied by a change in index, so electro-absorption modulators also produce some phase modulation (chirp). Biasing nearer the edge raises extinction per volt and also loss; the operating point is a trade between extinction, insertion loss and chirp, and is set within a wavelength band of a few tens of nanometres.</p>

<h2>Second-order nonlinear optics: SHG</h2>
<p>Driving a \(\chi^{(2)}\) material with an optical field \(E\cos\omega t\) produces polarization at \(2\omega\), which radiates a <b>second harmonic</b>. In a medium, the driving polarization travels with wavevector \(2k_\omega\) while the radiated harmonic travels with \(k_{2\omega}\). Because of dispersion they differ by</p>
$$\Delta k=k_{2\omega}-2k_\omega=\frac{4\pi}{\lambda_\omega}\left(n_{2\omega}-n_\omega\right),$$
<p>and the harmonic generated at different points adds in phase only over the <b>coherence length</b> \(L_c=\pi/\Delta k=\lambda_\omega/4(n_{2\omega}-n_\omega)\), beyond which it converts back. In lithium niobate, pumped at 1550 nm with \(n_e(775)-n_e(1550)\approx0.037\), \(L_c\approx10\) µm. Two fixes exist. <b>Birefringent phase matching</b> chooses polarizations and angles so that \(n_{2\omega}=n_\omega\). <b>Quasi-phase matching</b> reverses the crystal's ferroelectric domains every \(L_c\), flipping the sign of \(\chi^{(2)}\) just as the harmonic would start to reconvert; the poling period is \(2L_c\), about 20 µm in bulk periodically poled lithium niobate (PPLN) and a few micrometres in thin-film waveguides, where waveguide dispersion adds to the mismatch.</p>

<figure>
<svg viewBox="0 0 720 230">
  <line x1="60" y1="200" x2="680" y2="200" stroke="var(--line)"/>
  <line x1="60" y1="40" x2="60" y2="200" stroke="var(--line)"/>
  <path d="M60,200 L90,200 L105,199 L120,198 L135,198 L150,197 L165,195 L180,194 L195,192 L210,191 L225,189 L240,187 L255,184 L270,182 L285,179 L300,176 L315,173 L330,170 L345,166 L360,162 L375,159 L390,155 L405,150 L420,146 L435,141 L450,137 L465,132 L480,126 L495,121 L510,116 L525,110 L540,104 L555,98 L570,92 L585,85 L600,79 L615,72 L630,65 L645,57 L660,50" fill="none" stroke="#76b900" stroke-width="2"/>
  <path d="M60,200 L90,200 L105,199 L135,199 L150,198 L180,198 L195,197 L210,196 L225,195 L240,194 L255,193 L270,193 L285,192 L300,190 L315,188 L330,187 L345,185 L360,185 L375,184 L390,182 L405,180 L420,177 L435,175 L450,173 L465,173 L480,172 L495,169 L510,165 L525,162 L540,159 L555,158 L570,157 L585,155 L600,151 L615,147 L630,143 L645,140 L660,139" fill="none" stroke="#9b7bff" stroke-width="2"/>
  <path d="M60,200 L75,199 L90,198 L105,196 L120,193 L135,191 L150,190 L165,190 L180,191 L195,193 L210,195 L225,197 L240,199 L255,200 L270,200 L285,199 L300,196 L315,194 L330,192 L345,190 L375,190 L390,192 L405,194 L420,196 L435,199 L450,200 L465,200 L480,199 L495,197 L510,195 L525,193 L540,191 L555,190 L570,190 L585,191 L600,193 L615,196 L630,198 L645,199 L660,200" fill="none" stroke="#f5a524" stroke-width="2"/>
  <line x1="160" y1="205" x2="160" y2="212" stroke="var(--muted)"/><line x1="260" y1="205" x2="260" y2="212" stroke="var(--muted)"/>
  <text x="176" y="224" class="m" font-size="12">L_c</text>
  <text x="470" y="60" font-size="12" fill="#76b900">perfect phase matching ∝ L²</text>
  <text x="470" y="128" font-size="12" fill="#9b7bff">quasi-phase matched</text>
  <text x="470" y="182" font-size="12" fill="#f5a524">mismatched (×6 vertical)</text>
  <text x="560" y="224" class="m" font-size="12">length →</text>
  <text x="10" y="48" class="m" font-size="12">P₂ω</text>
</svg>
<figcaption>Second-harmonic power against crystal length. Without phase matching the harmonic oscillates with period 2L_c; quasi-phase matching flips the domain every L_c and recovers (2/π)² of the perfectly matched growth.</figcaption>
</figure>

<p>With phase matching and an undepleted pump, the harmonic power grows as \(P_{2\omega}=\eta\,P_\omega^2L^2\), so tight confinement and length both pay. Bulk PPLN waveguides reach normalized efficiencies of order 100 %/(W·cm²), and thin-film PPLN reaches the low thousands. At 2000 %/(W·cm²), 5 mW in 1 cm gives \(20\times(0.005)^2=0.5\) mW of 775 nm light, a 10% conversion. SHG and its relatives (sum- and difference-frequency generation, optical parametric amplification and spontaneous parametric down-conversion for photon pairs) appear in frequency-comb self-referencing, visible and mid-infrared sources and quantum photonics.</p>

<h2>Third-order nonlinear optics: FWM</h2>
<p>With \(\chi^{(3)}\), three waves mix to produce a fourth. In the common degenerate case, a pump at \(\omega_p\) and a signal at \(\omega_s\) generate an idler at \(\omega_i=2\omega_p-\omega_s\): <b>four-wave mixing</b> (FWM). It needs phase matching too. For a pump and signal separated by \(\Omega\), the mismatch is about \(\Delta\beta=\beta_2\Omega^2\), where \(\beta_2\) is the group-velocity dispersion. In standard fibre at 1550 nm, \(\beta_2=-22\) ps²/km; for channels 100 GHz apart, \(\Delta\beta=22\times10^{-27}\times(2\pi\times10^{11})^2=8.7\times10^{-3}\) m⁻¹, so the products dephase within a few hundred metres, much shorter than the 22 km effective length, and FWM is suppressed. In dispersion-shifted fibre with \(\beta_2\) near zero, the products stay phase-matched over tens of kilometres and grow strongly; because equally spaced WDM channels produce idlers exactly on other channels, early WDM systems over such fibre suffered badly. Non-zero dispersion-shifted fibre was designed to keep a small dispersion for that reason.</p>
<p>The same process is useful where it is engineered. Wavelength converters and parametric amplifiers use FWM, and a silicon nitride ring pumped by a continuous-wave laser can cascade FWM into a <b>Kerr microcomb</b>, hundreds of evenly spaced lines from one chip, which is being developed as a multi-wavelength source for dense WDM and co-packaged optics. Two other \(\chi^{(3)}\) effects, stimulated Raman and Brillouin scattering, involve the lattice and set further power limits in fibre.</p>

<table>
<tr><th>Effect</th><th>Origin</th><th class="r">Typical Δn or Δα</th><th>Speed</th><th>Main use</th></tr>
<tr><td>Pockels</td><td>χ⁽²⁾ with applied field</td><td class="r">10⁻⁴ per V/µm (LiNbO₃)</td><td>&lt;ps</td><td>LiNbO₃, InP, BTO modulators</td></tr>
<tr><td>DC Kerr</td><td>χ⁽³⁾ with applied field</td><td class="r">≈10⁻⁵ near breakdown (Si)</td><td>&lt;ps</td><td>Research</td></tr>
<tr><td>Plasma dispersion</td><td>Free carriers (Drude)</td><td class="r">10⁻⁴–10⁻³</td><td>ps (depletion) to ns (injection)</td><td>Silicon modulators</td></tr>
<tr><td>Thermo-optic</td><td>Temperature</td><td class="r">1.8×10⁻⁴ /K (Si)</td><td>µs–ms</td><td>Tuning, biasing, switching</td></tr>
<tr><td>Franz–Keldysh, QCSE</td><td>Field shifts absorption edge</td><td class="r">Δα of 10²–10³ cm⁻¹</td><td>ps</td><td>GeSi EAMs, InP EMLs</td></tr>
</table>

<div class="box num"><b>Numbers to remember</b>LiNbO₃: \(r_{33}\approx31\) pm/V, \(n_e^3\approx9.8\), \(\Delta n=1.5\times10^{-4}\) per V/µm; \(V_\pi L\approx2\text{–}3\) V·cm (thin film), about 10 V·cm (bulk). Silicon at \(10^{18}\) cm⁻³: \(\Delta n=-8.8\times10^{-4}\) (electrons), \(-2.1\times10^{-3}\) (holes). Silicon \(dn/dT=1.8\times10^{-4}\) /K: 4.3 K·mm per \(\pi\), ring drift about 70–80 pm/K. \(n_2\): silica \(2.6\times10^{-20}\), silicon \(\approx4.5\times10^{-18}\) m²/W. SHG coherence length in LiNbO₃ at 1550 nm about 10 µm.</div>

<div class="box key"><b>Key idea</b>Every way of steering light electrically or optically is a change in susceptibility. Symmetry decides whether the fast, pure Pockels effect is available; where it is not, as in silicon, designers use carriers (fast but lossy), heat (strong but slow) or a field-shifted absorption edge (compact but narrowband), and Kramers–Kronig guarantees that every absorption change brings an index change with it. Driven by light instead of a voltage, the same susceptibilities convert frequencies, provided dispersion is managed so the waves stay in phase.</div>
`,
  quiz: [
    { q: "10 V is applied across a 5 µm gap in lithium niobate, with the field along z and light polarized along z (n_e = 2.14, r₃₃ = 31 pm/V). What is the index change, assuming full overlap?", o: ["1.5×10⁻⁵", "3.0×10⁻⁴", "1.5×10⁻⁴", "6.1×10⁻⁴"], a: 1, why: "E = 2 V/µm = 2×10⁶ V/m; Δn = ½ n_e³ r₃₃ E = 0.5 × 9.8 × 31×10⁻¹² × 2×10⁶ ≈ 3.0×10⁻⁴. Forgetting the ½ gives 6.1×10⁻⁴." },
    { q: "A silicon heater phase shifter is 200 µm long. What temperature rise gives a π phase shift at 1550 nm (dn/dT = 1.8×10⁻⁴ /K)?", o: ["2.2 K", "43 K", "22 K", "215 K"], a: 2, why: "ΔT = λ/(2 L dn/dT) = 1.55×10⁻⁶ / (2 × 2×10⁻⁴ × 1.8×10⁻⁴) ≈ 22 K." },
    { q: "Why does bulk silicon have no Pockels effect?", o: ["Its crystal is centrosymmetric, so χ⁽²⁾ vanishes", "Its bandgap is indirect", "Its refractive index is too high", "Free carriers screen the applied field"], a: 0, why: "Inversion symmetry forces all even-order susceptibilities to zero, so there is no response linear in an applied field. Strain or a large DC bias can break the symmetry weakly." },
    { q: "In a material pumped at 1550 nm, n(775 nm) − n(1550 nm) = 0.04. What is the SHG coherence length?", o: ["39 µm", "19 µm", "4.8 µm", "9.7 µm"], a: 3, why: "L_c = λ_ω / (4Δn) = 1.55 µm / 0.16 ≈ 9.7 µm. A quasi-phase-matching grating would need a poling period of about 19 µm (2L_c)." },
    { q: "Why was four-wave mixing a severe problem for WDM over dispersion-shifted fibre but not over standard fibre?", o: ["Dispersion-shifted fibre has a larger n₂", "Standard fibre attenuates the idlers", "Near zero dispersion the mixing products stay phase-matched over long lengths, and with equal channel spacing they land on other channels", "Standard fibre is polarization-maintaining"], a: 2, why: "The phase mismatch Δβ ≈ β₂Ω² vanishes as β₂ → 0, so FWM accumulates over the whole effective length. Standard fibre's 17 ps/(nm·km) dephases the products within a few hundred metres." },
  ],
});
