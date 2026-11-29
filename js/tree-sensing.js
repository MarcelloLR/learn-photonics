// Optical sensing tree: LiDAR, distributed fibre sensing, spectroscopy, hyperspectral imaging, optical gyroscopes.
MODULES.push({
  id: "sen-lidar",
  group: "Optical sensing",
  title: "LiDAR",
  minutes: 50,
  summary: "LiDAR measures distance by timing light, either as the round trip of a short pulse or as the beat between a frequency chirp and the chirp's echo. This chapter derives the range equation, the photon budget that limits every design, and the FMCW alternative that also measures velocity.",
  objectives: [
    "Compute range, timing resolution and received photon count for a pulsed time-of-flight LiDAR from the range equation",
    "Explain why 905 nm and 1550 nm systems use different detectors and how eye-safety limits shape the choice",
    "Derive the beat frequency, range resolution and Doppler shift of an FMCW LiDAR and separate range from velocity with a triangular chirp",
    "Compare mechanical, MEMS, optical phased array and flash beam steering by field of view, point rate and cost",
  ],
  body: String.raw`
<h2>Ranging with light</h2>
<p>A vehicle travelling at 30 m/s needs to know where a pedestrian is, 200 m ahead, to within about 10 cm, and needs that answer for a million points per second across the whole scene. A camera gives angles but not distance. Radar gives distance but, at 77 GHz with a 10 cm antenna, an angular resolution of about 2°, which at 200 m blurs the pedestrian into a 7 m patch. Light, with a wavelength four thousand times shorter, can form a beam of a fraction of a milliradian from a centimetre-scale aperture. <b>LiDAR</b> (light detection and ranging) is the combination: a narrow optical beam for angle, and timing for distance.</p>
<p>The simplest version sends a short pulse, waits for the echo, and converts the round-trip delay \(t\) to range:</p>
$$R = \frac{c\,t}{2}.$$
<p>The factor of two is the round trip. The numbers are worth memorizing: 1 ns of delay is 15 cm of range, and a target at 200 m returns the echo after 1.33 µs. A timing circuit with 100 ps resolution gives 1.5 cm of range resolution, which is routine for modern time-to-digital converters on CMOS.</p>

<h2>The signal chain</h2>
<p>Every LiDAR, pulsed or coherent, has the same five blocks. A <b>source</b> (a pulsed laser diode, a fibre laser, or a narrow-linewidth tunable laser) produces the light. <b>Transmit optics</b> collimate the light and a <b>scanner</b> points the beam. The return is gathered by a <b>receive aperture</b> and focused, through a narrowband filter, onto a <b>detector</b>. The detector's current is amplified (the transimpedance amplifier of the Photodetectors and fibre coupling chapter), digitized or time-stamped, and <b>processed</b> into a point cloud: range, angle and intensity for every shot, plus velocity in coherent systems.</p>
<figure>
<svg viewBox="0 0 720 200">
  <rect x="20" y="40" width="100" height="44" rx="6" fill="none" stroke="#76b900" stroke-width="2"/><text x="36" y="67" font-size="13">Laser</text>
  <rect x="160" y="40" width="100" height="44" rx="6" fill="none" stroke="#76b900" stroke-width="2"/><text x="170" y="67" font-size="13">Tx optics</text>
  <rect x="300" y="40" width="100" height="44" rx="6" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="318" y="67" font-size="13">Scanner</text>
  <line x1="120" y1="62" x2="160" y2="62" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="260" y1="62" x2="300" y2="62" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="400" y1="62" x2="600" y2="62" stroke="#f5a524" stroke-width="2" stroke-dasharray="6 4"/>
  <rect x="600" y="30" width="22" height="120" fill="#8a8a8a" opacity="0.5"/><text x="560" y="175" class="m" font-size="12">target, reflectance ρ</text>
  <line x1="600" y1="128" x2="400" y2="128" stroke="#f5a524" stroke-width="2" stroke-dasharray="2 4"/>
  <text x="460" y="52" class="m" font-size="12">beam out</text><text x="440" y="120" class="m" font-size="12">diffuse echo</text>
  <rect x="300" y="106" width="100" height="44" rx="6" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="306" y="133" font-size="13">Rx + filter</text>
  <rect x="160" y="106" width="100" height="44" rx="6" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="172" y="133" font-size="13">Detector</text>
  <rect x="20" y="106" width="100" height="44" rx="6" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="28" y="133" font-size="13">TIA, TDC</text>
  <line x1="300" y1="128" x2="260" y2="128" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="160" y1="128" x2="120" y2="128" stroke="#8a8a8a" stroke-width="2"/>
  <text x="20" y="185" class="m" font-size="12">then processing: point cloud of range, angle, intensity (and velocity)</text>
</svg>
<figcaption>The LiDAR signal chain. The transmit path is limited by eye safety, the return path by the photon budget and the background light.</figcaption>
</figure>

<h2>The photon budget</h2>
<p>How much of the transmitted light comes back? Most real targets (asphalt, clothing, rock, leaves) are diffuse reflectors, well approximated as <b>Lambertian</b>: the reflected radiance is the same in every direction. Suppose the beam lands entirely on the target (the target is larger than the spot). A Lambertian surface that reflects a fraction \(\rho\) of incident power \(P\) has radiance \(L = \rho P/(\pi A_\text{spot})\), where the \(\pi\) comes from integrating \(\cos\theta\) over the hemisphere. A receive aperture of area \(A_r\) at distance \(R\) subtends solid angle \(A_r/R^2\), so the collected power is \(L\,A_\text{spot}\,A_r/R^2\):</p>
$$P_r = P_t\,\frac{\rho\,A_r}{\pi R^2}\,\eta_\text{opt}\,T_\text{atm}^2 .$$
<p>This is the <b>LiDAR range equation</b> for an extended target. \(\eta_\text{opt}\) collects the optical losses (filter, lenses, window, fill factor) and \(T_\text{atm}\) the one-way atmospheric transmission. Three consequences follow immediately:</p>
<ul>
<li>Received power falls as \(1/R^2\), not \(1/R^4\) as for a small radar target, because the target intercepts the whole beam. Doubling the range costs 6 dB.</li>
<li>The receive aperture is the main lever on the optics side, and the aperture's diameter fights the package size of a sensor that must fit behind a car's grille or under a drone.</li>
<li>Reflectance spans a factor of 100 between a tyre (a few percent) and a road sign. LiDAR specifications always quote range "at 10% reflectance" for this reason.</li>
</ul>

<details class="worked" open><summary>Worked problem: photons back from a dark target at 200 m</summary>
<p>A 905 nm pulsed laser diode emits 75 W peak for 5 ns (375 nJ). The receiver has a 25 mm diameter aperture (\(A_r = 4.9\times10^{-4}\) m²) and \(\eta_\text{opt} = 0.5\); the target has \(\rho = 0.1\) and the air is clear (\(T_\text{atm} \approx 1\)).</p>
<p>Geometric fraction: \(\rho A_r/(\pi R^2) = 0.1 \times 4.9\times10^{-4}/(\pi \times 4\times10^4) = 3.9\times10^{-10}\). With optics, \(2.0\times10^{-10}\), so the peak received power is 15 nW.</p>
<p>A 905 nm photon carries \(hc/\lambda = 2.2\times10^{-19}\) J, so the pulse holds \(1.7\times10^{12}\) photons and about 340 come back. A single-photon detector with 10% detection efficiency registers about 34 of those. A range measurement at 200 m rests on a few dozen detected photons per shot, which is why detector choice, background rejection and averaging over shots dominate LiDAR engineering.</p>
</details>

<h2>Detectors, sunlight and eye safety</h2>
<h3>Detectors</h3>
<p>A plain PIN photodiode (see Photodetectors and fibre coupling) converts 15 nW to about 8 nA, far below the input noise of a wideband amplifier. LiDAR receivers therefore use internal gain:</p>
<ul>
<li>An <b>avalanche photodiode</b> (APD) is reverse-biased below breakdown so that each photo-generated carrier triggers impact ionization, multiplying the current by a gain \(M\) of 10–100. The gain lifts the signal above amplifier noise, at the price of excess noise from the randomness of the avalanche.</li>
<li>A <b>single-photon avalanche diode</b> (SPAD) is biased above breakdown. One photon triggers a self-sustaining avalanche, a digital pulse, after which the diode must be quenched and is blind for a dead time of roughly 10 ns. Arrays of SPADs with on-chip time-to-digital converters build a histogram of arrival times over many shots; the echo appears as a peak above a flat background. Silicon SPAD arrays in CMOS are cheap and are the basis of flash and solid-state LiDAR.</li>
<li>A <b>silicon photomultiplier</b> (SiPM) sums many SPAD microcells into one analogue output, giving photon-number resolution in one pixel.</li>
</ul>
<h3>Sunlight</h3>
<p>The sun delivers roughly 0.7 W/m² per nanometre near 900 nm at ground level. The background power reaching one pixel does not depend on range: the patch of target seen by a pixel of angular size \(\theta\) grows as \(R^2\) while the collection solid angle shrinks as \(1/R^2\). With a 20 nm filter, \(\theta = 1\) mrad, \(\rho = 0.1\) and the aperture above, the background is about 100 pW, or about 3 photons in every 5 ns time bin, against the signal's 340 photons in one bin. Narrow filters and small pixel fields of view are the defences; at high reflectance the background can saturate a SPAD and cause <b>pile-up</b>, where early background counts mask later signal.</p>
<h3>Eye safety: 905 nm against 1550 nm</h3>
<p>The cornea and lens focus near-infrared light at 905 nm onto the retina, concentrating the power by a factor of about \(10^5\). Water absorbs strongly at 1550 nm, so light at 1550 nm is absorbed in the cornea and aqueous humour and never reaches the retina. For nanosecond pulses, the Class 1 accessible emission limit of IEC 60825-1 is roughly four orders of magnitude larger at 1550 nm than at 905 nm. The consequence is an industry split:</p>
<table>
<tr><th></th><th>905 nm class</th><th>1550 nm class</th></tr>
<tr><td>Source</td><td>Pulsed GaAs laser diodes, VCSEL arrays</td><td>Erbium fibre lasers or amplified DFB lasers</td></tr>
<tr><td>Detector</td><td>Silicon APD, SPAD, SiPM (CMOS compatible)</td><td>InGaAs APD or SPAD (III-V, costlier)</td></tr>
<tr><td>Allowed pulse energy</td><td>Low: range limited by eye safety</td><td>High: range limited by laser cost and power</td></tr>
<tr><td>Weather</td><td>Slightly lower water absorption</td><td>More water absorption in rain and fog</td></tr>
<tr><td>Coherent (FMCW) option</td><td>Rare</td><td>Natural: telecom lasers, modulators and silicon photonics</td></tr>
</table>

<h2>Range resolution and precision</h2>
<p>Two different numbers describe how well a LiDAR measures distance, and specification sheets often blur them. <b>Range resolution</b> is the smallest separation at which two targets in the same beam (a branch in front of a wall) appear as two echoes. For a pulse of duration \(\tau\), the echoes overlap unless separated by more than</p>
$$\Delta R = \frac{c\,\tau}{2},$$
<p>so a 5 ns pulse gives 75 cm. <b>Precision</b> is the repeatability of the range to a single target, and the precision can be far finer than the resolution: fitting the centre of an echo with signal-to-noise ratio SNR locates the centre to roughly \(\sigma_R \approx \Delta R/\sqrt{\text{SNR}}\) for a matched-filter estimate. A 75 cm pulse with SNR = 400 gives about 4 cm. Accuracy (absolute correctness) is a third quantity, set by calibration of timing offsets and walk error, the shift in apparent arrival time with echo amplitude.</p>
<p>Multiple returns matter beyond the lab. A beam passing through a forest canopy produces echoes from the leaves, the branches and finally the ground. Airborne survey LiDARs record every return (or the full waveform), which is how forestry measures tree height and how archaeologists find structures under jungle.</p>

<h2>FMCW LiDAR</h2>
<p>Pulsed LiDAR needs high peak power to put enough photons in a short window, and the receiver is open to every photon that arrives in the window, sunlight included. Frequency-modulated continuous-wave (<b>FMCW</b>) LiDAR takes the approach of FMCW radar into optics: transmit a continuous laser whose optical frequency is swept linearly, and measure range as a frequency rather than a time.</p>
<h3>Beat frequency and range</h3>
<p>Let the laser frequency rise by \(B\) (the chirp bandwidth) over a time \(T\), a chirp slope \(\kappa = B/T\). The echo from range \(R\) returns after \(\tau = 2R/c\), so at any instant the echo's frequency lags the current transmit frequency by \(\kappa\tau\). Mixing the echo with a copy of the transmitted light (the <b>local oscillator</b>) on a photodiode produces a photocurrent at the difference frequency, the <b>beat frequency</b>:</p>
$$f_b = \kappa\,\tau = \frac{B}{T}\cdot\frac{2R}{c} = \frac{2RB}{cT}.$$
<p>A Fourier transform of the digitized photocurrent over one chirp turns each target into a peak at the target's own \(f_b\). The frequency resolution of a record of length \(T\) is \(1/T\), and dividing by the slope gives the range resolution:</p>
$$\Delta R = \frac{c}{2B}\cdot\frac{1}{T}\cdot T = \frac{c}{2B}.$$
<p>Resolution depends only on the swept bandwidth: 1 GHz gives 15 cm, 5 GHz gives 3 cm. A 5 GHz sweep is about 40 pm at 1550 nm, an easy tuning range for a semiconductor laser.</p>
<figure>
<svg viewBox="0 0 720 220">
  <line x1="60" y1="190" x2="680" y2="190" stroke="#8a8a8a"/><line x1="60" y1="190" x2="60" y2="20" stroke="#8a8a8a"/>
  <text x="640" y="210" class="m" font-size="12">time</text><text x="66" y="30" class="m" font-size="12">optical frequency</text>
  <polyline points="60,170 300,50 540,170" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <polyline points="110,170 350,50 590,170" fill="none" stroke="#9b7bff" stroke-width="2.5"/>
  <polyline points="110,150 350,30 590,150" fill="none" stroke="#9b7bff" stroke-width="1.5" stroke-dasharray="5 4"/>
  <line x1="200" y1="105" x2="200" y2="130" stroke="#f5a524" stroke-width="2"/><text x="206" y="122" font-size="12">f_b</text>
  <line x1="60" y1="200" x2="110" y2="200" stroke="#f5a524" stroke-width="2"/><text x="66" y="215" font-size="12">τ = 2R/c</text>
  <text x="560" y="60" font-size="12">transmit</text><text x="560" y="80" font-size="12" fill="#9b7bff">echo</text>
  <text x="430" y="40" class="m" font-size="12">dashed: echo with Doppler shift</text>
  <line x1="300" y1="45" x2="300" y2="55" stroke="#8a8a8a"/><text x="250" y="200" class="m" font-size="12">T</text>
</svg>
<figcaption>Triangular FMCW. The echo (violet) is the transmit chirp (green) delayed by the round trip; the vertical gap is the beat frequency. A moving target also shifts the echo up or down in frequency (dashed), so the up-chirp and down-chirp beats differ.</figcaption>
</figure>
<h3>Velocity from Doppler</h3>
<p>A target approaching at radial speed \(v\) shifts the echo's frequency up by \(f_D = 2v/\lambda\): 1.29 MHz per m/s at 1550 nm. On an up-chirp the Doppler shift subtracts from the range beat; on a down-chirp the shift adds. With a triangular chirp the receiver measures both</p>
$$f_\text{up} = f_b - f_D, \qquad f_\text{down} = f_b + f_D,$$
<p>and recovers \(f_b = (f_\text{up} + f_\text{down})/2\) and \(f_D = (f_\text{down} - f_\text{up})/2\). Every point in an FMCW point cloud carries a radial velocity measured in one shot, which lets a perception system separate a moving pedestrian from a static pole without tracking across frames. When \(f_D > f_b\) (a fast, close target), \(f_\text{up}\) goes negative, and a receiver that only sees the magnitude of the beat frequency confuses the sign; in-phase and quadrature (I/Q) detection with a 90° optical hybrid resolves the sign.</p>

<div class="lab-slot" data-lab="sen-fmcw"></div>

<h3>The coherent detection gain</h3>
<p>Why go to the trouble? The answer is in the detection noise. The photodiode sees the sum of a strong local oscillator \(P_\text{LO}\) and the weak echo \(P_s\). The photocurrent has a term at the beat frequency with amplitude \(2\mathcal{R}\sqrt{P_\text{LO}P_s}\), where \(\mathcal{R}\) is the responsivity. The beat term's mean-square value is \(2\mathcal{R}^2 P_\text{LO} P_s\). If the local oscillator is strong enough that the LO's own shot noise, \(2q\mathcal{R}P_\text{LO}B_e\) in electrical bandwidth \(B_e\), dominates over amplifier noise, then</p>
$$\text{SNR} = \frac{2\mathcal{R}^2 P_\text{LO}P_s}{2q\mathcal{R}P_\text{LO}B_e} = \frac{\mathcal{R}P_s}{qB_e} = \frac{\eta P_s}{h\nu B_e}.$$
<p>The local oscillator power cancels. The receiver is shot-noise limited by the signal photons alone, close to single-photon sensitivity, using an ordinary InGaAs photodiode with no avalanche gain. Sunlight, being incoherent and broadband, only contributes the tiny slice that falls within \(B_e\) of the LO frequency, so coherent receivers are almost immune to background and to interference from other LiDARs. The costs are on the laser side: the chirp must be linear (a frequency error broadens every peak), and the laser's coherence length must exceed the round trip, so a 300 m system needs a linewidth well below 1 MHz. Integrating the laser, the chirp control, the 90° hybrid and balanced detectors on a silicon photonic chip is the approach of several FMCW companies as of the mid-2020s.</p>

<details class="worked"><summary>Worked problem: FMCW beats for a moving car</summary>
<p>An FMCW LiDAR at 1550 nm sweeps \(B = 1\) GHz in \(T = 10\) µs. A car 150 m ahead approaches at 25 m/s.</p>
<p>Range beat: \(f_b = 2RB/(cT) = 2(150)(10^9)/(3\times10^8 \times 10^{-5}) = 100\) MHz. Doppler: \(f_D = 2(25)/(1.55\times10^{-6}) = 32.3\) MHz. So \(f_\text{up} = 67.7\) MHz and \(f_\text{down} = 132.3\) MHz. The receiver must digitize beyond 132 MHz, and a 300 m maximum range with 50 m/s closing speed pushes the requirement past 260 MHz. Range resolution is \(c/2B = 15\) cm. Each 10 µs chirp yields one point (or two, up and down), so a single channel produces about 50,000 points per second; a million points per second needs about 20 parallel channels, which is why FMCW designs lean on photonic integration.</p>
</details>

<h2>Beam steering</h2>
<p>A LiDAR measures one direction per channel per shot, so the scanner sets the point rate, the field of view and much of the cost and reliability.</p>
<ul>
<li><b>Mechanical spinning</b>: a stack of lasers and detectors (16 to 128 channels) rotates at 10–20 Hz, covering 360° in azimuth. Mature and high-performing, but bulky and with moving parts. The roof-mounted units on early robotaxis were of this type.</li>
<li><b>Mirrors and prisms</b>: a polygon mirror or rotating prisms scan a forward field of view of about 120° × 25°, with only the mirror moving. Common in automotive units as of the mid-2020s.</li>
<li><b>MEMS mirrors</b>: a millimetre-scale silicon mirror resonating at kilohertz frequencies. Small and cheap, but the small mirror limits the receive aperture unless the receiver is separate.</li>
<li><b>Optical phased arrays</b> (OPA): an array of waveguide emitters on a chip, each with a phase shifter, steers the beam electronically, exactly as a phased-array radar does. Grating lobes appear unless emitters are spaced below \(\lambda/2\), which is hard at 1550 nm; a common compromise steers one axis by phase and the other by wavelength through a grating emitter. Fully solid-state, still largely emerging.</li>
<li><b>Flash</b>: no scanning at all. A diverging pulse illuminates the whole scene and a SPAD array images the echo, every pixel timing the pulse's echo in parallel. Simple and robust, but the transmitted energy is spread over the whole field, which limits range to tens of metres; flash suits short-range robotics and phone depth sensors.</li>
</ul>

<h2>Applications across industries</h2>
<table>
<tr><th>Industry</th><th>Use</th><th>Typical requirement</th></tr>
<tr><td>Automotive and trucking</td><td>Obstacle detection, mapping for driver assistance and autonomy</td><td>200–300 m at 10%, ~10<sup>6</sup> points/s, low cost</td></tr>
<tr><td>Surveying and mapping</td><td>Airborne and mobile terrain models, city models, corridor surveys</td><td>cm accuracy, multiple returns, GNSS and inertial georeferencing</td></tr>
<tr><td>Mining</td><td>Pit and stockpile volumes, underground tunnel scanning, slope stability monitoring, collision avoidance on haul trucks</td><td>Dust tolerance, mm-level change detection over months</td></tr>
<tr><td>Forestry and agriculture</td><td>Canopy height, biomass and timber volume, orchard and crop structure</td><td>Multiple returns or full waveform</td></tr>
<tr><td>Infrastructure and energy</td><td>Power-line clearance to vegetation, bridge and tunnel deformation, Doppler wind LiDAR for wind-farm siting and turbine control</td><td>Long range, repeatability; coherent detection of aerosol echoes for wind speed</td></tr>
<tr><td>Robotics and consumer</td><td>Warehouse robots, drones, phone depth sensing</td><td>Short range, tiny and cheap: flash and SPAD arrays</td></tr>
</table>
<p>Doppler wind LiDAR deserves a remark because the Doppler wind LiDAR's targets are aerosol particles, with a reflectance per unit volume rather than per area. Coherent detection is essential there: the echo is tiny, and the measured quantity is the Doppler shift (a few MHz per m/s at 1.5 µm), which is precisely what a coherent receiver measures natively.</p>

<details class="worked"><summary>Worked problem: what does a mine's stockpile survey need?</summary>
<p>A survey drone flies at 60 m over a stockpile of iron ore and must measure volume to 1%. The stockpile is 100 m across and 15 m high, about \(6\times10^4\) m³ for a cone. A 1% volume error spread over the 7,850 m² footprint corresponds to a mean height bias of 7.6 cm. Random range noise of 3 cm per point averages away (10<sup>6</sup> points reduce the mean error to 0.03 mm), so the budget is set by systematic errors: the drone's position and attitude. An attitude error of 0.05° at 60 m slant range displaces points by 5 cm, so the inertial navigation unit (see the Optical gyroscopes chapter) matters as much as the LiDAR itself.</p>
</details>

<div class="box num"><b>Numbers to remember</b>1 ns of round trip = 15 cm. Range resolution: \(c\tau/2\) pulsed, \(c/2B\) FMCW (1 GHz → 15 cm). Doppler at 1550 nm: 1.29 MHz per m/s. Extended-target return falls as \(1/R^2\).</div>
<div class="box key"><b>Key idea</b>LiDAR is a photon-budget problem: a few dozen detected photons per shot at long range. Pulsed systems fight the budget with peak power, avalanche detectors and narrow filters; FMCW systems fight the budget with coherent detection, which reaches the shot-noise limit, rejects sunlight and adds velocity, at the cost of demanding lasers.</div>
`,
  quiz: [
    { q: "An echo returns 800 ns after the pulse leaves. How far away is the target?", o: ["240 m", "120 m", "60 m", "480 m"], a: 1, why: "R = ct/2 = 3×10⁸ × 8×10⁻⁷ / 2 = 120 m." },
    { q: "For an extended Lambertian target, how does received power scale when range doubles?", o: ["Falls 3 dB", "Falls 6 dB", "Falls 12 dB", "Unchanged"], a: 1, why: "P_r ∝ 1/R² for a target that intercepts the whole beam, so doubling R costs a factor of 4 (6 dB)." },
    { q: "An FMCW LiDAR sweeps 2 GHz in 20 µs. What is the beat frequency for a static target at 90 m?", o: ["30 MHz", "60 MHz", "120 MHz", "6 MHz"], a: 1, why: "f_b = 2RB/(cT) = 2×90×2×10⁹/(3×10⁸×2×10⁻⁵) = 60 MHz." },
    { q: "Why can 1550 nm LiDARs transmit far more pulse energy than 905 nm LiDARs under Class 1 eye safety?", o: ["1550 nm photons carry more energy", "Light at 1550 nm is absorbed before reaching the retina", "Silicon detectors are more sensitive at 1550 nm", "Sunlight is brighter at 1550 nm"], a: 1, why: "Water in the cornea and aqueous humour absorbs 1550 nm light, so the eye does not focus the light onto the retina." },
    { q: "In a shot-noise-limited coherent receiver, doubling the local-oscillator power changes the SNR by:", o: ["+3 dB", "+6 dB", "Nothing", "−3 dB"], a: 2, why: "Beat signal power and LO shot noise both scale with P_LO, so SNR = ηP_s/(hνB_e) is independent of LO power." },
  ],
});

