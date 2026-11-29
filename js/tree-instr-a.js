// Instrumentation and control, Measurement section (part A): fibre handling, optical power and spectrum, oscilloscopes and high-speed test.

MODULES.push({
  id: "lab-fibre",
  group: "Instrumentation and control",
  title: "Fibre handling and alignment",
  minutes: 50,
  summary: "Nearly every photonics measurement starts by getting light into and out of a single-mode fibre with a core nine microns across. This chapter explains the fibres and connectors found on a lab bench, why a speck of dust or a millimetre of misalignment ruins a measurement, how to splice and align fibres to lenses and chips, and how to stay safe around invisible beams.",
  objectives: [
    "Identify SMF, PM, multimode and lensed fibre, and FC/PC versus FC/APC connectors, and explain why PC and APC must never be mated",
    "Estimate the coupling loss between two single-mode fibres from lateral offset, tilt and gap using Gaussian-mode overlap",
    "Design a lens pair that mode-matches a collimated beam into SMF-28, and carry out a five-axis alignment and beam walk",
    "Compute the roll tolerance of a fibre array and describe active alignment to a photonic chip",
    "State the laser classes and explain why invisible infrared beams demand specific precautions",
  ],
  body: String.raw`
<h2>The problem: a nine-micron target</h2>
<p>A new member of a photonics lab is usually handed a chip, a tunable laser and a power meter and asked to measure the chip's insertion loss. The first hour goes into a question that sounds trivial: how do you get light from the laser into the chip and back out again? The answer is almost always single-mode fibre, and single-mode fibre has a core about 8 µm across carrying a mode about 10 µm wide. A lateral error of 2.5 µm costs 1 dB. A fingerprint on a connector costs several dB and can burn the connector at high power. A connector of the wrong polish type mated to the right one costs a few dB and scratches both faces.</p>
<p>Most failed measurements in a photonics lab trace back to the fibre path, not to the device under test. This chapter covers the fibre path from the bottom up: what the fibres are, how connectors work and fail, how to cut and fuse fibres, how to couple free-space beams and chips to fibre, and how to do all of the above without damaging your eyes. The physics of guided modes and fibre loss comes from the Fibre optics and link budgets chapter, and the mode-overlap result for coupling comes from the Photodetectors and fibre coupling chapter; here those results become bench procedure.</p>

<h2>Fibre types on the bench</h2>
<h3>Standard single-mode fibre</h3>
<p>The workhorse is <b>SMF-28</b>-type fibre (ITU-T G.652): a germanium-doped silica core of about 8.2 µm diameter inside a 125 µm cladding, with a 250 µm acrylate coating. The index step is small (\(\Delta n \approx 0.005\)), so the numerical aperture is about 0.14 and the fibre is single-mode above the cutoff wavelength near 1260 nm. Below cutoff (at 850 nm or in the visible) the same fibre carries a few modes, which is why a red visual fault locator glows at every bend.</p>
<p>The quantity that matters for coupling is the <b>mode-field diameter</b> (MFD), the \(1/e^2\) intensity diameter of the near-Gaussian fundamental mode: about 9.2 µm at 1310 nm and 10.4 µm at 1550 nm. The mode grows with wavelength because the normalized frequency \(V = 2\pi a\,\mathrm{NA}/\lambda\) falls and more of the field spreads into the cladding. A larger, weaker-guided mode is also more sensitive to bending, which is why 1550 nm light leaks out of a tight loop before 1310 nm light does.</p>

<h3>Polarization-maintaining fibre</h3>
<p>Ordinary SMF scrambles polarization: random stress and slight core ellipticity give a birefringence of order \(10^{-7}\) that drifts with temperature and handling. Many photonic chips accept only one polarization (grating couplers and most waveguides are designed for TE), so the polarization reaching the chip has to be controlled. <b>Polarization-maintaining (PM) fibre</b> builds in a large, deliberate birefringence, \(B = n_\text{slow} - n_\text{fast} \approx 3\text{–}5\times10^{-4}\), by placing two stress rods of boron-doped glass on either side of the core (the PANDA design; bow-tie and elliptical-cladding designs do the same job). Light launched along one of the two principal axes stays there, because the two polarization modes travel at very different speeds and random perturbations cannot phase-match power from one into the other. The beat length \(L_B = \lambda/B\) is 3–5 mm at 1550 nm.</p>
<p>The bench consequences are mechanical. A PM connector's key is aligned to one axis (by common convention the slow axis), and PM connectors and splices are specified by <b>polarization extinction ratio</b> (PER), the ratio of power in the intended axis to power in the other, typically above 20 dB per connector and above 30 dB per good splice. A 3° rotational error between two PM fibres gives a crosstalk of \(\sin^2 3° \approx 2.7\times10^{-3}\), a PER of only 25.6 dB, so rotational alignment of PM fibre is a precision operation that PM fusion splicers perform by imaging the stress rods.</p>

<h3>Multimode and lensed fibre</h3>
<p><b>Multimode fibre</b> has a 50 µm (OM3, OM4) or 62.5 µm (OM1) core and carries hundreds of modes. Multimode fibre serves short 850 nm VCSEL links and is easy to couple into, but the mode distribution depends on how light was launched and how the fibre is bent, so power readings through multimode fibre wander by tenths of a dB when someone moves the patch cord. Never use a multimode jumper in a single-mode measurement path: light from a multimode jumper cannot couple efficiently back into single-mode fibre, and the result is a mysterious 10–20 dB loss.</p>
<p><b>Lensed fibre</b> has a tip shaped (by polishing or by melting) into a micro-lens that focuses the mode to a spot of about 2–3 µm at a working distance of about 10–15 µm. Lensed fibres are the standard tool for edge coupling to waveguides with small modes, at the price of much tighter alignment tolerances, as the lab below shows.</p>

<h2>Connectors, polish and cleanliness</h2>
<h3>How a connector works</h3>
<p>A fibre connector holds the fibre in the centre of a ceramic (zirconia) ferrule, 2.5 mm in diameter for FC and SC connectors and 1.25 mm for LC. A split sleeve inside the mating adapter aligns two ferrules by their outer surfaces, so the fibres end up concentric to within about a micron, and a spring presses the end faces together. The end face is polished into a slightly domed shape so that the two fibre cores touch: <b>physical contact</b> (PC). Typical insertion loss for a clean single-mode connection is 0.1–0.3 dB.</p>
<p>Physical contact matters because of Fresnel reflection. At a glass-air interface with \(n = 1.468\),</p>
$$R = \left(\frac{n-1}{n+1}\right)^2 = \left(\frac{0.468}{2.468}\right)^2 \approx 0.036 \;\Rightarrow\; -14.4\ \text{dB}.$$
<p>Two separated flat faces therefore reflect 3.6% each and also form a Fabry-Perot etalon whose transmission ripples with wavelength and temperature. When the cores touch, the index is continuous and the reflection drops to the level set by residual polish damage: a <b>return loss</b> (reflected power below incident power, in dB) above 40 dB for PC and above 50 dB for "UPC" (ultra PC) polish.</p>

<h3>Angled polish</h3>
<p>Lasers, especially narrow-linewidth lasers and lasers on chips without isolators, are disturbed by reflected light: a reflection of −40 dB can broaden a DFB laser's linewidth or make the laser hop modes. The <b>FC/APC</b> connector polishes the ferrule at 8° to the fibre axis. Any light that is still reflected at the interface leaves at \(2\times8° = 16°\) to the axis, far outside the fibre's acceptance cone (the guided mode's angular spread in glass is about 4°), so the reflection is not guided back. APC connections reach return loss of 60 dB or better. APC connectors are green by convention; PC and UPC are blue (or black for older FC).</p>

<details class="worked" open><summary>Worked problem: how much does an 8° angle suppress a reflection?</summary>
<p>Suppose an APC connection is slightly gapped by dirt, so each face is a bare glass-air interface reflecting 3.6%. How much of the reflected light couples back into the guided mode?</p>
<p>The reflected beam has the mode's Gaussian profile but is tilted by \(\theta = 16° = 0.279\) rad inside glass of index \(n = 1.468\). The overlap of a Gaussian of waist \(w\) with an identical Gaussian tilted by \(\theta\) is</p>
$$\eta_\theta = \exp\!\left[-\left(\frac{\pi n w \theta}{\lambda}\right)^2\right].$$
<p>With \(w = 5.2\) µm and \(\lambda = 1.55\) µm, the exponent is \((\pi\times1.468\times5.2\times0.279/1.55)^2 = 4.32^2 = 18.6\), so \(\eta_\theta = e^{-18.6} \approx 8\times10^{-9}\), or −81 dB. Adding the −14.4 dB Fresnel reflection gives about −95 dB in principle. Real APC connectors specify about −60 to −65 dB because of scattering from polish defects, not because of the geometry. A PC connector with the same gap would return the full −14.4 dB.</p>
</details>

<div class="box warn"><b>Never mate PC to APC</b>An APC ferrule and a PC ferrule touch only at one edge of the angled face. The cores sit several microns apart with an air gap and a tilt, giving several dB of loss and a strong etalon, and the edge contact chips both end faces. FC/PC and FC/APC have the same body and key, so the mistake is easy to make. Check the colour every time.</div>

<h3>Cleaning and inspection</h3>
<p>A contaminated connector is the single most common cause of failure in fibre measurements. The core is 9 µm across, and a dust particle or a smear of skin oil of similar size scatters a large fraction of the mode, adds a reflection, and at powers above roughly 100 mW absorbs enough light to burn into the glass permanently. Every time a connector is unmated, the end face picks up whatever is in the air or on the dust cap.</p>
<p>The industry rule is "inspect before you connect". The procedure:</p>
<ol>
<li>Inspect the end face with a fibre inspection scope (a 200–400× microscope with an adapter for the connector, often a handheld video probe with automated pass or fail grading against the IEC 61300-3-35 zones around the core).</li>
<li>If the face is dirty, dry-clean with a lint-free cassette or click cleaner, which drags a fresh strip of cleaning tape across the face.</li>
<li>Re-inspect. If residue remains, wet-clean with a small amount of isopropyl alcohol on a lint-free wipe, immediately followed by a dry wipe (IPA left to evaporate leaves a residue ring).</li>
<li>Clean the bulkhead side too, with a stick cleaner sized for the adapter, since a clean plug pushed into a dirty adapter becomes a dirty plug.</li>
<li>Cap every unmated connector.</li>
</ol>
<p>A connector that still shows a scratch or pit across the core after cleaning is damaged, and the jumper should be replaced. Patch cords are cheap; days spent chasing a phantom 2 dB loss are not.</p>

<h3>Bend loss</h3>
<p>A bend tilts the local wavefront so that the outer side of the mode would have to travel faster than light in the cladding; that part of the field radiates away. The loss grows roughly exponentially as the bend radius shrinks, and grows with wavelength. For standard SMF at 1550 nm, loops of a few centimetres radius are harmless, while a radius below about 15 mm costs tenths of a dB per turn, and a sharp kink against a table edge can cost several dB. Bend-insensitive fibre (G.657) uses a depressed-index trench around the core to tolerate radii of 7.5–10 mm. A quick diagnostic for an unexplained loss is to measure at both 1310 and 1550 nm (or at 1625 nm): a loss that is much larger at the longer wavelength points to a bend.</p>

<h2>Cleaving and fusion splicing</h2>
<p>Connectors are removable but add 0.1–0.3 dB and a possible reflection each. A permanent joint is made by <b>fusion splicing</b>: the two bare fibres are aligned and melted together with an electric arc. The steps:</p>
<ol>
<li><b>Strip</b> the coating with a calibrated stripping tool, leaving about 3–4 cm of bare 125 µm glass.</li>
<li><b>Clean</b> the bare fibre with an IPA-wetted wipe until the fibre squeaks.</li>
<li><b>Cleave</b>: a cleaver scores the glass with a diamond or carbide blade under tension, and the fibre breaks along a mirror-flat plane. A good cleave is perpendicular to within 0.5–1°; the splicer measures the angle and rejects bad cleaves.</li>
<li><b>Splice</b>: the splicer images both fibres from two directions, aligns cores (core-alignment splicers) or claddings, pre-fuses to clean and round the ends, then pushes the fibres together during the main arc.</li>
<li><b>Protect</b> the joint with a heat-shrink sleeve containing a steel strength rod.</li>
</ol>
<p>A good SMF-to-SMF splice loses 0.02–0.05 dB, and the splicer estimates the loss from the image. Splices between different fibres lose more because the modes differ: the mode-mismatch overlap for Gaussian modes of waists \(w_1\) and \(w_2\) is \(\eta = \left(2w_1w_2/(w_1^2+w_2^2)\right)^2\), so joining SMF-28 (MFD 10.4 µm) to a high-NA fibre with MFD 6 µm costs about 1.3 dB unless the splicer uses a long, hot arc to diffuse the dopants and taper the smaller mode up (thermally expanded core). The bare glass is fragile, and bare fibre fragments are sharp and hard to see: collect them on tape or in a marked bin, never on the floor or bench.</p>

<h2>Free-space to fibre coupling</h2>
<h3>Mode matching</h3>
<p>Many measurements pass light through free space: a polarizer, a filter, a free-space isolator or a beam from a chip edge. Getting the beam back into SMF requires a lens that converts the beam into a focus that matches the fibre mode in size, position and direction. For a collimated Gaussian beam of waist \(w_\text{in}\) at a lens of focal length \(f\), the focused waist is</p>
$$w_0 = \frac{\lambda f}{\pi w_\text{in}},$$
<p>which follows from the far-field divergence \(\theta = \lambda/(\pi w_0)\) of a Gaussian run backwards: the lens converts an angle into a position at the focal plane. Matching \(w_0\) to the fibre's \(w = 5.2\) µm sets the ratio of focal length to beam size.</p>

<details class="worked"><summary>Worked problem: choosing a coupling lens</summary>
<p>A collimated 1550 nm beam has a \(1/e^2\) diameter of 2.1 mm. What focal length couples the beam into SMF-28?</p>
<p>\(w_\text{in} = 1.05\) mm and the target waist is 5.2 µm, so \(f = \pi w_\text{in} w_0/\lambda = \pi\times1.05\times10^{-3}\times5.2\times10^{-6}/1.55\times10^{-6} \approx 11\) mm. An aspheric lens of 11 mm focal length is exactly the lens inside common fibre collimators, which is no coincidence: fibre collimators are built by running this calculation forwards. If the beam were 4 mm across, the same lens would focus to 2.7 µm, and the mode-mismatch loss would be \(-10\log\left[(2\times5.2\times2.7/(5.2^2+2.7^2))^2\right] \approx 1.6\) dB.</p>
</details>

<h3>Alignment tolerances</h3>
<p>The overlap integral of two Gaussian modes gives the three alignment sensitivities that govern every coupling problem. For identical modes of waist \(w\):</p>
$$\eta_\text{offset} = e^{-d^2/w^2}, \qquad \eta_\text{tilt} = e^{-(\pi n w\theta/\lambda)^2}, \qquad \eta_\text{gap} = \frac{1}{1 + \left(z/2z_R\right)^2},$$
<p>with lateral offset \(d\), tilt \(\theta\), gap \(z\), and Rayleigh range \(z_R = \pi w^2/\lambda\). For SMF-28 at 1550 nm, 1 dB of loss (\(\eta = 0.79\)) comes from an offset of \(0.48w = 2.5\) µm, a tilt of 2.6°, or a gap of about 60 µm. The product of the offset and tilt tolerances is fixed at about \(0.23\lambda/\pi\), independent of \(w\): position and angle are Fourier conjugates, exactly like position and momentum in quantum mechanics. A small mode (lensed fibre, \(w \approx 1.25\) µm) tolerates large tilts but needs sub-micron positioning; an expanded collimated beam (\(w \approx 1\) mm) tolerates large offsets but needs angles held to tens of microradians.</p>

<div class="lab-slot" data-lab="instr-fibre-tol"></div>

<details class="worked"><summary>Worked problem: angle tolerance in the collimated beam</summary>
<p>In the 11 mm lens setup above, how precisely must the angle of the collimated beam be held?</p>
<p>A beam entering the lens at angle \(\alpha\) focuses at a lateral position \(f\alpha\) in the focal plane. The 1 dB lateral tolerance at the fibre is 2.5 µm, so \(\alpha_{1\,\text{dB}} = 2.5\ \mu\text{m}/11\ \text{mm} = 0.23\) mrad \(= 0.013°\). A kinematic mirror mount with an 80-thread-per-inch adjuster turns the beam by roughly 0.6 mrad per degree of knob rotation for a 25 mm lever arm, so the whole 1 dB window spans well under a degree of knob rotation. This is why free-space alignment is done with fine adjusters and why a mount that creeps by microradians over an hour shows up as drifting power.</p>
</details>

<h3>Five-axis alignment and walking the beam</h3>
<p>A fibre on a stage has five degrees of freedom that matter: lateral \(x\) and \(y\), focus \(z\), and the two tilts (pitch and yaw). Rotation about the fibre axis matters only for PM fibre and arrays. A practical procedure:</p>
<ol>
<li>Start with a visible alignment aid: a 650 nm fault locator injected backwards through the fibre makes the fibre's own output cone visible, so the reverse beam can be overlapped with the forward beam on the lens and mirrors (an IR viewer card or a camera does the same at 1550 nm).</li>
<li>Read the power meter in dBm, not mW. At first light the signal may be −50 dBm, and a logarithmic scale shows progress across six decades.</li>
<li>Peak \(x\) and \(y\), then step \(z\) towards focus and re-peak \(x\) and \(y\) after each step. The lateral peak sharpens as the focus improves.</li>
<li>Peak the tilts, or, if the fibre mount has no tilt, peak the beam angle with the steering mirrors.</li>
<li>Iterate. Approach each final position from the same direction to avoid backlash in the screws.</li>
</ol>
<p>Two mirrors give independent control of beam position and angle at the lens. A single mirror adjustment finds only a local maximum along one combination of position and angle; <b>walking the beam</b> escapes that trap. Detune mirror 1 slightly in one axis, then recover the peak with mirror 2. If the recovered peak is higher than before, keep walking in the same direction; if lower, walk the other way. Repeat in the other axis. With practice, a fibre coupling of 80–90% (about 0.5–1 dB) is routine for a well-matched Gaussian beam.</p>

<h2>Fibre arrays and active alignment to chips</h2>
<p>Photonic chips are probed through two kinds of coupler, described in the Photodetectors and fibre coupling chapter: grating couplers on the top surface, which accept a fibre tilted by about 8–10° from vertical, and edge couplers at a polished facet, which take a lensed fibre or a fibre array butted to the facet. Testing a chip with many channels uses a <b>fibre array</b>: fibres laid in silicon V-grooves at a lithographically exact pitch (127 µm or 250 µm), with the end face polished at the angle the grating couplers want.</p>
<p>A fibre array adds a sixth degree of freedom: roll about the array axis. Every chip mask therefore includes a <b>loopback</b>: two grating couplers joined by a short waveguide, positioned to line up with the outermost fibres of the array. Light sent into one outer fibre comes back out the other, and maximizing the loopback power aligns both ends of the array at once, which pins the roll.</p>

<details class="worked"><summary>Worked problem: roll tolerance of an 8-fibre array</summary>
<p>An 8-fibre array with 127 µm pitch couples to grating couplers whose 1 dB lateral tolerance is about ±2 µm. If the centre is perfectly aligned, how much roll can be tolerated before the outer fibres lose an extra 0.2 dB?</p>
<p>The outer fibres sit \(3.5\times127 = 444\) µm from the centre. For a Gaussian-like coupler, loss in dB grows as \(d^2\), so if 2 µm costs 1 dB then 0.2 dB costs \(2\sqrt{0.2} = 0.89\) µm. The roll angle is \(0.89/444 = 2.0\) mrad \(= 0.11°\). A 32-fibre array (half-span 1.97 mm) needs 0.45 mrad, which is why wide arrays are rolled with a goniometer and checked with loopbacks at both ends.</p>
</details>

<p><b>Active alignment</b> means moving the fibre while monitoring the coupled signal, as opposed to placing the fibre by vision or mechanical references (passive alignment). Automated stations with piezo or flexure stages (resolution 10–50 nm) run a two-stage search: a spiral or raster scan over tens of microns to find first light, then a gradient climb or a fitted two-dimensional Gaussian to find the peak. In packaging, the same search runs before the fibre is fixed with UV-curing epoxy. Epoxy shrinks as the epoxy cures and pulls the fibre by 0.1–1 µm, so production processes measure that shift and pre-offset the fibre to compensate. The Packaging and integration chapter discusses why this step dominates the cost of many optical modules.</p>

<h2>Laser safety</h2>
<p>Telecom-band light is invisible, and a single-mode fibre concentrates milliwatts into a spot ten microns across. Lab lasers are classified under IEC 60825-1 by the accessible emission limit:</p>
<table>
<tr><th>Class</th><th>Meaning</th><th>Typical lab example</th></tr>
<tr><td>1</td><td>Safe under all reasonably foreseeable conditions</td><td>Enclosed transceivers, low-power sources</td></tr>
<tr><td>1M</td><td>Safe unless viewed through optics (a microscope or magnifier)</td><td>Fibre outputs that are safe to the naked eye but not through an inspection scope</td></tr>
<tr><td>2, 2M</td><td>Visible, below 1 mW; protected by the blink reflex</td><td>Red fault locators</td></tr>
<tr><td>3R</td><td>Up to 5 times the class 1 or 2 limit; low risk with care</td><td>Some tunable laser outputs</td></tr>
<tr><td>3B</td><td>Up to 500 mW CW; direct viewing hazardous</td><td>EDFA outputs (100–300 mW), DFB arrays with combined power</td></tr>
<tr><td>4</td><td>Above 500 mW; diffuse reflections and skin hazardous, fire risk</td><td>High-power fibre amplifiers, Raman pumps</td></tr>
</table>
<p>The wavelength determines where in the eye the light is absorbed. Between 400 and 1400 nm (the retinal hazard region), the cornea and lens transmit the light and focus a collimated beam to a spot of a few microns on the retina, multiplying the irradiance by about \(10^5\). Wavelengths of 850, 980 and 1064 nm are the most dangerous common lab wavelengths: invisible, so the blink reflex never triggers, and focused onto the retina. Above 1400 nm, water in the cornea and aqueous humour absorbs the light before the light reaches the retina, so the hazard is heating of the front of the eye, and the class 1 limit for a CW source at 1550 nm is around 10 mW. At 1310 nm, partial water absorption in the eye raises the permitted power relative to shorter infrared wavelengths, but the light still reaches the retina. None of these rules makes 1550 nm "eye-safe" at amplifier powers: a 200 mW EDFA output at 1550 nm is class 3B.</p>
<p>Bench practice follows from the physics:</p>
<ul>
<li>Never look into a fibre end or connector, even one believed to be dark. Turn sources off before inspecting, or use a video inspection probe, which keeps the eye out of the path.</li>
<li>Know the class of every source on the bench, wear wavelength-rated eyewear (marked with optical density at the wavelength) when working with class 3B or 4 free-space beams, and keep beams horizontal and below eye level.</li>
<li>Block stray reflections from lens and chip surfaces with beam blocks. Remove watches and rings, which make specular reflections.</li>
<li>Above roughly 1 W in fibre, a contaminated connector can ignite a <b>fibre fuse</b>, a plasma that travels back along the core towards the source at about a metre per second and destroys the fibre. High-power paths use spliced joints or expanded-beam connectors.</li>
</ul>

<div class="box num"><b>Numbers to remember</b>SMF-28 MFD: 9.2 µm at 1310 nm, 10.4 µm at 1550 nm. Fresnel reflection of glass to air: 3.6% (−14.4 dB). Connector loss: 0.1–0.3 dB; splice: 0.02–0.05 dB. APC return loss: 60 dB or better. 1 dB of SMF coupling loss: 2.5 µm offset, 2.6° tilt, or about 60 µm gap.</div>

<div class="box key"><b>Key idea</b>Fibre coupling is Gaussian-mode overlap: offset, tilt, gap and mode size each cost a predictable fraction of the light, and offset and tilt tolerances trade off as Fourier partners. Clean and inspected connectors of the right polish type, gentle bends, and a systematic alignment procedure turn a nine-micron target into a routine measurement.</div>
`,
  quiz: [
    { q: "Two SMF-28 fibres at 1550 nm (w = 5.2 µm) are butt-coupled with a 2 µm lateral offset and no other error. About how much loss results?", o: ["0.06 dB", "0.64 dB", "2.0 dB", "6.4 dB"], a: 1, why: "η = exp(−d²/w²) = exp(−4/27) = 0.862, so the loss is −10·log₁₀(0.862) ≈ 0.64 dB." },
    { q: "Why must an FC/PC connector never be mated to an FC/APC connector?", o: ["The keys are different sizes", "The angled and flat faces leave an air gap and tilt between cores, causing several dB of loss and damaging the end faces", "APC connectors only work with PM fibre", "The ferrules have different diameters"], a: 1, why: "The bodies are identical, but the 8° face meets the flat face only at one edge, so the cores do not touch and the contact point chips the glass." },
    { q: "A loss that appears at 1550 nm and 1625 nm but is much smaller at 1310 nm most likely comes from:", o: ["A dirty connector", "A tight bend in the fibre", "A bad splice", "Wrong wavelength setting on the power meter"], a: 1, why: "Bend loss rises steeply with wavelength because the mode spreads further into the cladding. Dirt and splice loss are nearly wavelength-independent." },
    { q: "A collimated 1550 nm beam of 1/e² diameter 3 mm is focused into SMF-28 (w = 5.2 µm). Which focal length gives the best mode match?", o: ["About 4 mm", "About 8 mm", "About 16 mm", "About 32 mm"], a: 2, why: "f = π·w_in·w₀/λ = π × 1.5 mm × 5.2 µm / 1.55 µm ≈ 15.8 mm." },
    { q: "Why are 850 nm and 1064 nm beams considered more hazardous to the eye than 1550 nm beams of the same power?", o: ["They carry more energy per photon", "They are transmitted and focused onto the retina but are invisible, so no blink reflex protects the eye", "They are absorbed by the cornea", "They have higher coherence"], a: 1, why: "Light between 400 and 1400 nm reaches the retina and is concentrated about 10⁵-fold. Light above 1400 nm is absorbed by water at the front of the eye." },
  ],
});

