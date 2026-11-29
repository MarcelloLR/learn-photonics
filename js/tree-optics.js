// Tree: Optics and photonics fundamentals. Chapters opt-waves, opt-beams, opt-coherence, opt-matter, opt-eo.
// The tree's last chapter, "optics" (Fibre optics and link budgets), lives in optics.js.

MODULES.push({
  id: "opt-waves",
  group: "Optics and photonics fundamentals",
  title: "Electromagnetic waves and polarization",
  minutes: 45,
  summary: "Light in a photonic system is an electromagnetic wave in a dielectric, and most first-prototype failures (back-reflections, polarization drift, unexpected delays) follow directly from Maxwell's equations. This chapter derives phase and group velocity, intensity, Jones calculus for polarization, and the Fresnel equations, with the numbers an engineer needs.",
  objectives: [
    "Derive the wave equation in a dielectric and compute phase velocity, group index and propagation delay",
    "Convert between optical power, intensity and field amplitude for a guided beam",
    "Describe any polarization state with a Jones vector and propagate the state through polarizers and waveplates",
    "Compute Fresnel reflection, Brewster angle and the index and thickness of a quarter-wave anti-reflection coating",
    "Explain why fibres scramble polarization while photonic chips are strongly polarization-dependent",
  ],
  body: String.raw`
<h2>Three failures of a first prototype</h2>
<p>A 1310 nm laser diode launches 10 mW into a single-mode fibre that carries the light to a silicon photonic chip. A careless first prototype fails in three ways. About 3% of the light reflects from the fibre's flat cleaved end and returns to the laser, and the returning light makes the laser's output noisy. The chip's grating coupler accepts only one polarization, and the fibre, coiled on the bench, delivers a polarization that drifts over minutes, so the received power wanders by several dB. And a short pulse sent through one centimetre of silicon waveguide arrives about 60 ps later than the refractive index predicts.</p>
<p>Each failure follows from Maxwell's equations in a dielectric. This chapter derives the results used daily in photonics engineering: phase and group velocity, the Poynting vector, Jones calculus for polarization, and the Fresnel equations for reflection. A physics major has seen most of the derivations, so the treatment moves quickly through the physics and slows down on the numbers and on where each result appears in hardware.</p>

<h2>From Maxwell's equations to the wave equation</h2>
<p>In a linear, isotropic, non-magnetic dielectric with no free charges or currents, Maxwell's equations read</p>
$$\nabla\cdot\mathbf{D}=0,\qquad \nabla\cdot\mathbf{B}=0,\qquad \nabla\times\mathbf{E}=-\frac{\partial\mathbf{B}}{\partial t},\qquad \nabla\times\mathbf{H}=\frac{\partial\mathbf{D}}{\partial t},$$
<p>with \(\mathbf{D}=\varepsilon_0\varepsilon_r\mathbf{E}\) and \(\mathbf{B}=\mu_0\mathbf{H}\). Taking the curl of Faraday's law, substituting Ampère's law, and using \(\nabla\times\nabla\times\mathbf{E}=\nabla(\nabla\cdot\mathbf{E})-\nabla^2\mathbf{E}\) with \(\nabla\cdot\mathbf{E}=0\) in a homogeneous medium gives</p>
$$\nabla^2\mathbf{E}=\mu_0\varepsilon_0\varepsilon_r\,\frac{\partial^2\mathbf{E}}{\partial t^2}=\frac{n^2}{c^2}\,\frac{\partial^2\mathbf{E}}{\partial t^2},\qquad n=\sqrt{\varepsilon_r}.$$
<p>The plane-wave solution \(\mathbf{E}=E_0\hat{\mathbf{x}}\cos(kz-\omega t)\) requires \(k=n\omega/c=2\pi n/\lambda_0\), where \(\lambda_0\) is the vacuum wavelength. Wave crests move at the <b>phase velocity</b> \(v_p=\omega/k=c/n\), and the wavelength inside the material shrinks to \(\lambda_0/n\). The <b>refractive index</b> \(n\) is therefore the square root of the relative permittivity, evaluated at the optical frequency. The distinction matters: water has a static \(\varepsilon_r\approx 80\) but \(n=1.33\) (\(\varepsilon_r=1.77\)) at optical frequencies, because the rotation of polar molecules cannot follow a field oscillating at 200 THz. Only the electrons respond that fast.</p>
<table>
<tr><th>Material (at 1550 nm)</th><th class="r">n</th><th>Role in photonics</th></tr>
<tr><td>Air</td><td class="r">1.000</td><td>Free-space optics</td></tr>
<tr><td>Fused silica (SiO₂)</td><td class="r">1.444</td><td>Fibre, chip cladding</td></tr>
<tr><td>Silicon nitride (Si₃N₄)</td><td class="r">≈2.0</td><td>Low-loss waveguides</td></tr>
<tr><td>Lithium niobate (o / e)</td><td class="r">2.21 / 2.14</td><td>Electro-optic modulators</td></tr>
<tr><td>Indium phosphide</td><td class="r">3.17</td><td>Lasers, amplifiers</td></tr>
<tr><td>Silicon</td><td class="r">3.48</td><td>Waveguides, modulators</td></tr>
</table>
<p>Inside a waveguide the index varies across the cross-section, \(n(x,y)\), and the wave equation becomes an eigenvalue problem whose solutions are guided modes, each travelling with an effective index \(n_\text{eff}\) between the core and cladding indices. The Silicon waveguides chapter solves that problem; everything below applies to a guided mode with \(n\) replaced by \(n_\text{eff}\).</p>

<h2>Intensity and the Poynting vector</h2>
<p>Photodetectors, cameras and eyes respond to power, not to the field. The energy flux of an electromagnetic wave is the <b>Poynting vector</b> \(\mathbf{S}=\mathbf{E}\times\mathbf{H}\). For a plane wave, Faraday's law gives \(|\mathbf{H}|=n|\mathbf{E}|/Z_0\), where \(Z_0=\mu_0 c\approx 377\ \Omega\) is the impedance of free space. Averaging \(\cos^2\) over a cycle gives the <b>intensity</b></p>
$$I=\langle S\rangle=\tfrac12\,n\,c\,\varepsilon_0\,E_0^2=\frac{n\,E_0^2}{2Z_0}.$$
<p>A detector at 200 THz cannot follow the field oscillation, so the detector reports \(I\) and discards the optical phase. Recovering phase requires mixing the light with a reference, which is the subject of the Interference and coherence chapter and of the coherent receivers treated in the Signals and systems tree.</p>

<details class="worked" open><summary>Worked problem: the field inside a fibre</summary>
<p>A single-mode fibre carries 10 mW at 1550 nm. The mode is close to a Gaussian with \(1/e^2\) intensity radius \(w=5.2\) µm. What are the peak intensity and the peak field?</p>
<p>A Gaussian beam with total power \(P\) has peak intensity \(I_0=2P/(\pi w^2)\). With \(\pi w^2=8.5\times10^{-11}\) m², \(I_0=2\times0.01/8.5\times10^{-11}=2.4\times10^{8}\) W/m², or 24 kW/cm². The field follows from \(E_0=\sqrt{2I_0/(n c\varepsilon_0)}=\sqrt{2\times2.4\times10^8/(1.444\times3\times10^8\times8.85\times10^{-12})}\approx3.5\times10^5\) V/m.</p>
<p>The atomic field binding an electron is about \(5\times10^{11}\) V/m, six orders of magnitude larger, so the material responds almost perfectly linearly. Nonlinear effects (the Electro-optic and nonlinear effects chapter) need kilometres of fibre or tight confinement to accumulate. For comparison, 2 V across a 5 µm modulator electrode gap gives \(4\times10^5\) V/m: the optical field and the modulator's drive field are of the same order.</p>
</details>

<h2>Dispersion and group velocity</h2>
<p>The index depends on frequency because the electrons and lattice ions that produce the polarization have resonances (in the ultraviolet and the mid-infrared, respectively), and a driven oscillator's response depends on how close the drive sits to resonance. The Light–matter interaction chapter makes the connection explicit. The engineering consequence is that a pulse, which is a superposition of frequencies, does not travel at \(c/n\).</p>
<p>Write a pulse as two nearby frequencies \(\omega\pm\delta\omega\) with wavenumbers \(k\pm\delta k\). The sum is a carrier at \(\omega\) multiplied by an envelope \(\cos(\delta k\,z-\delta\omega\,t)\), which moves at \(\delta\omega/\delta k\). In the limit, the envelope (and the energy and information) moves at the <b>group velocity</b></p>
$$v_g=\frac{d\omega}{dk},\qquad \frac{dk}{d\omega}=\frac{1}{c}\left(n+\omega\frac{dn}{d\omega}\right)\equiv\frac{n_g}{c},\qquad n_g=n-\lambda_0\frac{dn}{d\lambda_0}.$$
<p>The last form uses \(\omega\,dn/d\omega=-\lambda_0\,dn/d\lambda_0\). In bulk silica at 1550 nm, \(n=1.444\) and \(n_g\approx1.46\): material dispersion is a 1% effect. In a silicon strip waveguide (500 × 220 nm) the effective index is about 2.4 but the group index is about 4.2, because at longer wavelengths the mode spreads further into the low-index cladding and \(n_\text{eff}\) falls steeply with wavelength. That waveguide dispersion dominates.</p>
<p>The group index sets propagation delay, the free spectral range of every resonator (the Interferometers and resonators chapter uses \(n_g\), not \(n\)), and the velocity mismatch between light and the microwave drive in a travelling-wave modulator. The second derivative \(d^2k/d\omega^2\) (group-velocity dispersion) spreads pulses; the Fibre optics and link budgets chapter turns that into the dispersion parameter \(D\) and a reach limit.</p>

<details class="worked"><summary>Worked problem: delay through a silicon waveguide</summary>
<p>How long does a pulse take to cross 1 cm of silicon strip waveguide, compared with 1 cm of fibre? A 100 GBd symbol lasts 10 ps.</p>
<p>Delay is \(\tau=n_gL/c\). Silicon: \(4.2\times0.01/3\times10^8=140\) ps. Fibre (\(n_g\approx1.47\)): 49 ps. Using the effective index 2.4 instead of the group index would predict 80 ps for silicon, an error of 60 ps, or six symbols. Any design that aligns signals in time (a delay-line interferometer, a time-interleaved transmitter, the skew budget between lanes) must use \(n_g\).</p>
</details>

<h2>Polarization states and Jones vectors</h2>
<p>For a wave travelling along \(z\), the field lies in the \(xy\) plane. With complex amplitudes the field is</p>
$$\mathbf{E}(z,t)=\operatorname{Re}\left\{\begin{pmatrix}E_x\\E_y\end{pmatrix}e^{i(kz-\omega t)}\right\},$$
<p>and the column of two complex numbers, normalized to unit length, is the <b>Jones vector</b>. A global phase is irrelevant, so a fully polarized state has two real parameters: the amplitude ratio \(|E_y/E_x|\) and the relative phase \(\arg(E_y/E_x)\). Those two parameters map onto the surface of a sphere (the Poincaré sphere), which is the standard picture for polarization drift in fibre.</p>
<table>
<tr><th>State</th><th>Jones vector</th></tr>
<tr><td>Linear, horizontal (x)</td><td>\((1,\,0)^T\)</td></tr>
<tr><td>Linear, vertical (y)</td><td>\((0,\,1)^T\)</td></tr>
<tr><td>Linear at +45°</td><td>\((1,\,1)^T/\sqrt2\)</td></tr>
<tr><td>Circular (one handedness)</td><td>\((1,\,i)^T/\sqrt2\)</td></tr>
<tr><td>Circular (other handedness)</td><td>\((1,\,-i)^T/\sqrt2\)</td></tr>
</table>
<p>Which circular state is called right-handed depends on whether the observer looks toward or away from the source, and textbooks disagree; state the convention in any specification. Partially polarized light (sunlight, an LED, amplified spontaneous emission) cannot be written as a Jones vector and needs the four Stokes parameters and 4 × 4 Mueller matrices. Laser light in a single-mode system is fully polarized, so Jones calculus covers almost every photonic-chip case.</p>

<h3>Jones matrices</h3>
<p>A linear optical element maps one Jones vector to another, so the element is a 2 × 2 complex matrix. Two building blocks suffice:</p>
$$P_x=\begin{pmatrix}1&0\\0&0\end{pmatrix}\ \text{(polarizer along }x\text{)},\qquad W(\Gamma)=\begin{pmatrix}1&0\\0&e^{i\Gamma}\end{pmatrix}\ \text{(retarder, fast axis along }x\text{)}.$$
<p>An element rotated by angle \(\theta\) is \(R(-\theta)\,M\,R(\theta)\) with \(R(\theta)\) the 2 × 2 rotation matrix. A polarizer at \(\theta\) becomes</p>
$$P_\theta=\begin{pmatrix}\cos^2\theta&\cos\theta\sin\theta\\ \cos\theta\sin\theta&\sin^2\theta\end{pmatrix},$$
<p>and applying \(P_\theta\) to \((1,0)^T\) gives transmitted intensity \(\cos^2\theta\): Malus's law. A retarder with \(\Gamma=\pi/2\) is a <b>quarter-wave plate</b>; with \(\Gamma=\pi\), a <b>half-wave plate</b>. A system of elements is the product of their matrices, applied right to left in the order the light meets them.</p>

<details class="worked"><summary>Worked problem: what waveplates do</summary>
<p>(a) Send +45° linear light through a quarter-wave plate with the fast axis horizontal. (b) Show that a half-wave plate with the fast axis at \(\theta\) rotates horizontal polarization by \(2\theta\).</p>
<p>(a) \(W(\pi/2)\,(1,1)^T/\sqrt2=(1,\,i)^T/\sqrt2\): circular polarization. The quarter-wave plate delays the \(y\) component by a quarter cycle, so the field tip traces a circle. Reversed, the same plate turns circular light into linear, which is how an optical isolator's analyser and many polarimeters work.</p>
<p>(b) Dropping a global phase, \(W(\pi)=\mathrm{diag}(1,-1)\). Rotating gives \(R(-\theta)\,\mathrm{diag}(1,-1)\,R(\theta)=\begin{pmatrix}\cos2\theta&\sin2\theta\\ \sin2\theta&-\cos2\theta\end{pmatrix}\), and acting on \((1,0)^T\) gives \((\cos2\theta,\sin2\theta)^T\): linear polarization at angle \(2\theta\). Turning a half-wave plate by 22.5° rotates the polarization by 45°, the standard way to set a polarization on an optical bench.</p>
</details>

<h2>Birefringence</h2>
<p>In an anisotropic crystal the permittivity is a tensor. In the crystal's principal axes the tensor is diagonal, and each polarization along a principal axis sees a different index. A uniaxial crystal has an ordinary index \(n_o\) for two axes and an extraordinary index \(n_e\) for the optic axis. A plate of thickness \(d\) with polarizations along the two axes imposes a <b>retardance</b></p>
$$\Gamma=\frac{2\pi\,\Delta n\,d}{\lambda_0},\qquad \Delta n=n_e-n_o,$$
<p>which is exactly the \(W(\Gamma)\) matrix above. Quartz has \(\Delta n\approx0.0085\) near 1550 nm, so a zero-order quarter-wave plate is \(\lambda_0/(4\Delta n)\approx46\) µm thick. Lithium niobate has \(n_o=2.21\), \(n_e=2.14\) at 1550 nm, a difference of 0.07; the Electro-optic and nonlinear effects chapter shows how a voltage changes that difference.</p>
<p>Birefringence also arises without crystal anisotropy:</p>
<ul>
<li><b>Form birefringence</b> comes from geometry. In a 500 × 220 nm silicon strip waveguide, the TE mode (field mostly horizontal) has \(n_\text{eff}\approx2.4\) and the TM mode roughly 1.7–1.8. A difference of 0.6 is enormous compared with any natural crystal.</li>
<li><b>Stress birefringence</b> comes from strain. Polarization-maintaining (PM) fibre embeds stress rods beside the core to create \(\Delta n\approx3\text{–}4\times10^{-4}\). The beat length \(L_B=\lambda_0/\Delta n\approx4\) mm is short compared with the length scale of bends and twists, so light launched along one axis stays there.</li>
<li><b>Residual birefringence</b> in standard fibre is around \(10^{-7}\), random in magnitude and axis, and changes with temperature and handling. The output polarization of a standard fibre is therefore unpredictable and drifts.</li>
</ul>

<h2>Reflection and transmission at an interface</h2>
<p>At a boundary between indices \(n_1\) and \(n_2\), the tangential components of \(\mathbf{E}\) and \(\mathbf{H}\) must be continuous. At normal incidence with incident, reflected and transmitted fields \(E_i, E_r, E_t\), continuity of \(E\) gives \(E_i+E_r=E_t\), and continuity of \(H\propto nE\) (with the reflected wave's \(H\) reversed) gives \(n_1(E_i-E_r)=n_2E_t\). Solving,</p>
$$r=\frac{E_r}{E_i}=\frac{n_1-n_2}{n_1+n_2},\qquad R=\left(\frac{n_1-n_2}{n_1+n_2}\right)^2,\qquad T=1-R.$$
<table>
<tr><th>Interface</th><th class="r">R</th><th class="r">Return loss</th><th class="r">Insertion loss</th></tr>
<tr><td>Silica / air</td><td class="r">3.3%</td><td class="r">14.8 dB</td><td class="r">0.15 dB</td></tr>
<tr><td>Lithium niobate / air</td><td class="r">13%</td><td class="r">8.8 dB</td><td class="r">0.6 dB</td></tr>
<tr><td>Indium phosphide / air</td><td class="r">27%</td><td class="r">5.7 dB</td><td class="r">1.4 dB</td></tr>
<tr><td>Silicon / air</td><td class="r">31%</td><td class="r">5.1 dB</td><td class="r">1.6 dB</td></tr>
<tr><td>Silicon / silica</td><td class="r">17%</td><td class="r">7.7 dB</td><td class="r">0.8 dB</td></tr>
</table>
<p>At oblique incidence the result depends on polarization. Light polarized perpendicular to the plane of incidence (s) and parallel to the plane (p) obey the Fresnel equations</p>
$$r_s=\frac{n_1\cos\theta_i-n_2\cos\theta_t}{n_1\cos\theta_i+n_2\cos\theta_t},\qquad r_p=\frac{n_2\cos\theta_i-n_1\cos\theta_t}{n_2\cos\theta_i+n_1\cos\theta_t},$$
<p>with \(\theta_t\) from Snell's law \(n_1\sin\theta_i=n_2\sin\theta_t\). The p reflection vanishes when \(\theta_i+\theta_t=90°\), which with Snell's law gives the <b>Brewster angle</b></p>
$$\tan\theta_B=\frac{n_2}{n_1}.$$
<p>For glass (\(n=1.5\)) \(\theta_B=56.3°\); for silicon, 74°. At Brewster's angle the reflected light is purely s-polarized, which is how Brewster windows in gas lasers select a polarization with no loss for the other. Going from high to low index, Snell's law has no real solution beyond the critical angle \(\sin\theta_c=n_2/n_1\) (43.6° for silica to air, 24.5° for silicon to silica), and all the light reflects. That <b>total internal reflection</b> is the ray picture of waveguiding.</p>
<p>Reflections cost power and, worse, send light back toward the source. A semiconductor laser fed back by a few hundredths of a percent of the laser's own output can mode-hop or develop broadband intensity noise. Fibre connectors therefore use angle-polished ends (APC, 8°), which steer the Fresnel reflection out of the fibre's acceptance cone and push return loss beyond 60 dB, and sensitive lasers sit behind optical isolators (the Light sources chapter).</p>

<details class="worked"><summary>Worked problem: a bare silicon chip facet</summary>
<p>Light exits a cleaved silicon waveguide into air and is caught by a lensed fibre. What fraction is lost at the facet, and what happens with two such facets on one chip?</p>
<p>\(R=(2.48/4.48)^2=0.31\), so each facet passes 69%, a loss of 1.6 dB. A chip with an input and an output facet loses 3.2 dB to Fresnel reflection alone. The two facets also form a cavity: the 31% reflections bounce back and forth, and the transmission ripples with wavelength with a period set by the chip length (the Fabry-Perot cavity of the Interference and coherence chapter). For a 5 mm chip with \(n_g=4.2\), the ripple period is \(\lambda^2/(2n_gL)=0.057\) nm, which makes swept-wavelength measurements of a bare chip look noisy. Both problems disappear with an anti-reflection coating or index-matching fluid.</p>
</details>

<h2>Anti-reflection coatings</h2>
<p>Coat the substrate (index \(n_2\)) with a film of index \(n_c\) and thickness \(t\). Two reflections now return: one from the air-film surface, with amplitude \(r_1=(1-n_c)/(1+n_c)\), and one from the film-substrate surface, with \(r_2=(n_c-n_2)/(n_c+n_2)\). If \(n_1<n_c<n_2\), both reflections have the same sign. Choose the thickness so the second reflection travels an extra half-wavelength (a round trip through a quarter-wave film), and the two cancel when their magnitudes match:</p>
$$t=\frac{\lambda_0}{4n_c},\qquad r_1=r_2\ \Rightarrow\ n_c=\sqrt{n_1n_2}.$$
<p>Including multiple reflections, a single quarter-wave layer leaves \(R=\left(\dfrac{n_1n_2-n_c^2}{n_1n_2+n_c^2}\right)^2\). For silicon in air the ideal coating index is \(\sqrt{3.48}=1.87\) with \(t=208\) nm at 1550 nm. Silicon nitride (\(n\approx2.0\)) is close and leaves \(R=((3.48-4.0)/(3.48+4.0))^2=0.5\%\), down from 31%. For glass, magnesium fluoride (\(n=1.38\)) leaves about 1.4%. The cancellation is exact only at one wavelength and one angle; multilayer stacks broaden the band. The same interference, with alternating high and low layers that add rather than cancel, builds high reflectors (Bragg mirrors), which reappear as laser mirrors and distributed-feedback gratings.</p>

<h2>Polarization in fibres and chips</h2>
<p>The two halves of this chapter meet in a practical rule: fibres scramble polarization and chips are polarization-dependent.</p>
<ul>
<li><b>Fibre.</b> A round core supports two degenerate polarization modes. Random residual birefringence couples them, so the output state wanders over the Poincaré sphere on time scales of milliseconds (a vibrating cable) to hours (temperature). The two modes also travel at slightly different speeds, producing polarization-mode dispersion of order 0.1 ps/√km in modern fibre.</li>
<li><b>Chips.</b> High index contrast makes TE and TM modes differ in effective index, group index, loss, bend radius and coupling. A grating coupler is designed for one polarization, a ring's resonance sits at different wavelengths for TE and TM, and a directional coupler splits the two differently.</li>
</ul>
<p>Systems handle the mismatch in three ways. Receivers use <b>polarization diversity</b>: a polarization-splitting grating coupler or a polarization splitter-rotator divides the unknown input into two paths, rotates one so both are TE, and processes both. Transmitters avoid the problem, since the laser and modulator sit on the same chip with a known polarization and the fibre's scrambling only matters at the far end. Where a separate laser feeds a modulator chip, as with the external laser sources of co-packaged optics, the connection uses PM fibre, because a modulator designed for TE light cannot tolerate a drifting input (the Packaging and integration chapter). Coherent links go further and transmit independent data on both polarizations, doubling capacity, with digital signal processing tracking the fibre's rotation in real time.</p>

<div class="box num"><b>Numbers to remember</b>Silica 1.444, silicon 3.48, silicon strip waveguide \(n_g\approx4.2\). Fresnel: 3.3% (silica/air), 31% (silicon/air). Quarter-wave coating \(n_c=\sqrt{n_1n_2}\), \(t=\lambda_0/4n_c\). PM fibre beat length about 4 mm. 10 mW in a fibre mode: about \(3\times10^5\) V/m.</div>

<div class="box key"><b>Key idea</b>Maxwell's equations in a dielectric reduce to a wave equation with speed \(c/n\), but energy and information travel at the group velocity, and polarization and reflection are set by boundary conditions. Design rules follow directly: use \(n_g\) for delays, coat or angle every interface, and treat polarization as a controlled variable on chip and an uncontrolled one in fibre.</div>
`,
  quiz: [
    { q: "A silicon waveguide has n_eff = 2.4 and n_g = 4.2. How long does a pulse take to traverse 5 mm?", o: ["40 ps", "70 ps", "17 ps", "120 ps"], a: 1, why: "Delay uses the group index: τ = n_g L / c = 4.2 × 0.005 / 3×10⁸ = 70 ps. The effective index would give 40 ps." },
    { q: "What fraction of power reflects at normal incidence from an indium phosphide (n = 3.17) facet into air?", o: ["3%", "13%", "27%", "52%"], a: 2, why: "R = ((3.17 − 1)/(3.17 + 1))² = (2.17/4.17)² = 0.27." },
    { q: "Horizontally polarized light passes a half-wave plate whose fast axis sits at 30° to horizontal. What is the output?", o: ["Linear at 30°", "Linear at 60°", "Circular", "Linear at −30°"], a: 1, why: "A half-wave plate at θ rotates linear polarization by 2θ, giving linear polarization at 60°." },
    { q: "What single-layer quarter-wave coating index minimizes reflection from glass (n = 1.52) into air, and how thick is the layer at 1064 nm?", o: ["1.23, 216 nm", "1.52, 175 nm", "1.26, 433 nm", "1.38, 193 nm"], a: 0, why: "n_c = √1.52 = 1.23 and t = λ/(4n_c) = 1064/(4 × 1.23) ≈ 216 nm. Magnesium fluoride (1.38) is used in practice because no durable material has an index as low as 1.23." },
    { q: "Why does a photonic-chip receiver usually need polarization diversity while the transmitter does not?", o: ["Photodetectors only absorb TE light", "The fibre delivers an unknown, drifting polarization to the receiver, while the transmitter's laser and modulator share a known polarization on chip", "Transmitters use circular polarization", "Receivers operate at a different wavelength"], a: 1, why: "Random birefringence in standard fibre scrambles the state, so the receiving chip must split and process both components. On the transmit side the polarization is fixed by the chip itself." },
  ],
});