MODULES.push({
  id: "sen-fibre",
  group: "Optical sensing",
  title: "Distributed fibre sensing",
  minutes: 50,
  summary: "Light travelling down an optical fibre scatters back from every point along the fibre's length, and the backscatter carries information about the local strain, temperature and vibration. Timing the backscatter turns one fibre and one instrument into tens of thousands of sensors.",
  objectives: [
    "Derive position and spatial resolution in optical time-domain reflectometry and compute the backscatter level and dynamic range for a given pulse",
    "Match Rayleigh, Brillouin and Raman scattering to the quantities each one senses",
    "Estimate the acoustic bandwidth of a DAS system from fibre length and the temperature resolution of a Raman DTS from the anti-Stokes/Stokes ratio",
    "Convert a Brillouin frequency shift or a fibre Bragg grating wavelength shift into strain and temperature",
  ],
  body: String.raw`
<h2>A fibre as a sensor</h2>
<p>A pipeline operator wants to know, within a few metres, where along 40 km of buried pipe someone is digging, where the pipe is leaking, and whether the ground beneath the pipe is moving. Point sensors every 5 m would mean 8,000 sensors, each needing power and a data connection. A single optical fibre laid along the pipe, with one instrument at one end, can do the same job. The fibre is passive, immune to electromagnetic interference, safe in explosive atmospheres, and cheap: tens of cents per metre.</p>
<p>The idea rests on a fact that telecommunications engineers treat as a nuisance. Glass is not perfectly uniform, so a small fraction of the light travelling down a fibre scatters at every point, and a fraction of the scattered light is captured by the fibre and guided back toward the source. The backscattered light from position \(z\) carries the imprint of whatever is happening to the glass at \(z\): strain changes the fibre's length and index, temperature changes the glass's vibrational populations and acoustic velocity. Timing the backscatter tells the instrument where each piece of light came from.</p>

<h2>Three scattering processes</h2>
<p>Light scattered in glass has three spectral components, each with a different physical origin and a different sensitivity.</p>
<ul>
<li><b>Rayleigh scattering</b> is elastic: frozen-in density fluctuations, much smaller than the wavelength, scatter light without changing the light's frequency. Rayleigh scattering is the strongest component and the dominant cause of fibre attenuation (about 0.15–0.17 dB/km of the 0.18–0.2 dB/km total at 1550 nm). The backscatter's phase depends on the exact positions of the scatterers, so the phase changes when the fibre is strained: Rayleigh scattering senses vibration and dynamic strain.</li>
<li><b>Brillouin scattering</b> is inelastic scattering from thermally excited acoustic waves (phonons). The scattered light is shifted by about 11 GHz, by an amount proportional to the speed of sound in the glass, which depends on both strain and temperature.</li>
<li><b>Raman scattering</b> is inelastic scattering from molecular vibrations of the silica network, with shifts of about 13 THz (roughly 100 nm at 1550 nm). The anti-Stokes line's intensity depends strongly on temperature and almost not at all on strain: Raman scattering is a thermometer.</li>
</ul>
<figure>
<svg viewBox="0 0 720 210">
  <line x1="40" y1="180" x2="690" y2="180" stroke="#8a8a8a"/><text x="600" y="200" class="m" font-size="12">optical frequency</text>
  <line x1="365" y1="180" x2="365" y2="30" stroke="#76b900" stroke-width="4"/><text x="335" y="22" font-size="12">Rayleigh</text>
  <line x1="340" y1="180" x2="340" y2="120" stroke="#9b7bff" stroke-width="3"/><line x1="390" y1="180" x2="390" y2="120" stroke="#9b7bff" stroke-width="3"/>
  <text x="400" y="115" font-size="12">Brillouin, ±11 GHz</text>
  <path d="M80 180 Q130 140 180 180" fill="#2fd5b4" opacity="0.4"/><path d="M550 180 Q600 100 650 180" fill="#2fd5b4" opacity="0.6"/>
  <text x="70" y="130" font-size="12">anti-Stokes Raman</text><text x="545" y="92" font-size="12">Stokes Raman</text>
  <text x="70" y="146" class="m" font-size="12">(T-sensitive)</text><text x="560" y="76" class="m" font-size="12">−13 THz</text>
  <text x="110" y="200" class="m" font-size="12">+13 THz</text>
</svg>
<figcaption>Backscatter spectrum of silica fibre (not to scale). Rayleigh is strongest; Brillouin lines are tens of dB weaker and very narrow; Raman bands are broad and weaker again.</figcaption>
</figure>
<table>
<tr><th>Process</th><th>Origin</th><th class="r">Shift at 1550 nm</th><th>Senses</th><th>Technique</th></tr>
<tr><td>Rayleigh</td><td>Static density fluctuations</td><td class="r">0</td><td>Loss, events; vibration (phase)</td><td>OTDR, DAS</td></tr>
<tr><td>Brillouin</td><td>Acoustic phonons</td><td class="r">~10.8 GHz</td><td>Strain and temperature</td><td>BOTDR, BOTDA</td></tr>
<tr><td>Raman</td><td>Molecular vibrations</td><td class="r">~13 THz</td><td>Temperature</td><td>DTS</td></tr>
</table>

<h2>Optical time-domain reflectometry</h2>
<p>The basic instrument for all three is the <b>optical time-domain reflectometer</b> (OTDR). Launch a short pulse of duration \(\tau\) into the fibre and record the backscattered power as a function of time \(t\) after launch. Light scattered at position \(z\) has travelled to \(z\) and back at the group velocity \(c/n\) (with group index \(n \approx 1.468\)), so</p>
$$z = \frac{c\,t}{2n}.$$
<p>At time \(t\) the detector receives light scattered from every point the pulse occupied at the corresponding moment. The pulse is \(c\tau/n\) long in the fibre, but because the backscatter travels in the opposite direction from the pulse, the light arriving at the detector at one instant comes from a fibre section half that length. The spatial resolution is</p>
$$\Delta z = \frac{c\,\tau}{2n},$$
<p>about 1 m for a 10 ns pulse and 100 m for a 1 µs pulse.</p>
<h3>How much light comes back</h3>
<p>The scattering section of length \(\Delta z\) scatters a fraction \(\alpha_s \Delta z\) of the pulse power, where \(\alpha_s\) is the Rayleigh scattering coefficient (0.17 dB/km is \(3.9\times10^{-5}\) per metre). A fraction \(S\), the <b>capture fraction</b>, falls within the fibre's acceptance angle and travels back; for standard single-mode fibre \(S \approx 1\text{–}2\times10^{-3}\). Including the round-trip attenuation \(\alpha\),</p>
$$P_\text{bs}(z) = P_0\,S\,\alpha_s\,\frac{c\,\tau}{2n}\,e^{-2\alpha z}.$$
<p>With \(S = 10^{-3}\) and \(\tau = 10\) ns, \(P_\text{bs}/P_0 = 10^{-3}\times3.9\times10^{-5}\times1.02 = 4\times10^{-8}\), or −74 dB. A 100 mW pulse returns 4 nW from the start of the fibre and less farther along. Two conclusions follow. First, longer pulses return proportionally more light, so there is a direct trade between spatial resolution and reach. Second, the signal is weak enough that OTDRs average thousands to millions of traces; since each trace on a fibre of length \(L\) takes \(2nL/c\) (0.5 ms for 50 km), averaging \(2^{17}\) traces on 50 km takes about a minute.</p>
<h3>Reading a trace</h3>
<p>An OTDR plots the backscatter on a logarithmic scale using the convention \(5\log_{10}\) of the detected power (half the usual 10 log), so that the trace's slope in dB/km equals the fibre's one-way attenuation. Features along the trace identify events:</p>
<ul>
<li>A straight, sloping line: uniform fibre, slope = attenuation.</li>
<li>A downward step without a spike: a fusion splice or a bend, with the step height equal to the event's loss.</li>
<li>A spike followed by a step: a connector or mechanical splice, where a small refractive-index discontinuity reflects light (a clean, angled connector reflects below −50 dB; a cleaved glass-air end reflects 4%, −14 dB).</li>
<li>A large spike then noise: the fibre end or a break.</li>
</ul>
<p>A strong reflection briefly saturates the receiver, which then needs time to recover. The <b>event dead zone</b> is the length after a reflection within which a second reflection cannot be separated (about the pulse length); the <b>attenuation dead zone</b> is the longer length before the backscatter can again be measured accurately. <b>Dynamic range</b> is the one-way loss, in dB, between the initial backscatter level and the noise floor; that loss sets the longest fibre whose end the instrument can see.</p>

<div class="lab-slot" data-lab="sen-otdr"></div>

<details class="worked" open><summary>Worked problem: choosing the pulse for a 50 km cable</summary>
<p>A field technician must locate a fault on a 50 km cable at 1310 nm (0.35 dB/km) to within 2 m. Two-metre resolution needs \(\tau \le 2\Delta z\,n/c = 2\times2\times1.468/(3\times10^8) = 19.6\) ns. The far end lies \(50\times0.35 = 17.5\) dB away one-way, so the instrument needs more than 17.5 dB of one-way dynamic range at a 20 ns pulse, plus margin for splices.</p>
<p>Averaging \(N\) traces reduces noise amplitude by \(\sqrt{N}\), which lowers the noise floor on the 5 log scale by \(2.5\log_{10}N\): 2.5 dB per factor of ten. Going from \(2^{10}\) to \(2^{18}\) averages buys 6 dB at the price of 256 times the measurement time. Lengthening the pulse to 1 µs buys \(5\log_{10}(50)\approx 8.5\) dB of signal (plus more from the narrower receiver bandwidth a longer pulse allows), but the resolution becomes 100 m. The practical answer is to find the fault with a long pulse, then re-measure the neighbourhood of the fault with a short pulse.</p>
</details>

<h2>Distributed acoustic sensing</h2>
<p>A standard OTDR uses a broadband source, so the backscatter from millions of scatterers adds incoherently and the trace is smooth. Replace the source with a laser whose coherence length exceeds the pulse length, and the scattered fields within each resolution cell add coherently. The trace becomes a random speckle pattern, fixed in time for a still fibre. When the fibre is strained, the optical path between scatterers changes and the speckle changes. This is <b>phase-sensitive OTDR</b> (φ-OTDR), and the technology built on φ-OTDR is <b>distributed acoustic sensing</b> (DAS).</p>
<p>Modern DAS interrogators measure the optical phase of the backscatter (with coherent detection against a local oscillator) and take the phase difference between two points separated by a <b>gauge length</b> \(L_g\), typically 5–20 m. A strain \(\varepsilon\) over the gauge changes the round-trip phase by</p>
$$\Delta\phi = \frac{4\pi n\,\xi}{\lambda}\,L_g\,\varepsilon, \qquad \xi \approx 0.78,$$
<p>where \(\xi\) accounts for the photoelastic reduction of the index under strain. At 1550 nm with \(L_g = 10\) m, \(\Delta\phi/\varepsilon = 4\pi\times1.468\times0.78/1.55\times10^{-6}\times10 \approx 9.3\times10^{7}\) rad per unit strain, or about 0.09 rad per nanostrain. Phase noise of a few milliradians makes picostrain-level detection possible: the fibre becomes a string of microphones.</p>
<p>The sampling rate is fixed by the round trip. A new pulse cannot be launched until the previous pulse's backscatter has returned from the far end, so the pulse repetition rate is at most \(c/(2nL)\) and the acoustic bandwidth is at most half that.</p>
<details class="worked"><summary>Worked problem: what can DAS hear on a 40 km pipeline?</summary>
<p>Round-trip time: \(2nL/c = 2\times1.468\times40{,}000/(3\times10^8) = 391\) µs, so the maximum pulse rate is 2.55 kHz and the Nyquist limit is about 1.3 kHz. That band covers footsteps, vehicles, excavators (tens of hertz), the hiss of a gas leak and the passage of a cleaning pig through the pipe. At 10 m gauge length the fibre gives 4,000 independent channels, each sampled at 2.5 kHz: 10 million samples per second of 16-bit data, about 1.7 TB per day. Edge processing (classification of events) at the interrogator is part of every commercial DAS system.</p>
</details>
<p>DAS is used for pipeline third-party interference and leak detection, rail (tracking trains, detecting rock falls and broken rails), perimeter security, power-cable monitoring, borehole seismic surveys in oil, gas and geothermal wells (vertical seismic profiling with fibre cemented behind casing), and seismology on existing telecom fibres, including submarine cables that turn thousands of kilometres of seabed into earthquake and ocean-wave sensors.</p>

<h2>Raman distributed temperature sensing</h2>
<p>For temperature, the Raman components are the tool. The Stokes line comes from photons giving energy to a vibration; the anti-Stokes line from photons taking energy from an already-excited vibration. The anti-Stokes intensity is therefore proportional to the thermal population of the excited vibrational state, given by the Boltzmann factor. Taking the ratio of the two cancels the launch power, the local loss and the capture fraction (to first order):</p>
$$\frac{P_{aS}}{P_S} = \left(\frac{\lambda_S}{\lambda_{aS}}\right)^4 \exp\!\left(-\frac{h\,\Delta\nu}{k_B T}\right),$$
<p>with \(\Delta\nu \approx 13.2\) THz the Raman shift and the fourth-power prefactor from the \(\nu^4\) dependence of scattering. Differentiating the logarithm gives the sensitivity:</p>
$$\frac{1}{R}\frac{dR}{dT} = \frac{h\,\Delta\nu}{k_B T^2} \approx \frac{2.11}{300\ \text{K}} \approx 0.7\%\ \text{per kelvin at room temperature}.$$
<p>The Raman signal is about 30 dB below Rayleigh, so DTS instruments use long pulses (1–2 m resolution) and integrate for seconds to minutes. Typical performance: 0.1 K resolution over 10 km with 1 m spatial resolution after a minute of averaging; differential attenuation between the Stokes and anti-Stokes wavelengths must be calibrated. Raman DTS monitors high-voltage cables (so a cable can be loaded to the cable's real thermal limit rather than a conservative rating), fire detection in road and rail tunnels, steam injection in oil wells, seepage in earth dams (leaking water changes the local temperature), and temperature profiles in geothermal wells.</p>

<h2>Brillouin sensing of strain and temperature</h2>
<p>Brillouin scattering is Bragg reflection from a moving acoustic grating. A sound wave of velocity \(V_a\) modulates the index with period \(\Lambda_a\); light backscatters strongly when \(\Lambda_a = \lambda/(2n)\), and the reflected light is Doppler-shifted by the grating's motion. The shift equals the acoustic frequency at that period:</p>
$$\nu_B = \frac{V_a}{\Lambda_a} = \frac{2nV_a}{\lambda} \approx \frac{2\times1.45\times5{,}900\ \text{m/s}}{1.55\ \mu\text{m}} \approx 11\ \text{GHz}.$$
<p>The acoustic velocity depends on the glass's elastic modulus and density, both of which change with strain and temperature. Measured coefficients for standard single-mode fibre at 1550 nm are about</p>
$$\frac{\partial\nu_B}{\partial\varepsilon} \approx 0.05\ \text{MHz}/\mu\varepsilon, \qquad \frac{\partial\nu_B}{\partial T} \approx 1\ \text{MHz/K}.$$
<p>The Brillouin gain spectrum has a linewidth of about 30 MHz (set by the phonon lifetime of roughly 10 ns), and fitting the peak to within 1 MHz gives roughly 20 µε or 1 K. The phonon lifetime also limits spatial resolution: pulses shorter than about 10 ns (1 m) broaden the measured spectrum, so standard Brillouin systems resolve about 1 m. Two architectures exist. <b>BOTDR</b> analyses the spontaneous Brillouin backscatter from a pulse launched at one end. <b>BOTDA</b> launches a pulse from one end and a continuous probe from the other, scanning the frequency difference; stimulated Brillouin gain is much stronger, giving longer range (tens of km) and better precision, but needs access to both ends of a loop.</p>
<p>Strain and temperature both shift \(\nu_B\), which is the main practical difficulty. Installations separate the two with a second, loose-tube fibre that is mechanically decoupled from the structure and therefore sees temperature only, or by combining Brillouin with Raman DTS.</p>
<details class="worked"><summary>Worked problem: a dam settling, or a hot day?</summary>
<p>A Brillouin system on a strain-coupled fibre in the crest of an embankment dam reports a shift of +12 MHz at one location since the baseline survey. A loose-tube fibre in the same cable reports +4 MHz there. The loose fibre sees only temperature: \(4/1 = 4\) K of warming. The strain-coupled fibre's extra 8 MHz is strain: \(8/0.05 = 160\) µε, a 0.16 mm elongation per metre of fibre, a meaningful early warning of differential settlement. Without the reference fibre, the whole 12 MHz would have been ambiguous between 240 µε and 12 K.</p>
</details>
<p>Brillouin sensing is the established method for long linear structures that deform slowly: bridges, tunnels, dams and tailings dams, pipelines crossing unstable ground, ground subsidence above underground mines, and overhead power lines (optical ground wire carries fibre inside the earth conductor, so the conductor's temperature and sag can be monitored along the line).</p>

<h2>Fibre Bragg grating point sensors</h2>
<p>Sometimes a few well-chosen points beat a continuous profile. A <b>fibre Bragg grating</b> (FBG) is a periodic index modulation, of period \(\Lambda\), written into the fibre core with ultraviolet light. The grating reflects a narrow band (about 0.1–0.3 nm wide) at the Bragg wavelength</p>
$$\lambda_B = 2\,n_\text{eff}\,\Lambda,$$
<p>and transmits everything else. Stretching the fibre lengthens \(\Lambda\) and changes \(n_\text{eff}\) through the photoelastic effect; heating the fibre expands the glass and changes \(n_\text{eff}\) through the thermo-optic effect:</p>
$$\frac{\Delta\lambda_B}{\lambda_B} = (1 - p_e)\,\varepsilon + (\alpha_\Lambda + \zeta)\,\Delta T,$$
<p>with effective photoelastic coefficient \(p_e \approx 0.22\), thermal expansion \(\alpha_\Lambda \approx 0.55\times10^{-6}\)/K and thermo-optic coefficient \(\zeta \approx 6.7\times10^{-6}\)/K. At 1550 nm these give about 1.2 pm per microstrain and about 11 pm per kelvin. An interrogator (a swept laser or a broadband source and a spectrometer) reads many gratings at different Bragg wavelengths on one fibre: wavelength-division multiplexing of sensors, typically 10–40 per fibre, with sampling rates up to kilohertz.</p>
<details class="worked"><summary>Worked problem: strain in a wind-turbine blade root</summary>
<p>An FBG at 1550.000 nm bonded to a blade root reads 1551.500 nm under load, while a nearby strain-free FBG (temperature reference) has moved by 0.110 nm. The temperature reference implies \(110/11 = 10\) K of heating, which shifts the strain gauge by the same 0.110 nm. The remaining 1.390 nm is strain: \(1390/1.2 \approx 1{,}160\) µε. Blade load monitoring with FBGs feeds individual pitch control, reducing fatigue loads on large wind turbines.</p>
</details>
<p>FBG sensors are used in wind-turbine blades, aircraft structures, bridges, power transformers (winding hot-spot temperature, where electrical sensors cannot go), mine roof bolts and shaft linings, and oil and gas wells for pressure and temperature.</p>

<h2>Choosing a technique</h2>
<table>
<tr><th>Technique</th><th>Measurand</th><th>Typical reach</th><th>Spatial resolution</th><th>Industries</th></tr>
<tr><td>OTDR</td><td>Loss, breaks, connectors</td><td class="r">100+ km</td><td class="r">1–100 m</td><td>Telecom, any fibre network</td></tr>
<tr><td>DAS (φ-OTDR)</td><td>Vibration, dynamic strain</td><td class="r">40–100 km</td><td class="r">1–20 m</td><td>Pipelines, rail, security, seismic, power cables</td></tr>
<tr><td>Raman DTS</td><td>Temperature</td><td class="r">10–30 km</td><td class="r">~1 m</td><td>Power cables, tunnels, wells, dams</td></tr>
<tr><td>Brillouin</td><td>Strain and temperature</td><td class="r">20–100 km</td><td class="r">~1 m</td><td>Bridges, dams, mines, pipelines, power lines</td></tr>
<tr><td>FBG array</td><td>Strain, temperature, pressure at points</td><td class="r">Tens of sensors</td><td class="r">Point (mm)</td><td>Wind, aerospace, transformers, structures, mines</td></tr>
</table>
<p>Commercially, the value sits mostly in the interrogator and the software that turns terabytes of backscatter into actionable events; the fibre is close to free. Installation, especially coupling the fibre mechanically to the structure, often determines whether a system works in the field.</p>

<div class="box num"><b>Numbers to remember</b>Position \(z = ct/2n\); resolution \(c\tau/2n\) (10 ns → 1 m). Rayleigh backscatter about −74 dB for 10 ns. Brillouin: ~11 GHz shift, ~0.05 MHz/µε, ~1 MHz/K. Raman anti-Stokes ratio: ~0.7%/K. FBG at 1550 nm: ~1.2 pm/µε, ~11 pm/K.</div>
<div class="box key"><b>Key idea</b>Every metre of fibre scatters light back, and timing the backscatter maps the fibre's state along the fibre's length. Rayleigh phase hears vibration, Brillouin frequency reads strain and temperature, and the Raman anti-Stokes ratio reads temperature alone; pulse width trades resolution against reach in all of them.</div>
`,
  quiz: [
    { q: "An OTDR sees an event 245 µs after launch in fibre with group index 1.468. Where is the event?", o: ["~50 km", "~25 km", "~73 km", "~12 km"], a: 1, why: "z = ct/(2n) = 3×10⁸ × 2.45×10⁻⁴ / 2.936 ≈ 25 km." },
    { q: "What spatial resolution does a 50 ns OTDR pulse give (n = 1.468)?", o: ["~1 m", "~5 m", "~10 m", "~50 m"], a: 1, why: "Δz = cτ/(2n) = 3×10⁸ × 5×10⁻⁸ / 2.936 ≈ 5.1 m." },
    { q: "Which backscatter component is used to measure temperature alone, with negligible strain sensitivity?", o: ["Rayleigh phase", "Brillouin shift", "Raman anti-Stokes/Stokes ratio", "Fresnel reflection"], a: 2, why: "The anti-Stokes population follows the Boltzmann factor, and the ratio cancels most other effects; strain barely changes the ratio." },
    { q: "A DAS system monitors a 20 km fibre. What is the highest acoustic frequency the system can sample without aliasing?", o: ["~0.6 kHz", "~2.5 kHz", "~5 kHz", "~25 kHz"], a: 1, why: "Max pulse rate c/(2nL) = 3×10⁸/(2×1.468×20,000) ≈ 5.1 kHz; Nyquist is half, ≈ 2.5 kHz." },
    { q: "A strain-coupled fibre shows a Brillouin shift of +5 MHz with no temperature change. What strain is that?", o: ["5 µε", "100 µε", "250 µε", "5,000 µε"], a: 1, why: "About 0.05 MHz per µε, so 5 / 0.05 = 100 µε." },
  ],
});
