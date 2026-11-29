MODULES.push({
  id: "tradeoffs",
  group: "Judgement",
  title: "System trade-offs",
  minutes: 30,
  summary: "Co-packaged optics saves energy but changes how networks are built, bought and repaired. This chapter weighs those costs against the savings.",
  objectives: [
    "Build a per-bit power breakdown for DSP pluggable, LPO and CPO",
    "Explain the blast-radius and serviceability objections and the answers to them",
    "Know which standards bodies shape CPO",
  ],
  body: `
<h2>Energy per bit</h2>
<p>Illustrative numbers (they vary by generation and vendor; use the <a href="#/labs/power">switch power lab</a> to change them):</p>
<table>
<tr><th>Path</th><th class="r">Host SerDes</th><th class="r">Module / engine</th><th class="r">Total</th></tr>
<tr><td>DSP pluggable</td><td class="r">~4–6 pJ/b</td><td class="r">~15–18 pJ/b</td><td class="r">~20 pJ/b</td></tr>
<tr><td>LPO</td><td class="r">~5–7 pJ/b</td><td class="r">~7–10 pJ/b</td><td class="r">~12–16 pJ/b</td></tr>
<tr><td>CPO</td><td class="r">~1–2 pJ/b</td><td class="r">~4–6 pJ/b incl. laser</td><td class="r">~5–8 pJ/b</td></tr>
<tr><td>Optical I/O chiplet (target)</td><td class="r" colspan="2">die-to-die + engine</td><td class="r">a few pJ/b or less</td></tr>
</table>
<p>For a 102.4 Tb/s switch, every 1 pJ/bit is about 100 W. Going from 20 to 6 pJ/bit saves ~1.4 kW per switch, before counting the cooling that would have removed that heat.</p>

<h2>Cost</h2>
<p>Optics is commonly measured in <b>$/Gb/s</b>. CPO can cut cost by removing DSPs, module housings, and duplicated electronics, and by sharing lasers across lanes. Against that: expensive advanced packaging, test, lower early volumes, and the risk of scrapping an ASIC if an engine fails. Most analyses expect CPO's cost advantage to grow with volume and with lane speed.</p>

<h2>Reliability and blast radius</h2>
<p>With pluggables, a failed transceiver affects one port and is swapped in minutes. With CPO, a failed engine is part of a package worth thousands of dollars that serves up to the whole switch. Answers the industry has converged on:</p>
<ul>
<li>Move the least reliable part, the <b>laser</b>, outside to a pluggable ELS.</li>
<li>Use redundancy: spare lanes or wavelengths, laser sharing with failover.</li>
<li>Prove reliability with field data: hyperscalers such as Meta have published large device-hour studies of CPO switches with failure rates at or below pluggables.</li>
<li>Note that removing thousands of discrete modules (each module with a separate connector, DSP and handling risk) also removes failure points. Dirty or mishandled connectors are a large share of real-world link problems.</li>
</ul>

<h2>Operations and ecosystem</h2>
<p>Pluggables created a rich multi-vendor market: an operator can buy switches from one vendor and optics from several, qualify them independently, and play suppliers against each other. CPO bundles the optics with the ASIC vendor's package, which concentrates supplier power. Standards and multi-source agreements aim to restore some of that openness.</p>

<h2>Standards</h2>
<ul>
<li><b>OIF</b>: CEI electrical specs (XSR, VSR, LR), the 3.2T CPO module implementation agreement, ELSFP external laser form factor.</li>
<li><b>IEEE 802.3</b>: Ethernet PHYs, including 802.3dj for 200G per lane (800G and 1.6T Ethernet).</li>
<li><b>COBO</b>: on-board optics specifications.</li>
<li><b>UCIe</b>: die-to-die chiplet interface, relevant to in-package optical I/O.</li>
<li><b>Ultra Ethernet Consortium</b> and <b>UALink</b>: AI networking and scale-up protocols that will ride on these links.</li>
</ul>

<h2>Alternatives</h2>
<ul>
<li><b>Short links inside a rack</b>: copper (passive DAC, or active electrical cables) is still cheaper and lower power over a metre or two.</li>
<li><b>Moderate-bandwidth switches</b>: LPO or LRO gives much of the saving with familiar operations.</li>
<li><b>Long reach</b>: coherent pluggables for data-centre interconnect over tens of km.</li>
</ul>

<div class="box key"><b>Key idea</b>The CPO debate is less about physics than about operations, economics and who controls the supply chain. The higher per-chip bandwidth climbs, the more the power argument outweighs the rest.</div>
`,
  quiz: [
    { q: "On a 102.4 Tb/s switch, saving 1 pJ/bit saves about...", o: ["1 W", "10 W", "100 W", "1 kW"], a: 2, why: "1e-12 J × 102.4e12 b/s ≈ 102 W." },
    { q: "What's the main 'blast radius' concern with CPO?", o: ["Lasers can explode", "One optical failure can require replacing an expensive package serving many ports", "Fibre radiation", "EMI"], a: 1, why: "Unlike a pluggable, an integrated engine isn't individually swappable." },
    { q: "Which IEEE project defines 200G-per-lane Ethernet?", o: ["802.11ax", "802.3dj", "802.1Q", "802.3bs"], a: 1, why: "802.3dj covers 200 Gb/s per lane electrical and optical interfaces." },
    { q: "Where does copper still beat optics?", o: ["Between buildings", "Within a rack over a metre or two", "Undersea", "Across a campus"], a: 1, why: "At very short reach, copper cables remain cheaper and lower power." },
  ],
});

