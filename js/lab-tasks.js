// Guided exercises for each lab: a question the lab answers, then tasks that check themselves
// against the lab's live state (el.state) and explain the result once reached.
const near = (a, b, tol) => Math.abs(a - b) <= tol;

const LAB_GUIDES = {
  power: {
    goal: "How does interconnect power scale with switch bandwidth, and which part of the link has to go to cut that power?",
    tasks: [
      { do: "Predict: if bandwidth doubles and energy per bit stays fixed, what happens to power? Set the switch bandwidth to 51.2 Tb/s and read the pluggable total.", check: (s) => near(s.bw, 51.2, 0.1),
        why: "About 1.1 kW for pluggables, comparable to the switch chip itself. Move back to 102.4 Tb/s and the total doubles: P = E·B, so unless energy per bit falls, every generation doubles the interconnect bill." },
      { do: "Try to make LPO as efficient as CPO by lowering only the LPO module energy.", check: (s) => s.lm <= 2.5,
        why: "Even with a nearly free module, LPO stays above CPO, because the host's long-reach SerDes (6 pJ/b here) still drives a long, lossy board channel. Removing the DSP isn't enough; the channel itself has to get short." },
      { do: "Now raise the CPO engine energy until CPO's total exceeds LPO's.", check: (s) => s.cpo > s.lpo,
        why: "The CPO engine can be several times worse than the engine's target before CPO loses, because CPO no longer pays for a long-reach SerDes. That margin is why the industry tolerates CPO's packaging difficulty." },
    ],
  },
  budget: {
    goal: "Where does a CPO lane's optical power go, and what is needed to close the link?",
    tasks: [
      { do: "Predict which loss is largest. Then raise the split from 4 to 8 lanes per laser.", check: (s) => s.split >= 8,
        why: "Each doubling of the split costs 3 dB (10·log₁₀2), so 8 lanes cost 9 dB, now the largest single term, and the link no longer closes. Sharing lasers saves lasers but divides their power." },
      { do: "Restore at least 1 dB of margin without touching the laser power or the split.", check: (s) => s.split >= 8 && s.laser <= 12 && s.margin >= 1,
        why: "You had to find about 1.7 dB in couplers, connectors, the modulator or penalties. Real designs fight over tenths of a dB at every interface, because the alternative is a stronger, hotter laser." },
      { do: "Lengthen the fibre to 2 km. How does that compare with one extra connector?", check: (s) => s.km >= 2,
        why: "2 km costs about 0.5 dB more than 500 m, roughly one connector. In data-centre optics, distance is cheap and interfaces are expensive." },
      { do: "Make the receiver worse: set the receiver sensitivity to −6 dBm, then recover 1 dB of margin using laser power only.", check: (s) => s.sens >= -6 && s.margin >= 1,
        why: "Every dB of receiver sensitivity lost is a dB more laser output. Lasers above about 15 dBm run hot and less efficiently, which is why receiver noise and coupling loss show up in the laser's power bill." },
    ],
  },
  channel: {
    goal: "How do board material, length, lane rate and via stubs decide how much loss a SerDes must equalize?",
    tasks: [
      { do: "Predict the reach class for standard FR-4. Then set Dk to about 4.2 and Df to about 0.020.", check: (s) => s.dk >= 4.1 && s.df >= 0.019,
        why: "The dielectric term grows tenfold and the channel goes beyond long reach. That's why 200G switches use ultra-low-loss laminates, or route lanes through flyover cables instead of the board." },
      { do: "Put Df back to 0.002, then halve the lane rate to about 106 Gb/s.", check: (s) => s.df <= 0.0025 && s.rate <= 110,
        why: "Halving the rate halves the Nyquist frequency: dielectric loss halves and conductor loss falls by √2. Each doubling of lane rate roughly doubles the loss of the same physical path." },
      { do: "Return to 212.5 Gb/s and add a 1.5 mm via stub.", check: (s) => s.rate >= 200 && s.stub >= 1.4,
        why: "The stub resonates near 30 GHz, inside the signal band, cutting a notch that equalizers handle poorly. Boards for 200G lanes are back-drilled to remove stubs." },
      { do: "Remove the stub and switch to NRZ (2 levels) at 212.5 Gb/s.", check: (s) => s.M === 2 && s.rate >= 200 && s.stub === 0,
        why: "Nyquist doubles to 106 GHz and so, roughly, does the loss: tens of dB more. PAM4 costs 9.5 dB of SNR; on a channel like this PAM4 saves far more than that, which is why PAM4 replaced NRZ." },
    ],
  },
  eye: {
    goal: "How do bandwidth, noise and the number of levels close an eye, and how much can pre-emphasis recover?",
    tasks: [
      { do: "With NRZ and zero noise, lower the channel bandwidth until the eye closes completely.", check: (s) => s.lv === 2 && s.noise === 0 && s.open <= 0,
        why: "No noise at all, yet the eye closed: inter-symbol interference alone closed the eye. Because ISI is deterministic, an equalizer can remove ISI, unlike noise." },
      { do: "Switch to PAM4, still with no noise, and raise the bandwidth until the eye just opens.", check: (s) => s.lv === 4 && s.noise === 0 && s.open > 0,
        why: "PAM4 needed roughly twice the bandwidth NRZ did (about 0.3× baud against 0.13×), because each of the three PAM4 eyes is a third the height, so the same ISI closes each eye sooner." },
      { do: "Lower the bandwidth to 0.25× baud, where the PAM4 eye is closed, and open the eye using only pre-emphasis.", check: (s) => s.lv === 4 && s.bw <= 0.26 && s.eq > 0 && s.open > 0.15,
        why: "Pre-emphasis boosts transitions to cancel the channel's smearing. Pre-emphasis works here, but pre-emphasis reduces the steady-state swing; on a lossier channel the receiver's DFE or DSP has to do the rest." },
      { do: "Add noise of 0.04 and compare: get an NRZ eye at least 30% open at these settings.", check: (s) => s.lv === 2 && s.noise >= 0.04 && s.open >= 0.3,
        why: "Switch back to PAM4 at the same noise and the PAM4 eye is marginal or closed. That's the 9.5 dB PAM4 penalty, made visible." },
    ],
  },
  equalizer: {
    goal: "What can each equalizer do to a smeared pulse, and what can't each equalizer do?",
    tasks: [
      { do: "All equalization is off and the eye is closed. Predict whether DFE alone can open the eye, then try using DFE taps only (both FFE taps at 0).", check: (s) => s.pre === 0 && s.post === 0 && s.dfe > 0 && s.eyeB > 0,
        why: "DFE subtracts post-cursor ISI using past decisions, without shrinking the main cursor or amplifying noise. Count the taps you needed: each removes one UI of tail." },
      { do: "Set DFE to 0 and open the eye using only the transmit post-cursor tap.", check: (s) => s.dfe === 0 && s.pre === 0 && s.post < 0 && s.eyeB > 0,
        why: "TX FFE works too, but the main cursor shrank: taps share a fixed swing (Σ|c| = 1). FFE trades signal amplitude for less ISI, and on a lossier channel there isn't enough amplitude to trade." },
      { do: "Set the reflection to 0.25 at a delay of 8 UI, then find the fewest DFE taps that open the eye.", check: (s) => s.echo >= 0.25 && s.dly >= 8 && s.eyeB > 0,
        why: "The DFE must reach all the way out to the echo at 8 UI. Reflections from connectors and vias land many UI after the main pulse, which is why ADC-DSP receivers with 20–40 taps took over at 100G." },
      { do: "Lower the channel bandwidth to 0.12× baud and try every combination.", check: (s) => s.bw <= 0.12,
        why: "At some loss no combination of short FFE and DFE opens the eye: the main cursor is too small and pre-cursor ISI can't be fed back. Real receivers add CTLE gain and long DSP, at a power cost. Or the channel gets shorter, which is CPO's answer." },
    ],
  },
  slab: {
    goal: "How do a waveguide's thickness, index contrast and wavelength decide how many modes the waveguide carries?",
    tasks: [
      { do: "At 1550 nm with a silicon core, predict the thickness where a second mode appears. Then increase the thickness until the second mode appears.", check: (s) => near(s.lam, 1.55, 0.011) && s.n1 >= 3.4 && s.modes >= 2,
        why: "The second mode appears near 245 nm, matching d = λ/(2·NA). The industry's 220 nm silicon layer sits just below 245 nm." },
      { do: "Set the thickness to 220 nm and shorten the wavelength to 1310 nm.", check: (s) => near(s.d, 220, 5) && s.lam <= 1.32 && s.n1 >= 3.4,
        why: "A second mode now just exists: 220 nm is right at the edge in the O-band. Real channel waveguides are also etched laterally, and designs keep any second mode weakly guided or filter the second mode out." },
      { do: "Thin the core below 60 nm and watch n_eff and the share of power in the core.", check: (s) => s.d <= 60,
        why: "n_eff approaches the cladding index and most of the power moves into the oxide: the mode grows to microns. This is exactly how an inverse-taper edge coupler enlarges the mode to meet a fibre." },
      { do: "Change the core to silicon nitride (index about 2.0) at 1310 nm and find the nitride single-mode limit.", check: (s) => near(s.n1, 2.0, 0.06) && s.lam <= 1.32 && s.modes >= 2,
        why: "About 470 nm. Lower contrast means a thicker single-mode core and a bigger mode: gentler bends are needed, but scattering loss is far lower." },
    ],
  },
  ring: {
    goal: "What sets a ring's resonance spacing and sharpness, and why do rings need active temperature control?",
    tasks: [
      { do: "Predict how the FSR changes if you halve the radius. Then set the radius to 2.5 µm and the view span to 30 nm.", check: (s) => s.R <= 2.5 && s.span >= 25,
        why: "FSR doubles, to about 26 nm: FSR = λ²/(n_g·2πR). Small rings leave room for many WDM channels between successive resonances." },
      { do: "Return to 5 µm and a 2 nm span. Cool the ring by 1 °C.", check: (s) => s.R >= 4.9 && s.span <= 3 && s.dT <= -1,
        why: "The resonance shifts about 55 pm, a third of the resonance linewidth, and transmission at the laser rises sharply. One degree disturbs a Q = 8,000 ring." },
      { do: "Without changing the temperature, use the heater to put the resonance back on the laser (transmission below 5%).", check: (s) => s.dT <= -1 && s.tLaser < 0.05,
        why: "Heaters can only add heat, so rings are designed to sit slightly short of the laser wavelength and be heated onto the laser wavelength. A feedback loop must keep doing this as the chip's temperature changes: that's the tuning power the modulator chapter prices." },
      { do: "Raise Q to 30,000 and read the photon lifetime and optical bandwidth.", check: (s) => s.Q >= 30000,
        why: "The linewidth narrows to about 44 pm and light lingers ~20 ps, limiting modulation to roughly 8 GHz. Higher Q is more efficient but slower and even more sensitive to temperature." },
    ],
  },
  mzm: {
    goal: "Where on the Mach-Zehnder's cos² curve should a modulator operate, and what limits how hard the modulator can be driven?",
    tasks: [
      { do: "Set NRZ and move the bias to 0° (the null).", check: (s) => s.pam === 2 && s.bias <= 3,
        why: "At the null, +V and −V give the same output because the curve is symmetric there: almost no optical modulation amplitude. Bias decides where on the curve the drive acts." },
      { do: "Switch to PAM4 and find the bias that makes the four levels most evenly spaced (evenness above 90%).", check: (s) => s.pam === 4 && s.evenness >= 0.9,
        why: "Quadrature (90°) is the inflection point, the steepest and most linear part of the curve. A heater holds the bias there against drift." },
      { do: "At quadrature, increase the swing until the swing equals Vπ.", check: (s) => s.pam === 4 && s.vpp >= s.vpi * 0.97,
        why: "OMA grows, but the outer levels compress against the curve's flat top and bottom, and evenness falls. PAM4 trades swing for linearity, so drivers run well below Vπ." },
      { do: "Halve Vπ (a more efficient modulator) and reduce the swing until evenness is above 90% again.", check: (s) => s.pam === 4 && s.vpi <= 2.1 && s.evenness >= 0.9,
        why: "The same linear part of the curve now needs half the voltage, and drive energy (∝ V²) falls by four. That's why VπL is the modulator figure of merit." },
    ],
  },
  depletion: {
    goal: "How do doping and drive voltage trade efficiency against loss and capacitance in a silicon depletion modulator?",
    tasks: [
      { do: "Predict what doubling the doping does. Then raise the doping to about 1×10¹⁸ cm⁻³.", check: (s) => s.logN >= 17.95,
        why: "VπL improves because each nanometre of depletion removes more carriers, but doping loss about doubles and the thinner depletion layer raises capacitance. Efficiency, loss and speed move together." },
      { do: "Find a design with VπL below 2.5 V·cm and MZM loss under 3 dB.", check: (s) => s.VpiL < 2.5 && s.lossMZM < 3,
        why: "You probably had to balance doping against length. Real silicon MZMs land at 1.5–3 V·cm and a few dB of loss: there is no free lunch from free carriers." },
      { do: "Increase the drive swing to 4 V. Does VπL improve or worsen?", check: (s) => s.V >= 3.9,
        why: "VπL worsens: depletion width grows only as √V, so each extra volt removes fewer carriers. Depletion modulators are most efficient at small swings, which suits low-voltage CMOS drivers." },
      { do: "Shrink the ring radius to 2.5 µm and read the ring's energy per bit.", check: (s) => s.R <= 2.5,
        why: "Capacitance and energy fall with circumference, to a few fJ/bit. Rings sit at the low-energy end because they are tiny, though their tuning power (not shown here) often dominates." },
    ],
  },
  coupling: {
    goal: "Why is coupling fibre to a silicon chip so hard, and how does mode size trade against alignment tolerance?",
    tasks: [
      { do: "Predict the loss of butt-coupling fibre to a bare silicon wire. Then set the chip mode to 0.5 µm and the offset to 0.", check: (s) => s.m2 <= 0.55 && s.d <= 0.05,
        why: "About 19 dB: 99% of the light is lost. Every silicon photonic chip needs a mode converter at the fibre interface." },
      { do: "Expand the chip mode to match the fibre's.", check: (s) => Math.abs(s.m2 - s.m1) <= 0.3 && s.d <= 0.05,
        why: "Matched modes couple with essentially no loss. That's the job of an inverse taper or a grating coupler." },
      { do: "Keeping the modes matched, find the offset that costs 1 dB.", check: (s) => Math.abs(s.m2 - s.m1) <= 0.3 && s.m1 >= 8 && s.loss >= 0.9 && s.loss <= 1.15,
        why: "About ±2.2 µm for 9.2 µm modes, a generous tolerance by photonics standards." },
      { do: "Now use a 3 µm lensed fibre and a 3 µm chip mode. What is the 1 dB tolerance?", check: (s) => s.m1 <= 3.2 && s.m2 <= 3.2 && Math.abs(s.m1 - s.m2) <= 0.3,
        why: "Only about ±0.7 µm. Small modes save chip area but demand sub-micron alignment, the central problem of fibre attach in packaging." },
    ],
  },
  yield: {
    goal: "Why does a CPO package's yield collapse as engine count grows, and what does testing buy?",
    tasks: [
      { do: "Predict what fraction of packages work with 8 untested engines at 95%. Then raise test coverage to 90%.", check: (s) => s.kgd >= 90 && s.n === 8,
        why: "Untested, only about 64% of packages work, and every failure scraps an expensive ASIC. Catching 90% of bad engines before attach lifts yield above 90% and cuts the cost of a good package sharply." },
      { do: "Set coverage back to 0 and double the engines to 16.", check: (s) => s.kgd === 0 && s.n >= 16,
        why: "Yield falls to about 40%: package yield compounds as yield^N. More engines per package, as bandwidth grows, make testing every engine non-negotiable." },
      { do: "With 16 engines, find the test coverage that brings package yield back above 90%.", check: (s) => s.n >= 16 && s.y >= 0.9,
        why: "Close to complete coverage, plus a high attach yield. Known-good-die testing, including wafer-level optical test, is a core CPO capability." },
    ],
  },
};

// Guides that tree lab files register before this file loads.
Object.assign(LAB_GUIDES, window.EXTRA_GUIDES || {});
