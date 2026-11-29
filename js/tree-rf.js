// Electromagnetics and RF tree: S-parameters, impedance matching, microwave photonics.

MODULES.push({
  id: "rf-sparams",
  group: "Electromagnetics and RF",
  title: "S-parameters and network analysis",
  minutes: 50,
  summary: "Above a few gigahertz, voltages and currents at a port can no longer be measured cleanly, but travelling waves can. This chapter defines scattering parameters from incident and reflected waves, derives their physical constraints, and shows how a vector network analyzer measures them and what they reveal about packages, channels and modulators.",
  objectives: [
    "Define power waves and the scattering matrix of a two-port, and convert |S11| and |S21| into return loss, insertion loss and dissipated power",
    "Use reciprocity, passivity and losslessness (S^H S = I) to check or constrain measured data",
    "Cascade two-ports with ABCD or T-parameters and convert a lumped element into S-parameters",
    "Explain SOLT calibration of a vector network analyzer and correct a one-port measurement with the three-term error model",
    "Read mixed-mode S-parameters, a TDR impedance profile, and the electro-optic S21 of a modulator",
  ],
  body: String.raw`
<h2>The measurement problem at 50 GHz</h2>
<p>A packaging engineer hands over a new substrate for a modulator driver and asks one question: how much of a 50 GHz signal gets from the driver's bump to the modulator's pad, and how much bounces back? Low-frequency circuit theory would answer with an impedance matrix: short or open each port, apply a voltage, measure currents. At 50 GHz every step of that recipe fails.</p>
<ul>
<li><b>No clean open or short exists.</b> An "open" connector end radiates and has fringing capacitance; at 50 GHz a 10 fF fringe has a reactance of only 320 Ω. A "short" has inductance; 50 pH is 16 Ω.</li>
<li><b>Voltage and current depend on where the probe sits.</b> The Transmission lines chapter showed that on a line the voltage is a sum of forward and backward waves, so the voltage at a port is a standing-wave pattern that changes over a fraction of a millimetre.</li>
<li><b>Active devices oscillate</b> when terminated in an open or short, and the measurement destroys the thing being measured.</li>
</ul>
<p>What does survive at high frequency is a matched termination. A 50 Ω load at the end of a 50 Ω line absorbs everything and reflects nothing, and good broadband loads are easy to build. So the natural variables are the waves travelling on matched lines toward and away from each port, measured with everything else terminated in a matched load. The resulting description is the <b>scattering matrix</b>.</p>

<h2>Incident and reflected waves</h2>
<p>On a line of real characteristic impedance \(Z_0\), the voltage and current at a reference plane are sums of a forward and a backward wave, \(V = V^+ + V^-\) and \(I = (V^+ - V^-)/Z_0\). Normalize the waves so that their squared magnitude is power. With RMS phasors define</p>
$$a = \frac{V + Z_0 I}{2\sqrt{Z_0}} = \frac{V^+}{\sqrt{Z_0}}, \qquad b = \frac{V - Z_0 I}{2\sqrt{Z_0}} = \frac{V^-}{\sqrt{Z_0}} .$$
<p>The wave \(a\) travels into the port and \(b\) travels out. Inverting, \(V = \sqrt{Z_0}\,(a+b)\) and \(I = (a-b)/\sqrt{Z_0}\), so the net power delivered into the port is</p>
$$P = \mathrm{Re}(V I^*) = |a|^2 - |b|^2 ,$$
<p>since the cross terms \(a b^* - a^* b\) are purely imaginary. Incident power minus reflected power: the waves carry the energy bookkeeping directly, which voltages and currents never did. The ratio \(b/a\) at a single port is the reflection coefficient \(\Gamma = (Z - Z_0)/(Z + Z_0)\) from the Transmission lines chapter.</p>

<h2>The scattering matrix of a two-port</h2>
<p>For a linear network with ports 1 and 2, each outgoing wave is a linear combination of the incoming waves:</p>
$$\begin{pmatrix} b_1 \\ b_2 \end{pmatrix} = \begin{pmatrix} S_{11} & S_{12} \\ S_{21} & S_{22} \end{pmatrix} \begin{pmatrix} a_1 \\ a_2 \end{pmatrix} .$$
<p>Each entry is defined with the other port terminated in \(Z_0\), so that the incoming wave there is zero. \(S_{11} = b_1/a_1\) with \(a_2 = 0\) is the input reflection coefficient; \(S_{21} = b_2/a_1\) with \(a_2 = 0\) is the forward transmission; \(S_{12}\) and \(S_{22}\) are the same from the other side. Every entry is a complex number at each frequency, and a two-port is fully described by four complex curves.</p>

<figure>
<svg viewBox="0 0 720 200">
  <rect x="280" y="45" width="160" height="110" rx="6" fill="#9b7bff" opacity="0.18" stroke="#9b7bff"/>
  <text x="360" y="95" text-anchor="middle" font-size="15">two-port</text>
  <text x="360" y="118" text-anchor="middle" font-size="13">[S]</text>
  <line x1="60" y1="70" x2="280" y2="70" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="60" y1="130" x2="280" y2="130" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="440" y1="70" x2="660" y2="70" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="440" y1="130" x2="660" y2="130" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="110" y1="55" x2="220" y2="55" stroke="#76b900" stroke-width="2.5"/><polygon points="220,49 232,55 220,61" fill="#76b900"/>
  <text x="150" y="44" font-size="13">a₁ (incident)</text>
  <line x1="122" y1="148" x2="232" y2="148" stroke="#f5a524" stroke-width="2.5"/><polygon points="122,142 110,148 122,154" fill="#f5a524"/>
  <text x="140" y="172" font-size="13">b₁ (reflected)</text>
  <line x1="500" y1="55" x2="610" y2="55" stroke="#76b900" stroke-width="2.5"/><polygon points="500,49 488,55 500,61" fill="#76b900"/>
  <text x="520" y="44" font-size="13">a₂</text>
  <line x1="488" y1="148" x2="598" y2="148" stroke="#f5a524" stroke-width="2.5"/><polygon points="598,142 610,148 598,154" fill="#f5a524"/>
  <text x="520" y="172" font-size="13">b₂ (transmitted)</text>
  <text x="60" y="104" class="m" font-size="12">port 1, Z₀</text>
  <text x="600" y="104" class="m" font-size="12">port 2, Z₀</text>
</svg>
<figcaption>Power waves at the two ports of a network. S21 is the ratio b₂/a₁ with port 2 terminated in Z₀ so that a₂ = 0.</figcaption>
</figure>

<h3>Return loss, insertion loss and isolation</h3>
<p>Datasheets quote magnitudes in decibels, and because \(|S|^2\) is a power ratio, the decibel value is \(20\log_{10}|S|\):</p>
<ul>
<li><b>Return loss</b> \(\mathrm{RL} = -20\log_{10}|S_{11}|\). Larger is better: 20 dB means 1% of the incident power reflects. Typical specifications for connectors and packages are 10–15 dB up to the Nyquist frequency.</li>
<li><b>Insertion loss</b> \(\mathrm{IL} = -20\log_{10}|S_{21}|\). The Transmission lines chapter computed this quantity for board traces.</li>
<li><b>Isolation</b> is the reverse transmission \(|S_{12}|\) of a directional device (an amplifier, an isolator), or the transmission between ports that should not talk (crosstalk between two lanes of a package, measured as an S-parameter between their ports).</li>
</ul>
<p>Power that neither reflects nor transmits is absorbed or radiated. With port 2 matched and a unit incident wave at port 1, the fraction lost inside the network is \(1 - |S_{11}|^2 - |S_{21}|^2\). A connector with \(|S_{11}| = 0.2\) and \(|S_{21}| = 0.9\) reflects 4%, transmits 81%, and dissipates or radiates 15% of the incident power.</p>

<h2>Reciprocity, passivity and losslessness</h2>
<p>Physics constrains the matrix, and the constraints are the first sanity checks applied to any measured or simulated data.</p>
<h3>Reciprocity</h3>
<p>For a network made of linear, isotropic materials (conductors, ordinary dielectrics, no magnetized ferrites, no transistors), the Lorentz reciprocity theorem of electromagnetics implies \(S = S^T\), so \(S_{21} = S_{12}\). Transmission is the same in both directions. An optical isolator and a microwave circulator break reciprocity deliberately with a magnetic bias (Faraday rotation); an amplifier breaks reciprocity with a transistor that only conducts forward.</p>
<h3>Passivity</h3>
<p>Write the incoming waves as a vector \(\mathbf{a}\). The total incident power is \(\mathbf{a}^H\mathbf{a}\) and the total outgoing power is \(\mathbf{b}^H\mathbf{b} = \mathbf{a}^H S^H S\,\mathbf{a}\). A network that cannot generate energy needs \(\mathbf{a}^H (I - S^H S)\,\mathbf{a} \ge 0\) for every \(\mathbf{a}\): the matrix \(I - S^H S\) is positive semidefinite, or equivalently every singular value of \(S\) is at most 1. For a single excited port this reduces to \(|S_{11}|^2 + |S_{21}|^2 \le 1\). Simulated packages and fitted channel models sometimes violate passivity by a fraction of a percent at some frequency, and a time-domain simulation built on such data can then grow without bound; channel tools check and enforce passivity for this reason.</p>
<h3>Losslessness</h3>
<p>If no power is dissipated, outgoing power equals incoming power for every excitation, so</p>
$$S^H S = I ,$$
<p>and the scattering matrix is unitary. The columns are orthonormal. For a lossless reciprocal two-port this gives \(|S_{11}|^2 + |S_{21}|^2 = 1\) and \(|S_{11}| = |S_{22}|\): a lossless network that reflects 10% of the power from one side reflects 10% from the other. A second consequence, used in the Impedance matching and the Smith chart chapter, is that a lossless matching network cannot hide a mismatch: whatever reflection remains at the input is set by the load and the network together, with no dissipation to absorb the difference.</p>

<h2>Cascading networks</h2>
<p>A real channel is a chain: package, board trace, connector, cable. The S-matrix does not chain by multiplication, because the output wave of one block is the input wave of the next and the reflections bounce between blocks. Two representations that do multiply are used instead.</p>
<h3>ABCD parameters</h3>
<p>Relate the voltage and current at port 1 to those at port 2, with \(I_2\) taken flowing out of port 2 into the next block:</p>
$$\begin{pmatrix} V_1 \\ I_1 \end{pmatrix} = \begin{pmatrix} A & B \\ C & D \end{pmatrix} \begin{pmatrix} V_2 \\ I_2 \end{pmatrix} .$$
<p>Because the output pair of one block is the input pair of the next, a chain's ABCD matrix is the product of the individual matrices in order. Three building blocks cover most structures: a series impedance \(Z\) has \(\begin{pmatrix}1 & Z\\ 0 & 1\end{pmatrix}\), a shunt admittance \(Y\) has \(\begin{pmatrix}1 & 0\\ Y & 1\end{pmatrix}\), and a lossless line of length \(\ell\) has \(\begin{pmatrix}\cos\beta\ell & jZ_0\sin\beta\ell\\ j\sin\beta\ell/Z_0 & \cos\beta\ell\end{pmatrix}\). Conversion to S-parameters in a \(Z_0\) system uses, for example,</p>
$$S_{11} = \frac{A + B/Z_0 - CZ_0 - D}{A + B/Z_0 + CZ_0 + D}, \qquad S_{21} = \frac{2}{A + B/Z_0 + CZ_0 + D}.$$
<h3>T-parameters</h3>
<p>The same idea in wave variables: write the waves at port 1 in terms of those at port 2. Solving the S-matrix equations for \((b_1, a_1)\) gives</p>
$$\begin{pmatrix} b_1 \\ a_1 \end{pmatrix} = \frac{1}{S_{21}}\begin{pmatrix} -\Delta_S & S_{11} \\ -S_{22} & 1 \end{pmatrix}\begin{pmatrix} a_2 \\ b_2 \end{pmatrix}, \qquad \Delta_S = S_{11}S_{22} - S_{12}S_{21} .$$
<p>At a junction between blocks A and B, the wave leaving A is the wave entering B and vice versa, so \((a_2^A, b_2^A) = (b_1^B, a_1^B)\), and the chain's T-matrix is \(T_A T_B\). The inverse operation is <b>de-embedding</b>: if the fixtures on each side of a device are known, \(T_\text{DUT} = T_A^{-1}\,T_\text{meas}\,T_B^{-1}\). Package and probe-pad models are removed from measurements this way every day.</p>

<details class="worked" open><summary>Worked problem: the cost of a bond pad at 50 GHz</summary>
<p>A modulator's RF pad plus ESD structure adds a shunt capacitance of 50 fF at the end of a 50 Ω line. Find \(S_{11}\) and \(S_{21}\) at 50 GHz.</p>
<p>The admittance is \(Y = j\omega C = j\,2\pi(50\times10^{9})(50\times10^{-15}) = j\,0.0157\) S, so \(YZ_0 = j0.785\). The ABCD matrix is \(A = D = 1\), \(B = 0\), \(C = Y\). Then</p>
$$S_{11} = \frac{-YZ_0}{2 + YZ_0} = \frac{-j0.785}{2 + j0.785}, \qquad |S_{11}| = \frac{0.785}{2.149} = 0.365,$$
$$S_{21} = \frac{2}{2 + j0.785}, \qquad |S_{21}| = 0.931 .$$
<p>Return loss is 8.8 dB and insertion loss 0.62 dB. The capacitor is lossless, and indeed \(0.365^2 + 0.931^2 = 1.00\). Most of the damage is the reflection, which arrives back at the driver and returns as an echo: a 13% power reflection from a single pad is why high-speed pads are made as small as possible, or compensated with a short series inductance that cancels the capacitance over the band.</p>
</details>

<h2>The vector network analyzer</h2>
<p>The instrument that measures S-parameters is the <b>vector network analyzer</b> (VNA). A synthesized source sweeps a sine wave across frequency, typically from tens of kHz up to 67 GHz or 110 GHz for coaxial instruments, and further with waveguide extenders. At each port a directional coupler separates the wave travelling toward the device from the wave coming back, and coherent receivers mix each wave down to a low intermediate frequency where amplitude and phase are measured. Ratios such as \(b_1/a_1\) and \(b_2/a_1\) are the raw S-parameters. Because the receivers are narrowband (IF bandwidths of 10 Hz to 1 MHz), dynamic range above 100 dB is routine.</p>

<h3>Calibration</h3>
<p>The raw ratios include the analyzer's imperfections: couplers leak a little incident wave into the reflected-wave receiver (finite directivity), the port is not a perfect 50 Ω (source match), and cables and connectors add loss and phase that differ between receivers (tracking). For one port these effects combine into a bilinear map from the true reflection \(\Gamma\) to the measured \(\Gamma_m\):</p>
$$\Gamma_m = e_{00} + \frac{e_{01}e_{10}\,\Gamma}{1 - e_{11}\Gamma},$$
<p>with directivity \(e_{00}\), source match \(e_{11}\), and reflection tracking \(e_{01}e_{10}\). Three unknowns need three known standards. <b>SOLT</b> calibration uses a Short, an Open and a Load on each port, which fixes the three one-port terms, then a Thru connecting the ports, which fixes the transmission tracking and the load match. The full two-port model has 12 terms (or 8 in reduced forms). The calibration moves the <b>reference plane</b> to wherever the standards were connected, so the result describes the device alone and not the cables. For on-wafer probing, standards are fabricated on an impedance standard substrate; for fixtures where good opens and shorts are impossible, TRL (Thru, Reflect, Line) calibration uses a transmission line of known impedance as the reference instead.</p>

<details class="worked"><summary>Worked problem: correcting a one-port measurement</summary>
<p>At one frequency an uncalibrated port reads \(\Gamma_m = 0.05\) on the load, \(-0.80\) on the short and \(0.95\) on the open. Treat the standards as ideal (\(\Gamma = 0, -1, +1\)) and all values as real for simplicity. A device then reads \(\Gamma_m = 0.30\). What is the device's true reflection?</p>
<p>The load gives \(e_{00} = 0.05\) directly. Writing \(t = e_{01}e_{10}\) and \(s = e_{11}\), the short gives \(-0.85 = -t/(1+s)\) and the open gives \(0.90 = t/(1-s)\). Equating the two expressions for \(t\): \(0.85(1+s) = 0.90(1-s)\), so \(s = 0.0286\) and \(t = 0.874\).</p>
<p>For the device, \(0.30 - 0.05 = t\Gamma/(1 - s\Gamma)\), so \(\Gamma = 0.25/(t + 0.25\,s) = 0.25/0.881 = 0.284\). The raw reading suggested 10.5 dB return loss; the corrected value is 10.9 dB. Errors of this size matter when a specification sits at 10 dB, and real error terms are complex and change with frequency, which is why the correction is applied point by point across the sweep.</p>
</details>

<h2>Touchstone files</h2>
<p>Measured and simulated S-parameters are exchanged as <b>Touchstone</b> files, plain text with extension .s1p, .s2p, .s4p and so on. An option line such as <code># GHz S MA R 50</code> declares the frequency unit, the parameter type, the number format (MA: magnitude and angle; DB: dB and angle; RI: real and imaginary) and the reference impedance. Each following line holds a frequency and the matrix entries; for a two-port the order is \(S_{11}, S_{21}, S_{12}, S_{22}\), a historical quirk that differs from the row order used for larger networks. Circuit simulators, channel tools and SerDes link models all import these files. Before trusting a file, engineers check that the data are passive, reciprocal where expected, and causal (that the implied impulse response does not start before the stimulus), and that the frequency grid starts low enough and extends high enough for the time-domain simulation that will use the file.</p>

<h2>Mixed-mode S-parameters</h2>
<p>A differential pair (Transmission lines chapter) is a four-port: two single-ended ports at each end. Number them 1 and 2 at the input end and 3 and 4 at the output end. The wave variables that match how the pair is used are the differential and common-mode combinations</p>
$$a_{d} = \frac{a_1 - a_2}{\sqrt 2}, \qquad a_{c} = \frac{a_1 + a_2}{\sqrt 2},$$
<p>and likewise at the far end. Substituting into the 4×4 single-ended matrix gives the <b>mixed-mode S-parameters</b>. The differential insertion loss, for example, is</p>
$$S_{DD21} = \tfrac12\,(S_{31} - S_{32} - S_{41} + S_{42}),$$
<p>referenced to \(2Z_0 = 100\) Ω, and the differential-to-common conversion is \(S_{CD21} = \tfrac12(S_{31} - S_{32} + S_{41} - S_{42})\). Four 2×2 blocks result: DD (the wanted signal), CC (common-mode behaviour), and the cross terms CD and DC, which measure <b>mode conversion</b>. A perfectly symmetric pair has zero mode conversion. Skew between the two traces (from a bend, a fibre-weave pattern in the laminate, or unequal via lengths) converts part of the differential signal into common mode, which radiates, couples to neighbours, and is lost to the receiver. High-speed electrical specifications place limits on SDD11, SDD21 and SCD21 together.</p>

<h2>Time-domain reflectometry</h2>
<p>An S11 curve in frequency tells how much reflects, but not where along the channel the reflection originates. <b>Time-domain reflectometry</b> (TDR) answers the location question. Launch a fast voltage step into the line and record the reflected voltage against time. A reflection arriving at time \(t\) came from a discontinuity at distance \(z = v t/2\), with \(v\) the propagation velocity. The reflected fraction \(\rho(t)\) maps to a local impedance</p>
$$Z(t) = Z_0\,\frac{1 + \rho(t)}{1 - \rho(t)},$$
<p>so the trace becomes an <b>impedance profile</b> along the structure. Excess capacitance (a pad, a via barrel, a wide trace) shows as a dip below \(Z_0\); excess inductance (a bond wire, a narrow neck, a gap in the return path) shows as a bump above \(Z_0\); an open end goes to infinity and a short to zero. Two closely spaced features are resolved only if they are farther apart than about \(v\,t_r/2\), with \(t_r\) the step rise time. A VNA produces the same profile mathematically: the inverse Fourier transform of a broadband \(S_{11}\) measurement is the impulse response, and integrating that response gives the step response. The VNA's top frequency then sets the effective rise time.</p>

<details class="worked"><summary>Worked problem: locating a discontinuity</summary>
<p>A TDR with a 15 ps rise time is connected to a 50 Ω stripline in a laminate with \(\varepsilon_r = 3.5\). The trace shows a dip to 46 Ω whose centre arrives 220 ps after the launch. Where is the discontinuity, what is the dip's reflection coefficient, and what is the spatial resolution?</p>
<p>The wave travels at \(v = c/\sqrt{3.5} = 1.60\times10^8\) m/s. The 220 ps is the round trip, so \(z = (1.60\times10^8)(220\times10^{-12})/2 = 17.6\) mm. The reflection coefficient is \(\rho = (46 - 50)/(46 + 50) = -0.042\). A dip means excess capacitance, for example a via pad or a trace widened under a component. The resolution is \(v t_r/2 = (1.60\times10^8)(15\times10^{-12})/2 = 1.2\) mm, so features closer together than about a millimetre merge into one blur. A shallow dip from a short feature also understates the true impedance excursion, because the rise time smears the reflection over a longer interval.</p>
</details>

<h2>Electro-optic S-parameters</h2>
<p>The same framework characterizes devices with one electrical port and one optical port. A <b>lightwave component analyzer</b> is a VNA whose port 2 receiver is replaced or supplemented by a calibrated optical-to-electrical converter (a photodiode with a separately characterized frequency response). Port 1 drives a modulator's electrode with the swept RF signal; the modulated light goes to the reference receiver; the analyzer reports an electro-optic \(S_{21}\) after removing the receiver's known response. The reverse arrangement, with a calibrated modulated source, measures a photodiode's opto-electronic response.</p>
<p>The result is usually plotted as \(20\log_{10}|S_{21}(f)/S_{21}(f_\text{ref})|\), normalized to a low reference frequency. Two conventions coexist and cause endless confusion. The detected RF power is proportional to the square of the optical modulation amplitude, so the <b>electrical 3 dB bandwidth</b> (detected RF power halved) is the frequency at which the optical modulation amplitude has fallen to 71%. The <b>optical 3 dB bandwidth</b> (optical modulation amplitude halved) corresponds to a 6 dB drop on the electrical scale and is a larger number. Datasheets should say which convention they use; many do not.</p>
<p>The same sweep gives the electrode's \(S_{11}\), which shows whether the travelling-wave electrode and the termination are matched, and the phase of \(S_{21}\), whose slope gives group delay and reveals the velocity mismatch between the microwave and optical waves described in the Optical modulators chapter. For a 200 Gb/s PAM4 lane (Nyquist 53 GHz), a modulator with an electrical 3 dB bandwidth below roughly 35–40 GHz needs substantial equalization from the SerDes and equalization chapter's machinery.</p>

<div class="box num"><b>Numbers to remember</b>|S| = 0.1 is 20 dB return loss (1% of power reflected); |S| = 0.316 is 10 dB (10%). A lossless two-port has |S11|² + |S21|² = 1. TDR distance is v·t/2, with v ≈ 1.6×10⁸ m/s on typical laminates. Electrical 3 dB on an E/O plot equals a 29% drop in optical modulation amplitude.</div>

<div class="box key"><b>Key idea</b>At high frequency the measurable quantities are travelling waves on matched lines, and the scattering matrix relates outgoing waves to incoming ones with power as the natural bookkeeping. Reciprocity, passivity and unitarity constrain the matrix; ABCD and T-parameters chain blocks; calibration moves the reference plane onto the device; and the same language describes a modulator's electro-optic response.</div>
`,
  quiz: [
    { q: "A connector has |S11| = 0.1 at 50 GHz. The connector's return loss is...", o: ["10 dB", "20 dB", "1 dB", "40 dB"], a: 1, why: "RL = −20 log₁₀(0.1) = 20 dB; 1% of the incident power reflects." },
    { q: "A lossless, reciprocal two-port has |S11| = 0.6. What is |S21|?", o: ["0.4", "0.6", "0.8", "1.0"], a: 2, why: "Unitarity gives |S11|² + |S21|² = 1, so |S21| = √(1 − 0.36) = 0.8." },
    { q: "Which representation lets you cascade a package, a trace and a connector by plain matrix multiplication?", o: ["The S-matrix", "The impedance (Z) matrix", "T-parameters (or ABCD)", "The admittance (Y) matrix"], a: 2, why: "T-parameters relate waves at port 1 to waves at port 2, and ABCD relates (V, I) at port 1 to port 2, so the output of one block is the input of the next and the matrices multiply." },
    { q: "A TDR trace on a 50 Ω line shows a short dip to 44 Ω. The most likely cause is...", o: ["Excess series inductance such as a bond wire", "Excess shunt capacitance such as a large pad or via", "An open circuit", "Conductor loss"], a: 1, why: "Capacitance lowers the local impedance (√(L/C) falls), so the reflected step dips below Z₀; inductance produces a bump above Z₀." },
    { q: "A lightwave component analyzer shows a modulator's E/O response 6 dB down (electrical scale) at 40 GHz. Relative to low frequency, the optical modulation amplitude at 40 GHz is...", o: ["25%", "50%", "71%", "6 dB higher"], a: 1, why: "Detected RF power scales as the square of the optical modulation amplitude, so −6 dB electrical is a factor 0.5 in optical modulation amplitude: the optical 3 dB point." },
  ],
});

