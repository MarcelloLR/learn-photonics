MODULES.push({
  id: "packaging",
  group: "Integration",
  title: "Packaging and integration",
  minutes: 40,
  summary: "Placing optical engines beside a switch or accelerator die is mostly a manufacturing problem: joining electronic and photonic chips, attaching fibre, managing heat, and reaching high yield.",
  objectives: [
    "Order pluggable, OBO, NPO, CPO and in-package optical I/O by electrical reach",
    "Explain wire-bond, flip-chip and hybrid-bond integration of electronics with photonics",
    "Compute compound yield and explain why known-good-die testing is essential",
  ],
  body: `
<h2>The integration spectrum</h2>
<table>
<tr><th>Architecture</th><th>Where the optics sit</th><th>Electrical path</th></tr>
<tr><td>Pluggable</td><td>Front-panel module</td><td>15–30 cm PCB + connector</td></tr>
<tr><td>OBO (on-board optics)</td><td>Module on the main board near the chip</td><td>A few cm of PCB</td></tr>
<tr><td>NPO (near-packaged)</td><td>On a shared substrate or socket beside the ASIC package</td><td>~1–5 cm, often socketed (replaceable)</td></tr>
<tr><td>CPO</td><td>On the ASIC's package substrate</td><td>Millimetres</td></tr>
<tr><td>Optical I/O chiplet / 3D</td><td>A chiplet next to or under the compute die, die-to-die interface</td><td>Sub-mm, parallel low-power links (e.g. UCIe-class)</td></tr>
</table>
<p>Moving down the table, energy per bit and bandwidth density improve while flexibility, serviceability and the existing supply chain erode. NPO exists precisely because some operators want most of the benefit with a socket they can still open.</p>

<h2>Optical engines</h2>
<p>An <b>optical engine (OE)</b> is the CPO building block: a <b>PIC</b> (photonic IC: waveguides, modulators, detectors, couplers) paired with an <b>EIC</b> (electronic IC: drivers, TIAs, SerDes or analog front end, control loops for heaters). A 51.2 Tb/s CPO switch might use eight 6.4 Tb/s engines arranged around the ASIC; a 102.4 Tb/s one, more or faster engines.</p>

<h2>EIC–PIC integration</h2>
<ul>
<li><b>Wire bonds</b>: simple, but each bond is ~1 nH of inductance, a real problem above ~50 GHz.</li>
<li><b>Flip-chip with micro-bumps</b>: the EIC sits face-down on the PIC; bumps at ~40–55 µm pitch, low parasitics.</li>
<li><b>Hybrid bonding</b>: direct copper-to-copper and oxide-to-oxide bonding at under 10 µm pitch. Lowest parasitics and highest density. TSMC's <b>COUPE</b> (Compact Universal Photonic Engine) stacks an EIC on a PIC this way using TSMC's SoIC technology.</li>
<li><b>Monolithic</b>: transistors and photonics on the same wafer (e.g. GlobalFoundries Fotonix). No interface at all, but the transistors are an older node than the best SerDes.</li>
</ul>
<p>The engine then connects to the ASIC through the package substrate, or in the most integrated designs through a silicon interposer or bridge, as in TSMC's CoWoS-style 2.5D packages.</p>

<h2>Fibre attach</h2>
<p>A single-mode fibre must line up with a coupler to within roughly ±0.5–1 µm to keep the extra loss under about 1 dB. Approaches:</p>
<ul>
<li><b>Active alignment</b>: power the laser, move the fibre until the signal peaks, glue. Accurate but slow and costly per fibre.</li>
<li><b>Passive alignment</b>: etched V-grooves or mechanical features position the fibre without light. Scalable, needs tight tolerances.</li>
<li><b>Detachable connectors</b>: fibres plug into the package, so the package can be soldered and tested without pigtails. Fibre pigtails don't survive solder reflow well, which makes detachable optical connectors an important enabler.</li>
</ul>

<h2>Thermal management</h2>
<p>A modern switch ASIC dissipates hundreds of watts, an AI accelerator over 1 kW, on the same substrate as the optics. Rings drift with temperature, detectors' dark current rises, lasers (if inside) degrade. Designs separate the engines thermally, share cold plates, use per-ring heater control, and increasingly rely on <b>liquid cooling</b>, which AI racks need anyway.</p>

<h2>Warpage</h2>
<p>Large packages warp as they heat and cool through assembly and operation. Optical alignment tolerances are microns, so warpage that's harmless for solder bumps can wreck coupling. Material choices, stiffeners and assembly order matter.</p>

<h2>Yield and known-good die</h2>
<p>If a package contains several independently made parts, the package only works if all of the parts work:</p>
<div class="formula">Y_package = Y_asic × (Y_engine)^N × Y_assembly</div>
<p>Eight engines at 99% each give 92%; at 95% each, only 66%. Since a failed package wastes an expensive ASIC, every engine must be fully tested (<b>known-good die</b>, KGD, or known-good engine) before the engine is attached. Wafer-level optical testing (one reason grating couplers are popular) is therefore a core capability.</p>
<div class="lab-slot" data-lab="yield"></div>

<div class="box key"><b>Key idea</b>CPO is mostly a packaging and manufacturing problem. The optical physics has been demonstrated for years; making CPO at volume, with high yield, reflow-compatible fibres, and stable thermals, is what took a decade.</div>
`,
  quiz: [
    { q: "Which has the shortest electrical path?", o: ["OBO", "NPO", "CPO", "Pluggable"], a: 2, why: "CPO places the engine on the ASIC's own package substrate." },
    { q: "Why are wire bonds problematic at high speed?", o: ["They melt", "Their inductance (~1 nH) degrades signals above tens of GHz", "They block light", "They're too short"], a: 1, why: "The parasitic inductance acts as a low-pass filter and causes reflections." },
    { q: "Eight engines each 95% good, ASIC and assembly perfect. Package yield?", o: ["95%", "~66%", "~40%", "~92%"], a: 1, why: "0.95^8 ≈ 0.66." },
    { q: "What does TSMC's COUPE do?", o: ["Makes lasers", "Stacks an electronic die on a photonic die using hybrid bonding", "Is a fibre connector", "Is a cooling system"], a: 1, why: "COUPE uses SoIC hybrid bonding to integrate EIC and PIC." },
    { q: "Why are detachable optical connectors important for CPO?", o: ["Fibre pigtails don't survive solder reflow and complicate test and assembly", "They are cheaper than fibre", "They increase bandwidth", "Ethernet requires them"], a: 0, why: "Connectors let the package go through standard assembly and be tested, then fibres are attached." },
  ],
});