MODULES.push({
  id: "world",
  group: "Context",
  title: "Industry and geopolitics",
  minutes: 35,
  summary: "AI data centres are now limited by electricity, and optical interconnect is a growing share of their cost. This chapter places CPO within that build-out, the CPO supply chain, and the politics of chipmaking.",
  objectives: [
    "Connect CPO to the energy and capacity limits of AI data centres",
    "Map the CPO supply chain and where each step physically happens",
    "Explain the geopolitical and industrial forces shaping who builds CPO",
  ],
  body: `
<div class="box warn"><b>About figures here</b>Market and energy figures are estimates from public reports up to mid-2026 and differ widely between sources. Treat them as orders of magnitude, and check current sources before quoting them.</div>

<h2>AI infrastructure</h2>
<p>Since 2023 the largest technology companies have been spending hundreds of billions of dollars a year on data centres, mostly for AI. Training frontier models uses clusters of tens to hundreds of thousands of accelerators, and companies have announced campuses at the gigawatt scale. In those clusters the network is a large share of cost and power, and the network's bandwidth determines how efficiently GPUs can work together. Optical interconnect, once a niche telecom business, became one of the fastest-growing parts of the semiconductor industry. CPO is the industry's attempt to keep that interconnect from becoming the limit.</p>

<h2>Energy</h2>
<p>The International Energy Agency estimated data centres used roughly 1.5% of global electricity in 2024 (around 415 TWh) and projected that to roughly double by 2030, with AI the main driver. In the US the share is higher, and in hubs like Northern Virginia, Dublin and parts of Texas, grid connection queues stretch for years. When power, not chips, limits how many accelerators a site can run, every watt saved in networking is a watt available for compute. That's why a few kilowatts per switch, multiplied by thousands of switches and millions of links, matters at the level of power plants.</p>
<div class="box num"><b>Back-of-envelope</b>A cluster with 1 million optical links at 1.6 Tb/s, cutting 12 pJ/bit, saves about 1e6 × 1.6e12 × 12e-12 ≈ 19 MW, plus cooling. That's the output of a small power station, freed for GPUs.</div>

<h2>Supply chain</h2>
<table>
<tr><th>Step</th><th>Key players (examples)</th><th>Where the step concentrates</th></tr>
<tr><td>Switch and accelerator ASIC design</td><td>Broadcom, Nvidia, Marvell, AMD, hyperscalers' in-house chips</td><td>United States</td></tr>
<tr><td>Leading-edge logic and advanced packaging</td><td>TSMC (CoWoS, SoIC, COUPE), also Intel, Samsung</td><td>Taiwan, expanding to US, Japan</td></tr>
<tr><td>Silicon photonics wafers</td><td>TSMC, GlobalFoundries, Tower, Intel</td><td>Taiwan, US, Israel</td></tr>
<tr><td>Lasers (InP)</td><td>Coherent, Lumentum, Broadcom, Sumitomo, Mitsubishi, Chinese suppliers</td><td>US, Japan, Europe, China</td></tr>
<tr><td>Transceiver and engine assembly</td><td>Innolight, Eoptolink, Coherent, Fabrinet and others</td><td>China, Thailand, Malaysia</td></tr>
<tr><td>Fibre, connectors, fibre arrays</td><td>Corning, Sumitomo, Fujikura, US Conec, Senko</td><td>US, Japan</td></tr>
<tr><td>Test and assembly equipment</td><td>Keysight, Teradyne, FormFactor, ficonTEC and others</td><td>US, Europe</td></tr>
</table>
<p>A notable industrial shift: today's pluggable transceiver market is led by Chinese manufacturers such as Innolight and Eoptolink, which grew huge on AI demand with high-volume, labour-intensive assembly in China and Southeast Asia. CPO moves much of that value into the package, toward the ASIC vendor and the advanced-packaging foundry, which today means mostly the US and Taiwan. If CPO succeeds, CPO redistributes a multi-billion-dollar market across companies and countries.</p>

<h2>Geopolitics</h2>
<ul>
<li><b>Taiwan concentration</b>: TSMC's advanced packaging is central to both AI chips and CPO engines, tying CPO to the same Taiwan risk as AI chips generally. TSMC's expansions in Arizona and Japan, and US CHIPS Act funding (including for advanced packaging and photonics), aim to spread that risk.</li>
<li><b>Export controls</b>: US controls on advanced AI chips and semiconductor equipment to China since 2022 shape who can build large AI clusters, and therefore who buys CPO. China has responded with domestic efforts in AI chips, silicon photonics and lasers, and with Chinese controls on materials such as gallium and germanium. Germanium is the photodetector material in silicon photonics, and InP lasers depend on indium supply chains.</li>
<li><b>Tariffs and reshoring</b>: tariffs on goods from China and parts of Southeast Asia push transceiver assembly to shift locations, adding cost and uncertainty.</li>
<li><b>Europe and Japan</b>: strong in research (imec, CEA-Leti, Fraunhofer), equipment, lasers, and fibre, with public programmes for photonics. Japan's NTT promotes an all-photonics network vision (IOWN).</li>
</ul>

<h2>Market</h2>
<p>The optical transceiver market for data centres grew rapidly with AI, to well above $10 billion a year by the mid-2020s, with 800G and 1.6T modules driving growth. Analysts expect CPO to start small in switches and grow through the late 2020s, with a much larger opportunity if optics moves onto accelerators for scale-up. Forecasts vary widely; the timing depends on how fast hyperscalers adopt CPO in production and whether LPO and copper hold the line longer.</p>

<h2>Buyers</h2>
<p>A handful of buyers dominate: the hyperscalers (Microsoft, Google, Amazon, Meta, Oracle) and large AI labs and neoclouds. Their operational preferences (serviceability, multi-sourcing, standard form factors) matter as much as technology. Google, for example, built in-house optical circuit switching into TPU clusters; Meta has been a public CPO evaluator. Nvidia, selling complete systems, can push CPO into Nvidia networking without waiting for a multi-vendor ecosystem.</p>

<h2>Broader implications</h2>
<ul>
<li><b>Climate</b>: data-centre growth is pushing utilities to build gas plants and extend coal, as well as renewables and nuclear deals. Efficiency in interconnect is one of the few levers that reduces energy per unit of AI work.</li>
<li><b>Concentration</b>: CPO favours the largest, most vertically integrated firms, since CPO ties optics to the ASIC vendor and the leading foundry.</li>
<li><b>Beyond AI</b>: the same technology serves high-performance computing, disaggregated memory, and eventually perhaps consumer and automotive systems, as optics moves ever closer to the chip.</li>
</ul>

<div class="box key"><b>Key idea</b>CPO sits where three world-scale forces meet: AI's appetite for bandwidth, the electricity grid's limits, and the geopolitics of semiconductor manufacturing. Understanding CPO means following watts and supply chains, not just photons.</div>
`,
  quiz: [
    { q: "Why does saving network power matter so much to AI operators now?", o: ["Electricity is free", "Power availability often limits how much compute a site can run", "Optics are illegal in some countries", "GPUs need less power each year"], a: 1, why: "Grid connections are a binding constraint; watts saved in networking can power compute." },
    { q: "Which company's advanced packaging is central to Nvidia's CPO engines?", o: ["Samsung", "TSMC", "Intel", "GlobalFoundries"], a: 1, why: "Nvidia's photonics switches use TSMC's COUPE." },
    { q: "How might CPO shift industry value?", o: ["Toward pluggable-module assemblers", "Toward ASIC vendors and advanced-packaging foundries", "Toward fibre makers only", "CPO doesn't change anything"], a: 1, why: "Optics moves from separate modules into the ASIC package." },
    { q: "Which material used for silicon photonics detectors has been subject to Chinese export controls?", o: ["Copper", "Germanium", "Aluminium", "Silicon"], a: 1, why: "China restricted gallium and germanium exports; Ge is the standard photodetector material." },
  ],
});