MODULES.push({
  id: "opt-beams",
  group: "Optics and photonics fundamentals",
  title: "Rays, beams and imaging",
  minutes: 45,
  summary: "Getting light from a laser into a fibre, onto a detector or across a room is a problem of shaping beams. This chapter builds from ray matrices to Gaussian beams, derives focusing and coupling limits, and ends with the diffraction limit on imaging.",
  objectives: [
    "Trace rays through an optical system with ABCD matrices and find imaging and collimation conditions",
    "Compute waist, Rayleigh range, divergence and radius of curvature of a Gaussian beam",
    "Design a lens to focus a collimated beam into a single-mode fibre and estimate the coupling efficiency and alignment tolerances",
    "Relate numerical aperture to focused spot size, fibre acceptance and imaging resolution",
  ],
  body: String.raw`
<h2>From a laser to a fibre core</h2>
<p>A collimated laser beam 2 mm across must enter a single-mode fibre core 9 µm across. Ray optics says a perfect lens focuses parallel rays to a point, which suggests any lens will do. In practice the focal length must be chosen to within about 20%, and the fibre must sit within about 2 µm of the right spot, or most of the light misses. The reason is diffraction: a beam of finite width cannot stay parallel and cannot be focused to a point. This chapter starts with ray optics, the fast first-order tool, and then replaces rays with Gaussian beams, which describe real laser light exactly within the paraxial approximation.</p>

<h2>Ray optics and the lens equation</h2>
<p>When every aperture is large compared with the wavelength, light travels along rays normal to the wavefronts, bending at interfaces according to Snell's law. A thin lens of focal length \(f\) images an object at distance \(s\) to an image at distance \(s'\) with</p>
$$\frac{1}{s}+\frac{1}{s'}=\frac{1}{f},\qquad m=-\frac{s'}{s}.$$
<p>For paraxial rays (small angles, \(\sin\theta\approx\theta\)), a ray at a plane is fully described by the ray's height \(y\) and slope \(\theta\), and every element acts linearly on that pair. The element is a 2 × 2 <b>ABCD matrix</b>:</p>
$$\begin{pmatrix}y_2\\ \theta_2\end{pmatrix}=\begin{pmatrix}A&B\\C&D\end{pmatrix}\begin{pmatrix}y_1\\ \theta_1\end{pmatrix},\qquad T(d)=\begin{pmatrix}1&d\\0&1\end{pmatrix},\qquad L(f)=\begin{pmatrix}1&0\\-1/f&1\end{pmatrix}.$$
<p>\(T(d)\) is free propagation over distance \(d\) (the height grows by \(\theta d\)) and \(L(f)\) is a thin lens (the slope changes by \(-y/f\)). A system is the product of the matrices in reverse order of encounter. Two conditions are worth recognizing: \(B=0\) means every ray from one point reaches the same output point regardless of angle, which is imaging, with magnification \(A\); \(C=0\) means parallel rays leave parallel, which is an afocal (collimated-in, collimated-out) system. The determinant \(AD-BC\) equals \(n_1/n_2\), the ratio of input to output index (1 in air).</p>

<details class="worked" open><summary>Worked problem: a beam expander</summary>
<p>Two lenses with \(f_1=10\) mm and \(f_2=50\) mm are separated by \(f_1+f_2=60\) mm. Find the system matrix and interpret.</p>
<p>\(M=L(f_2)\,T(60)\,L(f_1)\). Multiplying: \(T(60)L(10)=\begin{pmatrix}1-6&60\\-0.1&1\end{pmatrix}=\begin{pmatrix}-5&60\\-0.1&1\end{pmatrix}\), then \(L(50)\) gives \(\begin{pmatrix}-5&60\\-0.1+0.1&-1.2+1\end{pmatrix}=\begin{pmatrix}-5&60\\0&-0.2\end{pmatrix}\).</p>
<p>\(C=0\), so the system is afocal: a collimated input leaves collimated. A ray at height \(y\) leaves at \(-5y\), so the beam is 5 times wider (and inverted), and angles shrink by 5. Such a Keplerian telescope is the standard way to enlarge a beam before a focusing lens, and the trade of width for angle is no accident: the Gaussian-beam section below shows that width times divergence is fixed.</p>
</details>

<h2>Why real beams are Gaussian</h2>
<p>Ray optics fails where a beam is narrow enough for diffraction to matter, which for laser beams is everywhere near a focus. Start from the scalar wave equation (the Electromagnetic waves and polarization chapter) and look for a beam travelling along \(z\): \(E=A(x,y,z)\,e^{i(kz-\omega t)}\), with an envelope \(A\) that varies slowly over a wavelength. Dropping \(\partial^2A/\partial z^2\) compared with \(k\,\partial A/\partial z\) gives the <b>paraxial wave equation</b></p>
$$\nabla_T^2A+2ik\,\frac{\partial A}{\partial z}=0,$$
<p>which has the form of a two-dimensional Schrödinger equation with \(z\) playing the role of time. The free-particle analogy gives the behaviour immediately: a localized wavepacket spreads, and the narrower the packet, the faster the spread. The lowest-order solution keeps a Gaussian transverse profile at every \(z\), changing only in width and wavefront curvature:</p>
$$I(r,z)=I_0\left(\frac{w_0}{w(z)}\right)^2\exp\!\left(-\frac{2r^2}{w(z)^2}\right).$$
<p>Gaussian beams are not just mathematically convenient. A laser cavity with spherical mirrors reproduces a field after each round trip, and the self-reproducing lowest-order field of such a cavity is exactly this Gaussian, so a single-transverse-mode laser emits a Gaussian beam. The fundamental mode of a step-index single-mode fibre is also close to Gaussian (overlap above 99%). Higher-order solutions (Hermite-Gaussian and Laguerre-Gaussian modes) describe multimode beams; a real beam's departure from Gaussian is summarized by the beam quality factor \(M^2\), equal to 1 for a perfect Gaussian, about 1.1 for a good single-mode laser, and much larger for broad-area diode lasers.</p>

<h2>Waist, Rayleigh range and divergence</h2>
<p>A Gaussian beam has a narrowest point, the <b>waist</b>, with \(1/e^2\) intensity radius \(w_0\). Measuring \(z\) from the waist, the solution of the paraxial equation gives</p>
$$w(z)=w_0\sqrt{1+\left(\frac{z}{z_R}\right)^2},\qquad R(z)=z\left[1+\left(\frac{z_R}{z}\right)^2\right],\qquad z_R=\frac{\pi w_0^2}{\lambda}.$$
<p>Here \(\lambda\) is the wavelength in the medium. The <b>Rayleigh range</b> \(z_R\) is the distance over which the beam area doubles; within \(\pm z_R\) the beam is effectively collimated. The wavefront is flat at the waist (\(R=\infty\)), most curved at \(z=z_R\), and spherical from the waist far away (\(R\approx z\)). Far from the waist, \(w\approx w_0z/z_R\), so the beam spreads in a cone with half-angle</p>
$$\theta=\frac{\lambda}{\pi w_0},\qquad w_0\,\theta=\frac{\lambda}{\pi}.$$
<p>The product of waist and divergence is fixed by the wavelength: squeeze the waist and the beam spreads faster. For a beam of quality \(M^2\), both \(\theta\) and the product grow by \(M^2\). The beam also acquires an extra on-axis phase \(\arctan(z/z_R)\) (the Gouy phase) passing through the focus, which shifts the resonance frequencies of transverse modes in a cavity.</p>
<table>
<tr><th>Beam</th><th class="r">λ</th><th class="r">w₀</th><th class="r">z_R</th><th class="r">θ</th></tr>
<tr><td>Single-mode fibre output (SMF-28)</td><td class="r">1550 nm</td><td class="r">5.2 µm</td><td class="r">55 µm</td><td class="r">95 mrad (5.4°)</td></tr>
<tr><td>Collimated telecom beam</td><td class="r">1550 nm</td><td class="r">1 mm</td><td class="r">2.0 m</td><td class="r">0.49 mrad</td></tr>
<tr><td>Helium-neon laser</td><td class="r">633 nm</td><td class="r">0.4 mm</td><td class="r">0.79 m</td><td class="r">0.50 mrad</td></tr>
<tr><td>LiDAR transmit beam</td><td class="r">905 nm</td><td class="r">5 mm</td><td class="r">87 m</td><td class="r">58 µrad</td></tr>
</table>
<p>A silicon waveguide's mode, about 0.3 µm in radius, gives \(\lambda/(\pi w_0)\approx1.6\) rad: the formula has left the paraxial regime, and the light leaves a bare facet in a cone tens of degrees wide. That is why chips use spot-size converters or grating couplers rather than bare facets.</p>

<figure>
<svg viewBox="0 0 720 230">
  <line x1="40" y1="115" x2="680" y2="115" stroke="#8a8a8a" stroke-dasharray="4 4"/>
  <path d="M60,40 Q360,95 360,95 Q360,95 660,40" fill="none" stroke="#76b900" stroke-width="2"/>
  <path d="M60,190 Q360,135 360,135 Q360,135 660,190" fill="none" stroke="#76b900" stroke-width="2"/>
  <path d="M60,40 C220,80 280,95 360,95 C440,95 500,80 660,40" fill="#76b900" opacity="0.10"/>
  <path d="M60,190 C220,150 280,135 360,135 C440,135 500,150 660,190" fill="#76b900" opacity="0.10"/>
  <line x1="360" y1="95" x2="360" y2="135" stroke="#9b7bff" stroke-width="2"/>
  <text x="368" y="120" font-size="12">2w₀</text>
  <line x1="248" y1="60" x2="248" y2="170" stroke="#2fd5b4" stroke-dasharray="3 3"/>
  <line x1="472" y1="60" x2="472" y2="170" stroke="#2fd5b4" stroke-dasharray="3 3"/>
  <text x="250" y="56" class="m" font-size="12">−z_R</text>
  <text x="474" y="56" class="m" font-size="12">+z_R</text>
  <line x1="360" y1="115" x2="660" y2="30" stroke="#f5a524" stroke-dasharray="5 3"/>
  <text x="600" y="28" font-size="12">θ = λ/πw₀</text>
  <text x="250" y="212" class="m" font-size="12">width √2·w₀ at ±z_R; far field grows linearly with z</text>
</svg>
<figcaption>A Gaussian beam near the waist. Within one Rayleigh range of the waist the beam is nearly collimated; beyond, the beam diverges in a cone of half-angle λ/πw₀.</figcaption>
</figure>

<details class="worked"><summary>Worked problem: collimating a fibre output</summary>
<p>Light leaves an SMF-28 fibre at 1550 nm. At what distance has the beam grown to 1 mm radius, and what lens collimates the beam at that size?</p>
<p>The fibre waist is 5.2 µm with \(z_R=55\) µm, so at millimetre distances the beam is deep in the far field: \(w\approx\theta z\) with \(\theta=0.095\) rad. Setting \(w=1\) mm gives \(z=10.5\) mm. A lens of focal length 10.5 mm placed one focal length from the fibre end turns the expanding spherical wave into a collimated beam of 1 mm radius, whose own Rayleigh range is 2 m. The same lens used backwards focuses a 1 mm beam onto the fibre, which is the subject of the next section.</p>
</details>

<h2>Focusing a beam with a lens</h2>
<p>The Gaussian beam's width and curvature combine into one complex number, the <b>beam parameter</b> \(q\), defined by</p>
$$\frac{1}{q}=\frac{1}{R}-i\,\frac{\lambda}{\pi w^2},\qquad q(z)=z+iz_R.$$
<p>The beam parameter obeys the same ABCD matrices as rays, through the bilinear law</p>
$$q_2=\frac{Aq_1+B}{Cq_1+D}.$$
<p>Free space adds \(d\) to \(q\); a thin lens leaves \(w\) unchanged and changes the curvature as \(1/R_2=1/R_1-1/f\), the wave version of the lens equation. Ray matrices learned for imaging therefore carry over to beam design with no new machinery.</p>
<p>Apply the law to a collimated beam of radius \(w\) at a lens of focal length \(f\), with \(z_R\gg f\). The physical argument is quicker than the algebra: after the lens, the edge of the beam heads toward the focal point at angle \(w/f\). That angle is the far-field divergence of the new waist, so \(\lambda/(\pi w')=w/f\), and</p>
$$w'=\frac{\lambda f}{\pi w}.$$
<p>A wide beam and a short focal length give a small spot. The exact result for an input waist \(w_0\) at distance \(s\) in front of the lens is</p>
$$w_0'=\frac{w_0\,f}{\sqrt{(s-f)^2+z_R^2}},\qquad s'-f=\frac{f^2\,(s-f)}{(s-f)^2+z_R^2},$$
<p>which reduces to \(w'=\lambda f/(\pi w_0)\) at \(s'\approx f\) whenever \(z_R\gg|s-f|\). When \(z_R\) is not large (a weakly collimated beam), the new waist moves toward the lens, and a lens placed one focal length after a waist gives the largest output waist, \(s'=f\) exactly.</p>

<div class="lab-slot" data-lab="opt-gauss"></div>

<h2>The diffraction limit and numerical aperture</h2>
<p>The focusing result can be written in terms of the cone angle of the focused light. The <b>numerical aperture</b> of a system is \(\mathrm{NA}=n\sin\theta_\text{max}\), where \(\theta_\text{max}\) is the largest ray angle the system accepts or delivers. A Gaussian beam converging with half-angle \(\theta\) produces a waist \(w_0=\lambda/(\pi\theta)\approx\lambda/(\pi\,\mathrm{NA})\). A uniformly filled circular aperture instead gives the Airy pattern, whose first dark ring sits at radius</p>
$$r_\text{Airy}=0.61\,\frac{\lambda}{\mathrm{NA}}.$$
<p>Either way, no passive optical system focuses light to a spot much smaller than about half a wavelength in the medium. Fibres have a numerical aperture too: for a step-index fibre, \(\mathrm{NA}=\sqrt{n_\text{core}^2-n_\text{clad}^2}\), 0.14 for SMF-28, and rays outside the acceptance cone are not guided. The fibre's mode divergence (0.095 rad at the \(1/e^2\) point) sits inside that cone.</p>
<p>A deeper rule hides behind the diffraction limit. The product of beam area and solid angle, the <b>étendue</b>, cannot be reduced by any passive optical system (the optical form of the second law of thermodynamics). A single-mode fibre accepts an étendue of roughly \(\lambda^2\). A laser in one transverse mode emits exactly that much, so all the light can in principle enter. An LED emits from a large area into a full hemisphere, an étendue millions of times larger, and no lens can squeeze more than a tiny fraction into a single-mode fibre. The Interference and coherence chapter returns to this as spatial coherence.</p>

<h2>Coupling a beam into a fibre</h2>
<p>The fraction of power transferred from one field to a guided mode is the normalized overlap integral</p>
$$\eta=\frac{\left|\int E_1E_2^*\,dA\right|^2}{\int|E_1|^2dA\int|E_2|^2dA}.$$
<p>For two aligned Gaussian beams with waists \(w_1\) and \(w_2\) at the same plane, the integral gives</p>
$$\eta=\left(\frac{2w_1w_2}{w_1^2+w_2^2}\right)^2,$$
<p>and misalignments multiply in further factors. A lateral offset \(d\) costs \(\exp[-2d^2/(w_1^2+w_2^2)]\); for equal waists \(w\), a tilt \(\theta\) costs \(\exp[-(\pi n w\theta/\lambda)^2]\). Coupling is therefore <b>mode matching</b>: choose optics so the focused beam has the fibre mode's waist, at the fibre end, centred and on axis. The Photodetectors and fibre coupling chapter applies the overlap to chip couplers (edge couplers and grating couplers) and has a lab on offset tolerance.</p>

<details class="worked"><summary>Worked problem: lens choice and alignment tolerance</summary>
<p>A collimated 1550 nm beam with \(w=1\) mm must be focused into SMF-28 (\(w_f=5.2\) µm). Which focal length matches, how much does a 30% error in focal length cost, and what lateral and angular tolerances apply for 1 dB extra loss?</p>
<p>Matching: \(f=\pi w\,w_f/\lambda=\pi\times10^{-3}\times5.2\times10^{-6}/1.55\times10^{-6}=10.5\) mm.</p>
<p>Focal-length error: a 13.7 mm lens gives \(w'=6.8\) µm. With \(x=w_f/w'=0.77\), \(\eta=(2x/(1+x^2))^2=0.93\), a loss of 0.3 dB. Mode mismatch is forgiving: a waist ratio of 0.61 still loses only 1 dB.</p>
<p>Lateral offset with equal waists: \(\exp(-d^2/w^2)=0.794\) gives \(d=0.48w=2.5\) µm. Tilt: \(\exp[-(\pi w\theta/\lambda)^2]=0.794\) gives \(\theta=0.48\lambda/(\pi w)=46\) mrad, about 2.6°. Enlarging the mode relaxes the lateral tolerance and tightens the angular one in the same proportion. Expanded-beam connectors make that trade deliberately, because millimetre-scale beams tolerate dust and offset, while angles are easy to hold with precision mechanics. Fibre-attach processes in co-packaged optics fight the micron-scale lateral tolerance, which is why active alignment and spot-size converters appear in the Packaging and integration chapter.</p>
</details>

<h2>Imaging resolution and the Abbe limit</h2>
<p>An imaging system collects light scattered by an object and recombines the light at the image. A grating of period \(p\) illuminated on axis diffracts light at angles \(\sin\theta=\lambda/p\). If the first diffraction orders fall outside the lens's acceptance, the image contains only the undiffracted light and the grating vanishes. Abbe's argument gives the finest resolvable period</p>
$$p_\text{min}=\frac{\lambda}{2\,\mathrm{NA}}$$
<p>with oblique or incoherent illumination (\(\lambda/\mathrm{NA}\) for coherent on-axis illumination). The Rayleigh criterion for two point sources, \(0.61\lambda/\mathrm{NA}\), is the same physics stated for the Airy pattern. A high-quality microscope objective with NA 0.9 at 532 nm resolves about 300 nm; oil immersion raises NA toward 1.4.</p>
<p>The same limit governs the lithography that makes photonic chips. Deep-ultraviolet scanners at 193 nm with water immersion (NA 1.35) print lines near 40 nm half-pitch in a single exposure, using illumination tricks that push the proportionality constant \(k_1\) in \(\text{half-pitch}=k_1\lambda/\mathrm{NA}\) toward the theoretical floor of 0.25. Silicon photonics foundries commonly use 193 nm or 248 nm lithography; gap widths in directional couplers and ring resonators, and so the coupling ratios, depend on how well those exposures resolve.</p>

<details class="worked"><summary>Worked problem: inspecting a ring resonator gap</summary>
<p>A ring resonator's coupling gap is 200 nm wide. Can a visible-light microscope (550 nm) resolve the gap, and what NA is needed?</p>
<p>Resolving the gap means resolving features with a period of roughly twice the gap, about 400 nm. \(\lambda/(2\mathrm{NA})\le400\) nm requires \(\mathrm{NA}\ge0.69\). A 100× NA 0.9 objective resolves the gap's presence, but measuring the width to ±10 nm (the precision that matters for coupling) is beyond any optical microscope: fabs measure such dimensions with scanning electron microscopes, and test engineers infer the gap from the measured resonance extinction.</p>
</details>

<div class="box num"><b>Numbers to remember</b>\(z_R=\pi w_0^2/\lambda\), \(\theta=\lambda/\pi w_0\), \(w'=\lambda f/\pi w\). SMF-28 at 1550 nm: \(w_0=5.2\) µm, \(z_R=55\) µm, NA 0.14. Two equal Gaussians lose 1 dB at an offset of about half a mode radius. Abbe limit \(\lambda/2\mathrm{NA}\).</div>

<div class="box key"><b>Key idea</b>Laser beams are Gaussian, and a Gaussian beam's waist and divergence are locked together by \(w_0\theta=\lambda/\pi\). The same ABCD matrices that trace rays transform the complex beam parameter, so focusing, collimating and coupling into a fibre reduce to matching one waist to another, and every resolution or spot-size limit comes back to the numerical aperture.</div>
`,
  quiz: [
    { q: "A Gaussian beam at 1064 nm has a waist of 50 µm. What is the Rayleigh range?", o: ["0.74 mm", "7.4 mm", "74 mm", "47 µm"], a: 1, why: "z_R = πw₀²/λ = π × (50×10⁻⁶)² / 1.064×10⁻⁶ ≈ 7.4 mm." },
    { q: "A collimated 1310 nm beam of 1.5 mm radius is focused by a 20 mm lens. What is the focused waist?", o: ["5.6 µm", "17 µm", "2.8 µm", "11 µm"], a: 0, why: "w' = λf/(πw) = 1.31×10⁻⁶ × 0.02 / (π × 1.5×10⁻³) ≈ 5.6 µm." },
    { q: "In ray-matrix terms, what does B = 0 in a system's ABCD matrix mean?", o: ["The system is afocal", "Input and output planes are object and image planes", "The system has unit magnification", "The system has no loss"], a: 1, why: "B = 0 makes the output height independent of the input angle, so every ray from one point reaches one point: imaging, with magnification A." },
    { q: "Two Gaussian modes with waists 3 µm and 5 µm are perfectly aligned. What is the coupling efficiency?", o: ["60%", "78%", "88%", "97%"], a: 1, why: "η = (2·3·5/(9+25))² = (30/34)² = 0.882² = 0.78. The 88% option forgets to square the ratio." },
    { q: "Why can an LED couple only a tiny fraction of the LED's power into a single-mode fibre, even with ideal lenses?", o: ["LED light is too broadband to be guided", "The LED's étendue (area × solid angle) vastly exceeds the fibre's, and passive optics cannot reduce étendue", "LEDs emit unpolarized light", "Fresnel loss at the LED surface"], a: 1, why: "A single-mode fibre accepts an étendue of about λ²; an LED emits from a large area into a hemisphere, and conservation of étendue forbids concentrating that light into the fibre mode." },
  ],
});