MODULES.push({
  id: "rf-matching",
  group: "Electromagnetics and RF",
  title: "Impedance matching and the Smith chart",
  minutes: 50,
  summary: "Photodiodes, modulator electrodes and antennas rarely present 50 Ω, yet the rest of an RF system is built around that number. This chapter derives when and why to match, builds the Smith chart from the reflection-coefficient plane, designs L-networks and quarter-wave transformers, and shows the fundamental limit on how broadband a match can be.",
  objectives: [
    "Derive the conjugate-match condition for maximum power transfer and explain the origin of the 50 Ω standard",
    "Convert between reflection coefficient, VSWR, return loss and mismatch loss",
    "Construct constant-resistance and constant-reactance circles on the Smith chart and trace series and shunt elements on the chart",
    "Design a lumped L-network and a quarter-wave transformer, and estimate the bandwidth of each",
    "Apply the Bode-Fano limit to a capacitive load such as a photodiode, and size the termination of a travelling-wave modulator electrode",
  ],
  body: String.raw`
<h2>A load that is not 50 Ω</h2>
<p>A high-speed photodiode is, to first order, a current source in parallel with a junction capacitance of 30–100 fF, with 10–20 Ω of series resistance. A silicon travelling-wave modulator electrode, loaded by the capacitance of the pn junction along the electrode, has a characteristic impedance of perhaps 30–40 Ω. A test laser's RF input might be 5–10 Ω. Every cable, connector, amplifier and instrument they connect to is built for 50 Ω. The question of this chapter is what happens at those boundaries, and what lossless circuitry can be inserted to make the boundary behave.</p>

<h2>Maximum power transfer and the 50 Ω standard</h2>
<p>Consider a source of open-circuit voltage amplitude \(V_s\) and internal impedance \(Z_s = R_s + jX_s\) driving a load \(Z_L = R_L + jX_L\). The load current is \(I = V_s/(Z_s + Z_L)\) and the average power in the load is</p>
$$P_L = \tfrac12 |I|^2 R_L = \frac{|V_s|^2}{2}\,\frac{R_L}{(R_s + R_L)^2 + (X_s + X_L)^2} .$$
<p>For any \(R_L\), the reactances should cancel, \(X_L = -X_s\). With that done, \(dP_L/dR_L = 0\) gives \(R_L = R_s\). Together:</p>
$$Z_L = Z_s^* \quad\Longrightarrow\quad P_{L,\max} = \frac{|V_s|^2}{8R_s},$$
<p>the <b>available power</b> of the source. At the conjugate match, half the power generated is dissipated inside the source, so conjugate matching maximizes delivered power, not efficiency. Power electronics deliberately avoids conjugate matching; RF front ends and test equipment embrace the match because the source power is small and every decibel of signal counts against noise.</p>
<p>On a transmission line the goal is related but different. The load should equal the line's real \(Z_0\) so that nothing reflects. A line terminated in \(Z_0\) presents \(Z_0\) at the input regardless of length, and that independence from length is what makes systems of cables, connectors and instruments composable.</p>
<h3>Why 50</h3>
<p>For an air-filled coaxial line with inner radius \(a\) and outer radius \(b\), \(Z_0 = 60\ln(b/a)\) Ω. Two different optimizations of \(b/a\) at fixed outer size give two different impedances:</p>
<ul>
<li><b>Lowest loss.</b> Conductor loss is proportional to \((1/a + 1/b)/\ln(b/a)\). Minimizing over \(a\) gives \(b/a \approx 3.59\), so \(Z_0 \approx 77\) Ω.</li>
<li><b>Highest power before breakdown.</b> The peak field sits at the inner conductor, \(E = V/(a\ln(b/a))\). Transmitted power \(V^2/(2Z_0)\) at fixed peak field is proportional to \(a^2\ln(b/a)\), maximized when \(\ln(b/a) = 1/2\), giving \(Z_0 = 30\) Ω.</li>
</ul>
<p>Fifty ohms is the compromise between the two (the geometric mean is 48 Ω), adopted for laboratory coax in the mid-twentieth century and carried by every instrument since. Cable television uses 75 Ω because the runs are long and the power is tiny. Differential pairs on boards are typically 85–100 Ω, which is close to two 50 Ω lines in series.</p>

<h2>Reflection coefficient, VSWR and mismatch loss</h2>
<p>The Transmission lines chapter introduced the load reflection coefficient \(\Gamma_L = (Z_L - Z_0)/(Z_L + Z_0)\). Moving a distance \(d\) back toward the source along a lossless line, the forward wave picks up phase \(e^{+j\beta d}\) and the backward wave \(e^{-j\beta d}\), so the reflection coefficient seen at that point rotates:</p>
$$\Gamma(d) = \Gamma_L\,e^{-2j\beta d} .$$
<p>The magnitude stays the same; only the phase changes, completing a full turn every half wavelength. Forward and backward waves add in phase at some points and in antiphase at others, producing a standing wave with</p>
$$\mathrm{VSWR} = \frac{V_{\max}}{V_{\min}} = \frac{1 + |\Gamma|}{1 - |\Gamma|} .$$
<p>The fraction of available power that reaches the load is \(1 - |\Gamma|^2\), so the <b>mismatch loss</b> is \(-10\log_{10}(1 - |\Gamma|^2)\).</p>
<table>
<tr><th>VSWR</th><th class="r">|Γ|</th><th class="r">Return loss</th><th class="r">Power reflected</th><th class="r">Mismatch loss</th></tr>
<tr><td>1.22</td><td class="r">0.10</td><td class="r">20 dB</td><td class="r">1%</td><td class="r">0.04 dB</td></tr>
<tr><td>1.5</td><td class="r">0.20</td><td class="r">14 dB</td><td class="r">4%</td><td class="r">0.18 dB</td></tr>
<tr><td>2.0</td><td class="r">0.33</td><td class="r">9.5 dB</td><td class="r">11%</td><td class="r">0.51 dB</td></tr>
<tr><td>3.0</td><td class="r">0.50</td><td class="r">6.0 dB</td><td class="r">25%</td><td class="r">1.25 dB</td></tr>
</table>
<p>The table shows why moderate mismatches are tolerated for power delivery (VSWR 2 costs half a decibel) but not for high-speed data: the reflected 11% does not vanish, and returns later as an echo that corrupts subsequent symbols.</p>
<p>Inverting \(\Gamma(d)\) gives the impedance seen through a length \(\ell\) of line,</p>
$$Z_\text{in} = Z_0\,\frac{Z_L + jZ_0\tan\beta\ell}{Z_0 + jZ_L\tan\beta\ell} .$$
<p>Two special cases recur. A half-wave line (\(\beta\ell = \pi\)) repeats the load. A quarter-wave line (\(\beta\ell = \pi/2\)) inverts the load, \(Z_\text{in} = Z_0^2/Z_L\): a short becomes an open, and a capacitor looks like an inductor.</p>

<h2>The Smith chart</h2>
<p>Every passive impedance maps to a point inside the unit disc of the complex \(\Gamma\) plane, since \(|\Gamma| \le 1\) whenever \(R_L \ge 0\). Moving along a lossless line is then a rotation about the centre. The <b>Smith chart</b> is the \(\Gamma\) plane with a grid of normalized impedance \(z = Z/Z_0 = r + jx\) drawn on top, so that impedances can be read and manipulated geometrically.</p>
<p>Invert \(\Gamma = (z-1)/(z+1)\) to \(z = (1 + \Gamma)/(1 - \Gamma)\) and write \(\Gamma = u + jv\). Multiplying numerator and denominator by \(1 - \Gamma^*\) and separating real and imaginary parts:</p>
$$r = \frac{1 - u^2 - v^2}{(1-u)^2 + v^2}, \qquad x = \frac{2v}{(1-u)^2 + v^2} .$$
<p>Rearranging each equation into the form of a circle:</p>
$$\left(u - \frac{r}{1+r}\right)^2 + v^2 = \left(\frac{1}{1+r}\right)^2, \qquad (u - 1)^2 + \left(v - \frac1x\right)^2 = \left(\frac1x\right)^2 .$$
<p>Curves of constant resistance are circles centred on the real axis at \(r/(1+r)\) with radius \(1/(1+r)\), all touching at \(\Gamma = 1\). Curves of constant reactance are circles centred at \((1, 1/x)\) with radius \(1/|x|\), also passing through \(\Gamma = 1\). The outer rim is \(r = 0\) (pure reactance), the centre is the match \(z = 1\), the left end is a short and the right end an open. Inductive loads (\(x > 0\)) lie in the upper half, capacitive loads in the lower half.</p>

<figure>
<svg viewBox="0 0 720 400">
  <defs><clipPath id="rf-smith-clip"><circle cx="360" cy="200" r="170"/></clipPath></defs>
  <g fill="none" stroke="#8a8a8a" stroke-width="1">
    <circle cx="360" cy="200" r="170" stroke-width="1.6"/>
    <circle cx="416.7" cy="200" r="113.3"/>
    <circle cx="445" cy="200" r="85"/>
    <circle cx="473.3" cy="200" r="56.7"/>
    <line x1="190" y1="200" x2="530" y2="200"/>
    <g clip-path="url(#rf-smith-clip)" stroke-dasharray="4 3">
      <circle cx="530" cy="-140" r="340"/><circle cx="530" cy="540" r="340"/>
      <circle cx="530" cy="30" r="170"/><circle cx="530" cy="370" r="170"/>
      <circle cx="530" cy="115" r="85"/><circle cx="530" cy="285" r="85"/>
    </g>
  </g>
  <path d="M 303.3 200 A 113.3 113.3 0 0 1 326 132" fill="none" stroke="#76b900" stroke-width="3"/>
  <path d="M 326 132 A 85 85 0 0 1 360 200" fill="none" stroke="#9b7bff" stroke-width="3"/>
  <circle cx="303.3" cy="200" r="5" fill="#f5a524"/>
  <circle cx="326" cy="132" r="4" fill="#76b900"/>
  <circle cx="360" cy="200" r="5" fill="#2fd5b4"/>
  <text x="296" y="218" font-size="12" text-anchor="end">25 Ω load</text>
  <text x="268" y="128" font-size="12" text-anchor="end">series L</text>
  <text x="372" y="160" font-size="12">shunt C</text>
  <text x="366" y="218" font-size="12">match</text>
  <text x="182" y="204" font-size="12" text-anchor="end">short</text>
  <text x="538" y="204" font-size="12">open</text>
  <text x="252" y="58" class="m" font-size="11" text-anchor="end">x = +0.5</text>
  <text x="360" y="22" class="m" font-size="11" text-anchor="middle">x = +1</text>
  <text x="468" y="58" class="m" font-size="11">x = +2</text>
  <text x="252" y="350" class="m" font-size="11" text-anchor="end">x = −0.5</text>
  <text x="360" y="388" class="m" font-size="11" text-anchor="middle">x = −1</text>
  <text x="468" y="350" class="m" font-size="11">x = −2</text>
  <text x="545" y="120" class="m" font-size="11">solid circles: r = 0, 0.5, 1, 2</text>
  <text x="545" y="136" class="m" font-size="11">dashed arcs: constant x</text>
</svg>
<figcaption>Smith chart with a few resistance circles and reactance arcs. The coloured path matches a 25 Ω load to 50 Ω: a series inductor moves the point along the r = 0.5 circle, then a shunt capacitor moves the point along the g = 1 admittance circle to the centre.</figcaption>
</figure>

<h3>Moving around the chart</h3>
<ul>
<li><b>Adding series reactance</b> changes \(x\) at fixed \(r\): the point slides along a constant-resistance circle, clockwise (upward) for an inductor, anticlockwise for a capacitor.</li>
<li><b>Adding shunt susceptance</b> changes the normalized admittance \(y = 1/z = g + jb\) at fixed \(g\). Since \(y = (1-\Gamma)/(1+\Gamma)\), the admittance grid is the impedance grid rotated by 180°. A shunt capacitor slides the point clockwise along a constant-conductance circle.</li>
<li><b>Adding line length</b> rotates the point clockwise about the centre by \(2\beta\ell\): a quarter wave is half a turn, which is the impedance inversion of the quarter-wave line in geometric form.</li>
<li><b>Loss</b> spirals the point toward the centre, which is why a long lossy cable always looks well matched from the far end: the reflection is attenuated twice on the round trip.</li>
</ul>
<p>Modern design is done with simulators, but the chart remains the standard way to display \(S_{11}\) from a network analyzer, because the geometry shows at a glance whether a load is too capacitive, too resistive, or simply too far away in phase.</p>

<h2>Lumped L-network matching</h2>
<p>Two reactive elements, one in series and one in shunt, can match any resistance to any other at a single frequency. Take a resistive load \(R_L\) smaller than the source resistance \(R_s\). Put a reactance \(X\) in series with the load, then a shunt element across the combination at the source side.</p>
<p>A series combination \(R_L + jX\) is equivalent, at one frequency, to a parallel combination \(R_p \parallel jX_p\). Matching the real parts of the admittance:</p>
$$\frac{1}{R_L + jX} = \frac{R_L - jX}{R_L^2 + X^2} \quad\Longrightarrow\quad R_p = \frac{R_L^2 + X^2}{R_L} = R_L(1 + Q^2),\qquad Q = \frac{|X|}{R_L} .$$
<p>Choose \(Q\) so that \(R_p = R_s\), then cancel the parallel reactance \(X_p = X(1 + 1/Q^2)\) with a shunt element of the opposite sign:</p>
$$Q = \sqrt{\frac{R_s}{R_L} - 1}, \qquad |X_\text{series}| = Q R_L, \qquad |X_\text{shunt}| = \frac{R_s}{Q} .$$
<p>When \(R_L > R_s\) the roles reverse: the shunt element goes across the load and the series element on the source side, with \(Q = \sqrt{R_L/R_s - 1}\). A complex load is handled by absorbing the load's own reactance into the adjacent element: the series element supplies whatever reactance is still needed to reach the target \(\pm QR_L\). Each topology has two solutions (series inductor with shunt capacitor, a low-pass form, or series capacitor with shunt inductor, a high-pass form). The low-pass form also absorbs package parasitics naturally and is preferred when DC must pass.</p>
<p>The quantity \(Q\) is the ratio of reactive to resistive power in the network, and the loaded Q of the match is about \(Q/2\) when source and load are both resistive. The fractional bandwidth over which the match stays good is therefore roughly \(2/Q\) for small reflection targets. A small resistance ratio gives a broad match; a large ratio forces a high Q and a narrow match. Where more bandwidth is needed, two or more L-sections in cascade step the impedance through intermediate values, each with a lower Q.</p>

<details class="worked" open><summary>Worked problem: matching 25 Ω to 50 Ω at 10 GHz</summary>
<p>The ratio is 2, so \(Q = \sqrt{50/25 - 1} = 1\). Series reactance \(QR_L = 25\) Ω; shunt reactance \(R_s/Q = 50\) Ω. In the low-pass form, at \(\omega = 2\pi\times10^{10}\) rad/s:</p>
$$L = \frac{25}{\omega} = 0.40\ \text{nH}, \qquad C = \frac{1}{50\,\omega} = 0.32\ \text{pF}.$$
<p>Check: \(25 + j25\) has admittance \((25 - j25)/1250 = 0.02 - j0.02\) S; the capacitor adds \(+j0.02\) S, leaving 0.02 S, which is 50 Ω. On the Smith chart, the series inductor carries \(z = 0.5\) up the \(r = 0.5\) circle to \(0.5 + j0.5\), which lies on the \(g = 1\) circle, and the shunt capacitor carries the point down that circle to the centre. With Q = 1 the match is broad: the return loss stays above 10 dB from about 2.4 to 14 GHz, but a tighter 15 dB target holds only from about 7 to 12 GHz, as the lab below shows. Higher Q, from a larger impedance ratio, narrows both. A 0.4 nH inductor at 10 GHz is about a millimetre of narrow trace or a short bond wire, so at these frequencies "lumped" elements are often small pieces of transmission line.</p>
</details>

<div class="lab-slot" data-lab="rf-lmatch"></div>

<h2>Quarter-wave transformers</h2>
<p>The impedance inversion of a quarter-wave line gives a distributed matching element. A section of impedance \(Z_1\) and length \(\lambda/4\) between \(Z_0\) and a resistive load \(R_L\) presents \(Z_1^2/R_L\), which equals \(Z_0\) when</p>
$$Z_1 = \sqrt{Z_0 R_L} .$$
<p>Away from the design frequency the section is no longer a quarter wave and the match degrades. For a reflection tolerance \(\Gamma_m\), the fractional bandwidth of a single section is</p>
$$\frac{\Delta f}{f_0} = 2 - \frac{4}{\pi}\arccos\!\left[\frac{\Gamma_m}{\sqrt{1 - \Gamma_m^2}}\,\frac{2\sqrt{Z_0 R_L}}{|R_L - Z_0|}\right] .$$
<p>Bandwidth shrinks as the impedance ratio grows. Several sections in cascade, with impedances stepped binomially or with a Chebyshev ripple, widen the band at the cost of length; the limit of many sections is a smooth taper. On photonic chips and packages, tapered coplanar lines play this role between a 50 Ω probe pad and a lower-impedance modulator electrode.</p>

<details class="worked"><summary>Worked problem: a quarter-wave section for a 25 Ω electrode</summary>
<p>Match a 25 Ω resistive electrode to 50 Ω at 25 GHz on a substrate with effective index \(\sqrt{\varepsilon_\text{eff}} = 1.87\). Find the section impedance, length and the band with \(|\Gamma| < 0.1\).</p>
<p>\(Z_1 = \sqrt{50\times25} = 35.4\) Ω. Length \(\lambda/4 = c/(4f\sqrt{\varepsilon_\text{eff}}) = 3\times10^8/(4\times25\times10^9\times1.87) = 1.6\) mm. For the bandwidth, the bracket is \(\frac{0.1}{0.995}\times\frac{70.7}{25} = 0.284\); \(\arccos(0.284) = 1.282\) rad; \(\Delta f/f_0 = 2 - 1.633 = 0.37\). The match holds to 20 dB return loss from about 20.4 to 29.6 GHz. For a broadband data signal that spans DC to 50 GHz, a single quarter-wave section is not enough, which is why travelling-wave modulators are designed to have an electrode impedance close to the driver's in the first place.</p>
</details>

<h2>How broadband can a match be</h2>
<p>A lossless network can move a reflection around the Smith chart but cannot remove the reactive energy stored in the load. Bode (1945) and Fano (1950) turned that statement into an integral constraint. For a load consisting of a resistance \(R\) in parallel with a capacitance \(C\), any lossless matching network satisfies</p>
$$\int_0^\infty \ln\frac{1}{|\Gamma(\omega)|}\,d\omega \le \frac{\pi}{RC} .$$
<p>The integrand is the return loss in nepers. If the best possible match is a constant \(|\Gamma|\) over a band \(\Delta\omega\) and total reflection elsewhere, the bound becomes</p>
$$\Delta f\,\ln\frac{1}{|\Gamma|} \le \frac{1}{2RC} .$$
<p>Better match and wider bandwidth trade against each other, and the exchange rate is set by the load's RC product. Perfect match (\(\Gamma = 0\)) over any finite band is impossible. Over-matching at the centre of the band wastes the budget; a good broadband design spreads the allowed reflection evenly. Analogous bounds exist for series RL, series RC and parallel RL loads. The bound explains the narrowing in the lab when a reactive load is added: the load's stored energy fixes the available area under the return-loss curve.</p>

<details class="worked"><summary>Worked problem: Bode-Fano limit for a photodiode</summary>
<p>A photodiode has \(C = 100\) fF and is loaded by 50 Ω. What bandwidth can any lossless matching network achieve with \(|\Gamma| \le 0.1\)? With \(|\Gamma| \le 0.316\)?</p>
<p>\(1/(2RC) = 1/(2\times50\times10^{-13}) = 1.0\times10^{11}\) Hz. For \(|\Gamma| = 0.1\), \(\ln 10 = 2.30\), so \(\Delta f \le 43\) GHz. For \(|\Gamma| = 0.316\) (10 dB return loss), \(\ln 3.16 = 1.15\), so \(\Delta f \le 87\) GHz. Halving the capacitance doubles both numbers. The simple RC corner of the same diode into 50 Ω is \(1/(2\pi RC) = 32\) GHz, so a matching network (often realized as series and shunt peaking inductors) can in principle more than double the usable bandwidth, but the limit is hard: no circuit beats the bound, and practical networks achieve a fraction of the bound.</p>
</details>

<h2>Matching photodiodes and modulator electrodes</h2>
<h3>Photodiodes</h3>
<p>In a digital receiver the photodiode sits within a millimetre of a transimpedance amplifier (Photodetectors and fibre coupling chapter), the connection is shorter than \(\lambda/10\), and the question is bandwidth, not reflection. Matching becomes a real problem when the photodiode must drive a 50 Ω line, as in analog photonic links, test receivers and antenna remoting. Two approaches are common. A 50 Ω resistor in parallel with the diode gives a broadband match looking back from the line, but half the photocurrent flows into the resistor and the delivered RF power drops by 6 dB. A reactive network (series inductance from bond wires or traces, sometimes a resonant circuit for a narrowband application) delivers all the current to the load over a limited band, within the Bode-Fano bound. High-power photodiodes for microwave photonics, such as uni-travelling-carrier designs, are built to handle tens of milliamps without saturating, and are usually integrated with a matched 50 Ω output.</p>
<h3>Lumped modulators</h3>
<p>Ring modulators and electro-absorption modulators are small (tens of micrometres) and present a capacitance of 10–50 fF. They are driven as lumped loads directly from a CMOS driver on the same package with no 50 Ω line in between and no termination, so the drive energy is the capacitor's \(CV^2\) per transition rather than continuous dissipation in a resistor. Matching in the 50 Ω sense does not apply; the design target is to keep the interconnect short.</p>
<h3>Termination of travelling-wave electrodes</h3>
<p>A Mach-Zehnder modulator millimetres long cannot be driven as a lumped capacitor at 50 GHz (Optical modulators chapter). The electrode is a transmission line, and the light co-propagates with the RF wave. The RF voltage seen by a photon that enters with the wave decays and slips in phase along the electrode, so the modulation from a forward wave is proportional to</p>
$$\frac{1}{L}\int_0^L e^{-(\alpha_m + j\Delta\beta)z}\,dz = \frac{1 - e^{-(\alpha_m + j\Delta\beta)L}}{(\alpha_m + j\Delta\beta)L}, \qquad \Delta\beta = \frac{2\pi f}{c}\,(n_m - n_o),$$
<p>with \(\alpha_m\) the microwave field attenuation and \(n_m, n_o\) the microwave and optical group indices. Three design rules follow. The electrode impedance should match the driver (usually 50 Ω or a differential 100 Ω), or the driver's output wave partly reflects at the input. The microwave and optical velocities should match, so that \(\Delta\beta \approx 0\). And the far end must be terminated in a resistor equal to the electrode impedance. An unterminated or mismatched end reflects a backward wave. For the backward wave the phase mismatch uses \(n_m + n_o\) instead of \(n_m - n_o\), so at high frequency the backward wave averages to almost no modulation, but at low frequency the backward wave adds in phase with the forward wave. The result is a response that is peaked at low frequency and droops at high frequency, together with ripple in \(S_{11}\) from the standing wave. The termination is usually integrated on chip or in the package as a thin-film resistor.</p>
<p>The cost of termination is continuous power. Every volt of drive that travels down the electrode is dissipated in the termination resistor, and drive power is a large share of a travelling-wave transmitter's budget.</p>

<details class="worked"><summary>Worked problem: driving a 35 Ω electrode</summary>
<p>A silicon travelling-wave MZM electrode has \(Z_{TW} = 35\) Ω and is terminated in 35 Ω. A driver with 50 Ω output impedance launches a signal of ±1 V amplitude (2 V peak to peak). Find the input reflection, the mismatch loss and the termination dissipation.</p>
<p>\(\Gamma = (35 - 50)/(35 + 50) = -0.176\), so 3.1% of the power reflects back toward the driver (return loss 15 dB) and the mismatch loss is \(-10\log_{10}(0.969) = 0.14\) dB. The reflection is small for power delivery but appears as a 0.18 amplitude echo if the driver end is also imperfectly matched. A random binary signal of ±1 V has a mean-square voltage of 1 V², so the termination dissipates about \(1/35 = 29\) mW. A ring modulator of 30 fF switched at 100 Gb/s with the same swing dissipates roughly \(\tfrac14 CV_{pp}^2\) per bit, \(0.25\times30\ \text{fF}\times4\ \text{V}^2 = 30\) fJ, or 3 mW. The factor of ten is one reason co-packaged optics designs favour resonant and lumped modulators, and one reason low-Vπ travelling-wave materials such as thin-film lithium niobate are attractive: halving the required swing quarters the termination power.</p>
</details>

<div class="box num"><b>Numbers to remember</b>VSWR 2 ↔ |Γ| = 1/3 ↔ 9.5 dB return loss ↔ 0.5 dB mismatch loss. L-network: Q = √(R_high/R_low − 1), fractional bandwidth about 2/Q. Quarter-wave section: Z₁ = √(Z₀R_L). Bode-Fano for parallel RC: Δf·ln(1/|Γ|) ≤ 1/(2RC). A 50 Ω termination at 1 V rms dissipates 20 mW.</div>

<div class="box key"><b>Key idea</b>A conjugate match maximizes delivered power and a Z₀ match eliminates reflections; lossless networks of inductors, capacitors and line sections can transform any load to 50 Ω at one frequency. The bandwidth of the match is limited by the impedance ratio and, fundamentally, by the load's stored reactive energy through the Bode-Fano bound, which is why capacitance at a photodiode or modulator is the scarce quantity in every broadband design.</div>
`,
  quiz: [
    { q: "A line shows VSWR = 2. The magnitude of the reflection coefficient is...", o: ["0.5", "1/3", "0.25", "2"], a: 1, why: "|Γ| = (VSWR − 1)/(VSWR + 1) = 1/3, about 9.5 dB return loss." },
    { q: "A single quarter-wave section matches 12.5 Ω to 50 Ω. The section's characteristic impedance should be...", o: ["31.25 Ω", "25 Ω", "37.5 Ω", "62.5 Ω"], a: 1, why: "Z₁ = √(Z₀R_L) = √(50 × 12.5) = 25 Ω." },
    { q: "An L-network matches a 10 Ω resistive load to 50 Ω. The network Q is...", o: ["1", "2", "4", "5"], a: 1, why: "Q = √(50/10 − 1) = √4 = 2; series reactance QR_L = 20 Ω, shunt reactance R_s/Q = 25 Ω." },
    { q: "On a Smith chart, a short circuit seen through a lossless λ/4 line moves to...", o: ["The centre (matched)", "The open-circuit point", "The same point", "The x = +1 arc"], a: 1, why: "A quarter wave rotates Γ by 2βℓ = π: Γ = −1 becomes +1, so the short looks like an open (Z_in = Z₀²/Z_L)." },
    { q: "By the Bode-Fano limit, doubling a photodiode's capacitance (same load R and same target |Γ|) changes the maximum matched bandwidth by...", o: ["×2", "×√2", "×1/2", "No change: a better network compensates"], a: 2, why: "Δf·ln(1/|Γ|) ≤ 1/(2RC): the bound is inversely proportional to C, and no lossless network can beat the bound." },
  ],
});

