MODULES.push({
  id: "lasers",
  group: "Silicon photonics",
  title: "Light sources",
  minutes: 25,
  summary: "Silicon cannot emit light efficiently, so the laser is a separate component. Whether the laser sits inside the package or outside shapes CPO's power, reliability and serviceability.",
  objectives: [
    "Explain why lasers are made from III-V materials",
    "Compare external, hybrid, heterogeneous and monolithic laser integration",
    "Argue why most CPO systems put the laser outside the package",
  ],
  body: `
<h2>Silicon as an emitter</h2>
<p>Silicon has an <b>indirect bandgap</b>: an electron dropping to the valence band also needs a change in momentum, so the electron usually releases heat instead of a photon. Efficient lasers use <b>direct-bandgap III-V</b> compounds: indium phosphide (InP) and InP-based alloys (InGaAsP, AlGaInAs) for 1310 and 1550 nm, gallium arsenide for 850 nm VCSELs.</p>

<h2>Laser types</h2>
<ul>
<li><b>DFB (distributed feedback)</b>: a grating inside the laser picks one wavelength. The standard single-frequency source for O-band transceivers and external laser modules.</li>
<li><b>VCSEL</b>: vertical-cavity, emits from the surface; cheap and efficient at 850 nm for multimode links.</li>
<li><b>Comb and multi-wavelength sources</b>: emit many evenly spaced wavelengths at once, or bundle several DFBs, to feed WDM ring-based engines.</li>
</ul>

<h2>Laser integration</h2>
<table>
<tr><th>Approach</th><th>How</th><th>Pros</th><th>Cons</th></tr>
<tr><td>External laser source (ELS)</td><td>Laser in a separate module, light delivered to the package by fibre</td><td>Laser is cool, serviceable, swappable; package has no laser to fail</td><td>Extra fibres and connectors, more coupling loss, polarization-maintaining fibre often needed</td></tr>
<tr><td>Hybrid (flip-chip)</td><td>Finished InP laser die bonded onto the photonic chip</td><td>Efficient coupling; uses proven lasers</td><td>Precise alignment; laser sits in the hot package</td></tr>
<tr><td>Heterogeneous</td><td>InP wafer bonded to silicon, then processed as one</td><td>Wafer-scale, dense, many lasers</td><td>Complex process; few suppliers (Intel built this)</td></tr>
<tr><td>Monolithic</td><td>Grow III-V (e.g. quantum dots) directly on silicon</td><td>Ultimate integration</td><td>Still maturing; defects from lattice mismatch</td></tr>
</table>

<h2>Thermal effects</h2>
<p>Laser efficiency and lifetime both fall with temperature. A DFB's threshold current rises and output power drops as the laser heats, and wear-out mechanisms accelerate. Historically, lasers are the least reliable component in an optical link. Put one next to a 1 kW ASIC and you make both problems worse. Meanwhile the laser is often the largest single consumer of power in the optical part of the link, since <b>wall-plug efficiency</b> (light out over electricity in) for these lasers is commonly in the 10–30% range, and the light must survive several lossy couplings before reaching the modulator.</p>

<div class="box num"><b>Numbers to remember</b>
If a modulator needs ~0 dBm (1 mW) per lane and there's 6 dB of loss from laser to modulator, the laser must emit 4 mW. At 20% wall-plug efficiency that's 20 mW of electricity per lane, before any cooling. Multiply by thousands of lanes.</div>

<h2>External laser sources</h2>
<p>Most production CPO switches (Broadcom's and Nvidia's among them) put the lasers in separate, front-panel-serviceable laser modules and pipe light into the package. One laser can be split to feed several modulators. The OIF standardized a form factor for this, the <b>External Laser Small Form Factor Pluggable (ELSFP)</b>. The cost: polarization-maintaining fibre, extra connectors, and a few more dB of loss, which is paid for with more laser power.</p>

<h2>Key specifications</h2>
<ul>
<li>Output power per wavelength (often tens of mW for an ELS split many ways)</li>
<li>Wavelength accuracy and stability, critical for ring-based WDM</li>
<li>Relative intensity noise (RIN), which becomes a penalty in PAM4 links</li>
<li>Reliability, measured as FIT (failures per billion device-hours)</li>
</ul>

<div class="box key"><b>Key idea</b>In CPO the laser is the part you most want to replace in the field and least want next to a hot chip. That single fact explains the external laser architecture.</div>
`,
  quiz: [
    { q: "Why can't silicon make an efficient laser?", o: ["Silicon is opaque at 1310 nm", "Silicon has an indirect bandgap", "Silicon is too expensive", "Silicon is a conductor"], a: 1, why: "Indirect-bandgap materials mostly recombine non-radiatively." },
    { q: "Main reason CPO switches use external laser sources?", o: ["Higher data rate", "Serviceability and keeping the laser away from heat", "Lower fibre count", "Required by Ethernet"], a: 1, why: "Lasers are the most failure-prone and heat-sensitive part, so they're kept outside and pluggable." },
    { q: "A laser needs to deliver 2 mW past 6 dB of loss. What must the laser emit?", o: ["~8 mW", "~3 mW", "~12 mW", "~0.5 mW"], a: 0, why: "6 dB ≈ 4×, so 2 mW × 4 = 8 mW." },
    { q: "What does ELSFP stand for?", o: ["Extended Long-reach Small Fibre Port", "External Laser Small Form Factor Pluggable", "Edge-Launched Silicon Photonic", "Electrical Low-Speed Front Panel"], a: 1, why: "ELSFP is OIF's form factor for front-panel external laser modules." },
  ],
});

