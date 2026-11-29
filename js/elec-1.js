MODULES.push({
  id: "tline",
  group: "Foundations",
  title: "Transmission lines",
  minutes: 45,
  summary: "At tens of gigahertz, a circuit-board trace behaves as a transmission line. The trace's loss follows from a few material properties and grows with both frequency and length.",
  objectives: [
    "Decide when an interconnect must be treated as a transmission line",
    "Derive characteristic impedance, reflection coefficient, and the conductor and dielectric loss terms",
    "Compute insertion loss of a PCB channel at Nyquist from Dk, Df and length",
    "Explain via-stub resonances, crosstalk, and why switch makers moved to flyover cables",
  ],
  body: String.raw`
<h2>Requirements</h2>
<p>A 102.4 Tb/s switch ASIC has 512 lanes at 200 Gb/s. Each lane must carry a signal from the driving transistor to whatever converts the signal to light, with a bit error ratio low enough for forward error correction to clean up. In a pluggable design that path is 15–30 cm: through the package, along the main board, through a connector, and into the module. This module asks what physics governs that path, and how much signal survives the trip.</p>

<h2>Lumped and distributed circuits</h2>
<p>In circuit theory a wire is an ideal node: the voltage is the same everywhere along the wire. That holds only when the wire is short compared with the wavelength of the signal. A wave on a board travels at</p>
$$v = \frac{c}{\sqrt{\varepsilon_{r,\text{eff}}}},$$
<p>about half the speed of light for typical laminates (\(\varepsilon_r \approx 3.5\)). At 53 GHz, the Nyquist frequency of a 200 Gb/s PAM4 lane (next module), the wavelength on the board is \(\lambda = v/f \approx 3\) mm. A common rule is that anything longer than about \(\lambda/10\) must be treated as <b>distributed</b>: every trace longer than a third of a millimetre is a transmission line. The whole channel is hundreds of wavelengths long.</p>

<h2>The telegrapher's equations</h2>
<p>Model a short piece \(dz\) of line as series resistance \(R\,dz\) and inductance \(L\,dz\), with shunt conductance \(G\,dz\) and capacitance \(C\,dz\) to the return conductor (all per unit length). Kirchhoff's laws on that piece give, for sinusoidal signals at angular frequency \(\omega\),</p>
$$\frac{dV}{dz} = -(R + j\omega L)\,I, \qquad \frac{dI}{dz} = -(G + j\omega C)\,V .$$
<p>Combining them gives a wave equation whose solutions are waves \(e^{\mp\gamma z}\) travelling each way, with</p>
$$\gamma = \alpha + j\beta = \sqrt{(R+j\omega L)(G+j\omega C)}, \qquad Z_0 = \sqrt{\frac{R+j\omega L}{G+j\omega C}} .$$
<p>\(Z_0\) is the <b>characteristic impedance</b>: the ratio of voltage to current in a single travelling wave. \(\alpha\) is the attenuation (nepers per metre; 1 Np = 8.686 dB) and \(\beta\) the phase constant.</p>

<h3>The low-loss approximation</h3>
<p>For good board materials \(R \ll \omega L\) and \(G \ll \omega C\). Expanding to first order:</p>
$$Z_0 \approx \sqrt{\frac{L}{C}}, \qquad \alpha \approx \underbrace{\frac{R}{2Z_0}}_{\alpha_c\ \text{(conductor)}} + \underbrace{\frac{G Z_0}{2}}_{\alpha_d\ \text{(dielectric)}} .$$
<p>So loss has two independent causes, and each grows with frequency in a different way.</p>

<h2>Dielectric loss</h2>
<p>A real dielectric's polarization lags the field slightly, dissipating energy. The lag is captured by the <b>loss tangent</b> \(\tan\delta\) (called Df on datasheets, with Dk for \(\varepsilon_r\)), which sets \(G = \omega C \tan\delta\). Substituting into \(\alpha_d = G Z_0/2\) and using \(\sqrt{LC} = \sqrt{\varepsilon_r}/c\):</p>
$$\alpha_d = \frac{\pi f \tan\delta \sqrt{\varepsilon_r}}{c}\ \ [\text{Np/m}] \quad\Longrightarrow\quad \alpha_d\,[\text{dB/inch}] \approx 2.3\, f[\text{GHz}]\,\tan\delta\,\sqrt{\varepsilon_r}.$$
<p>This is the single most important formula for high-speed boards. Dielectric loss in dB is <b>linear in frequency</b> and linear in length.</p>
<table>
<tr><th>Material class</th><th class="r">Dk</th><th class="r">Df</th><th class="r">α_d at 26.6 GHz</th><th class="r">α_d at 53 GHz</th></tr>
<tr><td>Standard FR-4</td><td class="r">4.2</td><td class="r">0.020</td><td class="r">2.5 dB/in</td><td class="r">5.0 dB/in</td></tr>
<tr><td>Mid-loss (e.g. Megtron 6 class)</td><td class="r">3.6</td><td class="r">0.004</td><td class="r">0.47 dB/in</td><td class="r">0.93 dB/in</td></tr>
<tr><td>Ultra-low-loss (Megtron 7/8 class)</td><td class="r">3.3</td><td class="r">0.002</td><td class="r">0.22 dB/in</td><td class="r">0.45 dB/in</td></tr>
</table>
<p>A 10-inch FR-4 trace at 53 GHz loses 50 dB to the dielectric alone: a factor of 100,000 in power. High-speed switches are built on exotic, expensive laminates for this reason.</p>

<h2>Conductor loss and the skin effect</h2>
<p>At high frequency, current crowds into a thin layer at the conductor's surface. The <b>skin depth</b> is</p>
$$\delta_s = \sqrt{\frac{\rho}{\pi f \mu}} .$$
<p>For copper at 53 GHz, \(\delta_s \approx 0.28\) µm. The trace's resistance is set by that thin layer rather than the trace's full thickness, so \(R \propto 1/\delta_s \propto \sqrt{f}\), and conductor loss in dB grows as \(\sqrt{f}\). Worse, copper foil is deliberately roughened to stick to the laminate, with bumps of 0.1–2 µm. Once the skin depth is smaller than the roughness, current must follow every bump, and loss can nearly double. Very-low-profile copper exists to fight this.</p>
<p>Putting the two together, a trace's insertion loss is well described by</p>
$$\text{IL}(f) \approx \ell\,\left(a\sqrt{f} + b f\right),$$
<p>with \(a\) from conductor loss and \(b\) from dielectric loss. At tens of GHz on good material the two are comparable; the dielectric term wins as frequency climbs.</p>

<h2>Reflections</h2>
<p>A wave arriving at a load \(Z_L\) different from \(Z_0\) partly reflects, with voltage reflection coefficient</p>
$$\Gamma = \frac{Z_L - Z_0}{Z_L + Z_0} .$$
<p>A matched load (\(Z_L = Z_0\)) absorbs everything. Every change in geometry along the channel (a via, a connector, a package ball, a change of layer) is a small impedance discontinuity that reflects part of the signal. The reflection arrives back at the transmitter, partly reflects again, and reaches the receiver late, adding echoes to later symbols. Reflections show up as ripple in the insertion loss and as inter-symbol interference that no amount of gain fixes.</p>

<h3>Via stubs</h3>
<p>A via that changes layer near the top of a thick board leaves an unused length of barrel hanging below: a stub, open at the far end. An open-ended stub is a quarter-wave resonator, shorting out the signal at</p>
$$f_\text{res} = \frac{c}{4\,\ell_\text{stub}\sqrt{\varepsilon_r}} .$$
<p>A 1 mm stub in a Dk = 3.5 laminate resonates at about 40 GHz, inside the band of a 200G lane. Boards for these speeds are <b>back-drilled</b> to remove stubs, or use blind and buried vias.</p>

<h2>Differential signaling and crosstalk</h2>
<p>High-speed lanes use <b>differential pairs</b>: two traces carrying opposite signals, read as their difference (typically 85–100 Ω differential impedance). Noise that couples equally onto both (common mode) cancels, and the pair carries the return current within the pair, so a differential pair doesn't depend on a perfect ground. The price is two traces per lane.</p>
<p>Neighbouring pairs still couple through mutual capacitance and inductance. Coupling grows with frequency, so <b>crosstalk</b> worsens just as the signal gets weaker. At the far end of a long channel, the wanted signal may be 30 dB down while crosstalk from hundreds of neighbours is not, which caps how much the receiver can amplify.</p>

<h2>A worked channel</h2>
<details class="worked" open><summary>Worked problem: front-panel lane at 200 Gb/s</summary>
<p>A switch sends a 200G PAM4 lane (Nyquist 53 GHz) to a front-panel cage 8 inches away on ultra-low-loss laminate. Estimate the insertion loss.</p>
<ul>
<li>Board dielectric: \(2.3 \times 53 \times 0.002 \times \sqrt{3.3} \approx 0.45\) dB/in.</li>
<li>Board conductor (with roughness): about 0.5 dB/in at 53 GHz.</li>
<li>Trace: \(8 \times 0.95 \approx 7.6\) dB.</li>
<li>ASIC package substrate: about 3–4 dB. Vias and breakout: about 1 dB. Cage connector: about 1–2 dB. Module's own board to the module chip: about 1–2 dB.</li>
</ul>
<p>Total: roughly 15–17 dB from ASIC bump to module chip, before any reflection ripple or crosstalk. Achievable with a strong SerDes, but each extra inch or connector pushes the channel toward the limit. Many 51.2T and 102.4T switches route these lanes off the board altogether through <b>flyover cables</b> (twinax pairs from near the ASIC to the cages), which lose several times less per inch than any PCB. CPO's answer is more radical: make the channel a few millimetres long, so this whole budget shrinks to a couple of dB.</p>
</details>
<div class="lab-slot" data-lab="channel"></div>

<div class="box key"><b>Key idea</b>At tens of GHz every trace is a transmission line whose loss in dB grows linearly with frequency (dielectric) and with the square root of frequency (skin effect), and linearly with length. Doubling the lane rate roughly doubles the loss of the same path. That is the physics behind every move from pluggables toward co-packaged optics.</div>
`,
  quiz: [
    { q: "On a Dk = 3.5 board, roughly what is the wavelength at 53 GHz?", o: ["~3 cm", "~3 mm", "~0.3 mm", "~30 µm"], a: 1, why: "v ≈ c/√3.5 ≈ 1.6×10⁸ m/s; λ = v/f ≈ 3 mm." },
    { q: "Dielectric loss in dB per inch scales with frequency as...", o: ["√f", "f", "f²", "Independent of f"], a: 1, why: "α_d ≈ 2.3 f tanδ √εr dB/in: linear in f." },
    { q: "A 50 Ω line drives a 100 Ω load. Reflection coefficient?", o: ["0", "+1/3", "−1/3", "+1/2"], a: 1, why: "Γ = (100 − 50)/(100 + 50) = 1/3." },
    { q: "Why does copper roughness matter more at 53 GHz than at 5 GHz?", o: ["Copper oxidizes faster", "Skin depth shrinks below the roughness scale, so current follows the bumps", "Roughness changes Dk", "Roughness doesn't matter"], a: 1, why: "δ ∝ 1/√f; at 53 GHz δ is ~0.28 µm, comparable to foil roughness." },
    { q: "A 1.5 mm via stub in Dk = 3.5 material resonates near...", o: ["~27 GHz", "~270 GHz", "~2.7 GHz", "~54 GHz"], a: 0, why: "f = c/(4ℓ√εr) = 3×10⁸/(4×1.5×10⁻³×1.87) ≈ 27 GHz." },
  ],
});