MODULES.push({
  id: "products",
  group: "Integration",
  title: "Commercial systems",
  minutes: 30,
  summary: "Co-packaged optics reached production in data-centre switches between 2024 and 2026. This chapter describes those systems and the next target, optical links on accelerators.",
  objectives: [
    "Describe the architecture of a CPO switch in production",
    "Distinguish scale-out networks from scale-up fabrics and why CPO arrives in that order",
    "Name the main optical I/O chiplet and photonic interposer approaches",
  ],
  body: `
<div class="box warn"><b>About product details</b>This module reflects public announcements up to mid-2026. Specs and schedules change; check vendor sources before relying on any number.</div>

<h2>Scale-out vs scale-up</h2>
<p>An AI cluster has two networks:</p>
<ul>
<li><b>Scale-out</b>: Ethernet or InfiniBand connecting many servers or racks through switches. Links are long (metres to kilometres) and already optical. CPO's first target, because CPO replaces existing pluggables in switches.</li>
<li><b>Scale-up</b>: the very-high-bandwidth, low-latency fabric that makes a group of GPUs act like one large one (Nvidia's NVLink, the UALink consortium, and others). Today mostly <b>copper</b> inside a rack, like the cable spine in Nvidia's NVL72. As scale-up domains grow beyond a rack, and lanes hit 200G and beyond, copper reach (a metre or two) runs out. Optics on the accelerator itself is the expected answer, and potentially a far larger market than switches.</li>
</ul>

<h2>Broadcom</h2>
<p>Broadcom has shipped successive CPO versions of the Broadcom Tomahawk switch line: <b>Humboldt</b> (25.6 Tb/s, Tomahawk 4 era), <b>Bailly</b> (51.2 Tb/s Tomahawk 5 with eight 6.4 Tb/s optical engines, deployed in trials and early production with hyperscalers), and <b>Davisson</b> (102.4 Tb/s Tomahawk 6, announced 2025). The design uses parallel-fibre single-wavelength lanes, external laser modules on the front panel, and silicon photonics engines on the package substrate. Meta has publicly presented reliability results from operating Broadcom CPO switches at scale, an important data point in the serviceability debate.</p>

<h2>Nvidia</h2>
<p>At GTC 2025 Nvidia announced <b>Quantum-X Photonics</b> (InfiniBand) and <b>Spectrum-X Photonics</b> (Ethernet) switches with co-packaged silicon photonics built on TSMC's COUPE, using micro-ring modulators at 200G per lane and detachable, serviceable external laser modules. Nvidia claims around 3.5× better power efficiency than pluggables and improved resilience from removing thousands of discrete transceivers. Quantum-X Photonics was slated first (late 2025), Spectrum-X Photonics after (2026).</p>

<h2>Optical I/O chiplets and photonic interposers</h2>
<ul>
<li><b>Ayar Labs</b>: the TeraPHY optical I/O chiplet with micro-ring DWDM, fed by the Ayar Labs SuperNova multi-wavelength external laser. Targets putting optics directly on accelerators for scale-up.</li>
<li><b>Lightmatter</b>: Passage, a photonic interposer that chips sit on, routing light between them and off the package; plus co-packaged optical chiplets.</li>
<li><b>Celestial AI</b>: Photonic Fabric, optical links aimed at connecting compute to memory.</li>
<li><b>Intel</b>: demonstrated an Optical Compute Interconnect (OCI) chiplet co-packaged with a CPU, drawing on Intel's long silicon photonics history.</li>
<li>Many others (Marvell, Cisco, Ranovus, Coherent, Lumentum, and startups) work on engines, lasers, connectors and test.</li>
</ul>

<h2>Adoption order</h2>
<ol>
<li>Switches already use optics on every port, so CPO is a substitution, not a new market.</li>
<li>A switch ASIC's I/O is the chip's entire job, so the power and density gains are largest.</li>
<li>Operators can trial CPO in a few switches without changing servers.</li>
</ol>
<p>Accelerator optical I/O needs a whole new system architecture, from rack design to how memory and GPUs are disaggregated, so accelerator optics follows switches.</p>

<div class="box key"><b>Key idea</b>CPO went from lab demos to switch products in 2024–2026. The bigger long-term prize is scale-up: putting optics on GPUs and other accelerators so thousands of chips can act as one.</div>
`,
  quiz: [
    { q: "Why did CPO reach switches before GPUs?", o: ["Switches are cheaper", "CPO substitutes for optics switches already use, with the largest I/O power win", "GPUs don't need bandwidth", "Regulation"], a: 1, why: "Switch I/O is already optical and is the whole chip's job." },
    { q: "Which fabric is mostly copper inside a rack today?", o: ["Scale-out", "Scale-up", "Long-haul", "Campus"], a: 1, why: "NVLink-style scale-up uses copper within a rack; optics is needed to grow beyond one rack." },
    { q: "What modulator type does Nvidia's photonics switch use?", o: ["MZM", "Micro-ring", "EAM", "Direct-modulated VCSEL"], a: 1, why: "Nvidia's announced design uses micro-ring modulators on TSMC COUPE." },
    { q: "What is Lightmatter's Passage?", o: ["A laser", "A photonic interposer", "An InfiniBand switch", "A fibre connector"], a: 1, why: "Passage is a photonic interposer that chips sit on." },
  ],
});
