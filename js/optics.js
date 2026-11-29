MODULES.push({
  id: "optics",
  group: "Foundations",
  title: "Fibre optics and link budgets",
  minutes: 45,
  summary: "The physics of light the rest of the course relies on: why fibre loss doesn't depend on data rate, what makes a fibre single-mode, how dispersion limits reach, and the decibel arithmetic used to budget an optical link.",
  objectives: [
    "Explain why fibre attenuation is independent of the data rate, unlike copper",
    "Use the V number to find a fibre's single-mode cutoff",
    "Derive dispersion-limited reach and explain why short-reach links use the O-band",
    "Relate average power, extinction ratio and OMA, and build a link budget in dB",
  ],
  body: String.raw`
<h2>Why light</h2>
<p>The previous chapter showed that the electrical channel is the problem: the channel's loss in dB grows in proportion to the signal frequency. Light avoids this for a simple reason. An optical link at 1310 nm uses a carrier at</p>
$$f = \frac{c}{\lambda} = \frac{3\times10^8}{1.31\times10^{-6}} \approx 229\ \text{THz}.$$
<p>Data modulates that carrier at up to about 100 GBd, which occupies a band roughly 0.1 THz wide around 229 THz, under 0.05% of the carrier frequency. Fibre loss depends on the optical frequency, and across such a narrow band the loss is effectively constant. Doubling the data rate doesn't change attenuation at all. In copper, the signal frequency is the frequency that suffers the loss; in fibre, the data rides on a carrier whose loss is fixed.</p>
<p>Data rate does still matter in optics, through dispersion and receiver noise, as later sections show. But the dominant electrical problem, loss rising with rate, disappears.</p>

<h2>Photons and power</h2>
<p>Light arrives in quanta of energy</p>
$$E = h\nu = \frac{hc}{\lambda}, \qquad E[\text{eV}] \approx \frac{1.24}{\lambda[\mu\text{m}]}.$$
<p>At 1.31 µm each photon carries 0.95 eV, or \(1.52\times10^{-19}\) J. That number matters twice later on: 0.95 eV is below silicon's 1.12 eV bandgap, so silicon is transparent here, and the photon energy sets the ultimate responsivity of a photodetector (one electron per photon gives about 1.06 A/W at 1.31 µm).</p>

<h3>Decibels and dBm</h3>
<p>An optical link is a chain of components, each passing a fraction of the light: the fractions multiply. Taking logarithms turns that into addition:</p>
$$\text{loss [dB]} = -10\log_{10}\frac{P_\text{out}}{P_\text{in}}, \qquad P\,[\text{dBm}] = 10\log_{10}\frac{P}{1\ \text{mW}}.$$
<table>
<tr><th>dB</th><th class="r">Fraction passed</th><th>dBm</th><th class="r">Power</th></tr>
<tr><td>0</td><td class="r">1</td><td>0 dBm</td><td class="r">1 mW</td></tr>
<tr><td>3</td><td class="r">0.50</td><td>+3 dBm</td><td class="r">2 mW</td></tr>
<tr><td>10</td><td class="r">0.10</td><td>+10 dBm</td><td class="r">10 mW</td></tr>
<tr><td>20</td><td class="r">0.01</td><td>−10 dBm</td><td class="r">0.1 mW</td></tr>
</table>
<p>A power in dBm minus a loss in dB gives a power in dBm. Adding two dBm values is meaningless; convert to milliwatts to add powers.</p>

<details class="worked"><summary>Worked problem: photons per bit</summary>
<p>A receiver gets −10 dBm (0.1 mW) of 1310 nm light carrying 212.5 Gb/s. How many photons arrive per bit?</p>
<p>Photon rate \(= P/E = 10^{-4}/1.52\times10^{-19} \approx 6.6\times10^{14}\) per second. Per bit: \(6.6\times10^{14}/2.125\times10^{11} \approx 3{,}100\) photons. A perfect, quantum-limited receiver would need only tens. Real receivers need thousands because the amplifier after the photodiode adds thermal noise far larger than the light's own shot noise: the Photodetectors chapter calculates this limit.</p>
</details>

<h2>Optical fibre</h2>
<p>Fibre guides light by total internal reflection: a glass core with refractive index slightly higher than the surrounding cladding (an index difference of about 0.4%). The Silicon waveguides chapter derives guidance in detail; here, what matters is how many <b>modes</b> (independent field patterns) the fibre supports.</p>
<p>For a step-index fibre of core radius \(a\) and numerical aperture \(\text{NA} = \sqrt{n_\text{core}^2 - n_\text{clad}^2}\), define the normalized frequency</p>
$$V = \frac{2\pi a}{\lambda}\,\text{NA}.$$
<p>Only one mode propagates when \(V < 2.405\) (the first zero of the Bessel function \(J_0\)). Setting \(V = 2.405\) gives the <b>cutoff wavelength</b>, above which the fibre is single-mode:</p>
$$\lambda_c = \frac{2\pi a\,\text{NA}}{2.405}.$$
<p>Standard single-mode fibre has \(a \approx 4.1\) µm and NA \(\approx 0.12\), so \(\lambda_c \approx 1.29\) µm: just below the O-band. The fibre's mode is about 9.2 µm across at 1310 nm.</p>
<p>Why single-mode matters: in a <b>multimode</b> fibre (core 50 µm, hundreds of modes), each mode travels a different path length. A pulse spreads by roughly \(\Delta\tau \approx L\,n\Delta/c\), where \(\Delta\) is the fractional index difference; graded-index profiles reduce this greatly, but multimode links at 850 nm still top out around 100 m at high rates. Single-mode fibre removes modal spreading altogether, which is why CPO and every link beyond a few tens of metres use single-mode fibre.</p>

<h2>Attenuation</h2>
<p>Three effects set fibre loss:</p>
<ul>
<li><b>Rayleigh scattering</b> from frozen-in density fluctuations in the glass, scaling as \(\lambda^{-4}\). Going from 1310 to 1550 nm cuts Rayleigh scattering by \((1310/1550)^4 \approx 0.51\).</li>
<li><b>Infrared absorption</b> by silica's molecular vibrations, rising steeply beyond about 1.6 µm.</li>
<li><b>Impurity absorption</b>, historically a water (OH) peak near 1383 nm, nearly eliminated in modern fibre.</li>
</ul>
<p>Their sum gives about 0.33 dB/km at 1310 nm and 0.19 dB/km at 1550 nm. Inside a data centre, with links of tens to hundreds of metres, fibre attenuation is a fraction of a dB and almost never the limit. The losses that matter are at the interfaces: connectors (0.2–0.75 dB each) and the couplings into and out of chips (1–3 dB each).</p>
<table>
<tr><th>Band</th><th>Range</th><th>Used for</th></tr>
<tr><td>850 nm</td><td>840–860 nm</td><td>VCSELs on multimode fibre, under ~100 m</td></tr>
<tr><td>O-band</td><td>1260–1360 nm</td><td>Data-centre single-mode links and CPO</td></tr>
<tr><td>C-band</td><td>1530–1565 nm</td><td>Long haul, amplified and coherent links</td></tr>
</table>

<h2>Dispersion</h2>
<p>If fibre loss is lowest at 1550 nm, why do data centres use 1310? Because of <b>chromatic dispersion</b>: the group velocity of light in glass depends on wavelength, so the different spectral components of a modulated signal arrive at slightly different times.</p>
<p>The fibre's dispersion parameter \(D\), in ps/(nm·km), gives the spread per unit spectral width per unit length:</p>
$$\Delta\tau = |D|\, L\, \Delta\lambda.$$
<p>A signal modulated at symbol rate \(B\) has a spectral width of about \(B\) in frequency, which in wavelength is</p>
$$\Delta\lambda \approx \frac{\lambda^2 B}{c}.$$
<p>Requiring the spread to stay below a fraction (say a quarter) of the symbol period \(T = 1/B\):</p>
$$|D|\,L\,\frac{\lambda^2 B}{c} \le \frac{1}{4B} \quad\Longrightarrow\quad L_\text{max} \approx \frac{c}{4\,|D|\,\lambda^2 B^2}.$$
<p>Reach falls with the <b>square</b> of the symbol rate: double the baud, and dispersion-limited reach drops by four.</p>
<details class="worked" open><summary>Worked problem: C-band vs O-band at 106 GBd</summary>
<p><b>C-band</b>, \(D = 17\) ps/(nm·km), \(\lambda = 1.55\) µm: \(\Delta\lambda \approx 0.85\) nm, \(T = 9.4\) ps. \(L_\text{max} \approx 2.4\ \text{ps}/(17 \times 0.85)\ \text{ps/km} \approx 0.16\) km. A simple intensity-modulated C-band link at this rate fails after about 160 m.</p>
<p><b>O-band</b>: standard fibre has zero dispersion near 1310 nm, and across the CWDM grid (1271–1331 nm) \(|D|\) stays below about 4 ps/(nm·km). At the worst lane, \(L_\text{max} \approx 2.4/(4\times0.61) \approx 1\) km; at the centre lane, tens of km. This, plus cheap uncooled lasers, is why data-centre optics and CPO operate in the O-band.</p>
</details>
<p>Long-haul links handle C-band dispersion with coherent receivers that undo the dispersion digitally, at a power cost data centres avoid.</p>

<h2>Putting data on light</h2>
<p>Data-centre links use <b>intensity modulation with direct detection</b> (IM/DD): the transmitter varies optical power and the receiver's photodiode measures the power. Two figures describe a modulated signal with high level \(P_1\) and low level \(P_0\):</p>
$$\text{ER} = \frac{P_1}{P_0}\ \ (\text{extinction ratio}), \qquad \text{OMA} = P_1 - P_0\ \ (\text{optical modulation amplitude}).$$
<p>The receiver's decision depends on OMA, not on average power. With average power \(\bar P = (P_1+P_0)/2\):</p>
$$\text{OMA} = 2\bar P\,\frac{\text{ER} - 1}{\text{ER} + 1}.$$
<p>An ideal modulator (ER → ∞) gives OMA = \(2\bar P\). A modulator with ER = 4 dB (a ratio of 2.5) gives OMA = \(0.86\,\bar P\): 3.7 dB less signal for the same light. Real modulators, especially fast silicon ones, have modest extinction ratios, so this penalty sits in every link budget.</p>

<h2>Link budgets</h2>
<p>A link works if the signal reaching the receiver exceeds what the receiver needs, with margin left over:</p>
$$\text{margin} = P_\text{tx} - \sum \text{losses} - \sum \text{penalties} - S_\text{rx},$$
<p>all in dB or dBm. Losses remove power: couplers, connectors, splitters, fibre. Penalties are degradations expressed as equivalent lost power: finite extinction ratio, laser noise, crosstalk, reflections, residual dispersion. \(S_\text{rx}\) is the receiver sensitivity, the minimum power for the target BER.</p>
<p>In a CPO link, fibre attenuation is a few tenths of a dB. The budget is spent on getting light from the laser into the chip, splitting one laser across several lanes, the modulator's insertion loss, and getting light out of the chip and through connectors. Packaging, not propagation, decides the budget.</p>
<div class="lab-slot" data-lab="budget"></div>

<div class="box key"><b>Key idea</b>Fibre loss is fixed by the optical carrier, not by the data, so light escapes the electrical problem. What limits optical links instead is dispersion (which falls with the square of baud rate, and is why the O-band is used) and the dB lost at every interface, which the laser has to pay for.</div>
`,
  quiz: [
    { q: "Why doesn't fibre attenuation increase with data rate?", o: ["Fibre has no resistance", "The data occupies a tiny band around a ~229 THz carrier, and loss depends on the carrier frequency", "Light travels faster than electrons", "FEC compensates for the loss"], a: 1, why: "A 100 GHz-wide signal is under 0.05% of the optical carrier, across which attenuation is constant." },
    { q: "A fibre has a = 4 µm and NA = 0.13. The fibre's cutoff wavelength is about...", o: ["~0.85 µm", "~1.36 µm", "~1.55 µm", "~2.4 µm"], a: 1, why: "λc = 2πa·NA/2.405 = 2π×4×0.13/2.405 ≈ 1.36 µm." },
    { q: "Doubling the symbol rate changes dispersion-limited reach by a factor of...", o: ["1/2", "1/4", "2", "No change"], a: 1, why: "L_max ∝ 1/B²: wider spectrum and shorter symbols both scale with B." },
    { q: "Average power 1 mW, ER = 3 (4.8 dB). OMA?", o: ["2 mW", "1 mW", "0.5 mW", "3 mW"], a: 1, why: "OMA = 2·1·(3−1)/(3+1) = 1 mW." },
    { q: "In a CPO link budget, which is usually smallest?", o: ["Chip coupling losses", "Connector losses", "Fibre attenuation over 100 m", "Laser splitting loss"], a: 2, why: "100 m of SMF loses ~0.03 dB; interfaces cost dB each." },
  ],
});