MODULES.push({
  id: "rf-photonics",
  group: "Electromagnetics and RF",
  title: "Microwave photonics",
  minutes: 50,
  summary: "Optical fibre carries microwave signals over kilometres with almost no loss and no dependence on frequency, provided the signal survives conversion onto light and back. This chapter derives the gain, noise figure and dynamic range of an analog photonic link from the modulator's Vπ and the photocurrent, then surveys the systems built on such links: radio-over-fibre, photonic microwave generation, true-time-delay beamforming and photonic sampling.",
  objectives: [
    "Derive the small-signal gain of an externally modulated analog link and show that the gain scales as (π I_D R/Vπ)²",
    "Compute a link's noise figure from thermal, shot and RIN contributions, and identify which term dominates",
    "Estimate the third-order intercept and spurious-free dynamic range of a Mach-Zehnder link",
    "Calculate heterodyne beat frequencies, true-time-delay lengths for beam steering, and jitter-limited ADC resolution",
    "Explain why low-Vπ modulators such as thin-film lithium niobate change the performance of analog photonic links",
  ],
  body: String.raw`
<h2>Moving a microwave signal</h2>
<p>A radar antenna on a ship's mast, a cellular radio head on a rooftop, or a radio telescope dish all receive microwave signals that must travel tens of metres to kilometres to the electronics that process them. Coaxial cable is the conventional answer, and coax loss grows with frequency: a good flexible cable loses on the order of 1 dB per metre at 18 GHz and several dB per metre at 40 GHz, weighs hundreds of grams per metre, and picks up interference. Single-mode fibre loses 0.2 dB per kilometre, the loss is flat across any microwave frequency (a 40 GHz signal occupies 0.3 pm of optical bandwidth at 1550 nm), weighs a few grams per metre, and is immune to electromagnetic interference. The price is two conversions: microwave to optical at one end, optical to microwave at the other. Whether the price is worth paying depends on what those conversions do to the signal's gain, noise and linearity, and those three numbers are the subject of the first half of this chapter.</p>
<p>Unlike the digital links of the Fibre optics and link budgets chapter, an <b>analog photonic link</b> must reproduce the waveform itself, not just decide between symbols. A radar return 90 dB weaker than a nearby transmitter must survive alongside the strong signal. Noise and distortion therefore matter at levels digital links never see.</p>

<figure>
<svg viewBox="0 0 720 170">
  <rect x="20" y="95" width="80" height="44" rx="5" fill="#f5a524" opacity="0.25" stroke="#f5a524"/>
  <text x="60" y="122" text-anchor="middle" font-size="12">CW laser</text>
  <line x1="100" y1="117" x2="170" y2="117" stroke="#76b900" stroke-width="3"/>
  <rect x="170" y="95" width="110" height="44" rx="5" fill="#9b7bff" opacity="0.25" stroke="#9b7bff"/>
  <text x="225" y="122" text-anchor="middle" font-size="12">MZM (Vπ)</text>
  <line x1="225" y1="40" x2="225" y2="95" stroke="#8a8a8a" stroke-width="2"/><polygon points="219,83 225,95 231,83" fill="#8a8a8a"/>
  <text x="225" y="30" text-anchor="middle" font-size="12">RF in (R_S = 50 Ω)</text>
  <line x1="280" y1="117" x2="460" y2="117" stroke="#76b900" stroke-width="3"/>
  <ellipse cx="370" cy="117" rx="34" ry="16" fill="none" stroke="#76b900" stroke-width="2"/>
  <ellipse cx="370" cy="117" rx="26" ry="10" fill="none" stroke="#76b900" stroke-width="1.5"/>
  <text x="370" y="157" text-anchor="middle" class="m" font-size="12">fibre, 0.2 dB/km</text>
  <rect x="460" y="95" width="110" height="44" rx="5" fill="#2fd5b4" opacity="0.25" stroke="#2fd5b4"/>
  <text x="515" y="122" text-anchor="middle" font-size="12">photodiode</text>
  <line x1="570" y1="117" x2="640" y2="117" stroke="#8a8a8a" stroke-width="2"/><polygon points="628,111 640,117 628,123" fill="#8a8a8a"/>
  <text x="650" y="121" font-size="12">RF out</text>
  <text x="650" y="137" class="m" font-size="11">(R_load)</text>
  <text x="515" y="80" text-anchor="middle" class="m" font-size="12">I_D = ℛ·P_avg</text>
</svg>
<figcaption>An externally modulated analog photonic link. The laser runs continuously; the Mach-Zehnder modulator, biased at quadrature, imprints the RF voltage on the optical intensity; the photodiode turns intensity back into current.</figcaption>
</figure>

<h2>Link gain</h2>
<p>Two ways exist to put the RF signal on the light. <b>Direct modulation</b> varies a laser's drive current; the link is simple and cheap, and the gain is set by the laser's slope efficiency (W/A) and the photodiode's responsivity, typically giving −20 to −30 dB of link gain, with the laser's chirp and relaxation-oscillation dynamics limiting the frequency range. <b>External modulation</b> keeps the laser continuous and uses a Mach-Zehnder modulator (Optical modulators chapter). External modulation is the high-performance choice, and the gain follows from first principles.</p>
<p>A Mach-Zehnder modulator biased at quadrature transmits optical power that varies with applied voltage \(v\) as</p>
$$P(t) = P_\text{avg}\left[1 + \sin\!\left(\frac{\pi v(t)}{V_\pi}\right)\right] \approx P_\text{avg}\left(1 + \frac{\pi v(t)}{V_\pi}\right),$$
<p>where \(P_\text{avg}\) is the average optical power reaching the photodiode (laser power times all optical losses, including the modulator's 3 dB quadrature bias) and \(V_\pi\) is the RF half-wave voltage at the signal frequency. The photodiode, with responsivity \(\mathcal{R}\), produces a DC current \(I_D = \mathcal{R}P_\text{avg}\) and a signal current of amplitude</p>
$$i_s = I_D\,\frac{\pi V_m}{V_\pi},$$
<p>for an RF voltage of amplitude \(V_m\) across the modulator. The modulator presents a matched input resistance \(R_S\) (the terminated electrode), so the RF input power is \(P_\text{in} = V_m^2/(2R_S)\). If the photodiode drives a load \(R_\text{load}\) directly, the output power is \(P_\text{out} = \tfrac12 i_s^2 R_\text{load}\). The link gain is the ratio:</p>
$$g = \frac{P_\text{out}}{P_\text{in}} = \left(\frac{\pi I_D}{V_\pi}\right)^2 R_S R_\text{load} = \left(\frac{\pi\,\mathcal{R}\,P_\text{avg}\,R}{V_\pi}\right)^2 \quad (R_S = R_\text{load} = R).$$
<p>If a 50 Ω resistor is placed across the photodiode for a broadband output match, half the signal current flows into that resistor and the gain is a factor of 4 (6 dB) lower. Three features of the result shape the whole field:</p>
<ul>
<li>Gain scales as the square of photocurrent: each decibel of optical power buys two decibels of RF gain.</li>
<li>Gain scales as \(1/V_\pi^2\): halving \(V_\pi\) is worth 6 dB.</li>
<li>Nothing forbids gain above unity. A link with \(\pi I_D R/V_\pi > 1\) amplifies without any electronic amplifier; the energy comes from the laser.</li>
</ul>

<details class="worked" open><summary>Worked problem: gain of a lithium niobate link</summary>
<p>A link uses a 1550 nm laser, an MZM with \(V_\pi = 5\) V at the signal frequency, a photodiode with \(\mathcal{R} = 0.8\) A/W, and 50 Ω at both ends. The average optical power at the photodiode is 12.5 mW. Find the link gain. How much optical power gives 0 dB? What if the modulator is replaced by one with \(V_\pi = 1\) V?</p>
<p>\(I_D = 0.8 \times 12.5 = 10\) mA. Then \(\pi I_D R/V_\pi = \pi(0.010)(50)/5 = 0.314\), so \(g = 0.099\), or −10.1 dB. Unity gain needs \(I_D = V_\pi/(\pi R) = 31.8\) mA, or 40 mW of optical power at the photodiode, which requires a high-power photodiode and a laser of 100 mW or more after modulator and fibre losses. With \(V_\pi = 1\) V at 10 mA, \(\pi I_D R/V_\pi = 1.57\) and \(g = 2.47\), or +3.9 dB: a 14 dB improvement from \(V_\pi\) alone.</p>
</details>

<h2>Noise figure</h2>
<p>The <b>noise figure</b> of a two-port measures how much the two-port degrades signal-to-noise ratio, referenced to a matched input at \(T_0 = 290\) K, whose available noise power spectral density is \(kT_0 = 4.0\times10^{-21}\) W/Hz (−174 dBm/Hz):</p>
$$F = \frac{N_\text{out}}{g\,kT_0}, \qquad \mathrm{NF} = 10\log_{10}F .$$
<p>An analog link adds three noise sources at the output, each a power spectral density delivered to the load:</p>
<ul>
<li><b>Thermal noise</b> of the output-side resistance, about \(kT_0\).</li>
<li><b>Shot noise</b> of the photocurrent, current spectral density \(2qI_D\), delivering \(2qI_D R_\text{load}\).</li>
<li><b>Relative intensity noise</b> (RIN) of the laser, a fractional intensity fluctuation with spectral density RIN (in Hz⁻¹, quoted in dB/Hz), delivering \(\mathrm{RIN}\cdot I_D^2 R_\text{load}\).</li>
</ul>
<p>Adding the amplified input noise \(g kT_0\):</p>
$$F = 1 + \frac{1}{g} + \frac{2qI_D R_\text{load}}{g\,kT_0} + \frac{\mathrm{RIN}\,I_D^2 R_\text{load}}{g\,kT_0} .$$
<p>Substituting \(g = (\pi I_D R/V_\pi)^2\) shows how each term scales with photocurrent. The thermal term falls as \(1/I_D^2\), the shot term as \(1/I_D\), and the RIN term</p>
$$\frac{\mathrm{RIN}\,V_\pi^2}{\pi^2 R\,kT_0}$$
<p>is independent of optical power. At low optical power thermal noise dominates and the noise figure is poor; raising the power moves the link to shot-noise and then RIN limits, and in the RIN limit more light no longer helps. Only a quieter laser or a lower \(V_\pi\) lowers that floor. Electronic microwave amplifiers have noise figures of 1–5 dB; analog photonic links typically sit at 20–40 dB unless designed aggressively, which is why a low-noise amplifier usually precedes the modulator at the antenna, at the cost of compressing the dynamic range.</p>

<details class="worked"><summary>Worked problem: noise figure of the two links</summary>
<p>Use the links of the previous problem (\(I_D = 10\) mA, \(R = 50\) Ω) with a laser RIN of −160 dB/Hz.</p>
<p>Output noise terms: shot \(2(1.6\times10^{-19})(0.01)(50) = 1.6\times10^{-19}\) W/Hz (−158 dBm/Hz); RIN \(10^{-16}\times10^{-4}\times50 = 5.0\times10^{-19}\) W/Hz (−153 dBm/Hz). Both far exceed \(kT_0\), so the link is RIN-dominated.</p>
<p>For \(V_\pi = 5\) V, \(g kT_0 = 0.099\times4.0\times10^{-21} = 3.9\times10^{-22}\) W/Hz, and \(F = 1 + 10.1 + 6.6\times10^{-19}/3.9\times10^{-22} \approx 1700\): NF ≈ 32 dB. For \(V_\pi = 1\) V, \(g kT_0 = 9.9\times10^{-21}\) W/Hz, and \(F = 1 + 0.4 + 67 \approx 68\): NF ≈ 18 dB. The same laser and photodiode, with a modulator five times more efficient, cut the noise figure by 14 dB.</p>
</details>

<h2>Linearity and dynamic range</h2>
<p>The modulator's sinusoidal transfer function is the dominant nonlinearity of an externally modulated link. Expand \(\sin x \approx x - x^3/6\) with \(x = \phi(\cos\omega_1 t + \cos\omega_2 t)\) for two equal tones, \(\phi = \pi V_m/V_\pi\). The cubic term produces third-order intermodulation products at \(2\omega_1 - \omega_2\) and \(2\omega_2 - \omega_1\), close to the wanted tones and impossible to filter. Their amplitude is \(\phi^3/8\) against a fundamental of \(\phi\). Quadrature bias cancels the even orders. The <b>third-order intercept</b> is the extrapolated input level at which the intermodulation would equal the fundamental, \(\phi^3/8 = \phi\), so \(\phi_\text{IP3} = \sqrt8\) and</p>
$$P_\text{IIP3} = \frac{V_\text{IP3}^2}{2R_S} = \frac{4V_\pi^2}{\pi^2 R_S}, \qquad P_\text{OIP3} = g\,P_\text{IIP3} = 4 I_D^2 R_\text{load} .$$
<p>The input intercept depends only on \(V_\pi\) (a low-\(V_\pi\) modulator distorts at lower input power), while the output intercept depends only on photocurrent. The <b>spurious-free dynamic range</b> (SFDR) is the range of input powers over which the fundamental is above the noise floor while the intermodulation products stay below the floor. Because the products grow three times faster than the fundamental in decibels,</p>
$$\mathrm{SFDR}_3 = \tfrac23\left(P_\text{OIP3} - N_\text{out}\right),$$
<p>with \(P_\text{OIP3}\) in dBm and the output noise density \(N_\text{out}\) in dBm/Hz, giving units of dB·Hz<sup>2/3</sup>. In a 1 MHz bandwidth, subtract \(\tfrac23\times60 = 40\) dB.</p>

<details class="worked"><summary>Worked problem: SFDR of the 5 V link</summary>
<p>With \(I_D = 10\) mA and \(R_\text{load} = 50\) Ω, \(P_\text{OIP3} = 4(0.01)^2(50) = 20\) mW = +13 dBm. The output noise from the previous problem is \(gkT_0F = 3.9\times10^{-22}\times1700 = 6.6\times10^{-19}\) W/Hz, or −152 dBm/Hz. So \(\mathrm{SFDR}_3 = \tfrac23(13 + 152) = 110\) dB·Hz<sup>2/3</sup>, or about 70 dB in a 1 MHz bandwidth. Raising the photocurrent improves the output intercept as \(I_D^2\), but in the RIN-limited regime the noise also grows as \(I_D^2\), so SFDR saturates. Reported links with linearization (dual-parallel modulators, predistortion, or balanced detection to cancel RIN) reach 120–130 dB·Hz<sup>2/3</sup>, comparable to the best microwave receivers.</p>
</details>

<div class="lab-slot" data-lab="rf-link"></div>

<h2>Radio-over-fibre and 5G fronthaul</h2>
<p>A cellular base station is split into a radio unit at the antenna and baseband processing in a central office, connected by <b>fronthaul</b> fibre. The traditional interface, CPRI, digitizes the radio waveform and sends the samples as a constant-rate bit stream; a single 20 MHz LTE carrier on one antenna occupies about 1.2 Gb/s. The rate scales with bandwidth times antenna count, so a 100 MHz 5G carrier on a 64-antenna massive-MIMO array would need of order hundreds of Gb/s per site. The industry's answer has been to move part of the processing into the radio unit (functional splits, carried over packet-based eCPRI) so that fronthaul carries less redundant data.</p>
<p><b>Analog radio-over-fibre</b> takes the opposite approach: transmit the radio waveform itself (at the carrier or at an intermediate frequency) over an analog link, so the radio head needs no high-speed converters or DSP. One wavelength or subcarrier can carry many antennas' signals, and remote heads become simpler, cheaper and lower power. The cost is the analog link's noise and distortion, which degrade the error-vector magnitude of the radio signal; 5G modulation formats such as 256-QAM need EVM of a few percent. Analog and intermediate-frequency-over-fibre schemes are attractive for millimetre-wave small cells and distributed antenna systems, while digital fronthaul remains dominant in mainstream deployments as of the mid-2020s.</p>

<h2>Optical generation of microwaves</h2>
<h3>Heterodyning two lasers</h3>
<p>Two lasers at optical frequencies \(\nu_1\) and \(\nu_2\) illuminating one photodiode produce a photocurrent with a component at the difference frequency, because the detector responds to \(|E_1 + E_2|^2\), which contains the cross term \(2E_1E_2\cos[2\pi(\nu_1 - \nu_2)t]\). Tuning one laser by a fraction of a nanometre sweeps the beat from DC to hundreds of gigahertz, limited only by the photodiode's bandwidth. Photonic generation of millimetre-wave and terahertz carriers relies on this. The catch is phase noise: for free-running lasers the beat inherits the sum of their linewidths (for Lorentzian lineshapes), so two 100 kHz lasers give a 200 kHz-wide microwave tone, far worse than an electronic synthesizer. Practical systems lock the two optical lines together: an optical phase-locked loop, injection locking to two lines of an optical frequency comb, or a dual-wavelength laser sharing one cavity so that common noise cancels.</p>
<h3>Optoelectronic oscillators</h3>
<p>The <b>optoelectronic oscillator</b> closes an analog photonic link on itself: the photodiode's output is filtered, amplified, and fed back to the modulator. The loop oscillates at a frequency selected by the RF filter, among modes spaced by \(1/\tau\), where \(\tau\) is the loop delay. Because a kilometre-scale fibre delay acts as an energy store with very little loss, the oscillator behaves as a resonator with an effective quality factor of order \(2\pi f\tau\): at 10 GHz with a 10 µs delay (2 km of fibre), that is about \(6\times10^5\), far beyond any room-temperature electronic resonator. Reported phase noise at 10 GHz reaches roughly −140 dBc/Hz or better at 10 kHz offset, competitive with the best quartz-referenced and sapphire sources. The long delay also creates closely spaced competing modes (100 kHz apart for 10 µs), which must be suppressed with narrow filters or multi-loop designs.</p>

<details class="worked"><summary>Worked problem: wavelength spacing for a 60 GHz carrier</summary>
<p>Near 1550 nm, what wavelength spacing between two lasers produces a 60 GHz beat? The frequency difference relates to wavelength difference by \(\Delta\nu = c\,\Delta\lambda/\lambda^2\), so \(\Delta\lambda = \Delta\nu\,\lambda^2/c = (60\times10^9)(1.55\times10^{-6})^2/(3\times10^8) = 0.48\) nm. A laser with a thermal tuning coefficient of 0.1 nm/K must hold the spacing to 1 MHz, which is \(8\times10^{-6}\) nm or 80 µK of relative temperature: free-running heterodyne carriers drift, and locking is not optional for a radio standard.</p>
</details>

<h2>True-time-delay beamforming</h2>
<p>A phased-array antenna steers a beam by delaying the signal to each element so that the wavefronts add in the chosen direction. For elements spaced by \(d\) and a steering angle \(\theta\) from broadside, neighbouring elements need a delay difference</p>
$$\Delta\tau = \frac{d\sin\theta}{c} .$$
<p>Electronic arrays usually approximate the delay with a phase shift, \(\Delta\phi = 2\pi f_0\Delta\tau\), correct only at the centre frequency \(f_0\). At another frequency \(f\), the same phase steers the beam to \(\sin\theta(f) = (f_0/f)\sin\theta_0\): the beam direction wanders across the band, an effect called <b>beam squint</b>. For a wideband radar or a 5G array spanning several gigahertz, squint blurs the beam. A <b>true time delay</b> is correct at all frequencies. Fibre and on-chip waveguides provide delays with low loss, flat frequency response and immunity to interference: switched fibre lengths, a dispersive fibre addressed by a tunable laser (delay changing by \(D\,L\,\Delta\lambda\)), or cascaded ring-resonator and switched-waveguide delay lines on a photonic chip.</p>

<details class="worked"><summary>Worked problem: steering a 10 GHz array</summary>
<p>An array at 10 GHz has half-wavelength spacing \(d = 15\) mm and must steer to 45°. The per-element delay is \(\Delta\tau = 0.015\times0.707/(3\times10^8) = 35\) ps, which in fibre (group index 1.468) is \(35\times10^{-12}\times3\times10^8/1.468 = 7.2\) mm per element. With phase shifters instead, at the top of a band from 9.5 to 10.5 GHz the beam points to \(\arcsin(0.707/1.05) = 42.3°\), and at the bottom to \(\arcsin(0.707/0.95) = 48.1°\): nearly 6° of squint, larger than the 2° beamwidth of a 64-element array. True time delay removes the squint entirely.</p>
</details>

<h2>Photonic analog-to-digital conversion</h2>
<p>An analog-to-digital converter sampling a signal at frequency \(f\) with clock timing jitter \(\sigma_t\) cannot exceed a signal-to-noise ratio of</p>
$$\mathrm{SNR} = -20\log_{10}(2\pi f\sigma_t),$$
<p>because jitter turns the signal's slope into amplitude error. At \(f = 10\) GHz, 100 fs of jitter limits the SNR to 44 dB (about 7 effective bits); 10 fs allows 64 dB. Good electronic clocks reach tens of femtoseconds, while mode-locked lasers produce pulse trains with timing jitter in the femtosecond to attosecond range. <b>Photonic ADCs</b> use those pulses to sample the RF signal optically, through a modulator, then demultiplex the samples to slower electronic converters. The approach has demonstrated high resolution at high input frequencies in research systems; electronic converters with photonic clock distribution are the more likely commercial path.</p>

<h2>Why low-Vπ modulators matter</h2>
<p>Every figure of merit derived above improves as \(V_\pi\) falls: gain as \(1/V_\pi^2\), the RIN-limited noise figure as \(V_\pi^2\), and for a fixed photocurrent the system needs less optical power, fewer amplifiers and less heat at the antenna. Conventional bulk lithium niobate modulators have \(V_\pi\) of roughly 3–5 V at microwave frequencies. Silicon depletion modulators are compact but have \(V_\pi L\) of order 1–2 V·cm, carrier-dependent loss and a nonlinear, voltage-dependent phase response that adds distortion; they suit digital links better than high-dynamic-range analog ones. <b>Thin-film lithium niobate</b> confines the optical mode in a submicron ridge with the electrodes a few micrometres apart, so the Pockels effect acts on a much stronger field per volt. Reported devices reach \(V_\pi\) of about 1–2 V with electro-optic bandwidths beyond 100 GHz, and the linear Pockels response keeps the clean sinusoidal transfer function assumed in the intercept derivation. In the worked examples, the step from 5 V to 1 V was worth 14 dB of gain and noise figure, which is the difference between a link that needs an amplifier at each end and one that does not.</p>

<div class="box num"><b>Numbers to remember</b>Link gain g = (π I_D R/Vπ)²; unity gain at I_D = Vπ/(πR), 32 mA for Vπ = 5 V. kT₀ = −174 dBm/Hz. OIP3 = 4 I_D² R_load (+13 dBm at 10 mA). Δλ = 0.48 nm at 1550 nm gives a 60 GHz beat. TTD: Δτ = d sinθ/c. Jitter-limited SNR = −20 log₁₀(2πfσ_t).</div>

<div class="box key"><b>Key idea</b>An analog photonic link trades two conversions for nearly lossless, frequency-flat, interference-free transport. The link's gain grows as the square of photocurrent over Vπ, the noise figure bottoms out at a floor set by laser RIN and Vπ, and the dynamic range is bounded by the modulator's sinusoidal transfer function. Lower Vπ and quieter, more powerful lasers are therefore the levers that make microwave photonics competitive with electronics.</div>
`,
  quiz: [
    { q: "In an externally modulated analog link, the average optical power at the photodiode doubles. The RF link gain changes by...", o: ["+3 dB", "+6 dB", "+12 dB", "0 dB"], a: 1, why: "g ∝ I_D², and I_D doubles, so g rises by a factor 4: +6 dB." },
    { q: "Replacing a 4 V modulator with a 2 V modulator (same optical power) changes the link gain by...", o: ["+3 dB", "+6 dB", "−6 dB", "+12 dB"], a: 1, why: "g ∝ 1/Vπ²: halving Vπ multiplies g by 4, which is +6 dB." },
    { q: "Two lasers near 1550 nm are 0.8 nm apart. The photodiode beat frequency is about...", o: ["10 GHz", "50 GHz", "100 GHz", "800 GHz"], a: 2, why: "Δν = cΔλ/λ² = 3×10⁸ × 0.8×10⁻⁹ / (1.55×10⁻⁶)² ≈ 100 GHz." },
    { q: "Why do wideband phased arrays use true time delay rather than phase shifters?", o: ["Phase shifters are lossless", "A fixed phase shift steers different frequencies to different angles (beam squint)", "Time delays need no calibration", "Phase shifters cannot steer beyond 10°"], a: 1, why: "A phase shift equals the right delay only at f₀; at other frequencies sin θ scales as f₀/f, so the beam squints. A true delay is frequency independent." },
    { q: "A link is RIN-limited. Raising the laser power further (same RIN) changes the noise figure by about...", o: ["−3 dB per dB of optical power", "−2 dB per dB", "Essentially nothing: the RIN term is independent of optical power", "+2 dB per dB"], a: 2, why: "The RIN term of F equals RIN·Vπ²/(π²RkT₀), which does not depend on I_D. Only lower RIN or lower Vπ lowers the floor." },
  ],
});

