// Optical sensing tree, part 2: spectroscopy, hyperspectral imaging, optical gyroscopes.
MODULES.push({
  id: "sen-spec",
  group: "Optical sensing",
  title: "Spectroscopy",
  minutes: 50,
  summary: "Molecules absorb and scatter light at frequencies fixed by their structure, so a spectrum identifies a gas, liquid or solid and measures how much of it there is. This chapter builds from the Beer–Lambert law and line shapes to the techniques that push detection limits from percent to parts per trillion: TDLAS with wavelength modulation, cavity ring-down, Raman, FTIR and on-chip spectrometers.",
  objectives: [
    "Compute absorbance from line strength, line shape and concentration, and decide whether Doppler or pressure broadening sets the linewidth",
    "Explain why wavelength modulation with 2f detection improves on direct absorption, and estimate the detection limit of a TDLAS instrument",
    "Derive the ring-down time and effective path length of a cavity and convert a ring-down measurement to an absorption coefficient",
    "Compare Raman and FTIR by signal strength, resolution and use, and compute FTIR resolution from the optical path difference",
    "Relate the resolution and throughput of an integrated spectrometer to the optical path difference and étendue it can support",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A gas utility wants to find methane leaks by driving past buried pipes. Clean air already holds about 1.9 ppm of methane, and a small leak a few metres downwind adds perhaps 0.1 ppm. The instrument must therefore resolve changes of a few tens of parts per billion, in air that also contains 1–3% water vapour and 420 ppm of carbon dioxide, once a second, in a vehicle. A chemical sensor cannot do this selectively. An optical absorption measurement can, because methane absorbs at frequencies that no other common gas absorbs at, and because a laser can be tuned across one of those absorption lines in microseconds.</p>
<p>The difficulty is size. As the worked example below shows, 2 ppm of methane over 1 m of air absorbs about 3 parts in 10<sup>5</sup> of the light at the strongest near-infrared line. Most of this chapter is about how to measure such a small dip reliably, and about the techniques (Raman, FTIR, integrated spectrometers) that trade sensitivity for breadth.</p>

<h2>Absorption and the Beer–Lambert law</h2>
<p>Light of intensity \(I\) travelling a distance \(dz\) through molecules of number density \(N\), each with absorption cross-section \(\sigma(\nu)\), loses a fraction \(\sigma N\,dz\). Integrating over a path \(L\):</p>
$$I(\nu) = I_0\,e^{-\sigma(\nu) N L} = I_0\,e^{-A(\nu)}, \qquad A = \sigma N L = \alpha L .$$
<p>This is the <b>Beer–Lambert law</b>. The exponent \(A\) is the (natural-log) <b>absorbance</b> and \(\alpha = \sigma N\) the absorption coefficient. Chemists often use the base-10 absorbance, smaller by a factor of 2.303; this chapter uses the natural one throughout. For weak absorption, \(\Delta I/I_0 \approx A\), so measuring absorbance to \(10^{-5}\) means measuring the transmitted intensity to 10 parts per million.</p>
<p>For a gas, the cross-section of one rovibrational line separates into a <b>line strength</b> \(S\) (cm/molecule, tabulated in databases such as HITRAN) and a normalised <b>line shape</b> \(g(\tilde\nu)\) (in cm, with \(\int g\,d\tilde\nu = 1\), \(\tilde\nu\) the wavenumber in cm<sup>−1</sup>):</p>
$$\sigma(\tilde\nu) = S\,g(\tilde\nu - \tilde\nu_0).$$
<p>The integrated absorbance \(\int A\,d\tilde\nu = S N L\) depends only on the number of molecules in the beam, not on the line shape. That is why careful instruments fit the whole line rather than reading the peak.</p>
<h3>Where molecules absorb</h3>
<p>Fundamental vibrational bands lie in the mid-infrared, 2.5–25 µm (400–4000 cm<sup>−1</sup>), the "fingerprint" region. Overtone and combination bands appear in the near-infrared at roughly two and three times the fundamental frequency and are weaker, typically by factors of 10<sup>2</sup> to 10<sup>4</sup>. The near-infrared is nevertheless popular because telecom-grade DFB lasers, fibres and InGaAs detectors are cheap and reliable there. Methane's \(2\nu_3\) overtone band near 1.65 µm and carbon dioxide's band near 1.57 µm are examples; methane's \(\nu_3\) fundamental at 3.3 µm, reached with interband cascade lasers, is roughly 100 times stronger.</p>

<h2>Linewidths</h2>
<p>Three mechanisms broaden a gas-phase line.</p>
<ul>
<li><b>Natural broadening</b> from the finite lifetime of the upper state. Vibrational states radiate on millisecond timescales, so the natural width is of order hertz and is always negligible in gas sensing.</li>
<li><b>Doppler broadening</b> from thermal motion along the beam. The line shape is Gaussian with half width at half maximum
$$\Delta\nu_D = \frac{\nu_0}{c}\sqrt{\frac{2 k_B T \ln 2}{m}} .$$
It grows with frequency and temperature and falls with molecular mass, and does not depend on pressure.</li>
<li><b>Pressure (collisional) broadening</b>. Collisions interrupt the phase of the oscillating dipole, giving a Lorentzian of half width \(\gamma = \gamma_0\,p\), with \(\gamma_0\) typically 0.05–0.1 cm<sup>−1</sup>/atm (1.5–3 GHz/atm) for small molecules in air.</li>
</ul>
<p>When both are comparable the line is a convolution of the two, the <b>Voigt profile</b>. For the peak of a Lorentzian line, \(g(0) = 1/(\pi\gamma)\). Because \(\gamma \propto p\) and \(N \propto p\), the peak absorbance of a pressure-broadened line is independent of pressure: lowering the pressure narrows the line and keeps its height, which improves selectivity against neighbouring lines without costing signal, until Doppler broadening takes over.</p>
<details class="worked" open><summary>Worked problem: methane at 1.65 µm</summary>
<p>Take the R(3) manifold of methane at 6057 cm<sup>−1</sup> (1651 nm), with \(S \approx 1.3\times10^{-21}\) cm/molecule summed over the manifold, at 296 K.</p>
<p>Doppler: \(\sqrt{2k_BT\ln2/m}\) for \(m = 16\) u is 462 m/s, so \(\Delta\tilde\nu_D = 6057\times462/(3\times10^8) = 9.3\times10^{-3}\) cm<sup>−1</sup> HWHM, or 280 MHz. Pressure broadening at 1 atm with \(\gamma_0 \approx 0.065\) cm<sup>−1</sup>/atm gives a HWHM of 0.065 cm<sup>−1</sup> (about 2 GHz), seven times larger. At atmospheric pressure the line is essentially Lorentzian with a full width of about 0.13 cm<sup>−1</sup>, which is 35 pm in wavelength. A DFB laser with a linewidth of a few megahertz is a thousand times narrower than this and resolves the line easily.</p>
<p>Peak cross-section: \(\sigma = S/(\pi\gamma) = 1.3\times10^{-21}/(\pi\times0.065) = 6.4\times10^{-21}\) cm². Air at 1 atm and 296 K holds \(2.48\times10^{19}\) molecules/cm³, so 1 ppm of methane is \(2.48\times10^{13}\) cm<sup>−3</sup> and \(\alpha = 1.6\times10^{-7}\) cm<sup>−1</sup>. Over 1 m (100 cm), 1 ppm gives \(A = 1.6\times10^{-5}\). The ambient 1.9 ppm gives about \(3\times10^{-5}\), and the 0.1 ppm leak signal \(1.6\times10^{-6}\) per metre of path.</p>
</details>

<h2>Tunable diode laser absorption spectroscopy</h2>
<p>The simplest instrument, <b>TDLAS</b>, sends a DFB laser through the gas onto a photodiode and sweeps the laser's wavelength across the line by ramping its injection current (a DFB tunes at roughly 1–3 GHz per mA, see the Light sources chapter). The detected signal is the laser's power ramp multiplied by the transmission dip; fitting a baseline polynomial plus a Voigt line gives the absorbance and therefore the concentration.</p>
<p>Direct absorption has a fundamental floor set by shot noise. A photodiode receiving power \(P\) at quantum efficiency \(\eta\) has a fractional noise of \(\sqrt{2h\nu B/(\eta P)}\) in bandwidth \(B\): for 1 mW at 1.65 µm this is \(2\times10^{-8}\) in 1 Hz. Real direct-absorption instruments reach only \(10^{-3}\) to \(10^{-4}\), because three other effects are far larger:</p>
<ul>
<li>laser intensity noise, which has a \(1/f\) spectrum and is large at the hertz-to-kilohertz frequencies of a slow ramp;</li>
<li><b>etalon fringes</b>: weak reflections between any two surfaces form a low-finesse Fabry–Pérot whose transmission ripples with wavelength (see the Interferometers and resonators chapter), and a 10<sup>−4</sup> fringe looks just like an absorption line;</li>
<li>baseline drift from window fouling, beam steering and the laser's own power–wavelength curve.</li>
</ul>
<h3>Wavelength modulation and 2f detection</h3>
<p><b>Wavelength modulation spectroscopy</b> (WMS) adds a small sinusoidal current modulation at frequency \(f\) (typically 10–100 kHz) to the slow ramp, so the instantaneous laser frequency is \(\nu(t) = \bar\nu + a\cos 2\pi f t\). The transmission \(T(\nu)\) is nonlinear in \(\nu\), so the detected signal contains harmonics of \(f\). Expanding in a Taylor series, the component at \(2f\) is proportional, for small \(a\), to the second derivative \(T''(\bar\nu)\):</p>
$$S_{2f}(\bar\nu) \approx \frac{a^2}{4}\,I_0\,\frac{d^2 T}{d\nu^2}\bigg|_{\bar\nu} \approx -\frac{a^2}{4}\,I_0\,\frac{d^2 A}{d\nu^2}.$$
<p>A lock-in amplifier extracts the 2f component in a narrow bandwidth. Three things improve at once. Detection moves to tens of kilohertz, where laser \(1/f\) noise is much smaller. A linear baseline (the laser power ramp) has zero second derivative and drops out. And the 2f signal peaks at line centre, giving a clean feature to fit. The 2f signal is largest for a modulation index \(m = a/\gamma \approx 2.2\) for a Lorentzian line, where the small-signal approximation no longer holds and the line shape must be modelled exactly. Normalising the 2f signal by the 1f signal (which tracks the laser power) removes the dependence on received power, so window fouling and beam steering cancel to first order.</p>
<p>WMS reaches noise-equivalent absorbances of \(10^{-5}\) to \(10^{-6}\) with averaging. The remaining limits are etalon fringes (which have second derivatives too) and <b>residual amplitude modulation</b>: modulating a diode laser's current also modulates its power, which adds a background at \(f\) and, through the laser's nonlinearity, at \(2f\).</p>
<h3>Longer paths</h3>
<p>Absorbance scales with path, so the other lever is \(L\). A <b>Herriott multipass cell</b> uses two spherical mirrors to fold a beam through 30–200 passes, giving 10–100 m of path in a cell of a litre or less. Open-path instruments use a retroreflector tens or hundreds of metres away, and report the column in ppm·m. Both approaches multiply etalon problems, because more surfaces and more scattered light reach the detector.</p>
<details class="worked"><summary>Worked problem: a leak-survey instrument</summary>
<p>The vehicle instrument must see a 0.05 ppm rise in 1 s. From the methane example, 0.05 ppm over path \(L\) gives \(A = 0.05\times1.6\times10^{-5}\times L/\text{m} = 8\times10^{-7}\,L/\text{m}\). A WMS system with a noise-equivalent absorbance of \(10^{-5}\) in 1 s and a 1 m open path falls short by a factor of 12. A 30 m Herriott cell gives \(A = 2.4\times10^{-5}\), a signal-to-noise ratio of 2.4: marginal. Detection at 3 σ needs either 40 m of path or a noise floor of \(8\times10^{-6}\). A team would also consider moving to the 3.3 µm fundamental band, where the same instrument would have a 100-fold margin, at the price of a costlier laser and detector.</p>
</details>

<h2>Cavity ring-down spectroscopy</h2>
<p>To go further, fold the path into a high-finesse optical cavity. Two mirrors of reflectivity \(R\) separated by \(d\) trap light for many round trips. Inject laser light until the cavity fills, switch the laser off, and watch the transmitted light decay. Each one-way pass loses a fraction \(1-R\) at a mirror and \(\alpha d\) to the gas, and a pass takes \(d/c\), so the intensity decays exponentially with time constant</p>
$$\tau = \frac{d}{c\,\big[(1-R) + \alpha d\big]}, \qquad \tau_0 = \frac{d}{c\,(1-R)}\ \text{(empty cavity)} .$$
<p>Measuring \(\tau\) with the laser tuned on and off the absorption line gives the absorption coefficient directly:</p>
$$\alpha = \frac{1}{c}\left(\frac{1}{\tau} - \frac{1}{\tau_0}\right).$$
<p>This is <b>cavity ring-down spectroscopy</b> (CRDS). The effective path length is \(L_\text{eff} = c\tau_0 = d/(1-R)\). Its decisive advantage is that the measurement is of a decay <i>rate</i>, not an intensity: laser power fluctuations change the amplitude of each ring-down but not its time constant. And because \(\alpha\) is computed from times and the speed of light, the result is absolute, needing only the line strength.</p>
<figure>
<svg viewBox="0 0 720 200">
  <rect x="20" y="60" width="90" height="40" rx="6" fill="none" stroke="#76b900" stroke-width="2"/><text x="38" y="85" font-size="13">Laser</text>
  <rect x="140" y="60" width="70" height="40" rx="6" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="152" y="85" font-size="13">switch</text>
  <line x1="110" y1="80" x2="140" y2="80" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="210" y1="80" x2="250" y2="80" stroke="#f5a524" stroke-width="2"/>
  <path d="M260 40 Q248 80 260 120" fill="none" stroke="#2fd5b4" stroke-width="4"/>
  <path d="M420 40 Q432 80 420 120" fill="none" stroke="#2fd5b4" stroke-width="4"/>
  <line x1="262" y1="74" x2="418" y2="74" stroke="#f5a524" stroke-width="1.5"/><line x1="262" y1="86" x2="418" y2="86" stroke="#f5a524" stroke-width="1.5"/>
  <text x="300" y="140" class="m" font-size="12">gas, length d</text><text x="236" y="32" class="m" font-size="12">R</text><text x="424" y="32" class="m" font-size="12">R</text>
  <line x1="432" y1="80" x2="470" y2="80" stroke="#f5a524" stroke-width="2" stroke-dasharray="4 3"/>
  <rect x="470" y="62" width="34" height="36" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="474" y="116" class="m" font-size="12">PD</text>
  <line x1="540" y1="170" x2="700" y2="170" stroke="#8a8a8a"/><line x1="540" y1="170" x2="540" y2="40" stroke="#8a8a8a"/>
  <path d="M540 50 Q575 120 700 165" fill="none" stroke="#76b900" stroke-width="2"/>
  <path d="M540 50 Q560 135 700 169" fill="none" stroke="#9b7bff" stroke-width="2"/>
  <text x="600" y="95" font-size="12">empty, τ₀</text><text x="560" y="160" font-size="12" fill="#9b7bff">with gas, τ</text><text x="660" y="188" class="m" font-size="12">time</text>
</svg>
<figcaption>Cavity ring-down. After the laser is switched off, the light leaking through the output mirror decays exponentially; absorption shortens the decay time.</figcaption>
</figure>
<details class="worked"><summary>Worked problem: ring-down time and sensitivity</summary>
<p>A 0.5 m cavity has mirrors with 50 ppm loss (\(R = 0.99995\)). Then \(\tau_0 = 0.5/(3\times10^8\times5\times10^{-5}) = 33\) µs and \(L_\text{eff} = 10\) km, a ten-thousand-fold path enhancement in half a metre. If one ring-down determines \(\tau\) to 0.1%, the smallest detectable change in loss per pass is \(10^{-3}\times5\times10^{-5}\), so \(\alpha_\text{min} = 5\times10^{-8}/50\ \text{cm} = 10^{-9}\) cm<sup>−1</sup> per shot. At a few hundred ring-downs per second, the noise-equivalent absorption coefficient is about \(10^{-10}\) cm<sup>−1</sup>/√Hz. Against methane's \(1.6\times10^{-7}\) cm<sup>−1</sup> per ppm, that is a precision below 1 ppb in a second: the figure commercial greenhouse-gas analysers achieve.</p>
</details>
<p>The cavity also imposes conditions. Light enters only at cavity resonances, spaced by the free spectral range \(c/2d\) (300 MHz for 0.5 m), so the laser must be locked to or swept through modes, and the mirrors work only over a band of tens to hundreds of nanometres. Relatives of CRDS include <b>cavity-enhanced absorption spectroscopy</b> and off-axis integrated cavity output spectroscopy, which measure time-averaged transmission through a cavity, and optical-feedback and NICE-OHMS variants that lock the laser to the cavity for even lower noise.</p>

<h2>Raman spectroscopy</h2>
<p>Absorption needs a laser at the molecule's own frequency. <b>Raman spectroscopy</b> works with any laser: a fraction of the scattered light is shifted by the frequency of a molecular vibration, down (Stokes) when the molecule gains a vibrational quantum and up (anti-Stokes) when it loses one, as in the Raman DTS of the Distributed fibre sensing chapter. The spectrum is plotted as the shift in cm<sup>−1</sup>, which is independent of the excitation wavelength, and contains the same vibrational fingerprint as mid-infrared absorption with different selection rules: vibrations that change the polarisability are Raman-active, those that change the dipole moment are infrared-active. Symmetric stretches and C=C, S–S and ring breathing modes are strong in Raman; water is a weak Raman scatterer, so aqueous samples are easy, unlike in the infrared.</p>
<p>The catch is strength. A strong Raman band has a differential cross-section of order \(10^{-30}\) to \(10^{-29}\) cm²/sr per molecule, against \(10^{-20}\) to \(10^{-18}\) cm² for infrared absorption at a line peak and \(10^{-16}\) cm² for fluorescence of a good dye. The scattered power scales as \(\nu^4\), so shorter excitation gives more signal, but also excites more fluorescence from impurities, which can swamp the Raman bands. 785 nm is the common compromise for organic and pharmaceutical samples, 532 nm for inorganic materials and carbon, 1064 nm for strongly fluorescent samples.</p>
<details class="worked"><summary>Worked problem: Raman photons from a liquid</summary>
<p>A 785 nm laser of 100 mW is focused into cyclohexane (\(5.6\times10^{21}\) molecules/cm³), and light is collected from a 1 mm length of the focus with an NA 0.5 lens (solid angle \(2\pi(1-\cos30°) = 0.84\) sr). Taking \(d\sigma/d\Omega \approx 5\times10^{-30}\) cm²/sr for the strongest band, the collected fraction is \(5.6\times10^{21}\times5\times10^{-30}\times0.84\times0.1 = 2.4\times10^{-9}\). The laser delivers \(0.1/(2.53\times10^{-19}) = 4\times10^{17}\) photons/s, so about \(10^9\) Raman photons/s are collected, and perhaps \(2\times10^8\) counts/s reach the detector. A neat liquid gives a fine spectrum in a fraction of a second. A gas at 1 atm has a few hundred times fewer molecules, and a 1 ppm impurity in a liquid gives a million times fewer counts, which is why plain Raman is a percent-to-per-mille technique for mixtures.</p>
</details>
<p>Enhancement schemes recover sensitivity. <b>Surface-enhanced Raman</b> (SERS) on roughened gold or silver nanostructures boosts signals by \(10^6\) to \(10^{10}\) near plasmonic hot spots, at the cost of reproducibility. Resonance Raman tunes the laser to an electronic absorption. Coherent methods (stimulated Raman scattering and CARS) drive the vibration with two lasers and give signals strong enough for video-rate microscopy. Spatially offset Raman collects light displaced from the excitation spot to see through plastic and glass containers, which is how handheld instruments identify pharmaceutical raw materials and suspect substances without opening the package.</p>

<h2>Fourier-transform infrared spectroscopy</h2>
<p>A tunable laser covers one line or a few. To record a whole mid-infrared spectrum from a broadband thermal source, the workhorse is the <b>FTIR</b> spectrometer, a Michelson interferometer with one moving mirror. At optical path difference \(x\), a component of wavenumber \(\tilde\nu\) gives an intensity proportional to \(1 + \cos(2\pi\tilde\nu x)\), so the detector records the <b>interferogram</b></p>
$$I(x) = \int_0^\infty B(\tilde\nu)\,\big[1 + \cos(2\pi\tilde\nu x)\big]\,d\tilde\nu ,$$
<p>whose cosine transform returns the spectrum \(B(\tilde\nu)\) (see the Fourier analysis and bandwidth chapter). Recording the interferogram out to a maximum path difference \(x_\text{max}\) gives a resolution</p>
$$\Delta\tilde\nu \approx \frac{1}{x_\text{max}} ,$$
<p>exactly the time–frequency reciprocity of Fourier analysis. The mirror moves half the path difference: 1 cm of mirror travel gives 2 cm of path difference and 0.5 cm<sup>−1</sup> resolution. A helium–neon reference laser travelling the same path produces a fringe every 632.8 nm of path difference, which triggers the sampling and fixes the wavenumber scale to the laser's wavelength.</p>
<p>FTIR has three classical advantages over a grating spectrometer scanning one wavelength at a time. The <b>multiplex</b> (Fellgett) advantage: every wavelength falls on the detector all the time, which improves the signal-to-noise ratio by \(\sqrt{M}\) for \(M\) spectral elements when detector noise dominates, as it does for room-temperature or modestly cooled mid-infrared detectors (but not when shot noise dominates, as in the visible). The <b>throughput</b> (Jacquinot) advantage: a circular aperture passes far more light than a narrow slit at equal resolution. The <b>wavenumber accuracy</b> (Connes) advantage from the reference laser.</p>
<p>FTIR is the standard laboratory tool for identifying organic compounds and polymers, usually with attenuated total reflection (ATR), where the infrared evanescent field probes a micrometre of sample pressed on a diamond or germanium crystal. Long-path gas FTIR measures dozens of species at once in stack emissions and industrial process streams, at ppm to tens of ppb. Its resolution, typically 0.5 cm<sup>−1</sup> in field instruments, is coarser than the 0.1–0.15 cm<sup>−1</sup> width of atmospheric-pressure gas lines, so trace-gas specialists prefer laser methods when only a few species matter.</p>

<h2>The limits of detection</h2>
<p>A <b>limit of detection</b> is the concentration whose signal equals three times the standard deviation of the blank. For absorption it follows from the noise-equivalent absorbance and the path: \(x_\text{LoD} = 3A_\text{min}/(\sigma N_\text{air} L)\). Two refinements matter in practice.</p>
<p>First, averaging. Averaging white noise for a time \(\tau\) improves precision as \(1/\sqrt{\tau}\), but drift (temperature, fringes, alignment) eventually dominates. The <b>Allan deviation</b>, the standard deviation of successive averages of length \(\tau\) plotted against \(\tau\), falls with slope −1/2 while white noise dominates, flattens at a minimum, and rises once drift takes over. The minimum gives the best achievable precision and the averaging time to reach it. The same tool characterises gyroscopes in the Optical gyroscopes chapter.</p>
<p>Second, accuracy is not precision. Line strengths are known to 1–5% for most lines, interfering species overlap, and pressure and temperature change line shapes. Calibration against certified gas standards, and choosing lines that are isolated from water and carbon dioxide, are as important as the noise floor.</p>
<table>
<tr><th>Method</th><th class="r">Path</th><th class="r">Noise-equiv. absorbance</th><th class="r">CH4 near 1.65 µm, ~1 s</th><th>Typical use</th></tr>
<tr><td>Direct TDLAS</td><td class="r">0.1–1 m</td><td class="r">10<sup>−3</sup>–10<sup>−4</sup></td><td class="r">10–100 ppm</td><td>Process control, combustion</td></tr>
<tr><td>WMS-2f, multipass</td><td class="r">10–100 m</td><td class="r">10<sup>−5</sup>–10<sup>−6</sup></td><td class="r">10–100 ppb</td><td>Leak detection, industrial safety</td></tr>
<tr><td>CRDS, cavity-enhanced</td><td class="r">1–20 km effective</td><td class="r">α<sub>min</sub> ~10<sup>−10</sup> cm<sup>−1</sup>/√Hz</td><td class="r">&lt;1 ppb</td><td>Greenhouse-gas networks, isotopes</td></tr>
<tr><td>FTIR, long-path cell</td><td class="r">1–20 m</td><td class="r">10<sup>−3</sup>–10<sup>−4</sup></td><td class="r">0.1–1 ppm (mid-IR)</td><td>Multi-species emissions</td></tr>
<tr><td>Raman</td><td class="r">mm in focus</td><td class="r">n/a</td><td class="r">~0.1–1% in gas</td><td>Liquids, solids, identification</td></tr>
</table>
<p>Moving to mid-infrared fundamental bands improves every absorption row by one to three orders of magnitude for most molecules, and quantum and interband cascade lasers make this practical: parts-per-trillion detection of some species (formaldehyde, nitrous oxide, ammonia) is routine in atmospheric research.</p>

<h2>Integrated and on-chip spectrometers</h2>
<p>The instruments above are boxes on a bench or a rack. A spectrometer on a photonic chip could put spectroscopy into phones, wearables and distributed sensor networks. Several designs exist on silicon nitride and silicon:</p>
<ul>
<li><b>Dispersive</b>: arrayed waveguide gratings and echelle gratings, the same devices used for wavelength multiplexing (see the Multiplexing chapter), give tens to a few hundred channels.</li>
<li><b>Filter arrays</b>: banks of ring resonators or Bragg filters, each passing one narrow band to its own detector.</li>
<li><b>Fourier-transform</b>: a set of Mach–Zehnder interferometers with different path differences (spatial heterodyne), or a switched delay network, samples the interferogram without moving parts.</li>
<li><b>Reconstructive</b>: a deliberately complex element (a disordered medium, a multimode waveguide producing speckle, a set of random filters) maps each spectrum to a distinct detector pattern; the spectrum is recovered by solving a linear inverse problem with a measured calibration matrix, often with sparsity priors.</li>
</ul>
<p>Two physical limits govern all of them. The resolution is set by the largest group-delay difference the chip can create, by the same argument as for FTIR: \(\Delta\tilde\nu \approx 1/(n_g\,\Delta L_\text{max})\). In silicon (\(n_g \approx 4.2\)), a 1 cm path difference gives 0.24 cm<sup>−1</sup>, or 58 pm at 1550 nm, enough to resolve gas lines; waveguide loss and footprint limit how much path a chip can hold. The second limit is <b>étendue</b>, the product of area and solid angle that the instrument accepts. A single-mode waveguide accepts an étendue of order \(\lambda^2\), around \(10^{-12}\) m²·sr at 1 µm. A bench spectrometer with a 1 mm entrance and f/4 optics accepts \(10^{-6}\times0.05 \approx 5\times10^{-8}\) m²·sr, four orders of magnitude more light from an extended diffuse source such as skin, a leaf or a powder. Chip spectrometers therefore suit light that is already single-mode (laser-based and fibre-coupled measurements) or bright, and use multimode inputs or many parallel channels when they must look at diffuse samples.</p>
<p>For gas sensing, an integrated sensor can also let the evanescent tail of a waveguide mode probe the gas. Only the fraction \(\Gamma\) of the mode's power in the gas interacts, so the effective absorption is \(\Gamma\alpha\), with \(\Gamma\) of 0.1–0.3 in slot or suspended waveguides and below 0.05 in ordinary strip guides. With a waveguide loss of 1 dB/cm, useful lengths are a few centimetres, giving an effective path of millimetres against kilometres for CRDS. On-chip absorption sensors are therefore aimed at percent-to-ppm concentrations, liquids and refractive-index changes, not ambient trace gases, unless they borrow the cavity trick with high-Q rings.</p>

<div class="box num"><b>Numbers to remember</b>Beer–Lambert \(A = \sigma N L\); air has \(2.5\times10^{19}\) molecules/cm³. CH4 at 1.65 µm: about \(1.6\times10^{-5}\) absorbance per ppm·m. Pressure broadening ~2–3 GHz/atm; Doppler a few hundred MHz in the near-infrared. WMS reaches \(10^{-5}\)–\(10^{-6}\); CRDS \(L_\text{eff} = d/(1-R)\), 10 km for 0.5 m and 50 ppm mirrors. FTIR \(\Delta\tilde\nu = 1/x_\text{max}\). Raman cross-sections ~\(10^{-30}\) cm²/sr.</div>
<div class="box key"><b>Key idea</b>A molecule's spectrum identifies it, and its absorbance counts it. The art of trace sensing is measuring a part-per-million dip in the presence of larger noise: move the measurement to quiet frequencies (WMS), lengthen the path (multipass, cavities), or measure a time instead of an intensity (CRDS). Raman and FTIR trade that sensitivity for breadth, and chip spectrometers trade it for size, limited by path difference and étendue.</div>
`,
  quiz: [
    { q: "A ring-down cavity is 0.5 m long with mirrors of R = 0.9999. What is its effective path length?", o: ["50 m", "500 m", "50 km", "5 km"], a: 3, why: "L_eff = d/(1−R) = 0.5/10⁻⁴ = 5000 m. The empty-cavity ring-down time is 16.7 µs." },
    { q: "An FTIR's moving mirror travels 2 cm from zero path difference. What spectral resolution can it reach?", o: ["0.5 cm⁻¹", "0.25 cm⁻¹", "0.125 cm⁻¹", "4 cm⁻¹"], a: 1, why: "The path difference is twice the mirror travel, x_max = 4 cm, so Δν̃ ≈ 1/x_max = 0.25 cm⁻¹. Using the mirror travel directly gives the 0.5 cm⁻¹ trap." },
    { q: "A gas sample at 1 atm has a pressure-broadened line. The pressure is reduced to 0.2 atm, still well above the Doppler regime, with the mixing ratio unchanged. The peak absorbance:", o: ["Falls by 5×", "Falls by 25×", "Stays about the same", "Rises by 5×"], a: 2, why: "Number density falls 5× but the Lorentzian width also falls 5×, raising the peak cross-section 5×. The integrated absorbance falls 5×; the peak stays the same." },
    { q: "A Raman system is switched from 785 nm to 532 nm excitation at the same power. By roughly how much does the Raman scattering per molecule increase?", o: ["4.7×", "1.5×", "2.2×", "3.2×"], a: 0, why: "Scattering scales as ν⁴: (785/532)⁴ ≈ 4.7. Fluorescence background usually rises too, which is why 785 nm is often chosen anyway." },
    { q: "A methane sensor has a noise-equivalent absorbance of 10⁻⁴, and 1 ppm·m of methane gives A = 1.6×10⁻⁵. What path is needed for 0.5 ppm to give a signal equal to the noise?", o: ["1.25 m", "6.25 m", "12.5 m", "125 m"], a: 2, why: "1.6×10⁻⁵ × 0.5 × L = 10⁻⁴ gives L = 12.5 m." },
  ],
});

MODULES.push({
  id: "sen-imaging",
  group: "Optical sensing",
  title: "Hyperspectral imaging",
  minutes: 45,
  summary: "A hyperspectral imager records a full spectrum at every pixel, producing a data cube of two spatial dimensions and one spectral. This chapter covers how the cube is acquired (pushbroom, filter-based and snapshot systems), the trade-offs between spectral resolution, spatial resolution, speed and signal-to-noise ratio, the detector materials for each band, and the processing and applications that make the data useful.",
  objectives: [
    "Describe the hyperspectral data cube and estimate its size and data rate for a given sensor",
    "Compare pushbroom, filter-scanning and snapshot architectures by how they sample the cube and what they cost in light and time",
    "Compute the photon budget and shot-noise SNR of a pixel in one spectral band, and show how SNR trades against spectral resolution, pixel size and speed",
    "Choose between Si, InGaAs and HgCdTe detectors from the cut-off wavelength each band needs",
    "Explain how calibrated reflectance spectra are classified, and match applications to the spectral features they use",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A recycling plant receives a mixed stream of plastic waste on a conveyor belt moving at 3 m/s. PET bottles, polyethylene, polypropylene and PVC must be separated, because a few hundred ppm of PVC ruins a batch of recycled PET. Clear PET and clear PVC look identical to the eye and to a colour camera. In the short-wave infrared, between 1 and 2.5 µm, they do not: overtone and combination bands of C–H, O–H and C=O bonds give each polymer a distinct absorption pattern, as the Spectroscopy chapter explained. A camera that records a spectrum at every pixel, fast enough to image the whole belt, can tell the sorter which air jet to fire at which object. That camera is a <b>hyperspectral imager</b>.</p>
<p>The same idea serves geologists mapping clay minerals from aircraft, farmers spotting crop stress before it is visible, food plants finding bone fragments in chicken fillets, and satellites mapping methane plumes. In each case the question is how to acquire a three-dimensional data set with a two-dimensional detector, and how much light each spectral sample receives.</p>

<h2>The data cube</h2>
<p>A hyperspectral image is a <b>data cube</b> \(I(x, y, \lambda)\): two spatial coordinates and one spectral. Each pixel holds a spectrum, and each spectral band is an image. The distinction from a colour or <b>multispectral</b> camera (3 to perhaps 15 broad, separated bands chosen for one task) is that hyperspectral systems sample the spectrum contiguously, typically in 5–10 nm steps over hundreds of bands, so that absorption features can be resolved and identified rather than merely detected.</p>
<figure>
<svg viewBox="0 0 720 230">
  <polygon points="80,70 260,70 300,40 120,40" fill="#76b900" opacity="0.25" stroke="#76b900"/>
  <rect x="80" y="70" width="180" height="140" fill="none" stroke="#76b900" stroke-width="2"/>
  <polygon points="260,70 300,40 300,180 260,210" fill="#9b7bff" opacity="0.2" stroke="#9b7bff"/>
  <line x1="80" y1="222" x2="260" y2="222" stroke="#8a8a8a"/><text x="160" y="220" class="m" font-size="12" dy="-4">x</text>
  <line x1="70" y1="70" x2="70" y2="210" stroke="#8a8a8a"/><text x="54" y="145" class="m" font-size="12">y</text>
  <line x1="262" y1="222" x2="302" y2="192" stroke="#8a8a8a"/><text x="288" y="222" class="m" font-size="12">λ</text>
  <line x1="170" y1="130" x2="210" y2="100" stroke="#f5a524" stroke-width="3"/>
  <text x="120" y="30" class="m" font-size="12">one band = one image</text>
  <line x1="360" y1="190" x2="680" y2="190" stroke="#8a8a8a"/><line x1="360" y1="190" x2="360" y2="40" stroke="#8a8a8a"/>
  <polyline points="360,160 400,150 440,120 470,70 520,75 560,82 580,130 600,95 640,105 680,140" fill="none" stroke="#f5a524" stroke-width="2.5"/>
  <text x="600" y="210" class="m" font-size="12">wavelength</text><text x="368" y="52" class="m" font-size="12">reflectance</text>
  <text x="470" y="60" font-size="12">spectrum of one pixel</text>
</svg>
<figcaption>The data cube. A slice at constant wavelength is an image; a column through one pixel (orange) is that pixel's spectrum.</figcaption>
</figure>
<p>Cubes are large. A pushbroom SWIR camera with 640 spatial pixels and 256 bands at 12-bit depth, stored as 16 bits, produces 330 kB per line; at 400 lines per second that is 130 MB/s, about 470 GB per hour. Real-time sorting therefore classifies the data on the fly, and airborne systems record to large solid-state drives.</p>

<h2>Acquiring the cube</h2>
<p>A detector array has two dimensions, so one of the cube's three must be obtained by scanning, by multiplexing, or by sacrificing pixels.</p>
<h3>Pushbroom (line scan)</h3>
<p>A slit at the image plane of a lens selects one line of the scene. A spectrometer (a grating or prism with relay optics) disperses that line across a two-dimensional detector, so one detector axis carries the spatial coordinate along the slit and the other carries wavelength. The second spatial axis comes from motion: an aircraft's flight, a conveyor, or a scanning mirror. Each frame is one line of the scene with every band, all exposed simultaneously.</p>
<p>Pushbroom systems give the best spectral quality and are the standard for airborne, satellite and industrial sorting work. They need steady relative motion, and the line rate is fixed by the ground sample distance (GSD) and speed: \(f_\text{line} = v/\text{GSD}\), with the integration time no longer than \(1/f_\text{line}\). Two aberrations specific to imaging spectrometers must be held to a small fraction of a pixel (often below 0.1–0.2 pixel): <b>smile</b>, the curvature of a monochromatic slit image across the detector, which shifts band centres from one side of the field to the other, and <b>keystone</b>, a wavelength-dependent magnification, which mixes neighbouring ground pixels into one spectrum.</p>
<p>A whiskbroom scanner, the older airborne design, sweeps a single pixel across the track with a rotating mirror and disperses it onto a linear array; it has one spectrometer for all pixels (excellent uniformity) but very short dwell time per pixel.</p>
<h3>Spectral scanning (filter-based)</h3>
<p>Alternatively, image the whole scene through a tunable filter and step through the bands: a filter wheel, a liquid-crystal tunable filter, an acousto-optic tunable filter, or a tunable Fabry–Pérot etalon (MEMS or piezo-actuated). Each frame is a full image in one band. The approach suits static scenes such as microscopy, art conservation and laboratory inspection, and needs no motion, but a moving or changing scene produces spectra assembled from different moments and misregistered pixels. Each band also uses only the light in its own passband for a fraction \(1/N_\lambda\) of the total acquisition time.</p>
<p>A cheap variant, the spatiospectral scanner, puts a <b>linearly variable filter</b> directly on the sensor, so that each row of pixels sees a different wavelength, and builds the cube as the scene moves across the rows.</p>
<h3>Snapshot</h3>
<p>Snapshot imagers capture the whole cube in one exposure. The commonest commercial form deposits a mosaic of Fabry–Pérot filters on the pixels, like a Bayer colour filter but with 16 or 25 bands in a 4×4 or 5×5 tile. The spatial resolution falls by the tile size in each direction, adjacent filters leak into each other, and band count is limited to tens. Other snapshot designs slice the image with mirror arrays or fibre bundles onto a spectrometer (integral field spectroscopy, standard in astronomy), or encode the cube with a coded aperture and disperser and reconstruct it computationally (compressive designs such as CASSI). Snapshot systems are the choice for hand-held, drone and dynamic scenes such as surgery, where scanning would blur.</p>
<table>
<tr><th>Architecture</th><th>Each frame holds</th><th>Bands</th><th>Strengths</th><th>Weaknesses</th></tr>
<tr><td>Pushbroom</td><td>One line, all bands</td><td class="r">100–400</td><td>Best spectral fidelity, all bands simultaneous</td><td>Needs uniform motion, smile and keystone</td></tr>
<tr><td>Filter scanning</td><td>All pixels, one band</td><td class="r">10–100s</td><td>Full spatial resolution, flexible bands</td><td>Static scenes only, slow</td></tr>
<tr><td>Snapshot mosaic</td><td>Whole cube, coarse</td><td class="r">9–25</td><td>Video rate, no moving parts, compact</td><td>Spatial resolution / tile size, crosstalk</td></tr>
<tr><td>Snapshot computational</td><td>Encoded cube</td><td class="r">tens–100</td><td>High light throughput</td><td>Reconstruction artefacts, calibration</td></tr>
</table>
<details class="worked" open><summary>Worked problem: what a 5×5 mosaic sensor gives up</summary>
<p>A 2048 × 1088 CMOS sensor carries a 5×5 Fabry–Pérot mosaic covering 600–875 nm in 25 bands. Each band is sampled at one pixel in 25, so each band image is 409 × 217 samples: a 0.09-megapixel image per band from a 2.2-megapixel sensor, unless the missing values are interpolated (demosaicing) with the risk of spectral artefacts at edges. The same sensor behind a pushbroom spectrometer would deliver 2048 spatial pixels across the track, with up to 1088 spectral samples (in practice binned to around 100–200 bands), and the along-track resolution would depend only on the line rate.</p>
</details>

<h2>Spectral resolution and signal-to-noise ratio</h2>
<p>In a grating imaging spectrometer the spectral bandwidth of each band is roughly the slit width imaged onto the detector, converted to wavelength by the dispersion. A narrower slit gives finer resolution but less light; this is the same throughput–resolution trade as in any spectrometer. Two quantities are often confused: the <b>spectral sampling</b> (band spacing) and the <b>spectral resolution</b> (the full width at half maximum of each band's response). Well-designed systems have a resolution about 1–1.5 times the sampling interval.</p>
<h3>The photon budget</h3>
<p>For a Lambertian surface of reflectance \(\rho\) under solar spectral irradiance \(E_\lambda\), the spectral radiance is \(L_\lambda = \rho E_\lambda/\pi\). A camera of f-number \(F\) and transmission \(\tau\) produces, for a scene much farther away than the focal length, a spectral irradiance on the focal plane of \(\pi L_\lambda \tau/(4F^2)\) (the radiometry of the Rays, beams and imaging chapter). The number of photoelectrons collected in a pixel of area \(A_p\), bandwidth \(\Delta\lambda\), integration time \(t\) and quantum efficiency \(\eta\) is</p>
$$N_e = \frac{\pi L_\lambda\,\tau}{4F^2}\,A_p\,\Delta\lambda\,t\,\eta\,\frac{\lambda}{hc}.$$
<p>Every factor that improves the cube's resolution in some dimension, a smaller pixel, a narrower band or a shorter integration (faster scanning or finer along-track sampling), reduces \(N_e\). When shot noise dominates, the signal-to-noise ratio is \(\sqrt{N_e}\); with read noise \(\sigma_r\) and dark current \(N_d\),</p>
$$\text{SNR} = \frac{N_e}{\sqrt{N_e + N_d + \sigma_r^2}} .$$
<details class="worked"><summary>Worked problem: SNR of a drone pushbroom in the red and in the SWIR</summary>
<p>A drone flies at 10 m/s with a 5 cm GSD, so the line rate is 200 lines/s and the integration time at most 5 ms; take 4 ms. At 650 nm under a high sun, \(E_\lambda \approx 1.0\) W/m²/nm; with \(\rho = 0.3\), \(L_\lambda = 0.095\) W/m²/sr/nm. The camera is f/2.8 with \(\tau = 0.5\), pixels of 10 µm (\(A_p = 10^{-10}\) m²), \(\Delta\lambda = 5\) nm and \(\eta = 0.6\).</p>
<p>Focal-plane irradiance per nm: \(\pi\times0.095\times0.5/(4\times7.84) = 4.8\times10^{-3}\) W/m²/nm. Power on the pixel in the band: \(4.8\times10^{-3}\times10^{-10}\times5 = 2.4\times10^{-12}\) W. A 650 nm photon carries \(3.06\times10^{-19}\) J, so this is \(7.8\times10^6\) photons/s; in 4 ms with \(\eta = 0.6\), \(N_e \approx 19{,}000\). With 20 e<sup>−</sup> read noise, SNR \(\approx 19{,}000/\sqrt{19{,}400} \approx 136\).</p>
<p>At 2200 nm the solar irradiance at ground level is about 0.08 W/m²/nm, 12 times lower, while each photon carries 3.4 times less energy, so the photon flux is about 3.7 times lower: \(N_e \approx 5{,}000\) for the same optics and quantum efficiency, and SNR about 70 before dark current. HgCdTe dark current in a 4 ms frame, and the stronger absorption of the atmosphere, typically reduce the SWIR SNR further. Halving the bandwidth to 2.5 nm costs a factor of \(\sqrt{2}\) in shot-limited SNR; binning two adjacent bands, or two pixels, buys it back at the cost of resolution.</p>
</details>
<p>For airborne and satellite sensors the SNR is quoted at a reference radiance, and modern imaging spectrometers achieve a few hundred in the visible and near-infrared and 100–200 in the SWIR. Many applications are limited not by noise but by calibration and by atmospheric correction.</p>

<h2>Detectors</h2>
<p>A photon is detected only if its energy exceeds the bandgap, so the cut-off wavelength is \(\lambda_c \approx 1.24\ \mu\text{m}/E_g[\text{eV}]\) (see the Bands, carriers and doping chapter). Thermally generated dark current rises steeply as the bandgap narrows, roughly as \(e^{-E_g/k_BT}\), so longer cut-offs need colder detectors.</p>
<table>
<tr><th>Material</th><th class="r">Band</th><th>Cooling</th><th class="r">Peak QE</th><th>Notes</th></tr>
<tr><td>Silicon CMOS or CCD</td><td class="r">0.4–1.0 µm</td><td>None, or thermoelectric</td><td class="r">60–90%</td><td>Cheap, megapixel formats; QE falls past 900 nm, cut-off 1.1 µm</td></tr>
<tr><td>InGaAs (lattice-matched)</td><td class="r">0.9–1.7 µm</td><td>Thermoelectric or none</td><td class="r">70–85%</td><td>\(E_g = 0.75\) eV; 640 × 512 common, up to about 1280 × 1024; costlier than silicon by one to two orders of magnitude</td></tr>
<tr><td>Extended InGaAs</td><td class="r">to 2.2–2.6 µm</td><td>Thermoelectric, deep</td><td class="r">60–75%</td><td>Strained layers, much higher dark current</td></tr>
<tr><td>HgCdTe (MCT)</td><td class="r">1–2.5, 3–5, 8–12 µm</td><td>Stirling cooler, 80–200 K</td><td class="r">60–80%</td><td>Cut-off tuned by Cd fraction; standard for SWIR to LWIR science instruments</td></tr>
<tr><td>Emerging: QD on CMOS, T2SL</td><td class="r">1–2 µm; 3–12 µm</td><td>None to cryogenic</td><td class="r">20–60%</td><td>PbS quantum dots on silicon readouts are cheap but lower QE; superlattices compete with MCT in the thermal infrared</td></tr>
</table>
<p>Cooling and cost shape system design. A VNIR pushbroom with a silicon sensor costs a few thousand to tens of thousands of dollars; a SWIR system with a cooled MCT focal plane costs ten times more and needs a cooler that adds mass, power and a service life. Many applications are chosen around the 1.7 µm InGaAs edge: plastic sorting and food inspection can use the 1.0–1.7 µm region, while the 2.1–2.4 µm features of clays, carbonates and methane need extended InGaAs or MCT.</p>

<h2>From cube to answer</h2>
<p>Raw digital numbers are not spectra. Processing follows a standard chain:</p>
<ul>
<li><b>Radiometric calibration</b>: subtract dark frames, divide by a flat field, and convert to radiance using lab calibration against an integrating sphere. Industrial systems image a white reference tile and report reflectance directly.</li>
<li><b>Atmospheric correction</b> for airborne and satellite data: remove the path radiance and the absorption of water vapour, oxygen and carbon dioxide with a radiative transfer model. The water bands at 1.4 and 1.9 µm are nearly opaque and are usually discarded.</li>
<li><b>Analysis</b>. Many methods treat each spectrum as a vector \(\mathbf{x}\) with one component per band. The <b>spectral angle</b> between \(\mathbf{x}\) and a library spectrum \(\mathbf{r}\),
$$\theta = \arccos\frac{\mathbf{x}\cdot\mathbf{r}}{|\mathbf{x}|\,|\mathbf{r}|},$$
is unchanged when the illumination scales the whole spectrum, so a shaded object matches as well as a sunlit one. <b>Linear unmixing</b> models a pixel as a weighted sum of pure "endmember" spectra, \(\mathbf{x} = \sum_k a_k \mathbf{e}_k + \mathbf{n}\), with \(a_k \ge 0\) and \(\sum a_k = 1\), and estimates the fraction of each material in a pixel larger than any one object. Principal-component analysis compresses hundreds of correlated bands to a few significant components, and supervised machine-learning classifiers, trained on labelled pixels, dominate industrial sorting.</li>
</ul>

<h2>Applications</h2>
<table>
<tr><th>Field</th><th>Spectral region and features</th><th>Typical system</th></tr>
<tr><td>Recycling and sorting</td><td>SWIR 1.0–1.7 µm C–H and O–H overtones distinguish PET, PE, PP, PVC, PS; also textiles and wood</td><td>InGaAs pushbroom over a belt at 2–4 m/s, air-jet ejection</td></tr>
<tr><td>Food and agriculture</td><td>VNIR red edge (680–750 nm) and chlorophyll; SWIR water, fat and protein bands; bruising and contamination</td><td>Si and InGaAs pushbroom on lines; snapshot or pushbroom on drones</td></tr>
<tr><td>Mining and geology</td><td>SWIR Al–OH near 2.2 µm, Mg–OH and carbonate near 2.3–2.35 µm, iron oxides in the VNIR; LWIR silicates</td><td>Drill-core scanners, airborne and satellite mapping</td></tr>
<tr><td>Earth observation</td><td>0.4–2.5 µm, about 200–250 bands at 30–60 m GSD (EnMAP, PRISMA, EMIT); methane in the 2.3 µm band</td><td>Satellite pushbroom with MCT SWIR focal planes</td></tr>
<tr><td>Medical and life sciences</td><td>Oxy- and deoxyhaemoglobin in the visible and near-infrared for tissue oxygenation and perfusion</td><td>Snapshot and filter-scanning cameras in surgery and microscopy</td></tr>
<tr><td>Pharma, art and security</td><td>Tablet uniformity, pigment identification and underdrawings, explosives and counterfeit detection</td><td>Filter scanning and pushbroom on static samples</td></tr>
</table>
<details class="worked"><summary>Worked problem: specifying the plastics sorter</summary>
<p>The belt is 1.2 m wide and moves at 3 m/s; flakes and bottles larger than 10 mm must be classified. Sampling at 2.5 mm across the belt needs 480 spatial pixels, so a 640-pixel InGaAs sensor covers the width with margin. The same 2.5 mm along the belt needs \(3/0.0025 = 1{,}200\) lines/s, so the integration time is at most 0.83 ms. Polymer features in 1.0–1.7 µm are tens of nanometres wide, so 10 nm resolution (about 70 bands) is ample, and binning spectral rows by two or three raises the SNR at this short exposure. Strong halogen illumination of the belt, rather than daylight, makes the photon budget work. The data rate is \(640\times70\times2\ \text{bytes}\times1200 \approx 110\) MB/s, classified in real time, with each decision passed to an ejector array a few tens of centimetres downstream, which leaves roughly 100 ms for the whole chain.</p>
</details>

<div class="box num"><b>Numbers to remember</b>Hyperspectral: hundreds of contiguous 5–10 nm bands. Pushbroom line rate \(v/\text{GSD}\). Shot-limited SNR \(\propto\sqrt{A_p\,\Delta\lambda\,t}/F\). Cut-offs: Si 1.1 µm, InGaAs 1.7 µm, extended InGaAs 2.2–2.6 µm, MCT tunable to beyond 12 µm. Solar irradiance near 650 nm about 1 W/m²/nm, near 2.2 µm about 0.08.</div>
<div class="box key"><b>Key idea</b>A two-dimensional detector cannot record a three-dimensional cube at once, so every hyperspectral design decides which dimension to scan, multiplex or sacrifice. Pushbroom systems scan space and give the best spectra, filter systems scan wavelength, and snapshot systems sacrifice resolution for speed. In all of them each spectral sample gets only a sliver of the light, so resolution in any dimension is bought with signal-to-noise ratio.</div>
`,
  quiz: [
    { q: "A pushbroom imager on a drone flying at 8 m/s must give a 4 cm ground sample distance along track. What is the longest possible integration time?", o: ["0.5 ms", "5 ms", "2 ms", "20 ms"], a: 1, why: "Line rate = v/GSD = 8/0.04 = 200 lines/s, so each line can integrate for at most 1/200 s = 5 ms." },
    { q: "Which detector is needed to map the Al–OH clay feature near 2.2 µm?", o: ["Silicon CMOS", "Lattice-matched InGaAs", "Extended InGaAs or HgCdTe", "Any of these, with a filter"], a: 2, why: "Silicon cuts off near 1.1 µm and standard InGaAs near 1.7 µm; 2.2 µm needs extended InGaAs or MCT." },
    { q: "In a shot-noise-limited imager, both the spectral bandwidth and the integration time are halved. The SNR:", o: ["Halves", "Falls by √2", "Falls by 4×", "Is unchanged"], a: 0, why: "Collected photoelectrons fall by 4×, and shot-limited SNR = √N_e falls by √4 = 2." },
    { q: "A snapshot camera puts a 4×4 filter mosaic on a 2048 × 2048 sensor. How many samples does each band image have, without interpolation?", o: ["2048 × 2048", "1024 × 1024", "128 × 128", "512 × 512"], a: 3, why: "Each band occupies one pixel per 4×4 tile, so each band image is 2048/4 × 2048/4 = 512 × 512." },
    { q: "Why is the spectral angle a useful classifier for outdoor scenes?", o: ["It is unchanged when illumination scales the whole spectrum", "It removes atmospheric water absorption", "It corrects keystone distortion", "It increases the SNR of dark pixels"], a: 0, why: "Scaling x by a constant leaves the angle between x and the reference unchanged, so shadowed and sunlit pixels of one material match the same library spectrum." },
  ],
});

MODULES.push({
  id: "sen-gyro",
  group: "Optical sensing",
  title: "Optical gyroscopes",
  minutes: 50,
  summary: "Light sent both ways around a rotating loop returns at slightly different times. That Sagnac effect is the basis of the ring laser gyroscopes and fibre-optic gyroscopes that navigate aircraft, ships, submarines and spacecraft. This chapter derives the effect, explains why it is so small and how the two technologies measure it, and relates the specifications (bias stability, angle random walk, scale factor) to navigation performance.",
  objectives: [
    "Derive the Sagnac phase and frequency splitting and compute them for Earth's rotation in a realistic fibre coil and ring laser",
    "Explain lock-in in a ring laser gyroscope and how mechanical dither overcomes it",
    "Describe the minimum reciprocal configuration of a fibre-optic gyroscope, its bias modulation at the proper frequency, and the error sources it suppresses",
    "Read an Allan deviation plot for angle random walk and bias instability, and relate these to gyrocompassing accuracy and navigation drift",
    "Compare RLG, FOG, resonant, integrated photonic and MEMS gyroscopes by performance grade",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A submarine stays submerged for weeks without GNSS. An airliner must continue to navigate if satellite signals are jammed, and a survey drone must know its attitude to a fraction of a degree to place its LiDAR points (the LiDAR chapter). All three carry an <b>inertial navigation system</b> (INS): three accelerometers and three gyroscopes, integrated over time to give attitude, velocity and position from a known starting point.</p>
<p>The gyroscopes set the quality. An INS must find north by sensing Earth's rotation, 15.04°/h (\(7.29\times10^{-5}\) rad/s), and a gyro bias of \(\varepsilon\) gives a heading error of about \(\varepsilon/(\Omega_E\cos\varphi)\) at latitude \(\varphi\). To find north to 1 mrad at 45° latitude, the gyro bias must be below \(15.04\times0.707\times10^{-3} \approx 0.01\)°/h: one ten-thousandth of Earth's rate, or about one revolution in 4 years. That is the definition of a <b>navigation-grade</b> gyroscope, and since the 1980s the instruments that meet it at practical cost have been optical.</p>

<h2>The Sagnac effect</h2>
<p>Send two beams in opposite directions around a closed loop of radius \(r\) that rotates at angular rate \(\Omega\) about its axis. In the inertial frame, while light travels around the loop, the starting point moves. The co-rotating beam must travel farther to catch it, the counter-rotating beam less. For a single circular loop in vacuum, the co-rotating beam takes \(t_+ = 2\pi r/(c - r\Omega)\) and the counter-rotating beam \(t_- = 2\pi r/(c + r\Omega)\), so</p>
$$\Delta t = t_+ - t_- \approx \frac{4\pi r^2\Omega}{c^2} = \frac{4A\Omega}{c^2},$$
<p>where \(A\) is the enclosed area. The result holds for any loop shape (with \(A\) the area projected normal to the rotation axis) and, by a relativistic argument, is independent of the refractive index of a medium filling the loop: the medium slows both beams, but the moving medium's Fresnel drag cancels the index dependence exactly. The corresponding phase difference at vacuum wavelength \(\lambda\) is</p>
$$\Delta\phi_s = \frac{2\pi c\,\Delta t}{\lambda} = \frac{8\pi A}{\lambda c}\,\Omega .$$
<p>For a coil of \(N\) turns of diameter \(D\), the area is multiplied by \(N\), and with fibre length \(L = N\pi D\),</p>
$$\Delta\phi_s = \frac{2\pi L D}{\lambda c}\,\Omega .$$
<p>The ratio \(\Delta\phi_s/\Omega\) is the <b>scale factor</b>, proportional to the product of fibre length and coil diameter.</p>
<details class="worked" open><summary>Worked problem: how small the Sagnac phase is</summary>
<p>A single loop of area 1 m² at 633 nm sensing Earth's rate gives \(\Delta\phi_s = 8\pi\times1\times7.29\times10^{-5}/(6.33\times10^{-7}\times3\times10^8) = 9.6\times10^{-6}\) rad. Michelson and Gale detected Earth's rotation in 1925 with a loop of 0.2 km² for this reason.</p>
<p>A fibre coil of \(L = 1\) km and \(D = 10\) cm at 1550 nm has scale factor \(2\pi\times1000\times0.1/(1.55\times10^{-6}\times3\times10^8) = 1.35\) s. Earth's rate produces \(9.9\times10^{-5}\) rad, about 0.1 mrad. A navigation-grade bias of 0.01°/h (\(4.8\times10^{-8}\) rad/s) corresponds to \(6.5\times10^{-8}\) rad of phase. The fibre-optic gyro must measure the phase difference between two beams that have each travelled a kilometre of fibre to better than one part in \(10^{7}\) of a radian, stable over hours, in a vibrating and temperature-cycling vehicle.</p>
</details>

<h2>Ring laser gyroscopes</h2>
<p>Instead of measuring a phase, put the gain medium inside the loop. A <b>ring laser gyroscope</b> (RLG) is a helium–neon laser at 633 nm whose cavity is a closed triangle or square of mirrors machined into a block of low-expansion glass ceramic. Two laser modes oscillate in opposite directions. Each must fit an integer number of wavelengths into the round trip, and rotation makes the effective round-trip length differ by \(c\Delta t = 4A\Omega/c\) between them, so their optical frequencies differ by</p>
$$\Delta f = \frac{4A}{\lambda P}\,\Omega ,$$
<p>with \(P\) the perimeter. A small fraction of each beam leaks through one mirror; combining the two on a photodiode produces fringes at \(\Delta f\), and each fringe that passes corresponds to an angle increment \(\lambda P/(4A)\). The RLG is a rate-integrating gyro with a digital output: counting fringes measures angle directly.</p>
<details class="worked"><summary>Worked problem: an RLG's numbers</summary>
<p>An equilateral triangle of 10 cm sides has \(P = 0.3\) m and \(A = 4.33\times10^{-3}\) m². The scale factor is \(4A/(\lambda P) = 0.01732/(6.33\times10^{-7}\times0.3) = 9.1\times10^4\) Hz per rad/s. Earth's rate gives a beat of 6.6 Hz; a 100°/s manoeuvre gives 159 kHz. Each fringe is \(1/(9.1\times10^4) = 1.1\times10^{-5}\) rad, or 2.3 arcseconds, and electronic fringe interpolation subdivides it further.</p>
</details>
<h3>Lock-in</h3>
<p>The RLG has one serious flaw. Every mirror scatters a tiny fraction (of order \(10^{-6}\)) of each beam into the opposite direction. This backscatter couples the two counter-propagating oscillators, and, like two coupled pendulum clocks, they pull each other's frequencies together. The phase difference \(\psi\) between the beams obeys the Adler equation,</p>
$$\frac{d\psi}{dt} = 2\pi K\Omega - \Omega_L \sin\psi ,$$
<p>with \(K\) the scale factor and \(\Omega_L\) the lock-in coupling in the same units. For \(|2\pi K\Omega| < \Omega_L\) there is a steady solution: the beams lock to a common frequency and the output is zero, a dead band. Above it, the beat frequency is \(\sqrt{(2\pi K\Omega)^2 - \Omega_L^2}/(2\pi)\), which approaches the ideal value only well above threshold. Lock-in thresholds are typically 0.01–0.1°/s (tens to hundreds of degrees per hour, several to tens of times Earth's rate), even with superpolished mirrors whose scatter losses are a few ppm.</p>
<p>The standard cure is <b>mechanical dither</b>: the laser block is oscillated about its sensing axis by a piezo-driven spring at a few hundred hertz with an amplitude of a few hundred arcseconds, so that the gyro spends almost all its time far above lock-in. The dither rate is subtracted from the output. Each time the dither reverses, the gyro briefly passes through the dead band and accumulates a small random phase error; these errors add as a random walk and give the RLG an <b>angle random walk</b> of about 0.001–0.003°/√h. Random variation of the dither amplitude prevents the errors from adding coherently. Alternatives without moving parts, such as multi-oscillator (four-mode) gyros with Faraday bias, have also flown.</p>
<p>RLGs combine excellent scale-factor stability (1 ppm-class) and linearity with bias stabilities of 0.001–0.01°/h, which made them the standard gyro of commercial aircraft inertial reference systems from the 1980s onwards. Their drawbacks are a high-voltage plasma discharge, helium permeation through the block that limits lifetime, precision optical fabrication, and the dither mechanism's noise and vibration.</p>

<h2>Fibre-optic gyroscopes</h2>
<p>The <b>interferometric fibre-optic gyroscope</b> (IFOG, usually just FOG) measures \(\Delta\phi_s\) directly in a passive coil. Because the Sagnac phase is tiny, every other phase difference between the two beams must be smaller still, and the design is built around one principle: <b>reciprocity</b>. Two beams that travel exactly the same path in opposite directions acquire identical phases from the fibre's length, index, birefringence and slow temperature changes. Only nonreciprocal effects, of which rotation is the intended one, can separate them.</p>
<h3>The minimum reciprocal configuration</h3>
<figure>
<svg viewBox="0 0 720 220">
  <rect x="20" y="90" width="80" height="40" rx="6" fill="none" stroke="#76b900" stroke-width="2"/><text x="30" y="115" font-size="12">Source</text>
  <rect x="20" y="160" width="80" height="40" rx="6" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="40" y="185" font-size="12">PD</text>
  <rect x="140" y="110" width="70" height="40" rx="6" fill="none" stroke="#8a8a8a" stroke-width="2"/><text x="146" y="135" font-size="12">coupler</text>
  <line x1="100" y1="110" x2="140" y2="122" stroke="#8a8a8a" stroke-width="2"/><line x1="100" y1="180" x2="140" y2="140" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="210" y1="130" x2="250" y2="130" stroke="#8a8a8a" stroke-width="2"/>
  <rect x="250" y="80" width="190" height="100" rx="6" fill="none" stroke="#9b7bff" stroke-width="2"/>
  <text x="262" y="100" font-size="12">integrated optic chip</text>
  <line x1="250" y1="130" x2="320" y2="130" stroke="#f5a524" stroke-width="2"/><text x="262" y="150" class="m" font-size="11">polarizer</text>
  <line x1="320" y1="130" x2="440" y2="110" stroke="#f5a524" stroke-width="2"/><line x1="320" y1="130" x2="440" y2="150" stroke="#f5a524" stroke-width="2"/>
  <rect x="370" y="140" width="40" height="10" fill="#9b7bff" opacity="0.5"/><text x="360" y="172" class="m" font-size="11">phase mod.</text>
  <line x1="440" y1="110" x2="520" y2="70" stroke="#8a8a8a" stroke-width="2"/><line x1="440" y1="150" x2="520" y2="170" stroke="#8a8a8a" stroke-width="2"/>
  <ellipse cx="600" cy="120" rx="80" ry="60" fill="none" stroke="#76b900" stroke-width="3"/>
  <ellipse cx="600" cy="120" rx="72" ry="53" fill="none" stroke="#76b900" stroke-width="1"/>
  <ellipse cx="600" cy="120" rx="64" ry="46" fill="none" stroke="#76b900" stroke-width="1"/>
  <text x="560" y="125" font-size="12">PM fibre coil</text><text x="565" y="142" class="m" font-size="11">L ~ 0.2–5 km</text>
  <line x1="520" y1="70" x2="560" y2="72" stroke="#8a8a8a" stroke-width="2"/><line x1="520" y1="170" x2="560" y2="168" stroke="#8a8a8a" stroke-width="2"/>
  <text x="140" y="210" class="m" font-size="12">both returning beams pass the same polarizer and single-mode path before interfering</text>
</svg>
<figcaption>The minimum reciprocal configuration. A Y-junction on a lithium niobate chip splits and recombines the beams; the polarizer and the single-mode common path ensure that the two beams that interfere have travelled identical routes.</figcaption>
</figure>
<p>A broadband source feeds a coupler, then a polarizer and a single-mode spatial filter, then a Y-junction that splits the light into the two ends of a coil of polarization-maintaining fibre. The returning beams recombine at the Y-junction and pass back through the same polarizer and filter before the coupler sends them to the photodiode. Detecting at this <b>reciprocal port</b>, rather than at the other output of a splitter, is essential: at the other port the two beams have taken the splitter in different ways, and any splitter phase drift appears as false rotation. In practice the polarizer, Y-junction and phase modulators are integrated on one lithium niobate chip.</p>
<h3>Bias modulation at the proper frequency</h3>
<p>The detected intensity is \(I = \tfrac{1}{2}I_0(1 + \cos\Delta\phi_s)\), which has zero slope at zero rotation and cannot tell the sign of the rotation. A phase modulator at one end of the coil applies \(\phi_m(t)\). Each beam passes the modulator at a different time, one entering the coil and the other leaving it, separated by the coil transit time \(\tau = n_g L/c\), so the beams acquire a phase difference \(\phi_m(t) - \phi_m(t-\tau)\). Driving the modulator with a square wave of half-period \(\tau\), the <b>proper frequency</b> \(f_p = 1/(2\tau)\), switches the bias between \(+\pi/2\) and \(-\pi/2\), where the slope is greatest, and the difference between the two half-periods is proportional to \(\sin\Delta\phi_s\). For 1 km of fibre with \(n_g = 1.468\), \(\tau = 4.9\) µs and \(f_p = 102\) kHz.</p>
<p>Navigation-grade FOGs run <b>closed loop</b>: a digital phase ramp (serrodyne) applied to the same modulator adds a nonreciprocal phase that cancels \(\Delta\phi_s\), and the ramp's step size becomes the output. The response is linear over a wide range, and the scale factor depends on \(L\), \(D\) and the source's mean wavelength, which must therefore be stable to a few ppm (erbium-doped fibre ASE sources at 1530–1560 nm are favoured for this).</p>
<h3>Error sources and their cures</h3>
<ul>
<li><b>Rayleigh backscatter</b> (see the Distributed fibre sensing chapter) produces a parasitic wave that would interfere coherently with the main beams. A broadband source with a coherence length of tens of micrometres makes the backscatter incoherent with the signal except from a tiny region at the coil centre.</li>
<li>The <b>Kerr effect</b>: an intensity imbalance between the counter-propagating beams gives a nonreciprocal index change. A broadband source averages it to near zero.</li>
<li><b>Polarization nonreciprocity</b>: light that couples to the other polarization mode travels a different path. Polarization-maintaining fibre and a high-extinction polarizer (better than 60 dB) suppress it.</li>
<li>The <b>Shupe effect</b>: a temperature change that reaches the two halves of the coil at different times produces a nonreciprocal phase, because the two beams pass a given section at different times. Symmetric quadrupolar or octupolar winding, which places fibre at equal distance from the coil midpoint side by side, reduces it by orders of magnitude.</li>
<li><b>Faraday effect</b>: a magnetic field along the fibre rotates the polarization nonreciprocally in the presence of residual twist. Magnetic shielding and PM fibre control it.</li>
</ul>
<h3>Noise and angle random walk</h3>
<p>The fundamental noise is shot noise. With \(\dot N\) photoelectrons per second at the detector, the phase can be measured to about \(1/\sqrt{\dot N}\) rad in one second. For 10 µW at 1550 nm with \(\eta = 0.8\), \(\dot N = 6.2\times10^{13}\) s<sup>−1</sup> and the phase noise is \(1.3\times10^{-7}\) rad/√Hz. Dividing by the 1.35 s scale factor gives \(9.4\times10^{-8}\) rad/s/√Hz, or 0.019 °/h/√Hz. The <b>angle random walk</b> (ARW) is this white rate noise expressed per square root of time, obtained by dividing by 60 (since \(\sqrt{1\ \text{h}} = 60\sqrt{1\ \text{s}}\)): about \(3\times10^{-4}\)°/√h. In practice the excess intensity noise of a broadband source, whose fractional noise density is about \(1/\sqrt{\Delta\nu}\) for an optical bandwidth \(\Delta\nu\), often exceeds shot noise, and high-performance FOGs use subtraction or optical techniques to suppress it.</p>

<h2>Specifying gyroscopes: the Allan deviation</h2>
<p>Gyro errors have several characters. A constant bias is calibrated out at turn-on; what matters is the part that varies. Integrating the gyro output for a time \(\tau\), repeatedly, and plotting the Allan deviation \(\sigma(\tau)\) of the averaged rate (the method introduced in the Spectroscopy chapter) separates them on a log–log plot:</p>
<ul>
<li><b>Angle random walk</b>: white rate noise, slope −1/2. \(\sigma(\tau) = N/\sqrt{\tau}\), where \(N\) is the ARW. The angle error grows as \(N\sqrt{t}\).</li>
<li><b>Bias instability</b>: the flat minimum, from flicker-like processes. This is the number usually quoted as "bias stability".</li>
<li><b>Rate random walk</b> and drift: slope +1/2 and steeper, at long times.</li>
</ul>
<figure>
<svg viewBox="0 0 720 220">
  <line x1="80" y1="190" x2="660" y2="190" stroke="#8a8a8a"/><line x1="80" y1="190" x2="80" y2="20" stroke="#8a8a8a"/>
  <text x="560" y="210" class="m" font-size="12">log averaging time τ</text><text x="88" y="32" class="m" font-size="12">log Allan deviation σ(τ)</text>
  <path d="M100 40 L330 140 Q380 160 430 150 L640 70" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <text x="150" y="80" font-size="12">slope −1/2: ARW</text><text x="330" y="180" font-size="12">bias instability</text><text x="520" y="80" font-size="12">slope +1/2: rate random walk</text>
  <line x1="380" y1="157" x2="380" y2="170" stroke="#f5a524" stroke-width="2"/>
</svg>
<figcaption>A typical Allan deviation curve for a gyroscope. White noise dominates at short averaging times, bias instability sets the floor, and slow random walk takes over at long times.</figcaption>
</figure>
<details class="worked"><summary>Worked problem: how long to find north</summary>
<p>A FOG has an ARW of 0.001°/√h and a bias instability of 0.003°/h. To measure Earth's rate component to 0.01°/h, white noise alone requires \(N/\sqrt{\tau} = 0.01\), so \(\sqrt{\tau} = 0.1\) h<sup>1/2</sup> and \(\tau = 0.01\) h = 36 s. The bias instability is below the target, so averaging can get there; a gyrocompass with this gyro finds north to about 1 mrad at mid-latitudes in a minute or two of stationary alignment. A tactical-grade gyro with a bias instability of 1°/h never gets there: its heading error would be about \(1/(15.04\times0.7) \approx 0.1\) rad, or 5°, however long it averages.</p>
<p>Heading error turns into position error. An aircraft at 250 m/s with a 1 mrad heading error drifts sideways at 0.25 m/s, or 0.9 km per hour. Combined with the Schuler-oscillation dynamics of inertial navigation, a 0.01°/h gyro gives the familiar navigation-grade drift of about one nautical mile (1.85 km) per hour.</p>
</details>

<h2>Resonant and integrated photonic gyroscopes</h2>
<p>A kilometre of PM fibre is expensive and bulky. A <b>resonant fibre-optic gyroscope</b> (RFOG) replaces it with a short fibre ring resonator, typically 5–20 m, and measures the difference between the clockwise and counter-clockwise resonance frequencies with a narrow-linewidth laser. For a circular ring of diameter \(D\) and index \(n\), the splitting is</p>
$$\Delta f = \frac{D}{n\lambda}\,\Omega ,$$
<p>and the resonance linewidth, narrowed by the finesse \(\mathcal{F}\), sets the resolution. In the shot-noise limit a resonator of finesse \(\mathcal{F}\) matches an IFOG of roughly \(\mathcal{F}/\pi\) to \(\mathcal{F}\) times its length (the factor depends on how the comparison is made), so a 10 m ring with a finesse of 100 rivals a kilometre coil. The price is that the source must now be coherent, which brings back the backscatter, Kerr and polarization errors that the broadband IFOG suppresses. Laboratory RFOGs have approached navigation-grade bias stability, but as of 2026 products are rare.</p>
<p><b>Integrated photonic gyroscopes</b> put the coil or resonator on a chip. Ultra-low-loss silicon nitride waveguides (0.1–1 dB/m in the best processes) allow spiral coils of several metres in a few square centimetres, and the polarizer, splitters, modulators and detectors can sit on the same or a bonded chip. The scale-factor problem is severe: \(L D\) for 5 m of waveguide on a 2 cm chip is 0.1 m², against 100 m² for a 1 km, 10 cm fibre coil, a factor of 1000. Chip IFOGs and chip resonator gyros reported to the mid-2020s reach roughly 0.1–10°/h, competitive with tactical-grade MEMS. Microresonator Brillouin laser gyros, in which counter-propagating Brillouin lasers in a high-Q disc or ring act as a miniature RLG, have detected Earth's rotation in research. Navigation grade on a chip remains a research goal, and integration is having its first commercial impact as the optics chip of conventional FOGs, replacing discrete couplers and lithium niobate.</p>

<h2>How the technologies compare</h2>
<table>
<tr><th>Grade</th><th class="r">Bias instability</th><th class="r">ARW</th><th>Typical technology</th><th>Uses</th></tr>
<tr><td>Consumer</td><td class="r">&gt;10°/h</td><td class="r">&gt;0.5°/√h</td><td>MEMS</td><td>Phones, game controllers, stabilisation</td></tr>
<tr><td>Industrial and tactical</td><td class="r">0.1–10°/h</td><td class="r">0.05–0.5°/√h</td><td>High-end MEMS, small FOG, chip gyros</td><td>Drones, munitions, robots, antenna stabilisation</td></tr>
<tr><td>Navigation</td><td class="r">~0.01°/h</td><td class="r">≲0.002°/√h</td><td>RLG, FOG, hemispherical resonator</td><td>Aircraft, ships, land vehicles, survey INS</td></tr>
<tr><td>Strategic</td><td class="r">≤0.001°/h</td><td class="r">≤0.0005°/√h</td><td>Large FOG, RLG, HRG</td><td>Submarines, ballistic missiles, spacecraft, telescopes</td></tr>
</table>
<p>Navigation-grade units drift about 1 nautical mile per hour unaided; strategic-grade units, for weeks-long submarine patrols, an order of magnitude less with periodic aiding. FOGs have taken much of the RLG's market since the 2000s because they have no plasma, no dither and a solid-state build that scales from tactical to strategic grade by coil size; RLGs remain strong in aircraft systems where their scale-factor stability and long heritage count. The hemispherical resonator gyro, a vibrating fused-silica shell, has become the main non-optical competitor at navigation and strategic grade. MEMS gyros dominate in volume, with billions shipped each year, and the best MEMS devices now approach the lower end of navigation grade in bias stability, which is the pressure driving integrated photonic gyro research.</p>

<div class="box num"><b>Numbers to remember</b>Earth rate 15.04°/h = \(7.29\times10^{-5}\) rad/s. Sagnac phase \(2\pi LD\Omega/(\lambda c)\): 1 km, 10 cm coil at 1550 nm gives 1.35 s, so Earth rate is 0.1 mrad. RLG beat \(4A\Omega/(\lambda P)\), lock-in ~0.01–0.1°/s. FOG proper frequency \(c/(2n_gL)\), about 100 kHz per km. Navigation grade: ~0.01°/h bias, ≲0.002°/√h ARW, ~1 nmi/h drift.</div>
<div class="box key"><b>Key idea</b>Rotation makes the round trip around a loop longer one way than the other, by an amount proportional to the enclosed area. The effect is minute, so a gyroscope is an exercise in rejecting every other difference between two counter-propagating beams: ring lasers turn the effect into a frequency and fight lock-in with dither; fibre gyros enlarge the area with kilometres of fibre and enforce strict reciprocity with a common path, a broadband source and careful winding.</div>
`,
  quiz: [
    { q: "A FOG has 2 km of fibre wound on a 15 cm diameter coil and works at 1550 nm. What Sagnac phase does Earth's rate (7.29×10⁻⁵ rad/s) produce with the axis vertical at the pole?", o: ["0.3 mrad", "3 mrad", "30 µrad", "0.3 rad"], a: 0, why: "Δφ = 2πLDΩ/(λc) = 2π×2000×0.15×7.29×10⁻⁵/(1.55×10⁻⁶×3×10⁸) ≈ 4.05 s × 7.29×10⁻⁵ ≈ 2.95×10⁻⁴ rad." },
    { q: "If a FOG coil's fibre were replaced with one of higher refractive index but the same length and coil geometry, the Sagnac phase for a given rotation rate would:", o: ["Rise in proportion to n", "Fall in proportion to n", "Rise in proportion to n²", "Stay the same"], a: 3, why: "The Sagnac phase depends only on the enclosed area (or L×D) and the vacuum wavelength; the medium's index cancels, as Fresnel drag ensures." },
    { q: "An RLG has a scale factor of 9.1×10⁴ Hz per rad/s. What beat frequency does it give at a rotation of 10°/s?", o: ["1.6 kHz", "9.1 kHz", "15.9 kHz", "910 kHz"], a: 2, why: "10°/s = 0.1745 rad/s, and 9.1×10⁴ × 0.1745 ≈ 15.9 kHz." },
    { q: "A gyro has an angle random walk of 0.002°/√h and negligible bias instability. How long must it average to resolve 0.01°/h?", o: ["14 s", "36 s", "144 s", "25 h"], a: 2, why: "σ = N/√τ gives √τ = 0.002/0.01 = 0.2 h^½, so τ = 0.04 h = 144 s." },
    { q: "Why do ring laser gyros use mechanical dither?", o: ["To average out mirror thermal expansion", "To keep the rotation rate away from the lock-in dead band caused by backscatter coupling", "To modulate the bias at the proper frequency", "To suppress the Shupe effect"], a: 1, why: "Backscatter couples the counter-propagating modes so they lock below a threshold rate; dithering keeps the gyro above it nearly all the time. Proper-frequency modulation and the Shupe effect belong to FOGs." },
  ],
});
