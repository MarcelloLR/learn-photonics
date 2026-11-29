MODULES.push({
  id: "future",
  group: "Context",
  title: "Outlook",
  minutes: 20,
  summary: "New modulator materials, faster lanes, and optics on every accelerator, and the open questions that will decide how far co-packaging goes.",
  objectives: [
    "Name the materials competing to replace or augment silicon modulators",
    "Explain the roadmap from switch CPO to accelerator optical I/O",
    "List the open problems you'd need to follow to stay current",
  ],
  body: `
<h2>Higher lane rates</h2>
<p>After 200G per lane comes 400G (around 200+ GBd PAM4, or more levels). Silicon depletion modulators struggle at those speeds, which invites new materials:</p>
<ul>
<li><b>Thin-film lithium niobate (TFLN)</b>: a true Pockels-effect modulator, very high bandwidth and low loss, bonded onto silicon or silicon nitride.</li>
<li><b>Barium titanate (BTO)</b>: a very strong Pockels coefficient, integrated on silicon.</li>
<li><b>Electro-optic polymers and plasmonics</b>: tiny, very fast devices with their own reliability questions.</li>
<li><b>InP and GeSi EAMs</b>: compact high-speed alternatives.</li>
</ul>

<h2>Accelerator optical I/O</h2>
<p>The expected trajectory: switch CPO (now) → optical I/O on accelerators for scale-up domains of hundreds to thousands of GPUs → optical links to pooled memory → photonic interposers routing light between chiplets inside a package. Each step needs lower pJ/bit (approaching 1 pJ/bit or below), higher bandwidth density (Tb/s per mm of edge), and lower latency.</p>

<h2>Optical switching</h2>
<p>Optical circuit switches (OCS), using MEMS mirrors or other technologies, redirect light without converting the light to electricity. Google uses OCS in TPU clusters to reconfigure topology. Combined with CPO, networks could become partly reconfigurable in light. This is distinct from photonic <i>computing</i>, which tries to do arithmetic with light.</p>

<h2>Open questions</h2>
<ul>
<li>Does field reliability data keep supporting CPO at hyperscale?</li>
<li>Will open, multi-vendor CPO ecosystems emerge, or will CPO stay tied to ASIC vendors?</li>
<li>Parallel fibre or DWDM for the next generation?</li>
<li>How long can LPO and copper keep up at 200G and 400G per lane?</li>
<li>Where will laser and packaging capacity be built, given geopolitics?</li>
</ul>

<h2>Further reading</h2>
<ul>
<li>Conferences: OFC (March, the biggest in optical communications), ECOC (September), Hot Chips, IEEE ECTC (packaging), ISSCC (circuits).</li>
<li>Standards: OIF implementation agreements, IEEE 802.3 task force slides (public and detailed).</li>
<li>Textbooks: Chrostowski and Hochberg, <i>Silicon Photonics Design</i>; Agrawal, <i>Fiber-Optic Communication Systems</i>; Razavi on high-speed circuits.</li>
</ul>

<div class="box key"><b>Key idea</b>CPO is a waypoint, not a destination: the direction of travel for decades has been to convert to light ever closer to where bits are computed.</div>
`,
  quiz: [
    { q: "Why are TFLN and BTO interesting?", o: ["They're lasers", "They offer a strong Pockels effect for faster, more efficient modulators", "They replace fibre", "They are cheaper than silicon"], a: 1, why: "Silicon lacks a Pockels effect; these materials have a strong one." },
    { q: "What does an optical circuit switch do?", o: ["Converts light to electrons and back", "Redirects light paths without electrical conversion", "Computes matrix multiplications", "Generates lasers"], a: 1, why: "OCS steers light directly, e.g. with MEMS mirrors." },
    { q: "Biggest annual optical communications conference?", o: ["CES", "OFC", "NeurIPS", "Computex"], a: 1, why: "OFC, held each March in the US." },
  ],
});

window.TIMELINE = [
  ["1970", "Corning demonstrates low-loss optical fibre (under 20 dB/km), making fibre communication practical."],
  ["1985", "Soref and Bennett quantify the plasma dispersion effect, the basis of silicon modulators (published 1987)."],
  ["2004", "Intel demonstrates a GHz-class silicon modulator, kicking off modern silicon photonics."],
  ["2007", "Luxtera (later bought by Cisco) ships early silicon photonic active optical cables."],
  ["2015", "Co-Packaged Optics and On-Board Optics consortia efforts gain momentum (COBO founded)."],
  ["2016", "Intel begins volume shipments of silicon photonics 100G transceivers."],
  ["2019", "CPO Collaboration announced by Microsoft and Facebook to define CPO requirements."],
  ["2021", "OIF begins work on 3.2T CPO module and external laser form factors."],
  ["2022", "Broadcom demonstrates 25.6T Humboldt CPO; ChatGPT launches and AI network demand surges."],
  ["2023", "51.2T switch generation; Broadcom Bailly CPO shown; 800G pluggables ramp for AI."],
  ["2024", "Broadcom ships Bailly to early customers; hyperscalers begin CPO trials; LPO debate peaks."],
  ["2025", "Nvidia announces Quantum-X and Spectrum-X Photonics; Broadcom announces 102.4T Davisson; 1.6T pluggables ramp."],
  ["2026", "First Nvidia photonics switches in deployment; focus turns to optical I/O for scale-up."],
];