MODULES.push({
  id: "mux",
  group: "Silicon photonics",
  title: "Multiplexing",
  minutes: 25,
  summary: "Bandwidth per fibre grows through faster symbols, more levels, more wavelengths or more fibres. Each choice moves the difficulty somewhere else in the system.",
  objectives: [
    "List the five knobs for adding bandwidth to an optical link",
    "Decode names like 800G-DR8 and 2×FR4",
    "Compare parallel-fibre CPO with DWDM micro-ring CPO",
  ],
  body: `
<h2>Scaling dimensions</h2>
<ol>
<li><b>Faster symbols</b> (higher baud): limited by modulator, driver and detector bandwidth.</li>
<li><b>More bits per symbol</b>: NRZ to PAM4 (and maybe PAM6/8), paid for in SNR.</li>
<li><b>More wavelengths per fibre</b> (WDM).</li>
<li><b>More fibres</b> (parallel single-mode, PSM).</li>
<li><b>Polarization and phase</b>: coherent optics, which data centres mostly avoid for cost and power.</li>
</ol>

<h2>IM/DD vs coherent</h2>
<p><b>Intensity modulation, direct detection (IM/DD)</b> encodes data only in light intensity and detects the intensity with a photodiode. Simple, cheap, low power, and used for nearly all intra-data-centre links including CPO. <b>Coherent</b> optics uses phase, amplitude and polarization with a local-oscillator laser and heavy DSP. Coherent optics dominates long-haul and data-centre interconnect over tens of km. Lighter "coherent-lite" designs are being explored for campus distances.</p>

<h2>Transceiver nomenclature</h2>
<table>
<tr><th>Name</th><th>Meaning</th></tr>
<tr><td>400G-DR4</td><td>4 fibre pairs, 100G each, single wavelength, 500 m</td></tr>
<tr><td>800G-DR8</td><td>8 fibre pairs × 100G, 500 m</td></tr>
<tr><td>800G-2×FR4</td><td>Two 400G links, each 4 CWDM wavelengths × 100G on one fibre pair, 2 km</td></tr>
<tr><td>1.6T-DR8</td><td>8 fibre pairs × 200G</td></tr>
</table>
<p>DR = 500 m, FR = 2 km, LR = 10 km (roughly). CWDM grid: 1271, 1291, 1311, 1331 nm (20 nm spacing, wide enough that uncooled lasers can drift). DWDM uses spacing of 100–200 GHz (under 1 nm), which requires precise, temperature-controlled lasers or filters.</p>

<h2>Parallel fibre vs DWDM</h2>
<table>
<tr><th></th><th>Parallel fibre, one wavelength</th><th>DWDM on micro-rings</th></tr>
<tr><td>Per fibre</td><td>One lane (100–200G)</td><td>8–16+ wavelengths</td></tr>
<tr><td>Fibre count</td><td>High (thousands per switch)</td><td>Low</td></tr>
<tr><td>Laser</td><td>Simple single-wavelength ELS</td><td>Multi-wavelength or comb source</td></tr>
<tr><td>Thermal control</td><td>Easier (MZM or rings at one λ)</td><td>Every ring locked to a separate λ</td></tr>
<tr><td>Who</td><td>Most CPO switches today</td><td>Optical I/O chiplets (e.g. Ayar Labs)</td></tr>
</table>
<p>Each fibre has a 125 µm glass diameter, and fibre arrays are typically at 127 µm or 250 µm pitch. A 102.4 Tb/s switch at 200G per lane needs 512 transmit plus 512 receive fibres plus laser feed fibres, routed from the package to the front panel without breaking. That's why WDM, which divides fibre count by the number of wavelengths, becomes attractive as bandwidth grows.</p>

<h2>Breakout</h2>
<p>A DR8 port can be broken out into eight independent 100G (or 200G) links to eight different servers. Parallel-fibre CPO keeps this flexibility, which network operators value highly.</p>

<div class="box key"><b>Key idea</b>Bandwidth = baud × bits/symbol × wavelengths × fibres. CPO designs differ mainly in which of those factors they lean on, and each choice moves the difficulty somewhere else: to the laser, the thermal control, or the fibre handling.</div>
`,
  quiz: [
    { q: "What does '800G-DR8' describe?", o: ["8 wavelengths on one fibre", "8 parallel fibre pairs at 100G each", "8 km reach", "800 GBd"], a: 1, why: "DR8 means 8 parallel single-mode lanes, 500 m reach." },
    { q: "Why does CWDM use 20 nm spacing?", o: ["Fibre can't carry closer wavelengths", "So uncooled lasers can drift without colliding", "Required by PAM4", "To reduce dispersion"], a: 1, why: "Wide spacing tolerates temperature drift, avoiding expensive laser cooling." },
    { q: "Main benefit of DWDM in CPO?", o: ["No lasers needed", "Far fewer fibres for the same bandwidth", "No thermal control", "Coherent detection"], a: 1, why: "Many wavelengths per fibre divide the fibre count." },
    { q: "Which detection scheme do nearly all intra-data-centre links use?", o: ["Coherent", "IM/DD", "Heterodyne radio", "Quantum key distribution"], a: 1, why: "Intensity modulation with direct detection is simplest and cheapest." },
  ],
});