GLOSSARY.push(
  ["S-parameters", "Scattering parameters: ratios of outgoing to incoming power waves at the ports of a network, each defined with the other ports terminated in the reference impedance."],
  ["Return loss", "−20 log₁₀|S11|: how far below the incident wave the reflected wave is, in dB. 20 dB means 1% of the power reflects."],
  ["Vector network analyzer", "An instrument that sweeps a sine wave across frequency and measures the amplitude and phase of incident, reflected and transmitted waves, giving calibrated S-parameters."],
  ["SOLT calibration", "Short-Open-Load-Thru: a VNA calibration that measures known standards to solve for the instrument's systematic error terms and move the reference plane to the device."],
  ["Touchstone file", "A plain-text file format (.s2p, .s4p, ...) for exchanging S-parameter data versus frequency between instruments and simulators."],
  ["Mixed-mode S-parameters", "S-parameters of a differential pair expressed in differential and common-mode waves (SDD, SCC, SCD, SDC); the cross terms measure mode conversion."],
  ["Time-domain reflectometry", "Measuring reflections of a fast step versus time to obtain an impedance profile along a line; distance equals v·t/2."],
  ["VSWR", "Voltage standing-wave ratio, (1 + |Γ|)/(1 − |Γ|): the ratio of maximum to minimum voltage on a mismatched line."],
  ["Smith chart", "The unit disc of the reflection-coefficient plane overlaid with circles of constant normalized resistance and reactance, used to visualize and design impedance matching."],
  ["Bode-Fano limit", "An integral bound on how well and how broadly a lossless network can match a reactive load; for a parallel RC load, ∫ln(1/|Γ|)dω ≤ π/(RC)."],
  ["Analog photonic link", "A link that carries an RF waveform on an optical carrier and recovers the waveform with a photodiode; characterized by gain, noise figure and dynamic range."],
  ["Spurious-free dynamic range", "The input-power range over which a signal is above the noise floor while third-order intermodulation products remain below the floor, in dB·Hz^(2/3)."],
  ["Optoelectronic oscillator", "A microwave oscillator whose feedback loop includes a modulator, a long optical fibre delay and a photodiode, giving very low phase noise."],
);