MODULES.push({
  id: "lab-measure",
  group: "Instrumentation and control",
  title: "Optical power and spectrum measurement",
  minutes: 50,
  summary: "Two numbers describe most optical signals at the bench: how much power, and at which wavelengths. This chapter explains how power meters and optical spectrum analyzers produce those numbers, what limits their accuracy and resolution, and how they combine into the everyday measurements of insertion loss, return loss and polarization-dependent loss, with swept-laser and heterodyne methods for features finer than a spectrum analyzer can see.",
  objectives: [
    "Convert between mW and dBm, and explain why a photodiode power meter needs the wavelength set correctly",
    "Explain how a grating monochromator sets an OSA's resolution bandwidth, and predict whether two lines are resolved",
    "Read an OSA trace of a laser: SMSR, noise floor, and why the displayed width is not the linewidth",
    "Measure insertion loss, return loss and PDL with a reference procedure, and estimate the uncertainty",
    "Choose between an OSA, a wavemeter, a swept laser and a heterodyne measurement for a given feature size",
  ],
  body: String.raw`
<h2>Power and wavelength</h2>
<p>A laser arrives in the lab. Before anything else, someone asks two questions: how much power does the laser emit, and is the light at the right wavelength with nothing else alongside? A ring resonator arrives: what does the ring's transmission look like versus wavelength, and how deep and narrow are the dips? Almost every optical characterization reduces to measuring power, possibly as a function of wavelength or polarization. This chapter builds the instruments for both from physics the reader already has: the photodiode from the Photodetectors and fibre coupling chapter, and the diffraction grating from basic wave optics.</p>

<h2>Optical power meters</h2>
<h3>Decibels referred to a milliwatt</h3>
<p>Optical powers in a lab span ten decades, from a laser amplifier's 300 mW to a few picowatts leaking through a filter's stopband. The natural unit is logarithmic: <b>dBm</b>, decibels relative to 1 mW,</p>
$$P_\text{dBm} = 10\log_{10}\frac{P}{1\ \text{mW}}.$$
<p>So 0 dBm is 1 mW, +10 dBm is 10 mW, −30 dBm is 1 µW and −60 dBm is 1 nW. Losses and gains in dB then add and subtract: a 0 dBm laser through a 3.2 dB loss reads −3.2 dBm. Differences of two dBm readings are in dB, never in dBm.</p>

<h3>Photodiode heads</h3>
<p>The common power meter head is a photodiode with a large area (1–5 mm) so that the whole beam or fibre output lands on the photodiode. The photocurrent is \(I = \mathcal{R}P\), with responsivity</p>
$$\mathcal{R} = \frac{\eta q \lambda}{hc} \approx \eta\,\frac{\lambda\,[\mu\text{m}]}{1.24}\ \text{A/W}.$$
<p>InGaAs heads cover about 800–1700 nm with \(\mathcal{R} \approx 0.9\)–1.0 A/W at 1550 nm; germanium heads cover a similar range with more dark current; silicon heads cover 400–1100 nm. The meter converts current to power by dividing by \(\mathcal{R}(\lambda)\), so the meter has to be told the wavelength. The responsivity changes by several percent per 100 nm and falls off sharply near the band edge, so setting 1310 nm while measuring 1550 nm light gives an error of several tenths of a dB, which is larger than the loss of most components you will measure. Calibration is traceable to a national standard and typically stated as ±3–5% (±0.15–0.2 dB) absolute, with much better repeatability and relative accuracy.</p>
<p>A meter reading −70 dBm through 1 A/W must measure 100 pA. The front end is a transimpedance amplifier with switched gain ranges (the Photodetectors and fibre coupling chapter introduces transimpedance amplifiers), giving a dynamic range from about −90 dBm to +10 dBm. <b>Linearity</b>, the constancy of the reading's ratio to true power across ranges, is typically ±0.02–0.05 dB. Linearity matters more than absolute accuracy for loss measurements, because a loss is a ratio of two readings. Two practical traps: the reading of a high power (above about +10 dBm) saturates the photodiode unless an attenuating head is used; and dark current offsets very low readings, so the meter must be zeroed with the input capped.</p>

<h3>Thermal heads and integrating spheres</h3>
<p>A <b>thermal head</b> (thermopile) absorbs light on a blackened disc and measures the temperature rise with thermocouples. The response is nearly wavelength-independent and handles watts, but the head responds in seconds and cannot read below roughly a microwatt. Thermal heads are the reference for high-power lasers and for calibrating photodiode heads across wavelength.</p>
<p>An <b>integrating sphere</b> is a hollow sphere coated inside with a diffuse, highly reflective material, with a small detector port. Light entering the sphere bounces many times and illuminates the wall uniformly, so the detector reading is insensitive to the beam's direction, size and polarization. Spheres measure strongly divergent sources (bare laser diode facets, VCSEL arrays, LEDs) and attenuate high powers by a large, known factor.</p>

<details class="worked"><summary>Worked problem: wrong wavelength setting</summary>
<p>An InGaAs head has \(\mathcal{R} = 0.85\) A/W at 1310 nm and 0.95 A/W at 1550 nm. A 1550 nm signal is measured with the meter set to 1310 nm. What does the meter display if the true power is 1.00 mW (0 dBm)?</p>
<p>The photocurrent is \(0.95\) mA. The meter divides by the responsivity the meter believes, 0.85 A/W, and displays \(1.12\) mW, or +0.48 dBm. If the measurement were an insertion loss with the reference taken at the correct setting, the device would appear to have 0.48 dB of gain. Wavelength setting errors are a classic source of "negative loss" in lab notebooks.</p>
</details>

<h2>Optical spectrum analyzers</h2>
<h3>The grating monochromator</h3>
<p>To measure power versus wavelength, the instrument needs a filter that passes a narrow band and can be tuned. A benchtop <b>optical spectrum analyzer</b> (OSA) uses a diffraction grating in a monochromator. Light from the input fibre is collimated onto a grating with groove period \(d\). The grating equation for diffraction order \(m\),</p>
$$m\lambda = d\left(\sin\theta_i + \sin\theta_d\right),$$
<p>sends each wavelength to a different angle. A second mirror focuses the diffracted light onto an exit slit, and a photodiode behind the slit measures the power. Rotating the grating sweeps which wavelength lands on the slit, and plotting detector power against grating angle gives the spectrum.</p>

<figure>
<svg viewBox="0 0 720 230">
  <line x1="40" y1="60" x2="150" y2="60" stroke="#8a8a8a" stroke-width="3"/>
  <text x="40" y="45" class="m" font-size="12">input fibre</text>
  <path d="M150 60 L270 40 L270 80 Z" fill="#76b900" opacity="0.25"/>
  <rect x="268" y="25" width="10" height="70" fill="#9b7bff" opacity="0.7"/>
  <text x="240" y="115" class="m" font-size="12">collimating mirror</text>
  <path d="M278 40 L470 120 L470 170 L278 80 Z" fill="#76b900" opacity="0.15"/>
  <rect x="460" y="110" width="14" height="70" fill="#f5a524" opacity="0.8" transform="rotate(-20 467 145)"/>
  <text x="485" y="200" font-size="12">rotating grating</text>
  <line x1="460" y1="135" x2="330" y2="190" stroke="#2fd5b4" stroke-width="2"/>
  <line x1="460" y1="145" x2="330" y2="205" stroke="#f5a524" stroke-width="2"/>
  <line x1="460" y1="155" x2="330" y2="220" stroke="#9b7bff" stroke-width="2"/>
  <rect x="300" y="182" width="6" height="16" fill="#8a8a8a"/>
  <rect x="300" y="208" width="6" height="16" fill="#8a8a8a"/>
  <text x="150" y="205" font-size="12">exit slit and detector</text>
  <text x="560" y="60" class="m" font-size="12">each wavelength leaves</text>
  <text x="560" y="78" class="m" font-size="12">at a different angle;</text>
  <text x="560" y="96" class="m" font-size="12">only one band passes</text>
  <text x="560" y="114" class="m" font-size="12">the slit at a time</text>
</svg>
<figcaption>Simplified grating monochromator. Rotating the grating scans the wavelength that reaches the exit slit; the slit width sets the resolution bandwidth.</figcaption>
</figure>

<h3>Resolution bandwidth</h3>
<p>Differentiating the grating equation at fixed incidence gives the angular dispersion \(d\theta_d/d\lambda = m/(d\cos\theta_d)\). A focusing mirror of focal length \(f\) turns angle into position, so the linear dispersion at the slit is \(f m/(d\cos\theta_d)\). A slit of width \(s\) passes the band</p>
$$\Delta\lambda_\text{RBW} \approx \frac{s\,d\cos\theta_d}{m f}.$$
<p>This passband is the <b>resolution bandwidth</b> (RBW). The grating also has a diffraction limit, resolving power \(\lambda/\Delta\lambda = mN\) for \(N\) illuminated grooves, and practical designs match the slit to that limit. Benchtop OSAs offer RBW settings from about 0.02 nm to 2 nm, with high-end instruments reaching a few picometres. At 1550 nm, 0.1 nm corresponds to 12.5 GHz (from \(\Delta\nu = c\Delta\lambda/\lambda^2\)), so the finest common setting of 0.02 nm is still 2.5 GHz wide.</p>

<details class="worked"><summary>Worked problem: slit width for 0.05 nm resolution</summary>
<p>A monochromator uses a 900 groove/mm grating in first order near Littrow (\(\theta_i \approx \theta_d\)) and a 0.5 m focusing mirror. What exit slit gives 0.05 nm RBW at 1550 nm?</p>
<p>The period is \(d = 1.111\) µm. Littrow gives \(\sin\theta = \lambda/(2d) = 0.6975\), so \(\theta = 44.2°\) and \(\cos\theta = 0.717\). Angular dispersion: \(1/(1.111\ \mu\text{m}\times0.717) = 1.26\) mrad/nm. Linear dispersion: \(0.5\ \text{m}\times1.26\ \text{mrad/nm} = 0.63\) mm/nm. A 0.05 nm band spans 31 µm at the slit. With a 50 mm beam on the grating (\(N = 45{,}000\) grooves), the diffraction limit is \(1550/45{,}000 = 0.034\) nm, so the slit and the grating are well matched.</p>
</details>

<p>Two equal spectral lines are resolved when the trace between them dips appreciably (a common criterion is 3 dB) below the peaks. For a near-Gaussian filter shape, that requires a spacing somewhat larger than the RBW. A narrower RBW resolves finer detail, at the cost of less light through the slit and so a higher noise floor or a slower sweep.</p>

<h3>Sensitivity and dynamic range</h3>
<p>Two different specifications limit how weak a signal an OSA can see. <b>Sensitivity</b> is the noise floor far from any strong signal, set by detector and amplifier noise: about −60 dBm in a fast sweep, down to −80 or −90 dBm in slow, high-sensitivity modes that average longer at each point. <b>Close-in dynamic range</b> is the ability to see a weak signal near a strong one. The monochromator's filter does not fall to zero outside the RBW: scattered light from grating imperfections and mirror roughness gives the filter wide skirts. A typical specification is 55–70 dB at 0.4–1 nm from the peak at the narrowest RBW. Double-pass monochromators send the light through the grating twice and square the filter response, improving close-in dynamic range at the cost of throughput.</p>

<div class="lab-slot" data-lab="instr-osa"></div>

<h3>Reading a laser's trace</h3>
<p>A DFB laser on an OSA at 0.02 nm RBW shows a single tall peak with weaker side modes about 1 nm away on either side, sitting on a broad pedestal of amplified spontaneous emission. Three readings come from the trace:</p>
<ul>
<li><b>Peak power and wavelength.</b> For a line narrower than the RBW, the filter passes all of the line, so the peak height reads the total line power. The OSA's wavelength accuracy is typically ±0.01–0.02 nm after calibration against an internal reference.</li>
<li><b>Side-mode suppression ratio</b> (SMSR): the ratio in dB between the main peak and the largest side mode. Good DFB lasers show 40–55 dB. An SMSR reading is only trustworthy when the side mode sits well above both the noise floor and the main peak's filter skirt.</li>
<li><b>Optical signal-to-noise ratio</b> (OSNR) in amplified systems: the signal power over the ASE noise power in a reference bandwidth (conventionally 0.1 nm). Because the noise density is continuous, the displayed noise level scales with RBW, while a narrow line's displayed height does not.</li>
</ul>
<p>The displayed width of the laser line is the RBW, not the laser's linewidth. A DFB laser's linewidth of 1 MHz is \(\Delta\lambda = \lambda^2\Delta\nu/c = 8\) fm, about 2,500 times narrower than the best common RBW. The OSA shows the instrument's filter shape, traced out by a line that is effectively a delta function.</p>

<h3>Wavemeters</h3>
<p>When the question is the absolute wavelength of a single-frequency laser to better than a picometre, the tool is a <b>wavemeter</b>. A common design is a scanning Michelson interferometer: as one mirror moves, the detector counts interference fringes of the unknown laser and of a reference laser (a stabilized HeNe at 632.99 nm, or an internal gas-referenced source) simultaneously. The ratio of fringe counts gives the ratio of wavelengths. Fizeau designs image a static fringe pattern on a camera instead. Accuracy of ±0.2–1 ppm (0.3–1.5 pm at 1550 nm) is typical, much better than an OSA, but a wavemeter reports only the dominant line and gives misleading results for multi-line sources.</p>

<h2>Insertion loss and return loss</h2>
<h3>Insertion loss by substitution</h3>
<p><b>Insertion loss</b> (IL) is the power lost by putting a device into a path: \(\mathrm{IL} = P_\text{ref,dBm} - P_\text{DUT,dBm}\). The measurement is a substitution. First connect the source through the launch jumper directly to the meter (or through a short reference jumper) and record \(P_\text{ref}\). Then insert the device, record \(P_\text{DUT}\), and subtract. The quality of the result depends on what does not change between the two readings: the source power (let the laser warm up for 30 minutes and monitor drift with a tap), the launch connector (do not disconnect the source side between readings), and the meter's wavelength setting. The connectors added by the device are part of the device's measured loss unless a reference jumper method accounts for them.</p>
<p>Typical repeatability for a careful connector-based IL measurement is ±0.05 dB, dominated by connector variation when a joint is remade. Measuring a 0.2 dB component therefore needs several remakes and an average.</p>

<details class="worked"><summary>Worked problem: uncertainty of a grating coupler loss</summary>
<p>A chip has two grating couplers joined by a 2 mm waveguide. The reference reading (source to meter through the fibre array's two fibres, looped) is −1.5 dBm; with the chip aligned, the meter reads −10.9 dBm. The waveguide loss is 2 dB/cm. Estimate the loss per grating coupler.</p>
<p>Total IL is 9.4 dB. The waveguide contributes 0.4 dB, leaving 9.0 dB for two couplers, so 4.5 dB per coupler, assuming the couplers are identical. The assumption is the weak point: the measurement determines only the sum. Labs separate the two by measuring structures with different waveguide lengths (a cutback series) and fitting a line whose intercept gives twice the coupler loss and whose slope gives the propagation loss. Alignment repeatability (often ±0.2 dB per realignment) usually dominates the error, so each length is aligned and measured several times.</p>
</details>

<h3>Return loss</h3>
<p><b>Return loss</b> (RL) is incident power over reflected power, in dB: \(\mathrm{RL} = P_\text{in,dBm} - P_\text{refl,dBm}\). A larger number means less reflection. The measurement sends light through a circulator or a 2×2 coupler to the device and measures the reflected power at the other port. Two calibrations are needed: a known reflector (a clean, flat PC connector open to air reflects 3.6%, RL = 14.7 dB including the small correction from the exact index) sets the scale, and a termination (the fibre wrapped tightly around a mandrel, or the end immersed in index-matching gel) measures the instrument's own background reflections. The background limits the highest RL the setup can measure, often 55–65 dB. To locate where along a path a reflection occurs, an optical time-domain reflectometer (OTDR) or an optical frequency-domain reflectometer (OFDR) maps reflection versus distance; OFDR reaches tens of microns of resolution and is a standard tool for finding a bad joint inside a module.</p>

<h2>Polarization-dependent loss</h2>
<p>A component whose loss depends on input polarization has <b>polarization-dependent loss</b> (PDL): the difference in dB between the maximum and minimum transmission over all input polarization states. Because ordinary SMF scrambles polarization unpredictably, a device with PDL gives readings that wander when someone touches the fibre. Connectors have PDL of a few hundredths of a dB; free-space isolators and filters around 0.1 dB; and grating couplers are designed for one polarization and pass the other with 15–30 dB more loss.</p>
<p>Two methods are common. The scrambling method drives a polarization scrambler that moves the input state over the whole Poincaré sphere while a fast power meter records the maximum and minimum. The Mueller matrix method sets four known input states (for example horizontal, vertical, +45° and right circular), measures transmitted power for each, and computes the first row of the device's Mueller matrix, from which the maximum and minimum follow analytically. The Mueller method is faster and works with a swept laser, giving PDL versus wavelength.</p>
<p>On a chip with grating couplers, the practical task is the reverse: maximize transmission by adjusting a manual polarization controller (three fibre paddles acting as a quarter-wave, half-wave and quarter-wave plate by bend-induced birefringence) until the reading peaks, and then avoid touching the fibre. The measured IL then corresponds to the coupler's design polarization.</p>

<h2>High-resolution methods</h2>
<h3>Swept-laser measurements</h3>
<p>A silicon ring with loaded quality factor \(Q = 10^5\) at 1550 nm has a resonance width \(\lambda/Q = 15.5\) pm, comparable to or narrower than the best OSA resolution. Resolving such features requires inverting the measurement: instead of a broadband source and a tunable filter (the OSA), use a tunable narrow-linewidth laser and a broadband detector. A swept <b>tunable laser</b> scans at 1–200 nm/s while a synchronized photodiode or power meter samples the transmitted power. The laser's linewidth (around 100 kHz, or about 1 fm) sets the intrinsic resolution, and the real limit is knowledge of the wavelength during the sweep, maintained by internal wavelength monitoring or by recording an auxiliary interferometer and a gas absorption cell (hydrogen cyanide lines near 1530–1560 nm) alongside the device. Resolution of 0.1 pm and dynamic range above 60 dB in a sweep of a few seconds are typical. Swept-laser systems are the standard method for characterizing rings, filters, AWGs and WDM components.</p>

<details class="worked"><summary>Worked problem: reading a ring's Q from a sweep</summary>
<p>A swept measurement of an all-pass ring near 1550.00 nm shows a Lorentzian dip with a full width at half depth of 12 pm and an extinction of 15 dB. What is the loaded Q, and could an OSA with 20 pm RBW have measured the dip?</p>
<p>\(Q_L = \lambda/\Delta\lambda = 1550/0.012 \approx 1.3\times10^5\). On an OSA with a broadband source, the measured trace is the true transmission convolved with the 20 pm filter: the dip would appear about twice as wide and only a few dB deep, giving a Q estimate low by a factor of about 2.5 and an extinction wrong by more than 10 dB. A rule of thumb: the measurement resolution should be at least five times finer than the narrowest feature.</p>
</details>

<h3>Heterodyne linewidth measurement</h3>
<p>Laser linewidths of kHz to MHz lie far below any grating's resolution, so linewidth measurements move the problem to radio frequencies. Mixing the laser under test with a reference laser on a fast photodiode produces a photocurrent at the difference frequency, because the detector responds to \(|E_1 + E_2|^2\), which contains the cross term \(2E_1E_2\cos(\Delta\omega t + \Delta\phi)\). An electrical spectrum analyzer displays the beat note. If both lasers have Lorentzian lineshapes, the beat note is a Lorentzian whose width is the sum of the two linewidths, so a reference much narrower than the device gives the device's linewidth directly.</p>
<p>Without a second laser, the <b>delayed self-heterodyne</b> method splits the laser, delays one arm by a fibre longer than the coherence length, shifts the other arm by an acousto-optic modulator (typically 80 MHz), and recombines. The two arms are then effectively independent lasers with identical linewidths, so the beat note at 80 MHz has twice the Lorentzian linewidth. The coherence length \(L_c = c/(\pi n\Delta\nu)\) sets the delay: for a 100 kHz laser, \(L_c = 3\times10^8/(\pi\times1.468\times10^5) \approx 650\) m, so the delay should be several kilometres of fibre. Real lasers also have low-frequency frequency noise that broadens the measured line beyond the Lorentzian, which is why modern characterizations report the frequency-noise spectrum rather than a single number.</p>

<div class="box num"><b>Numbers to remember</b>0 dBm = 1 mW; −30 dBm = 1 µW. Photodiode meter range about −90 to +10 dBm, absolute accuracy ±0.2 dB, linearity ±0.02–0.05 dB. OSA RBW 0.02–2 nm (0.1 nm = 12.5 GHz at 1550 nm); sensitivity to −90 dBm; close-in dynamic range 55–70 dB. 1 MHz linewidth = 8 fm at 1550 nm. Swept-laser resolution about 0.1 pm.</div>

<div class="box key"><b>Key idea</b>Every optical measurement is a filter followed by a detector, and the filter's width sets what can be seen. A power meter integrates everything; an OSA scans a filter of tens of picometres with finite skirts and a noise floor; a swept laser makes the source the filter; a heterodyne measurement moves the problem to radio frequencies. Choose the instrument whose resolution is several times finer than the feature you need.</div>
`,
  quiz: [
    { q: "A laser emits +7 dBm into a component with 4.5 dB insertion loss. What power reaches the meter?", o: ["2.5 mW", "1.8 mW", "0.25 mW", "11.5 mW"], a: 1, why: "+7 − 4.5 = +2.5 dBm, which is 10^0.25 ≈ 1.78 mW." },
    { q: "An OSA set to 0.1 nm RBW displays a DFB laser line about 0.1 nm wide. What can be concluded about the laser's linewidth?", o: ["The linewidth is 0.1 nm, about 12.5 GHz", "The linewidth is narrower than about 0.1 nm; the displayed width is the instrument filter", "The linewidth is exactly half the RBW", "The laser is multimode"], a: 1, why: "A line narrower than the RBW traces out the filter shape. A real DFB linewidth of about 1 MHz is 8 fm, thousands of times narrower." },
    { q: "Two equal laser lines are 30 pm apart. Which OSA RBW setting gives the best chance of resolving them?", o: ["2 nm", "0.5 nm", "0.1 nm", "0.02 nm"], a: 3, why: "Resolution requires the RBW to be somewhat smaller than the spacing. Only 20 pm is below 30 pm." },
    { q: "A device's return loss is measured as 55 dB on a setup whose background (with a termination) reads RL = 57 dB. How should the result be treated?", o: ["Accept 55 dB", "The true reflection is buried near the background; the device RL is uncertain and could be much higher than 55 dB", "Report 112 dB", "The device has negative reflection"], a: 1, why: "The reflected powers add. With the background only 2 dB below the reading, the device's own reflection could be anywhere from a few dB above the background to well below the reading." },
    { q: "Why is a ring resonator with Q = 2×10⁵ at 1550 nm characterized with a swept tunable laser rather than an OSA?", o: ["OSAs cannot measure 1550 nm", "The resonance is about 8 pm wide, narrower than common OSA resolution, while a swept laser resolves about 0.1 pm", "Swept lasers have higher power", "The OSA would damage the ring"], a: 1, why: "λ/Q = 1550 nm / 2×10⁵ ≈ 7.8 pm, below the 20 pm minimum RBW of most OSAs." },
  ],
});