window.GLOSSARY = [
  ["ASIC", "Application-specific integrated circuit, e.g. a network switch chip."],
  ["AWG", "Arrayed waveguide grating, a wavelength multiplexer/demultiplexer."],
  ["Baud", "Symbols per second. Bit rate = baud × bits per symbol."],
  ["Beachfront", "I/O bandwidth per mm of die or package edge; also called shoreline."],
  ["BER", "Bit error ratio: errored bits divided by total bits."],
  ["C-band", "1530–1565 nm, lowest fibre loss, used for long haul."],
  ["CEI", "OIF's Common Electrical I/O specifications (XSR, VSR, MR, LR)."],
  ["Coherent optics", "Encoding data in amplitude, phase and polarization, detected with a local oscillator."],
  ["COUPE", "TSMC's Compact Universal Photonic Engine, stacking an EIC on a PIC."],
  ["CPO", "Co-packaged optics: optical engines in the same package as the switch or compute chip."],
  ["CTLE", "Continuous-time linear equalizer; analog high-frequency boost."],
  ["CWDM", "Coarse WDM with 20 nm spacing (1271/1291/1311/1331 nm)."],
  ["dBm", "Power relative to 1 mW on a log scale. 0 dBm = 1 mW."],
  ["DFB laser", "Distributed-feedback laser; single-wavelength source with an internal grating."],
  ["DFE", "Decision-feedback equalizer; cancels ISI from already-decided symbols."],
  ["DR4 / DR8", "Parallel single-mode optics with 4 or 8 fibre pairs, 500 m reach."],
  ["DSP", "Digital signal processor; in a module, the retimer that equalizes and cleans the signal."],
  ["DWDM", "Dense WDM, channel spacing of 200 GHz or less."],
  ["EAM", "Electro-absorption modulator; changes absorption with electric field."],
  ["EIC", "Electronic IC: drivers, TIAs and control for the photonics."],
  ["ELS / ELSFP", "External laser source; ELSFP is the OIF's pluggable form factor for the external laser."],
  ["Extinction ratio", "Ratio of optical power in the 'on' and 'off' states of a modulated signal."],
  ["FEC", "Forward error correction; e.g. RS(544,514) KP4 in Ethernet."],
  ["FFE", "Feed-forward equalizer; FIR filter on Tx or Rx."],
  ["FSR", "Free spectral range: spacing between adjacent resonances of a ring."],
  ["Grating coupler", "Surface coupler between fibre and chip; easy to test, narrowband."],
  ["Edge coupler", "Coupler at a chip facet; low loss, broadband."],
  ["Hybrid bonding", "Direct Cu-Cu plus dielectric bonding at very fine pitch."],
  ["IM/DD", "Intensity modulation with direct detection."],
  ["ISI", "Inter-symbol interference: symbols smearing into neighbours."],
  ["KGD", "Known-good die: tested before assembly into a costly package."],
  ["LPO", "Linear pluggable optics: no DSP in the module."],
  ["LRO", "Linear receive optics: retimed transmit, linear receive."],
  ["MPO", "Multi-fibre push-on connector for fibre ribbons."],
  ["MRM", "Micro-ring modulator; compact, resonant, thermally sensitive."],
  ["MZM", "Mach-Zehnder modulator; interferometric, broadband."],
  ["NPO", "Near-packaged optics: optics on a shared substrate or socket next to the ASIC."],
  ["NRZ", "Two-level signaling, 1 bit per symbol."],
  ["Nyquist frequency", "Half the baud rate; where channel loss is quoted."],
  ["O-band", "1260–1360 nm; zero dispersion in standard fibre, used in data centres."],
  ["OBO", "On-board optics; modules mounted on the main board."],
  ["OCS", "Optical circuit switch; redirects light without electrical conversion."],
  ["OE", "Optical engine: PIC plus EIC, the CPO building block."],
  ["OIF", "Optical Internetworking Forum, which writes CEI and CPO implementation agreements."],
  ["PAM4", "Four-level signaling, 2 bits per symbol."],
  ["pJ/bit", "Energy per bit; power = pJ/bit × bit rate."],
  ["PIC", "Photonic IC: waveguides, modulators, detectors."],
  ["Plasma dispersion effect", "Free-carrier density changes silicon's index and absorption."],
  ["PM fibre", "Polarization-maintaining fibre, often used for external laser feeds."],
  ["PSM", "Parallel single mode: one lane per fibre."],
  ["Q factor", "Resonance wavelength divided by linewidth; sharpness of a ring."],
  ["Responsivity", "Photodetector current per optical watt (A/W)."],
  ["RIN", "Relative intensity noise of a laser."],
  ["Scale-out", "Switch-based network among servers and racks."],
  ["Scale-up", "High-bandwidth fabric making many accelerators act as one (NVLink, UALink)."],
  ["SerDes", "Serializer/deserializer, the chip's high-speed I/O circuit."],
  ["SMF", "Single-mode fibre, ~9 µm core."],
  ["SOI", "Silicon-on-insulator; the silicon photonics substrate."],
  ["TFLN", "Thin-film lithium niobate, a Pockels-effect modulator material."],
  ["TIA", "Transimpedance amplifier: photocurrent to voltage."],
  ["UCIe", "Universal Chiplet Interconnect Express, a die-to-die standard."],
  ["VCSEL", "Vertical-cavity surface-emitting laser, usually 850 nm."],
  ["Wall-plug efficiency", "Optical power out divided by electrical power in."],
  ["WDM", "Wavelength-division multiplexing: many wavelengths per fibre."],
  ["XSR", "Extra-short-reach SerDes for die-to-die or die-to-optics on a package."],
];
