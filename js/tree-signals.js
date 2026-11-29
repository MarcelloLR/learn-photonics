// Signals and systems tree: linear systems, Fourier analysis, sampling, noise, modulation.
MODULES.push({
  id: "sig-lti",
  group: "Signals and systems",
  title: "Linear systems and convolution",
  minutes: 45,
  summary: "Most of the electronics and optics in a photonic link respond to a sum of inputs with the sum of the separate responses, and respond the same way today as tomorrow. This chapter shows that one measured curve, the impulse response, then predicts the output for any input, and uses that fact to explain pulse spreading and the eye diagram.",
  objectives: [
    "Test whether a given system is linear and time-invariant, and name common photonic exceptions",
    "Derive the convolution integral from superposition and compute the response of an RC circuit to a step and a pulse",
    "Combine the rise times of cascaded stages and estimate pulse broadening from fibre dispersion",
    "Write a received data waveform as a sum of shifted pulse responses and compute the worst-case eye opening caused by inter-symbol interference",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A 50 Gb/s optical receiver is tested by sending a single, very short optical pulse, a few picoseconds long, into the photodiode. The output current is not a few picoseconds long: the current rises in about 10 ps and decays over 30 ps or more. Now send a real data pattern, 20 ps per bit. What does the output look like? Must every possible bit pattern be measured separately, or does the one pulse measurement already contain the answer?</p>
<p>For a large and useful class of systems, the single measurement contains everything. The class is <b>linear time-invariant</b> (LTI) systems, and nearly every block in an optical link (the driver, the modulator in small-signal operation, the fibre, the photodiode, the transimpedance amplifier, the equalizer) is designed to belong to the class, at least approximately. This chapter builds the tools that the rest of the tree, and the Signaling and bit errors and SerDes and equalization chapters, rely on.</p>

<h2>Linearity and time invariance</h2>
<p>Treat a system as an operator \(\mathcal{S}\) that maps an input signal \(x(t)\) to an output \(y(t) = \mathcal{S}\{x\}(t)\). The system is <b>linear</b> if, for any inputs \(x_1, x_2\) and constants \(a, b\),</p>
$$\mathcal{S}\{a x_1 + b x_2\} = a\,\mathcal{S}\{x_1\} + b\,\mathcal{S}\{x_2\}.$$
<p>The system is <b>time-invariant</b> if delaying the input only delays the output: when \(y(t) = \mathcal{S}\{x\}(t)\), then \(\mathcal{S}\{x(\cdot - t_0)\}(t) = y(t - t_0)\) for every \(t_0\).</p>
<p>Linearity is the property of superposition the reader already knows from Maxwell's equations in linear media and from the Schrödinger equation. Time invariance says the system's parameters do not change during the measurement. Neither property is guaranteed, and the exceptions matter in photonics:</p>
<ul>
<li><b>Square-law detection.</b> A photodiode produces current proportional to optical power, \(i = \mathcal{R}P\), where \(\mathcal{R}\) is the responsivity in A/W. The photodiode is linear in power but quadratic in the optical field, since \(P \propto |E|^2\). Which variable counts as the input decides whether the system is linear. The Modulation and coherent detection chapter exploits exactly this quadratic term.</li>
<li><b>Saturation and clipping.</b> An amplifier driven beyond the amplifier's output range, or a modulator driven over the nonlinear part of a sinusoidal transfer curve, violates linearity. Designers keep signals in a small-signal range where a linear model holds.</li>
<li><b>Time-varying systems.</b> A mixer multiplies the input by a local oscillator \(\cos\omega_0 t\); a sampler multiplies by a train of impulses. Both are linear but not time-invariant, and both produce new frequencies, which no LTI system can do (the Fourier analysis and bandwidth chapter proves this).</li>
</ul>

<h2>Impulse response and the convolution integral</h2>
<p>The Dirac delta \(\delta(t)\) has unit area concentrated at \(t = 0\), and has the sifting property \(\int x(\tau)\,\delta(t-\tau)\,d\tau = x(t)\). Read that identity as a decomposition: any signal is a continuous sum of delayed impulses, the impulse at time \(\tau\) carrying weight \(x(\tau)\,d\tau\).</p>
<p>Define the <b>impulse response</b> \(h(t) = \mathcal{S}\{\delta\}(t)\), the output when the input is a unit impulse at \(t = 0\). Apply the system to the decomposition. Time invariance says the impulse at \(\tau\) produces \(h(t - \tau)\); linearity says weights carry through and the responses add:</p>
$$y(t) = \mathcal{S}\left\{\int x(\tau)\,\delta(\cdot-\tau)\,d\tau\right\}(t) = \int_{-\infty}^{\infty} x(\tau)\,h(t-\tau)\,d\tau \equiv (x * h)(t).$$
<p>This is the <b>convolution</b> of \(x\) with \(h\). The result answers the opening question: once \(h(t)\) is known, the output for any input follows by integration. Substituting \(\tau \to t - \tau\) shows \(x * h = h * x\). Read the second form as a weighted memory: the output now is a sum of past inputs, weighted by \(h\) evaluated at how long ago each input arrived.</p>
<p>In a sampled system (an equalizer working on ADC samples, for example), the same argument with the Kronecker delta gives the discrete convolution \(y[n] = \sum_k h[k]\,x[n-k]\), which is exactly what a finite-impulse-response equalizer computes.</p>

<h3>Properties worth knowing</h3>
<ul>
<li><b>Cascades.</b> Convolution is associative, so blocks in series form one LTI system with impulse response \(h_1 * h_2 * h_3\). The order of LTI blocks does not change the overall response.</li>
<li><b>Durations add.</b> If \(x\) lasts \(T_x\) and \(h\) lasts \(T_h\), \(x * h\) lasts \(T_x + T_h\).</li>
<li><b>Variances add.</b> For non-negative pulses normalized to unit area, the centroid of \(x * h\) is the sum of the centroids, and the variance is the sum of the variances: \(\sigma_y^2 = \sigma_x^2 + \sigma_h^2\). This is the probability theorem for sums of independent random variables, since a normalized non-negative pulse is formally a probability density. The theorem is the origin of every "add widths in quadrature" rule below.</li>
</ul>

<figure>
<svg viewBox="0 0 720 170">
  <rect x="20" y="55" width="110" height="50" rx="6" fill="none" stroke="#76b900" stroke-width="2"/>
  <text x="38" y="78" font-size="13">driver and</text><text x="38" y="95" font-size="13">modulator</text>
  <rect x="185" y="55" width="110" height="50" rx="6" fill="none" stroke="#9b7bff" stroke-width="2"/>
  <text x="222" y="85" font-size="13">fibre</text>
  <rect x="350" y="55" width="110" height="50" rx="6" fill="none" stroke="#2fd5b4" stroke-width="2"/>
  <text x="365" y="85" font-size="13">photodiode</text>
  <rect x="515" y="55" width="110" height="50" rx="6" fill="none" stroke="#f5a524" stroke-width="2"/>
  <text x="550" y="85" font-size="13">TIA</text>
  <line x1="130" y1="80" x2="185" y2="80" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="295" y1="80" x2="350" y2="80" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="460" y1="80" x2="515" y2="80" stroke="#8a8a8a" stroke-width="2"/>
  <line x1="625" y1="80" x2="690" y2="80" stroke="#8a8a8a" stroke-width="2"/>
  <text x="60" y="130" class="m" font-size="12">h₁(t)</text><text x="225" y="130" class="m" font-size="12">h₂(t)</text>
  <text x="390" y="130" class="m" font-size="12">h₃(t)</text><text x="555" y="130" class="m" font-size="12">h₄(t)</text>
  <text x="20" y="30" font-size="13">overall impulse response: h = h₁ * h₂ * h₃ * h₄</text>
  <text x="20" y="160" class="m" font-size="12">each block linear and time-invariant (small-signal), so the chain is one LTI system</text>
</svg>
<figcaption>An intensity-modulated optical link as a cascade of LTI blocks. Measuring the end-to-end impulse response characterizes the whole chain.</figcaption>
</figure>

<h2>Step response and causality</h2>
<p>A true impulse is hard to generate; a fast edge is easy. The <b>step response</b> is the output for the unit step \(u(t)\) (zero for \(t<0\), one after). From the convolution integral,</p>
$$s(t) = \int_{-\infty}^{t} h(\tau)\,d\tau, \qquad h(t) = \frac{ds}{dt}.$$
<p>So the step response carries the same information as the impulse response, and is what an oscilloscope shows when a fast edge drives a circuit. The <b>10–90% rise time</b> \(t_r\) is the time the step response takes to climb from 10% to 90% of the final value; rise time is the most quoted single number for the speed of a component.</p>
<p>A physical system cannot respond before being driven, so \(h(t) = 0\) for \(t < 0\). Such a system is <b>causal</b>, and the convolution integral's upper limit becomes \(t\): only past inputs matter. Digital filters operating on stored data can be non-causal (a filter can look at "future" samples already in memory), which is why equalizers can cancel interference from bits that have not yet arrived at the decision point, at the price of latency.</p>

<h2>Three physical impulse responses</h2>
<h3>The RC circuit</h3>
<p>A resistor \(R\) in series with a capacitor \(C\), output taken across the capacitor, is the prototype of every bandwidth limit in electronics. The current through the resistor charges the capacitor: \((x - y)/R = C\,dy/dt\), so</p>
$$RC\,\frac{dy}{dt} + y = x(t).$$
<p>The equation is linear with constant coefficients, hence LTI. For \(x = \delta(t)\) and \(y = 0\) before the impulse, integrating across \(t = 0\) gives a jump \(y(0^+) = 1/RC\), after which \(y\) decays freely:</p>
$$h(t) = \frac{1}{\tau}\,e^{-t/\tau}\,u(t), \qquad s(t) = \left(1 - e^{-t/\tau}\right)u(t), \qquad \tau = RC.$$
<p>Solving \(1 - e^{-t/\tau} = 0.1\) and \(0.9\) gives \(t_r = \tau\ln 9 \approx 2.2\,\tau\). The Circuit laws and impedance material in the Circuits and electronics tree builds the circuit side; here the point is that a photodiode with junction capacitance \(C\) loaded by resistance \(R\) is exactly this circuit.</p>

<h3>The photodetector</h3>
<p>A photodiode has two speed limits in series. Carriers generated by light must drift across the depletion region, a <b>transit time</b> \(t_\text{tr} = d/v_\text{sat}\); with a 1 µm intrinsic layer and saturated velocity near \(10^5\) m/s, \(t_\text{tr} \approx 10\) ps, and the transit-time impulse response is roughly a rectangle of that length. The resulting current then charges the diode capacitance through the load, the RC response above. The total impulse response is the convolution of the two, and since variances add, rise times of cascaded stages with smooth, single-humped responses combine approximately in quadrature:</p>
$$t_{r,\text{total}} \approx \sqrt{t_{r,1}^2 + t_{r,2}^2 + \cdots}.$$
<p>The Photodetectors and fibre coupling chapter treats the device trade-off (a thinner absorber is faster but absorbs less); the system view only needs \(h(t)\).</p>

<h3>Fibre dispersion as a filter</h3>
<p>Different wavelengths travel at different group velocities in fibre. The <b>dispersion parameter</b> \(D\), quoted in ps/(nm·km), gives the arrival-time spread per unit spectral width per unit length: a source of spectral width \(\Delta\lambda\) produces a delay spread</p>
$$\Delta\tau = |D|\,L\,\Delta\lambda.$$
<p>Standard single-mode fibre has \(D \approx 17\) ps/(nm·km) at 1550 nm and \(D \approx 0\) near 1310 nm. Strictly, chromatic dispersion is an LTI filter acting on the optical <i>field</i>: the filter changes only phases, and a square-law detector then mixes those phases nonlinearly. When the source spectrum is much wider than the modulation bandwidth (an incoherent or strongly chirped source), each wavelength component carries the same intensity waveform with a different delay, and the detected intensity is the transmitted intensity convolved with the distribution of delays. In that regime the fibre acts on intensity as an LTI system with an impulse response of rms width \(|D| L \sigma_\lambda\). The Fibre optics and link budgets chapter gives the full treatment and the reason data-centre links favour the 1310 nm band.</p>

<details class="worked" open><summary>Worked problem: receiver rise time</summary>
<p>A photodiode has 100 fF of capacitance and drives a 50 Ω load. The photodiode transit-time rise time is 8 ps, the amplifier after the photodiode has a 12 ps rise time, and the oscilloscope used for testing has a 5 ps rise time. What rise time is displayed?</p>
<p>RC stage: \(\tau = 50 \times 100\times10^{-15} = 5\) ps, so \(t_r = 2.2 \times 5 = 11\) ps. Quadrature sum: \(\sqrt{8^2 + 11^2 + 12^2 + 5^2} = \sqrt{64 + 121 + 144 + 25} = \sqrt{354} \approx 18.8\) ps. The oscilloscope adds only 0.7 ps to the 18.1 ps of the receiver itself: an instrument three or more times faster than the device under test barely perturbs the measurement, which is the usual rule for choosing test equipment.</p>
</details>

<details class="worked"><summary>Worked problem: dispersion at 1550 nm</summary>
<p>A directly modulated laser at 1550 nm has a chirp-broadened spectral width of 0.2 nm and sends 25 Gb/s data (40 ps bits) over 10 km of standard fibre. Estimate the delay spread.</p>
<p>\(\Delta\tau = 17 \times 10 \times 0.2 = 34\) ps, nearly a full bit period. The bits smear into one another and the eye closes. At 1310 nm, where \(|D| < 1\) ps/(nm·km), the spread is under 2 ps. That single comparison is why short-reach intensity-modulated links run in the O-band (1260–1360 nm).</p>
</details>

<h2>Data as a sum of pulse responses</h2>
<p>A non-return-to-zero (NRZ) transmitter sends symbols \(a_k\) (0 or 1, or \(\pm1\)) as rectangles of length \(T\), the bit period. Write the rectangle as \(\Pi(t/T)\), and let the link have impulse response \(h\). By linearity and time invariance the received waveform is</p>
$$y(t) = \sum_k a_k\,p(t - kT), \qquad p = \Pi(\cdot/T) * h.$$
<p>The function \(p(t)\) is the <b>pulse response</b>: the received shape of one isolated "1". The receiver samples once per bit at the best instant \(t_0 + kT\). Writing \(p_m = p(t_0 + mT)\),</p>
$$y(t_0 + kT) = \underbrace{a_k\,p_0}_{\text{wanted}} + \underbrace{\sum_{m \neq 0} a_{k-m}\,p_m}_{\text{inter-symbol interference}}.$$
<p>The values \(p_m\) for \(m > 0\) are <b>post-cursors</b>, the tail of earlier bits; \(m < 0\) gives pre-cursors, possible only through filtering that delays the main peak. Inter-symbol interference (ISI) is deterministic: given the past bits, the ISI is known exactly, which is why an equalizer (see SerDes and equalization) can subtract the ISI, while no equalizer can subtract random noise.</p>

<h3>The eye diagram</h3>
<p>Overlay the received waveform, cut into segments one or two bits long, and the traces form an <b>eye diagram</b>. The eye diagram is therefore nothing more than the set of all superpositions of shifted pulse responses. For unipolar symbols \(a_k \in \{0, 1\}\), the lowest possible sampled "1" occurs when all other bits are 0, giving \(p_0\); the highest possible "0" occurs when all other bits are 1, giving \(\sum_{m\neq0} p_m\) (assuming non-negative cursors). The worst-case vertical eye opening is</p>
$$\text{EO} = p_0 - \sum_{m \neq 0} |p_m| .$$
<p>When the sum of the cursors exceeds the main cursor, the eye is closed even with no noise. The Signaling and bit errors chapter adds noise to this picture to get the bit error ratio.</p>

<details class="worked"><summary>Worked problem: ISI from an RC-limited receiver</summary>
<p>50 Gb/s NRZ (\(T = 20\) ps) passes through a single-pole receiver with \(\tau = 10\) ps (a 16 GHz bandwidth, as the next chapter shows). Find the worst-case eye opening.</p>
<p>The pulse response of a rectangle of length \(T\) through the RC filter rises as \(1 - e^{-t/\tau}\) for \(0 < t < T\) and then decays as \(p(T)\,e^{-(t-T)/\tau}\). Sample at the peak, \(t_0 = T\): \(p_0 = 1 - e^{-2} = 0.865\). The post-cursors are \(p_m = 0.865\,e^{-2m}\): 0.117, 0.016, 0.002, and so on, a geometric series summing to \(0.865\,e^{-2}/(1 - e^{-2}) = 0.135\). Eye opening: \(0.865 - 0.135 = 0.73\), so 27% of the eye is lost to ISI before any noise. With \(\tau = 20\) ps (8 GHz) the same calculation gives \(p_0 = 0.632\), tail sum 0.368, opening 0.26: halving the bandwidth costs nearly three quarters of the eye.</p>
</details>

<div class="box num"><b>Numbers to remember</b>RC rise time \(t_r = 2.2RC\). Cascaded rise times add in quadrature. Standard fibre: \(D \approx 17\) ps/(nm·km) at 1550 nm, near zero at 1310 nm. An instrument three times faster than the device adds about 5% to the measured rise time.</div>

<div class="box key"><b>Key idea</b>For a linear time-invariant system, superposition turns one measured impulse response into a prediction for every input: the output is the input convolved with \(h(t)\). A data waveform is a sum of shifted pulse responses, and the eye diagram is the picture of all such sums; ISI is the overlap of neighbouring pulse responses.</div>
`,
  quiz: [
    { q: "A photodiode's current is proportional to incident optical power. With respect to the optical field amplitude, the photodiode is...", o: ["Linear and time-invariant", "Quadratic, hence not linear", "Linear but time-varying", "Non-causal"], a: 1, why: "P ∝ |E|², so doubling the field quadruples the current. The detector is linear in power but not in field, which is the basis of coherent mixing." },
    { q: "A 50 Ω load and a 200 fF photodiode form an RC low-pass. What is the 10–90% rise time?", o: ["10 ps", "22 ps", "35 ps", "6.3 ps"], a: 1, why: "τ = RC = 10 ps; t_r = 2.2τ = 22 ps." },
    { q: "Three stages with rise times 6, 8 and 24 ps are cascaded. The approximate overall rise time is...", o: ["38 ps", "26 ps", "24 ps", "14 ps"], a: 1, why: "Quadrature: √(36 + 64 + 576) = √676 = 26 ps. The slowest stage dominates." },
    { q: "A source of 0.1 nm spectral width sends data over 20 km of standard fibre at 1550 nm. Delay spread?", o: ["3.4 ps", "34 ps", "340 ps", "17 ps"], a: 1, why: "Δτ = D·L·Δλ = 17 × 20 × 0.1 = 34 ps." },
    { q: "Sampled pulse response values are p₀ = 0.8, p₁ = 0.15, p₂ = 0.05, all others zero. For unipolar NRZ the worst-case eye opening is...", o: ["0.80", "0.60", "0.65", "0.75"], a: 1, why: "EO = p₀ − Σ|p_m| = 0.8 − 0.2 = 0.6." },
  ],
});

MODULES.push({
  id: "sig-fourier",
  group: "Signals and systems",
  title: "Fourier analysis and bandwidth",
  minutes: 50,
  summary: "Sinusoids pass through linear time-invariant systems unchanged in shape, so describing signals as sums of sinusoids turns convolution into multiplication. This chapter develops the Fourier transform, the transfer function and the power spectral density, and from them the relation between rise time and bandwidth and the several meanings of the word bandwidth.",
  objectives: [
    "Show that complex exponentials are eigenfunctions of LTI systems and compute the transfer function of an RC circuit",
    "Use the convolution theorem to combine cascaded stages and derive the rule t_r ≈ 0.35/f₃dB",
    "Sketch the spectra of rectangular, Gaussian and random NRZ signals and estimate the bandwidth a data rate requires",
    "Compute −3 dB and noise-equivalent bandwidths, and convert optical linewidths between nm and GHz",
    "Locate the poles of first- and second-order circuits and relate pole position to peaking and ringing",
  ],
  body: String.raw`
<h2>The question</h2>
<p>Datasheets describe components by bandwidth: a "40 GHz photodiode", a "30 GHz oscilloscope", a "28 GHz modulator". A link carries 100 Gb/s. Is a 40 GHz photodiode fast enough? What does the bandwidth number even measure, given that data is not a sinusoid? The previous chapter answered speed questions in the time domain with convolution, which is exact but awkward to compose and hard to reason about. This chapter finds a basis in which every LTI system acts by simple multiplication.</p>

<h2>Sinusoids are eigenfunctions</h2>
<p>Feed the complex exponential \(x(t) = e^{j2\pi f t}\) into an LTI system with impulse response \(h\):</p>
$$y(t) = \int h(\tau)\,e^{j2\pi f (t-\tau)}\,d\tau = \underbrace{\left[\int h(\tau)\,e^{-j2\pi f\tau}\,d\tau\right]}_{H(f)} e^{j2\pi f t}.$$
<p>The output is the same exponential multiplied by a complex number \(H(f)\), the <b>transfer function</b>. A sinusoid in gives a sinusoid of the same frequency out, scaled by \(|H(f)|\) and shifted in phase by \(\arg H(f)\). In linear-algebra language, the exponentials are eigenfunctions of every LTI operator, and \(H(f)\) lists the eigenvalues. Because the eigenfunctions are the same for all LTI systems, a single change of basis diagonalizes all of them at once. An LTI system can never create a frequency absent from the input; only nonlinear or time-varying systems (detectors, mixers, samplers) can.</p>
<p>For the RC circuit, \(h(t) = \tau^{-1}e^{-t/\tau}u(t)\), and the integral gives</p>
$$H(f) = \frac{1}{1 + j2\pi f\tau}, \qquad |H(f)|^2 = \frac{1}{1 + (f/f_c)^2}, \qquad f_c = \frac{1}{2\pi RC}.$$
<p>At \(f = f_c\) the power transmission is one half, \(-3\) dB, so \(f_c\) is the <b>−3 dB bandwidth</b> \(f_{3\text{dB}}\). Above \(f_c\) the magnitude falls as \(1/f\), 20 dB per decade.</p>

<h2>From Fourier series to the Fourier transform</h2>
<p>A periodic signal of period \(T_0\) is a sum of harmonics, the Fourier series:</p>
$$x(t) = \sum_{n=-\infty}^{\infty} c_n\,e^{j2\pi n t/T_0}, \qquad c_n = \frac{1}{T_0}\int_{-T_0/2}^{T_0/2} x(t)\,e^{-j2\pi n t/T_0}\,dt.$$
<p>The harmonics are spaced by \(1/T_0\). Let the period grow without bound: the spacing shrinks to \(df\), the discrete \(n/T_0\) becomes a continuous \(f\), and \(T_0 c_n\) becomes a function \(X(f)\). The result is the <b>Fourier transform</b> pair</p>
$$X(f) = \int_{-\infty}^{\infty} x(t)\,e^{-j2\pi f t}\,dt, \qquad x(t) = \int_{-\infty}^{\infty} X(f)\,e^{j2\pi f t}\,df.$$
<p>This chapter uses ordinary frequency \(f\) (Hz) rather than \(\omega\), which keeps \(2\pi\) factors out of the inverse transform and matches engineering datasheets. Energy is the same in either domain (Parseval's theorem): \(\int |x|^2 dt = \int |X|^2 df\). For a real signal, \(X(-f) = X^*(f)\), so negative frequencies carry no new information; engineers usually plot only \(f \geq 0\).</p>

<h2>The convolution theorem</h2>
<p>Write the input as a superposition of exponentials, \(x = \int X(f)e^{j2\pi ft}df\). Each component is scaled by \(H(f)\), so</p>
$$y = h * x \quad\Longleftrightarrow\quad Y(f) = H(f)\,X(f).$$
<p>Convolution in time is multiplication in frequency. Cascaded blocks multiply, \(H = H_1 H_2 H_3\), and in decibels the gains simply add, which is why link engineers keep budgets in dB. The theorem also runs the other way: multiplication in time (a mixer, a sampler, a modulator) is convolution in frequency, which spreads and shifts spectra. The Sampling and data conversion and Modulation and coherent detection chapters are built on that reverse statement.</p>

<h2>Spectra of common signals</h2>
<p>Define \(\operatorname{sinc}(x) = \sin(\pi x)/(\pi x)\). The pairs below, all derivable in a line or two from the definition, cover most of what a link engineer needs.</p>
<table>
<tr><th>Signal</th><th>x(t)</th><th>X(f)</th><th>Width relation</th></tr>
<tr><td>Rectangle of length T</td><td>Π(t/T)</td><td>T sinc(fT)</td><td>First null at f = 1/T</td></tr>
<tr><td>Gaussian</td><td>exp(−t²/2σ²)</td><td>σ√(2π) exp(−2π²σ²f²)</td><td>σ_t σ_f = 1/(2π)</td></tr>
<tr><td>One-sided exponential</td><td>e^(−t/τ) u(t)</td><td>τ/(1 + j2πfτ)</td><td>Lorentzian power, f_c = 1/(2πτ)</td></tr>
<tr><td>Impulse</td><td>δ(t)</td><td>1</td><td>All frequencies equally</td></tr>
<tr><td>Cosine</td><td>cos(2πf₀t)</td><td>½[δ(f−f₀) + δ(f+f₀)]</td><td>Two lines</td></tr>
<tr><td>Impulse train, spacing T</td><td>Σ δ(t − nT)</td><td>(1/T) Σ δ(f − k/T)</td><td>Comb ↔ comb</td></tr>
</table>
<p>Every pair shows the same reciprocity: narrow in time means wide in frequency. The Gaussian is the extreme case, since the Gaussian minimizes the product of rms widths, \(\sigma_t\sigma_f \geq 1/(4\pi)\) for power-normalized widths. The inequality is the same mathematics as the Heisenberg uncertainty relation. In optics the same statement appears as the <b>time-bandwidth product</b> of a transform-limited pulse: a Gaussian optical pulse has \(\Delta\nu\,\Delta t \approx 0.44\) in full widths at half maximum, so a 1 ps pulse needs at least 440 GHz of optical spectrum.</p>

<figure>
<svg viewBox="0 0 720 200">
  <line x1="30" y1="150" x2="320" y2="150" stroke="#8a8a8a"/>
  <polyline points="40,150 120,150 120,60 230,60 230,150 310,150" fill="none" stroke="#76b900" stroke-width="2.5"/>
  <text x="150" y="50" font-size="12">Π(t/T)</text>
  <text x="112" y="168" class="m" font-size="12">−T/2</text><text x="220" y="168" class="m" font-size="12">T/2</text>
  <text x="300" y="168" class="m" font-size="12">t</text>
  <line x1="380" y1="150" x2="700" y2="150" stroke="#8a8a8a"/>
  <polyline points="390,152 400,155 410,157 420,155 430,150 440,143 450,140 460,143 470,150 480,159 490,165 500,162 510,150 520,128 530,100 540,74 550,58 560,52 570,58 580,74 590,100 600,128 610,150 620,162 630,165 640,159 650,150 660,143 670,140 680,143 690,150" fill="none" stroke="#9b7bff" stroke-width="2.5"/>
  <text x="575" y="45" font-size="12">T sinc(fT)</text>
  <text x="600" y="185" class="m" font-size="12">1/T</text><text x="636" y="185" class="m" font-size="12">2/T</text>
  <line x1="610" y1="150" x2="610" y2="172" stroke="#8a8a8a" stroke-dasharray="3 3"/>
  <line x1="650" y1="150" x2="650" y2="172" stroke="#8a8a8a" stroke-dasharray="3 3"/>
  <text x="690" y="140" class="m" font-size="12">f</text>
</svg>
<figcaption>A rectangular pulse and the pulse's spectrum. Nulls fall at multiples of 1/T; most of the energy (90%) lies within |f| &lt; 1/T.</figcaption>
</figure>

<h2>Rise time and bandwidth</h2>
<p>Combine the two descriptions of the RC circuit. The time domain gave \(t_r = 2.2\tau\); the frequency domain gave \(f_{3\text{dB}} = 1/(2\pi\tau)\). Eliminate \(\tau\):</p>
$$t_r = \frac{2.2}{2\pi f_{3\text{dB}}} \approx \frac{0.35}{f_{3\text{dB}}}.$$
<p>A Gaussian-shaped response gives 0.34 instead of 0.35, and most well-behaved low-pass systems without overshoot fall between 0.33 and 0.40, so the rule is robust. A 30 GHz receiver has \(t_r \approx 12\) ps; a 70 GHz oscilloscope, 5 ps. The rule also explains why bandwidths of cascaded stages combine roughly as \(1/f_\text{total}^2 \approx \sum 1/f_i^2\): rise times add in quadrature.</p>
<p>How much bandwidth does data need? An NRZ stream at bit rate \(R_b\) has a fundamental frequency of \(R_b/2\), reached by the pattern 1010…, called the <b>Nyquist frequency</b> of the link. Practical receivers for NRZ use \(f_{3\text{dB}} \approx 0.5\)–\(0.75\,R_b\); with equalization, links tolerate less. PAM4 carries two bits per symbol, so 100 Gb/s PAM4 runs at 53 GBd with a Nyquist frequency of about 26.6 GHz.</p>

<details class="worked" open><summary>Worked problem: is a 30 GHz receiver fast enough?</summary>
<p>A receiver has \(f_{3\text{dB}} = 30\) GHz. Compare the receiver's rise time with the symbol period of (a) 100 Gb/s NRZ and (b) 106 Gb/s PAM4 at 53.1 GBd.</p>
<p>Rise time: \(0.35/30\times10^9 = 11.7\) ps. (a) NRZ at 100 Gb/s has a 10 ps symbol, shorter than the rise time: the receiver bandwidth is 0.3 of the bit rate, and the eye would be mostly closed without heavy equalization. (b) PAM4 at 53.1 GBd has an 18.8 ps symbol; 30 GHz is 0.56 of the symbol rate, comfortably in the usual range. This comparison is one of the reasons 100G-per-lane optics moved to PAM4.</p>
</details>

<h2>Power spectral density</h2>
<p>A data stream or a noise waveform has no finite total energy and no useful Fourier transform of the whole waveform. The right description is the <b>power spectral density</b> (PSD) \(S_x(f)\), the power per unit bandwidth, defined so that the power in a band is \(\int_{f_1}^{f_2} S_x(f)\,df\). For a stationary random signal, the Wiener–Khinchin theorem gives the PSD as the Fourier transform of the autocorrelation \(R_x(\tau) = \langle x(t)x(t+\tau)\rangle\). Passing through an LTI system multiplies the PSD by the power transfer function:</p>
$$S_y(f) = |H(f)|^2\,S_x(f).$$
<h3>Random NRZ data</h3>
<p>Take polar NRZ, symbols \(a_k = \pm A\) independent and equally likely, each a rectangle of length \(T\). The autocorrelation is a triangle: for \(|\tau| < T\) the waveform at \(t\) and at \(t + \tau\) belong to the same bit with probability \(1 - |\tau|/T\), and otherwise are uncorrelated. The Fourier transform of a triangle of half-width \(T\) and height \(A^2\) is</p>
$$S_\text{NRZ}(f) = A^2\,T\,\operatorname{sinc}^2(fT).$$
<p>The main lobe extends to \(f = 1/T = R_b\); about 90% of the power lies below \(R_b\) and about 77% below \(R_b/2\). For unipolar on-off keying (0 or \(A\)) the same continuous spectrum appears with \(A^2/4\) in place of \(A^2\), plus a discrete line at \(f=0\) carrying the mean power. A general result: for independent symbols with pulse spectrum \(P(f)\), the continuous PSD is \(\sigma_a^2|P(f)|^2/T\). Halving the symbol rate (as PAM4 does relative to NRZ at the same bit rate) halves the width of the spectrum.</p>

<h2>Bandwidth definitions</h2>
<p>"Bandwidth" has at least three meanings, and mixing them up causes factor-of-1.5 errors in noise budgets.</p>
<ul>
<li><b>−3 dB bandwidth</b>: the frequency where \(|H|^2\) falls to half the low-frequency value. The standard specification for components.</li>
<li><b>Noise-equivalent bandwidth</b>: the width of an ideal rectangular filter that passes the same white-noise power,
$$B_N = \frac{1}{|H(0)|^2}\int_0^\infty |H(f)|^2\,df.$$
For the RC filter, \(\int_0^\infty df/(1 + f^2/f_c^2) = (\pi/2) f_c\), so \(B_N = 1.57\,f_{3\text{dB}}\). Steeper filters bring \(B_N\) closer to \(f_{3\text{dB}}\): two cascaded RC poles give \(B_N = 1.22\,f_{3\text{dB}}\) of the combination, and a fourth-order Butterworth filter gives 1.03. Noise calculations always use \(B_N\); the Noise chapter relies on the distinction.</li>
<li><b>Occupied bandwidth</b>: the band containing a stated fraction (often 99%) of a signal's power. Used for spectrum regulation and for spacing wavelength channels.</li>
</ul>
<p>Optical engineers also quote spectral widths in wavelength. From \(\nu = c/\lambda\), \(|\Delta\nu| = c\,\Delta\lambda/\lambda^2\): at 1550 nm, 0.1 nm corresponds to 12.5 GHz, and the 100 GHz channel spacing of the dense WDM grid corresponds to 0.8 nm.</p>

<details class="worked"><summary>Worked problem: noise bandwidth of a receiver</summary>
<p>A photoreceiver behaves as a single pole with \(f_{3\text{dB}} = 10\) GHz, and the receiver's input-referred current noise density is flat at 15 pA/√Hz. What is the rms noise current?</p>
<p>\(B_N = 1.57 \times 10 = 15.7\) GHz. Noise: \(15\times10^{-12}\times\sqrt{1.57\times10^{10}} = 1.88\) µA rms. Using the −3 dB bandwidth instead would give 1.50 µA, understating the noise by 25% and overstating the SNR by 2 dB.</p>
</details>

<h2>Laplace transform, poles and zeros</h2>
<p>Circuit designers generalize \(j2\pi f\) to a complex frequency \(s = \sigma + j\omega\), giving the Laplace transform \(X(s) = \int_0^\infty x(t)e^{-st}dt\). Differentiation becomes multiplication by \(s\), so the RC equation \(RC\,\dot y + y = x\) gives \(H(s) = 1/(1 + sRC)\) by inspection, and any circuit of resistors, capacitors and inductors has a rational transfer function, a ratio of polynomials in \(s\). The roots of the denominator are <b>poles</b>, those of the numerator <b>zeros</b>. Evaluating on the imaginary axis, \(s = j2\pi f\), recovers the frequency response.</p>
<p>The RC circuit has one pole at \(s = -1/RC\). The impulse response of a pole at \(s = p\) is \(e^{pt}\), so a pole in the left half-plane gives a decaying response and a pole in the right half-plane gives exponential growth: a system is stable if and only if all poles have negative real part. The general second-order low-pass is</p>
$$H(s) = \frac{\omega_0^2}{s^2 + (\omega_0/Q)\,s + \omega_0^2}.$$
<p>For \(Q < 1/2\) the two poles are real (two RC-like stages). At \(Q = 1/\sqrt{2}\) the poles sit at \(\pm 45°\) from the negative real axis, and the response is maximally flat (Butterworth) with 4% step overshoot. Higher \(Q\) pulls the poles toward the imaginary axis, producing a resonant peak near \(\omega_0\) in frequency and ringing in time. Two photonic examples: a transimpedance amplifier with too little feedback compensation peaks and rings, and the small-signal modulation response of a semiconductor laser is a second-order system with a resonance at the relaxation-oscillation frequency, which the Light sources chapter discusses.</p>

<details class="worked"><summary>Worked problem: two identical poles</summary>
<p>Two buffer stages, each a single pole at 20 GHz, are cascaded. What is the overall −3 dB bandwidth?</p>
<p>\(|H|^2 = [1 + (f/f_1)^2]^{-2} = 1/2\) gives \(1 + (f/f_1)^2 = \sqrt{2}\), so \(f = f_1\sqrt{\sqrt{2} - 1} = 0.644 f_1 = 12.9\) GHz. The rise-time rule gives nearly the same answer: \(1/f^2 \approx 2/f_1^2\) predicts \(0.707 f_1 = 14.1\) GHz. Every stage in a chain costs bandwidth, which is why high-speed front ends have as few stages as possible.</p>
</details>

<div class="box num"><b>Numbers to remember</b>\(t_r \approx 0.35/f_{3\text{dB}}\). RC noise bandwidth is \(1.57\,f_{3\text{dB}}\). NRZ at \(R_b\): Nyquist frequency \(R_b/2\), spectral main lobe to \(R_b\). At 1550 nm, 0.1 nm = 12.5 GHz. Gaussian transform-limited pulse: \(\Delta\nu\Delta t = 0.44\).</div>

<div class="box key"><b>Key idea</b>Complex exponentials pass through any LTI system unchanged except for a complex gain \(H(f)\), so in the frequency domain convolution becomes multiplication, cascades multiply, and dB add. Bandwidth and rise time are two views of one property, linked by \(t_r \approx 0.35/f_{3\text{dB}}\); noise calculations must use the noise-equivalent bandwidth.</div>
`,
  quiz: [
    { q: "A single-pole receiver has a 10–90% rise time of 14 ps. The receiver's −3 dB bandwidth is about...", o: ["14 GHz", "25 GHz", "35 GHz", "71 GHz"], a: 1, why: "f₃dB ≈ 0.35/t_r = 0.35/14 ps = 25 GHz." },
    { q: "What is the noise-equivalent bandwidth of a single-pole filter with a 2 GHz −3 dB bandwidth?", o: ["2.0 GHz", "3.14 GHz", "1.27 GHz", "4.0 GHz"], a: 1, why: "B_N = (π/2) f₃dB = 1.57 × 2 = 3.14 GHz." },
    { q: "Random polar NRZ at 50 Gb/s has a PSD ∝ sinc²(fT). Where is the first spectral null?", o: ["25 GHz", "50 GHz", "100 GHz", "12.5 GHz"], a: 1, why: "sinc²(fT) is zero at f = 1/T = 50 GHz. The Nyquist frequency, 25 GHz, is half that." },
    { q: "At 1550 nm, a laser linewidth of 0.8 nm corresponds to about...", o: ["12.5 GHz", "100 GHz", "1 THz", "800 MHz"], a: 1, why: "Δν = cΔλ/λ² = 3×10⁸ × 0.8×10⁻⁹ / (1.55×10⁻⁶)² ≈ 100 GHz." },
    { q: "A second-order system has poles very close to the imaginary axis. The system's step response...", o: ["Rises slowly with no overshoot", "Rings with large overshoot", "Grows without bound", "Is identical to an RC response"], a: 1, why: "Poles near the jω axis mean high Q: a resonant peak in frequency and lightly damped ringing in time. Poles in the right half-plane would be unstable." },
  ],
});

MODULES.push({
  id: "sig-sampling",
  group: "Signals and systems",
  title: "Sampling and data conversion",
  minutes: 50,
  summary: "Every modern optical receiver and sensor ends in an analog-to-digital converter, and every coherent transmitter begins with a digital-to-analog converter. This chapter derives when a sampled signal can be reconstructed, what happens when the conditions fail, and how quantization and clock jitter set the converter's signal-to-noise ratio.",
  objectives: [
    "Derive the spectrum of a sampled signal and compute the aliased frequency of any tone",
    "Specify an anti-alias filter and explain why noise above the Nyquist frequency folds into the band",
    "Derive SNR = 6.02N + 1.76 dB and SNR = −20 log₁₀(2πfσ_t), and convert a measured SINAD to ENOB",
    "Compare SAR, pipeline and time-interleaved ADC architectures and explain why 100 GS/s converters are interleaved",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A coherent optical receiver for an 800 Gb/s link produces four analog signals (in-phase and quadrature for each of two polarizations), each with content up to roughly 50 GHz, and hands them to a digital signal processor. A time-of-flight LiDAR digitizes a photodiode current at about 1 GS/s to find echo arrival times. A gas sensor digitizes a lock-in output at a few samples per second. In each case: how often must the signal be sampled, how many bits does each sample need, and how precisely must the sampling instants be timed? The answers are three short derivations, each worth knowing exactly.</p>

<h2>Sampling in the frequency domain</h2>
<p>Model ideal sampling at rate \(f_s = 1/T_s\) as multiplication by an impulse train:</p>
$$x_s(t) = x(t)\sum_{n} \delta(t - nT_s) = \sum_n x(nT_s)\,\delta(t - nT_s).$$
<p>The samples \(x(nT_s)\) are the weights of the impulses. Multiplication in time is convolution in frequency, and the Fourier analysis and bandwidth chapter gave the transform of an impulse train with spacing \(T_s\) as a comb with spacing \(f_s\) and weight \(f_s\). Convolving \(X(f)\) with that comb copies the spectrum to every multiple of the sample rate:</p>
$$X_s(f) = f_s \sum_{k=-\infty}^{\infty} X(f - k f_s).$$
<p>If \(x\) is band-limited to \(|f| < B\) and \(f_s > 2B\), the copies do not overlap. An ideal low-pass filter with cutoff \(f_s/2\) then keeps only the \(k = 0\) copy and recovers \(x(t)\) exactly. In the time domain that filter's impulse response is a sinc, so the reconstruction is</p>
$$x(t) = \sum_n x(nT_s)\,\operatorname{sinc}\!\left(\frac{t - nT_s}{T_s}\right).$$
<p>This is the <b>sampling theorem</b> (Nyquist–Shannon): a signal band-limited to \(B\) is determined completely by samples taken faster than \(2B\). The frequency \(f_s/2\) is the <b>Nyquist frequency</b> of the sampler. The theorem's surprise is the word "completely": no information between samples is lost, provided the band limit holds.</p>

<h2>Aliasing</h2>
<p>When \(f_s < 2B\), the shifted copies overlap and the reconstruction filter cannot separate them. Consider a single tone \(\cos 2\pi f t\). The tone's spectral lines at \(\pm f\) are copied to \(\pm f + k f_s\); some copy always lands in \([0, f_s/2]\), at</p>
$$f_\text{alias} = \left|\,f - k f_s\,\right|, \qquad k = \operatorname{round}(f/f_s).$$
<p>The samples of the original tone and of a tone at \(f_\text{alias}\) are identical: \(\cos(2\pi f nT_s) = \cos(2\pi (f - kf_s)nT_s)\) because \(k f_s n T_s = kn\) is an integer. After sampling, no processing can tell the two apart. The mapping folds the frequency axis like a paper fan with creases at multiples of \(f_s/2\): as \(f\) increases from 0, the apparent frequency rises to \(f_s/2\), falls back to 0 at \(f_s\), rises again, and so on.</p>
<p>Aliasing is not always an error. A <b>sampling oscilloscope</b>, the instrument that displays optical eye diagrams at 100 GBd, samples a repetitive waveform at only tens or hundreds of kS/s, with each sample delayed slightly more relative to the pattern. The waveform is aliased deliberately down to a low frequency, and the instrument's bandwidth is set by the sampling gate's aperture, not by the sample rate. <b>Bandpass sampling</b> uses the same folding to digitize a narrow signal centred at a high carrier frequency with a modest sample rate.</p>

<div class="lab-slot" data-lab="sig-alias"></div>

<details class="worked" open><summary>Worked problem: where does the tone land?</summary>
<p>An ADC samples at 10 GS/s. Where do tones at 7 GHz, 13 GHz and 21.5 GHz appear?</p>
<p>7 GHz: \(k = 1\), \(|7 - 10| = 3\) GHz. 13 GHz: \(k = 1\), \(|13 - 10| = 3\) GHz as well. 21.5 GHz: \(k = 2\), \(|21.5 - 20| = 1.5\) GHz. Two different input frequencies, 7 and 13 GHz, map onto the same 3 GHz output: once sampled, the two are indistinguishable. The only defence is to remove the 7 and 13 GHz content before the sampler.</p>
</details>

<h2>Anti-alias filtering</h2>
<p>The defence is an analog <b>anti-alias filter</b> before the sampler, which attenuates everything above \(f_s/2\). No real filter drops from passband to full rejection instantly. If the wanted signal occupies \(|f| < B\), content at \(f_s - B\) aliases onto the band edge, so the filter must pass \(B\) and reject \(f_s - B\). The ratio \((f_s - B)/B\) sets how steep the filter must be: sampling at \(2.5B\) leaves a transition band from \(B\) to \(1.5B\), which a fifth- to seventh-order filter can handle for 40–60 dB of rejection. Oversampling relaxes the analog filter and moves the work into digital filtering.</p>
<p>Noise aliases too. A photodiode front end with 30 GHz of analog noise bandwidth, sampled at 20 GS/s with no anti-alias filter, folds all the noise from 10 to 30 GHz into the 0–10 GHz Nyquist band. The noise power in the band triples, a 4.8 dB SNR penalty that no later digital filter can remove. In high-speed optical receivers the anti-alias role is often played by the natural roll-off of the photodiode, amplifier and ADC input, so the front end's bandwidth must be chosen with the sample rate in mind.</p>

<h2>Quantization noise</h2>
<p>An \(N\)-bit converter maps a continuous input range of full scale \(V_\text{FS}\) onto \(2^N\) levels separated by the step \(\Delta = V_\text{FS}/2^N\), the least significant bit (LSB). The error \(e = x_q - x\) lies in \([-\Delta/2, \Delta/2]\). For a busy signal spanning many levels, the error is well modelled as uniformly distributed and uncorrelated with the signal, with mean zero and variance</p>
$$\sigma_q^2 = \frac{1}{\Delta}\int_{-\Delta/2}^{\Delta/2} e^2\,de = \frac{\Delta^2}{12}.$$
<p>Now take a full-scale sine wave, amplitude \(V_\text{FS}/2 = 2^{N-1}\Delta\), with power \((2^{N-1}\Delta)^2/2 = 2^{2N}\Delta^2/8\). The ratio of signal to quantization noise is</p>
$$\text{SNR}_q = \frac{2^{2N}\Delta^2/8}{\Delta^2/12} = 1.5\times 2^{2N}, \qquad \text{SNR}_q\,[\text{dB}] = 6.02N + 1.76.$$
<p>Each bit adds 6.02 dB (a factor of 2 in amplitude). Two qualifications matter. The noise power \(\Delta^2/12\) spreads uniformly from 0 to \(f_s/2\), so if the signal occupies only bandwidth \(B\), digital filtering to \(B\) gains \(10\log_{10}(f_s/2B)\) dB, the <b>oversampling gain</b>, worth half a bit per doubling of \(f_s\). And signals that do not use the full scale lose SNR in proportion: an optical signal with a large crest factor (peak to rms ratio), such as a 64-QAM waveform, must be backed off from full scale to avoid clipping, typically costing 8–12 dB.</p>

<h2>Effective number of bits</h2>
<p>Real converters add thermal noise, nonlinearity (harmonic distortion) and timing errors to quantization noise. The measured ratio of signal to all noise and distortion is called SINAD, and inverting the ideal formula defines the <b>effective number of bits</b>:</p>
$$\text{ENOB} = \frac{\text{SINAD}_\text{dB} - 1.76}{6.02}.$$
<p>ENOB, not the nominal resolution, is the number that matters. As of the mid-2020s, ADCs inside coherent optical DSPs run at well above 100 GS/s with nominal resolutions around 8 bits and ENOB of roughly 5 to 6 at high frequencies. A common figure of merit for comparing converters is the Walden FOM, energy per conversion step, \(P/(2^\text{ENOB} f_s)\), with state-of-the-art values in the range of a few to tens of femtojoules per step.</p>

<details class="worked"><summary>Worked problem: what does a 16-QAM receiver need?</summary>
<p>A 16-QAM coherent receiver needs an electrical SNR of about 17 dB at the decision point for the forward error correction to work, and the designers allot the ADC a noise contribution 6 dB below that, so the ADC alone must deliver 23 dB SINAD after a 10 dB back-off for peak-to-average ratio. What ENOB is needed?</p>
<p>Required full-scale SINAD: 23 + 10 = 33 dB. ENOB = (33 − 1.76)/6.02 = 5.2 bits. An 8-bit converter with ENOB 5.5 suffices, and the extra nominal bits provide margin for gain errors. If the target moved to 64-QAM (about 6 dB more SNR), the ENOB requirement would rise by one bit, and at 100 GS/s each extra effective bit is expensive.</p>
</details>

<h2>Jitter-limited SNR</h2>
<p>Suppose the sampling instant wanders randomly with rms deviation \(\sigma_t\), the <b>aperture jitter</b> (including the clock's jitter). Sampling \(x = A\sin 2\pi f t\) at \(t + \delta t\) instead of \(t\) produces an error \(\delta x \approx \dot x\,\delta t = 2\pi f A\cos(2\pi f t)\,\delta t\). Averaging over the signal phase and the jitter (assumed independent), the error power is \((2\pi f A)^2 \sigma_t^2/2\), while the signal power is \(A^2/2\):</p>
$$\text{SNR}_j = \frac{1}{(2\pi f \sigma_t)^2}, \qquad \text{SNR}_j\,[\text{dB}] = -20\log_{10}(2\pi f\,\sigma_t).$$
<p>Jitter noise grows with signal frequency, 20 dB per decade, independent of the number of bits. For high-frequency inputs, jitter rather than resolution usually limits the converter. Independent noise sources add in power, so the total is \(\text{SNR}^{-1} = \text{SNR}_q^{-1} + \text{SNR}_j^{-1} + \text{SNR}_\text{th}^{-1}\).</p>
<p>The jitter limit is the motivation for <b>photonic sampling</b>: mode-locked lasers produce pulse trains with timing jitter of a few femtoseconds or less, an order of magnitude better than electronic clocks, and optically sampled ADCs and low-noise microwave oscillators referenced to optical frequency combs exploit that.</p>

<details class="worked"><summary>Worked problem: jitter at 30 GHz</summary>
<p>An ADC digitizes a 30 GHz component with 100 fs rms aperture jitter. What SNR and ENOB does jitter alone allow? What jitter would allow 8 effective bits?</p>
<p>\(2\pi f\sigma_t = 2\pi\times3\times10^{10}\times10^{-13} = 1.88\times10^{-2}\), so \(\text{SNR}_j = 34.5\) dB, an ENOB of 5.4. For 8 effective bits (49.9 dB), \(\sigma_t = 10^{-49.9/20}/(2\pi\times3\times10^{10}) = 17\) fs. Electronic clock distribution at that level is at the edge of what has been demonstrated, which is why the ENOB of the fastest converters sits near 5 to 6.</p>
</details>

<h2>ADC architectures</h2>
<p>Three architectures cover most of the landscape; the circuit details belong to the Circuits and electronics tree.</p>
<table>
<tr><th>Architecture</th><th>Principle</th><th class="r">Typical rate per core</th><th class="r">Typical resolution</th></tr>
<tr><td>Flash</td><td>\(2^N - 1\) comparators decide in parallel</td><td class="r">up to tens of GS/s</td><td class="r">4–6 bits</td></tr>
<tr><td>Successive approximation (SAR)</td><td>Binary search with one comparator and a capacitor DAC, one bit per step</td><td class="r">10 MS/s – ~1 GS/s</td><td class="r">8–16 bits</td></tr>
<tr><td>Pipeline</td><td>Cascade of stages, each resolving a few bits and passing an amplified residue</td><td class="r">100 MS/s – a few GS/s</td><td class="r">10–14 bits</td></tr>
<tr><td>Sigma-delta</td><td>Heavy oversampling with noise shaping, then digital filtering</td><td class="r">kS/s – tens of MS/s output</td><td class="r">16–24 bits</td></tr>
</table>
<p>Flash comparators double with every bit, so flash is fast but power-hungry. SAR is the most energy-efficient, but needs \(N\) internal steps per sample. To reach 100 GS/s and beyond, designers use <b>time interleaving</b>: \(M\) slower sub-ADCs (often SAR cores), each sampling at \(f_s/M\) with clock phases staggered by \(T_s\), together produce a full-rate stream. A 128 GS/s converter might combine 64 to 128 sub-ADCs running near 1–2 GS/s each, behind a small number of very fast track-and-hold front ends. Mismatches between sub-ADCs are periodic in time with period \(M T_s\), so by the multiplication-convolution argument they create spurious tones: offset mismatch at multiples of \(f_s/M\), gain and timing mismatch at \(k f_s/M \pm f\). Interleaved converters therefore include background calibration that measures and trims the mismatches continuously.</p>

<h2>Digital-to-analog converters</h2>
<p>A DAC produces a voltage held constant for each sample period, a <b>zero-order hold</b>. The output is the sampled sequence convolved with a rectangle of length \(T_s\), so the spectrum is multiplied by \(\operatorname{sinc}(f/f_s)\): a droop of 3.9 dB at the Nyquist frequency, plus images at \(kf_s \pm f\) that an analog reconstruction filter must remove. DSPs pre-compensate the droop digitally. Coherent and high-order PAM transmitters use DACs at the same rates and similar ENOB as the receiver's ADCs, and the DAC's limited resolution and bandwidth is part of why advanced modulation formats need transmit-side equalization.</p>

<div class="box num"><b>Numbers to remember</b>Ideal SNR: 6.02N + 1.76 dB (8 bits: 49.9 dB). Jitter: \(-20\log_{10}(2\pi f\sigma_t)\); 100 fs at 30 GHz gives 34.5 dB. Zero-order-hold droop at Nyquist: 3.9 dB. Oversampling gain: 3 dB per doubling.</div>

<div class="box key"><b>Key idea</b>Sampling copies the spectrum to every multiple of the sample rate, so content above the Nyquist frequency folds irrecoverably into the band unless filtered out first. Once the band limit holds, the converter's quality is a noise budget: quantization (6 dB per bit), aperture jitter (worse at high frequency), and thermal noise, combined in power and summarized as ENOB.</div>
`,
  quiz: [
    { q: "A 26 GHz tone is sampled at 20 GS/s. At what frequency does the tone appear?", o: ["6 GHz", "4 GHz", "10 GHz", "14 GHz"], a: 0, why: "k = round(26/20) = 1, so f_alias = |26 − 20| = 6 GHz." },
    { q: "Ideal SNR of a 10-bit ADC for a full-scale sine?", o: ["60.2 dB", "61.96 dB", "58.4 dB", "50 dB"], a: 1, why: "6.02 × 10 + 1.76 = 61.96 dB." },
    { q: "An ADC's measured SINAD is 38 dB. The ADC's ENOB is...", o: ["6.0 bits", "6.3 bits", "6.6 bits", "8 bits"], a: 0, why: "ENOB = (38 − 1.76)/6.02 = 6.02 bits." },
    { q: "Doubling the input frequency at fixed aperture jitter changes the jitter-limited SNR by...", o: ["−3 dB", "−6 dB", "0 dB", "+6 dB"], a: 1, why: "SNR_j = −20 log(2πfσ_t); doubling f subtracts 20 log 2 = 6 dB." },
    { q: "Why are 100+ GS/s ADCs built from many interleaved sub-ADCs?", o: ["To increase the nominal number of bits", "Because energy-efficient architectures such as SAR cannot run at 100 GS/s in a single core", "To remove the need for an anti-alias filter", "To eliminate clock jitter"], a: 1, why: "SAR cores are efficient but need N steps per sample, limiting a single core to about a GS/s. Interleaving M cores multiplies the rate, at the cost of mismatch spurs that need calibration." },
  ],
});