MODULES.push({
  id: "lab-scope",
  group: "Instrumentation and control",
  title: "Oscilloscopes and high-speed test",
  minutes: 50,
  summary: "A 100 Gb/s optical transmitter changes state every 10 picoseconds, faster than most instruments can follow. This chapter explains how oscilloscopes capture such signals in real time or by equivalent-time sampling, how bandwidth limits what they show, how optical signals are converted and filtered for standard measurements, and how eye diagrams, bit error ratio testers and jitter analysis turn waveforms into the pass or fail numbers that qualify a product.",
  objectives: [
    "Derive tr ≈ 0.35/BW and combine rise times of cascaded instruments",
    "Choose between a real-time and an equivalent-time oscilloscope, and explain how equivalent-time sampling builds a waveform",
    "Compute extinction ratio and OMA from an optical eye, and describe what TDECQ measures",
    "Explain why BERTs use PRBS patterns of different lengths, and compute the test time needed to claim a BER at a confidence level",
    "Decompose total jitter into random and deterministic parts and estimate TJ at a target BER",
  ],
  body: String.raw`
<h2>Seeing a 10 ps bit</h2>
<p>A transmitter for a 100 Gb/s PAM4 lane sends 53 billion symbols per second, each 18.8 ps long. The engineer qualifying the transmitter needs to see the waveform, check that the four levels are evenly spaced and open, and confirm that bits arrive with errors below about one in a few thousand before forward error correction. No instrument digitizes such a waveform as casually as a multimeter reads a battery. This chapter builds the tools in order: what an oscilloscope's bandwidth does to a fast edge, the two ways to sample faster than an ADC naturally can, how optical signals are converted to electrical ones for standard measurements, and the statistical instruments (eyes, BERTs and jitter analysis) that the Signaling and bit errors chapter motivates. That chapter derives the relation between noise, Q and bit error ratio; here the emphasis is on the instruments and how they mislead.</p>

<h2>Bandwidth and rise time</h2>
<p>Every measurement system, from probe to scope front end, acts as a low-pass filter. The simplest model is a single pole, an RC network with time constant \(\tau\). A perfect step input produces an output \(1 - e^{-t/\tau}\), reaching 10% at \(t = 0.105\tau\) and 90% at \(t = 2.303\tau\), so the 10–90% rise time is \(t_r = 2.2\tau\). The 3 dB bandwidth of the same filter is \(f_{3\,\text{dB}} = 1/(2\pi\tau)\). Eliminating \(\tau\),</p>
$$t_r = \frac{2.2}{2\pi f_{3\,\text{dB}}} \approx \frac{0.35}{f_{3\,\text{dB}}}.$$
<p>A Gaussian response gives nearly the same constant (0.34). Modern high-bandwidth oscilloscopes use flatter, sharper responses whose constant is closer to 0.4–0.45. A 33 GHz scope therefore has an intrinsic rise time of about 11–13 ps.</p>
<p>Cascaded responses combine approximately in quadrature: for Gaussian-like stages, the impulse responses convolve and the variances add, so</p>
$$t_{r,\text{measured}} \approx \sqrt{t_{r,\text{signal}}^2 + t_{r,\text{scope}}^2 + t_{r,\text{probe}}^2 + \dots}$$
<p>The consequence: to measure a rise time within about 5%, the instrument chain must be roughly three times faster than the signal.</p>

<details class="worked" open><summary>Worked problem: what rise time does the scope really show?</summary>
<p>A modulator driver produces edges with a true 10–90% rise time of 12 ps. The signal is viewed through an optical-to-electrical converter with 30 GHz bandwidth and a scope with 50 GHz bandwidth (take 0.35/BW for both). What does the scope display?</p>
<p>The converter contributes \(0.35/30\ \text{GHz} = 11.7\) ps and the scope \(0.35/50\ \text{GHz} = 7.0\) ps. The measured rise time is \(\sqrt{12^2 + 11.7^2 + 7.0^2} = 18.2\) ps, an error of 52%. Subtracting known contributions in quadrature recovers the true value, but only as well as the contributions are known, and the subtraction becomes unstable when the instrument is slower than the signal.</p>
</details>

<h2>Real-time and equivalent-time oscilloscopes</h2>
<h3>Real-time sampling</h3>
<p>A <b>real-time oscilloscope</b> digitizes the input continuously with an ADC and stores every sample. By the sampling theorem, the sample rate must exceed twice the highest frequency present; in practice scopes sample at 2.5–4 times the bandwidth to allow for a realistic filter roll-off. A 33 GHz real-time scope samples at 80–100 GS/s; the fastest instruments as of the mid-2020s reach around 100 GHz or more of bandwidth at several hundred GS/s, by interleaving many slower ADCs in time or by splitting the input into frequency bands digitized separately and recombined. The price of that speed is resolution: an 8-bit or 10-bit ADC at full bandwidth delivers an effective number of bits (ENOB) of about 5–6, because noise and interleaving errors occupy the lower bits.</p>
<p>Real-time capture is the only option for single events and non-repetitive signals, such as a burst, a laser turning on, or a long record that must be equalized by the scope's software exactly as a receiver's DSP would.</p>

<h3>Equivalent-time sampling</h3>
<p>A repetitive signal (a pattern that repeats, or random data that is synchronous to a clock) does not need every point captured in one pass. An <b>equivalent-time sampling oscilloscope</b> takes one sample per trigger, at a rate of only 100 kS/s to a few MS/s, and moves the sampling instant by a small delay relative to the trigger each time. After many triggers, the samples reconstruct the waveform, or, with random data, build up an eye diagram. The front end is a sampling gate that opens for a few picoseconds, not an ADC running at full speed, so bandwidths of 50–90 GHz come with low noise, 12–14 bits of resolution and intrinsic timing jitter around 50–100 fs.</p>
<p>The catch is the trigger. Equivalent-time sampling requires a trigger synchronous with the data: either a clock from the pattern generator or a clock recovered from the data. The instrument shows an average picture of a stationary process; a one-off glitch is invisible. Equivalent-time scopes with built-in optical inputs (often called digital communication analyzers) are the standard instrument for optical transmitter compliance testing.</p>

<table>
<tr><th></th><th>Real-time</th><th>Equivalent-time (sampling)</th></tr>
<tr><td>Captures</td><td>Every sample, single shot</td><td>One sample per trigger; repetitive signals only</td></tr>
<tr><td>Bandwidth (high end)</td><td>30 to over 100 GHz</td><td>50–90 GHz, optical heads included</td></tr>
<tr><td>Vertical resolution</td><td>ENOB 5–6 bits at full bandwidth</td><td>12–14 bits</td></tr>
<tr><td>Intrinsic jitter</td><td>Around 100 fs</td><td>Around 50–100 fs</td></tr>
<tr><td>Typical use</td><td>Debugging, DSP-based analysis, single events</td><td>Transmitter eyes, TDECQ, compliance</td></tr>
</table>

<h2>Probes and loading</h2>
<p>A reader without a circuits background should know one fact before touching a probe: a probe is part of the circuit. A standard passive 10× probe presents 10 MΩ in parallel with about 10 pF. The impedance of a capacitor is \(1/(2\pi f C)\), so at 1 GHz the 10 pF tip looks like 16 Ω, enough to short a fast signal. The probe's ground lead adds inductance (roughly 1 nH per millimetre of wire), which resonates with the tip capacitance.</p>

<details class="worked"><summary>Worked problem: the ground lead resonance</summary>
<p>A 10× probe with 10 pF tip capacitance uses a 15 cm ground clip of about 150 nH. At what frequency does the probe ring?</p>
<p>The series LC resonates at \(f = 1/(2\pi\sqrt{LC}) = 1/(2\pi\sqrt{150\times10^{-9}\times10\times10^{-12}}) = 130\) MHz. Any edge faster than a few nanoseconds excites ringing at 130 MHz that is not on the circuit at all. Replacing the clip with a 1 cm spring ground (10 nH) moves the resonance to about 500 MHz, which is why fast probing uses the shortest possible ground.</p>
</details>

<p>Above a few hundred MHz, probes give way to active probes (sub-picofarad loading, bandwidths to 30 GHz or so) and, above that, to direct 50 Ω coaxial connections. The scope input is set to 50 Ω and the signal arrives on a matched cable, as the Transmission lines chapter explains. At 50 GHz, the cables and adapters themselves lose several dB and reflect at every connector, so serious high-speed setups measure the fixture's S-parameters and remove the fixture mathematically (de-embedding).</p>

<h2>Optical-to-electrical conversion</h2>
<p>Optical signals reach the scope through an <b>O/E converter</b>: a fast photodiode followed by an amplifier, with a calibrated responsivity in V/W and a known frequency response. Optical sampling heads build the converter into the scope. Because the converter's response shapes the eye, measurements made with different converters disagree. Standards therefore define a <b>reference receiver</b>: an O/E path with a specified frequency response, usually a fourth-order Bessel-Thomson low-pass filter, chosen because the Bessel-Thomson filter has nearly constant group delay and so does not ring on edges. For NRZ, the reference filter's 3 dB frequency is 0.75 times the bit rate (for example 19.3 GHz at 25.78 Gb/s). For 53 GBd PAM4 in common 100 Gb/s-per-lane optical standards, the reference bandwidth is half the symbol rate, 26.6 GHz, followed by a defined software equalizer. Everyone measuring with the same reference receiver sees the same eye, which is what makes a specification enforceable between companies.</p>

<h2>Eye diagrams in practice</h2>
<p>An eye diagram overlays many unit intervals of a random data waveform, triggered on the symbol clock. The Signaling and bit errors chapter explains what eye opening means for error probability. On the bench, the optical eye yields a few standard numbers.</p>
<ul>
<li><b>Extinction ratio</b> (ER): the ratio of the mean "one" level to the mean "zero" level, \(\mathrm{ER} = P_1/P_0\), quoted in dB. Typical transmitters have 3.5–6 dB.</li>
<li><b>Optical modulation amplitude</b> (OMA): the difference \(P_1 - P_0\). Receivers respond to OMA, not to average power, because only the difference between levels carries information.</li>
<li><b>Average power</b> \(P_\text{avg} = (P_1 + P_0)/2\), measured independently with a power meter.</li>
</ul>
<p>The three are related by</p>
$$\mathrm{OMA} = 2P_\text{avg}\,\frac{\mathrm{ER} - 1}{\mathrm{ER} + 1},$$
<p>with ER as a linear ratio. A low extinction ratio wastes average power: the laser emits light during zeros that carries no information but still adds noise and still has to be supplied.</p>

<details class="worked"><summary>Worked problem: OMA from an eye</summary>
<p>A transmitter has average power 0 dBm and an extinction ratio of 4 dB. What is the OMA? How much does the OMA improve if the ER rises to 6 dB at the same average power?</p>
<p>ER = \(10^{0.4} = 2.51\). OMA = \(2\times1\ \text{mW}\times1.51/3.51 = 0.86\) mW, or −0.65 dBm. At 6 dB, ER = 3.98 and OMA = \(2\times2.98/4.98 = 1.20\) mW (+0.78 dBm), a gain of 1.4 dB of signal for the receiver without any increase in average power. The cost is elsewhere: a deeper swing on a directly modulated laser increases chirp and relaxation oscillation, and on a modulator requires more drive voltage.</p>
</details>

<h3>Masks and TDECQ</h3>
<p>For NRZ, compliance used to be an <b>eye mask</b>: a polygon in the middle of the eye and bands above and below that the waveform must avoid, scaled to the measured levels. For PAM4, three stacked eyes are too small and too dependent on the receiver's equalizer for a fixed mask to be meaningful. The current method is <b>TDECQ</b> (transmitter and dispersion eye closure, quaternary). In outline, the instrument captures the eye through the reference receiver, applies a reference feed-forward equalizer optimized for the waveform, and then computes how much additional Gaussian noise the eye could tolerate while still meeting a target symbol error ratio (4.8×10⁻⁴ in common specifications). TDECQ expresses the shortfall relative to an ideal transmitter in dB. A perfect transmitter has TDECQ near 0 dB; specifications allow on the order of 3–3.5 dB. TDECQ is the single most watched number on a PAM4 transmitter production line, because the measurement turns a complicated waveform into a power penalty that plugs straight into the link budget from the Fibre optics and link budgets chapter.</p>

<h2>Bit error ratio testers</h2>
<h3>Pattern generator and error detector</h3>
<p>An eye diagram infers errors from noise statistics. A <b>bit error ratio tester</b> (BERT) counts errors directly. The BERT's pattern generator sends a known pattern into the device chain, and the error detector compares the received bits against the same pattern generated locally and counts mismatches. The bit error ratio is errors divided by bits compared.</p>
<p>The patterns are <b>pseudo-random binary sequences</b> (PRBS), produced by a linear feedback shift register: an \(n\)-bit shift register whose input is the XOR of selected taps, for example \(x^7 + x^6 + 1\) for PRBS7 and \(x^{31} + x^{28} + 1\) for PRBS31. With the right taps, the register cycles through every nonzero state, giving a period of \(2^n - 1\) bits that contains every \(n\)-bit word except all zeros, with a longest run of \(n\) identical bits. The error detector synchronizes itself by loading \(n\) received bits into an identical register, after which every subsequent bit is predicted.</p>
<p>Pattern length matters because pattern statistics stress different parts of a link:</p>
<ul>
<li><b>PRBS7</b> (period 127, runs up to 7) has a spectrum similar to 8b/10b-coded data with little low-frequency content. PRBS7 is used for quick checks and for links with DC-balanced line codes.</li>
<li><b>PRBS31</b> (period about 2.1×10⁹, runs up to 31) approximates scrambled random data and contains long runs of identical bits. Long runs expose baseline wander in AC-coupled amplifiers, drift in clock recovery, thermal pattern effects in lasers, and long-tail intersymbol interference that a short pattern never excites.</li>
<li>For PAM4, the equivalents are PRBS13Q and PRBS31Q (the binary sequence mapped two bits per symbol), and short stress patterns such as SSPRQ designed to concentrate worst-case sequences for TDECQ measurement.</li>
</ul>

<h3>How long to test</h3>
<p>Errors at low BER are rare, so the measurement time is set by statistics. If the true BER is \(p\) and \(N\) bits are tested, errors follow a Poisson distribution with mean \(Np\). Observing zero errors has probability \(e^{-Np}\). To claim with confidence level CL that BER is below \(p\), require \(e^{-Np} \le 1 - \mathrm{CL}\), so</p>
$$N \ge \frac{-\ln(1 - \mathrm{CL})}{p}.$$
<p>At 95% confidence, \(N = 3.0/p\).</p>

<details class="worked"><summary>Worked problem: test time for BER below 10⁻¹²</summary>
<p>How long must a 25.78 Gb/s link run error-free to claim BER below \(10^{-12}\) at 95% confidence?</p>
<p>\(N = 3\times10^{12}\) bits; at \(25.78\times10^9\) b/s, that takes 116 s. For \(10^{-15}\) the time becomes 32 hours, which is why very low BERs are extrapolated from bathtub curves rather than counted. Modern PAM4 links with forward error correction are specified at a pre-FEC BER of around \(2\times10^{-4}\), where errors arrive millions of times per second and statistics are easy; the hard part moves to verifying that errors are random rather than bursty, since FEC corrects scattered errors far better than bursts.</p>
</details>

<h2>Jitter</h2>
<p><b>Jitter</b> is the deviation of signal edges from their ideal times. A BERT scanning the sampling instant across the unit interval measures BER versus sampling time: the <b>bathtub curve</b>, with walls at each edge and a floor in the middle. The steepness of the walls and how far they intrude into the eye are the jitter.</p>
<p>Jitter has two kinds of component with different statistics. <b>Random jitter</b> (RJ) comes from thermal and shot noise converted to timing noise at the edges; RJ is Gaussian and unbounded, characterized by an rms value \(\sigma\). <b>Deterministic jitter</b> (DJ) is bounded: data-dependent jitter from intersymbol interference, duty-cycle distortion, periodic jitter from a power supply or crosstalk. Because Gaussian tails are unbounded, total jitter (TJ) is defined at a BER. The dual-Dirac model approximates the jitter distribution as two Gaussians separated by DJ, giving</p>
$$\mathrm{TJ}(\mathrm{BER}) = \mathrm{DJ}_{\delta\delta} + 2Q(\mathrm{BER})\,\sigma_\text{RJ},$$
<p>where \(Q\) is the Gaussian quantile from the Signaling and bit errors chapter: \(2Q = 14.07\) at \(10^{-12}\) and \(2Q = 9.5\) at \(10^{-6}\).</p>

<details class="worked"><summary>Worked problem: jitter budget at 53 GBd</summary>
<p>A 53.125 GBd PAM4 signal shows RJ of 0.25 ps rms and DJ of 3 ps. What fraction of the unit interval does total jitter occupy at BER \(10^{-6}\)? The scope's own jitter is 0.1 ps rms; how much does that inflate RJ?</p>
<p>UI = 18.8 ps. TJ = \(3 + 9.5\times0.25 = 5.4\) ps, or 29% of the UI. The scope's random jitter adds in quadrature: the instrument reports \(\sqrt{0.25^2 + 0.1^2} = 0.27\) ps, about 8% high. Jitter analyzers subtract the instrument's known intrinsic jitter, which is one reason low intrinsic jitter is a headline specification for sampling scopes.</p>
</details>

<h3>Triggering and clock recovery</h3>
<p>Every eye measurement depends on a timing reference. Triggering on a clock from the pattern generator shows all the transmitter's jitter relative to that clock. A real receiver does not have that clock: the receiver recovers a clock from the data with a phase-locked loop that tracks slow phase wander and ignores fast jitter. To show what a receiver will see, the measurement instrument uses a <b>clock recovery unit</b> with a loop bandwidth specified by the standard (typically a few MHz), so jitter below the loop bandwidth is tracked out and jitter above appears in the eye. The same transmitter measured with an external clock and with a standard clock recovery can show very different jitter; comparing results requires comparing triggering methods first.</p>

<h2>Measurement uncertainty and averaging</h2>
<p>Every number from a high-speed setup carries uncertainty from several sources, and a newcomer earns trust by knowing them:</p>
<ul>
<li><b>Instrument noise.</b> Scope noise (a few hundred µV to a few mV rms, or a few µW for optical heads) adds in quadrature to the signal's noise and closes the measured eye. Report noise with the instrument's noise subtracted, and say so.</li>
<li><b>Averaging.</b> Averaging \(N\) triggered acquisitions reduces uncorrelated noise by \(\sqrt{N}\), revealing the deterministic waveform (useful for measuring ISI and levels). Averaging assumes a stable trigger: trigger jitter turns into a low-pass filter on the averaged waveform and slows the displayed edges. Never average when measuring noise or jitter.</li>
<li><b>Calibration and fixtures.</b> O/E responsivity drifts with wavelength and temperature; cables and adapters lose dB at tens of GHz. Calibrate the optical head at the operating wavelength, and de-embed fixtures.</li>
<li><b>Statistics.</b> A TDECQ or ER value from one acquisition varies by tenths of a dB between acquisitions. Repeat measurements and report the spread, not just one number.</li>
</ul>
<p>A useful habit is to keep a "golden" reference device in the lab and measure the reference at the start of each session. A shift in the golden device's result reveals a setup problem before a day of bad data accumulates.</p>

<div class="box num"><b>Numbers to remember</b>Rise time ≈ 0.35/BW (0.4–0.45 for brick-wall scopes); rise times add in quadrature. Real-time scopes sample at 2.5–4× bandwidth with ENOB 5–6. NRZ reference receiver: 0.75 × bit rate. PRBS7: 127 bits; PRBS31: 2.1×10⁹ bits. Zero errors in 3/p bits gives 95% confidence BER < p. 2Q = 14.07 at BER 10⁻¹².</div>

<div class="box key"><b>Key idea</b>A high-speed measurement is only as good as the chain that produces the measurement: bandwidth, sampling method, O/E response, trigger and statistics all shape the result. Standards fix the reference receiver, the clock recovery and the patterns so that different labs see the same eye; knowing what each of those choices does is the skill.</div>
`,
  quiz: [
    { q: "What is the approximate 10–90% rise time of a system with a single-pole response and 25 GHz bandwidth?", o: ["4 ps", "14 ps", "40 ps", "88 ps"], a: 1, why: "t_r ≈ 0.35/25 GHz = 14 ps." },
    { q: "Why can an equivalent-time sampling scope reach low noise and high bandwidth with a slow ADC?", o: ["The scope uses optical sampling", "The scope takes one sample per trigger and builds a repetitive waveform over many repetitions, so the ADC never runs at the signal rate", "The scope compresses the signal", "The scope only works below 1 GHz"], a: 1, why: "A fast sampling gate captures one point per trigger with a slowly stepped delay; the waveform is reconstructed over many triggers. The method requires a repetitive signal and a synchronous trigger." },
    { q: "A transmitter has P_avg = 1 mW and ER = 3 (linear, 4.8 dB). What is the OMA?", o: ["0.5 mW", "1.0 mW", "1.5 mW", "2.0 mW"], a: 1, why: "OMA = 2·P_avg·(ER − 1)/(ER + 1) = 2 × 1 × 2/4 = 1.0 mW. Check: P₁ = 1.5 mW, P₀ = 0.5 mW." },
    { q: "Why does PRBS31 reveal problems that PRBS7 misses?", o: ["PRBS31 has a higher bit rate", "PRBS31 contains runs of up to 31 identical bits and low-frequency content, which exercise baseline wander, CDR drift and long ISI tails", "PRBS31 is DC-unbalanced", "PRBS31 uses four levels"], a: 1, why: "PRBS7's longest run is 7 bits; long runs and low-frequency spectrum are what stress AC coupling, clock recovery and thermal pattern effects." },
    { q: "A link at 50 Gb/s must be shown to have BER below 10⁻¹² at 95% confidence with zero errors. Roughly how long must the test run?", o: ["0.6 s", "6 s", "60 s", "600 s"], a: 2, why: "N = 3/p = 3×10¹² bits; at 5×10¹⁰ b/s that is 60 s." },
  ],
});

GLOSSARY.push(
  ["Mode-field diameter", "The 1/e² intensity diameter of the fundamental mode of a single-mode fibre, about 9.2 µm at 1310 nm and 10.4 µm at 1550 nm for standard SMF. Mode-field diameter, not core diameter, determines coupling and splice loss."],
  ["FC/APC", "A fibre connector with the ferrule end face polished at 8° to the fibre axis, so reflected light leaves the guided mode. APC connections reach return loss of 60 dB or better and must never be mated to flat (PC) connectors."],
  ["Return loss", "Incident optical power divided by reflected power, expressed in dB. A higher return loss means a weaker reflection; a bare glass-air face has about 14.7 dB."],
  ["Fusion splice", "A permanent joint made by aligning two cleaved fibres and melting the fibres together with an electric arc. Typical loss between identical single-mode fibres is 0.02–0.05 dB."],
  ["Polarization-maintaining fibre", "Fibre with deliberate stress-induced birefringence of order 10⁻⁴, so light launched along one principal axis keeps the same polarization. Quality is quoted as polarization extinction ratio."],
  ["Resolution bandwidth", "The width of the tunable filter in a spectrum analyzer, set in an OSA by the grating dispersion and slit width. Features narrower than the resolution bandwidth appear with the filter's shape."],
  ["Side-mode suppression ratio", "The ratio in dB between a laser's main spectral peak and the strongest side mode, read from an OSA trace. Good DFB lasers exceed 40 dB."],
  ["Polarization-dependent loss", "The difference in dB between the highest and lowest transmission of a component over all input polarization states."],
  ["Equivalent-time sampling", "An oscilloscope method that takes one sample per trigger and steps the sampling delay, reconstructing a repetitive waveform or eye with high bandwidth and resolution from a slow ADC."],
  ["Optical modulation amplitude", "The difference between the optical power of the one and zero levels, P₁ − P₀. Receiver sensitivity is specified in OMA because only the level difference carries information."],
  ["PRBS", "Pseudo-random binary sequence: a pattern of period 2ⁿ − 1 from an n-bit linear feedback shift register, containing every nonzero n-bit word. PRBS7 and PRBS31 are the common test patterns."],
  ["TDECQ", "Transmitter and dispersion eye closure, quaternary: the penalty in dB of a PAM4 transmitter relative to an ideal one, computed from the eye through a reference receiver and equalizer at a target symbol error ratio."],
);
