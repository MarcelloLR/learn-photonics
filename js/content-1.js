window.MODULES = window.MODULES || [];

MODULES.push({
  id: "why",
  group: "Foundations",
  title: "The I/O bottleneck",
  minutes: 40,
  summary: "Moving data off a chip now limits large systems more than computing on the chip does. This chapter explains why, and what placing the optics inside the chip's package changes.",
  objectives: [
    "Write I/O power as energy per bit times bandwidth, and explain why I/O power outgrew the chip's power budget",
    "Quantify the three limits on chip I/O: power, package edge (beachfront), and front panel",
    "Trace the energy of one bit through a pluggable optical link",
    "State what co-packaged optics changes, and what CPO costs",
  ],
  body: String.raw`
<h2>Computation and communication</h2>
<p>A chip is useful only if data can get in and out of the chip as fast as the chip can process the data. For most of computing history the expensive part was the computation, and getting bits off the chip was an afterthought. Two classes of chip have reversed that:</p>
<ul>
<li>A <b>network switch ASIC</b> does almost nothing but I/O. The switch's job is to take bits in on one port and send them out on another. Bandwidth is what makes a switch valuable.</li>
<li>An <b>AI accelerator</b> in a large training cluster has to exchange gradients, activations and parameters with thousands of others. If the links are too slow, the accelerator's arithmetic units sit idle.</li>
</ul>
<p>For both, the questions are how many bits per second can leave the chip, and what each bit costs in energy and space.</p>

<h2>I/O power</h2>
<p>The figure of merit for any link is the <b>energy per bit</b>, \(E_b\), in picojoules per bit. The power spent on I/O is then simply</p>
$$P_\text{I/O} = E_b \times B,$$
<p>where \(B\) is the total bandwidth leaving the chip. Five picojoules per bit at 1.6 Tb/s is 8 W.</p>
<p>Switch bandwidth has doubled roughly every two years: 12.8 Tb/s around 2017, 25.6 Tb/s in 2019–20, 51.2 Tb/s in 2022–23, 102.4 Tb/s in 2025. Over the same period, the energy per bit of a long-reach electrical SerDes has stayed in the 4–8 pJ/bit range. Each generation runs at twice the symbol rate over a channel whose loss doubles with frequency (the Transmission lines chapter derives this), so the circuits need more equalization per bit, and that cancels most of what the newer process node saves.</p>
<p>With \(E_b\) roughly flat and \(B\) doubling, \(P_\text{I/O}\) doubles every generation. A 102.4 Tb/s switch sends 102.4 Tb/s out and receives 102.4 Tb/s in. At 5 pJ/bit for the electrical SerDes alone that's over 500 W, about what the whole chip is allowed to dissipate.</p>
<div class="box num"><b>Numbers to remember</b>
A switch ASIC's package can shed roughly 500–1,000 W, depending on cooling. At 102.4 Tb/s, every 1 pJ/bit of I/O energy costs about 100 W per direction.</div>

<h2>One bit through a pluggable link</h2>
<p>Today's default is the <b>pluggable transceiver</b>: a module in a cage on the front panel that converts electrical lanes to light. Follow one bit out of the switch:</p>
<ol>
<li>The ASIC's long-reach SerDes drives the bit through the package, 15–30 cm of circuit board, and a connector. At 200 Gb/s per lane the channel loses 15–30 dB, so the SerDes needs heavy equalization: ~5 pJ/bit.</li>
<li>Inside the module, a DSP chip receives and re-equalizes the signal, then retransmits the signal to a laser driver and modulator: ~8–12 pJ/bit.</li>
<li>The optics themselves (laser, modulator, driver) add a few more pJ/bit.</li>
</ol>
<p>An 800G pluggable draws about 14–16 W, which is 18–20 pJ/bit for the module alone. A 51.2 Tb/s switch with 64 of them spends about 1 kW on optics, as much as the switch chip itself. Notice where the energy goes: most of the energy is spent <b>compensating for the electrical path</b> between chip and module, twice, before any light is involved.</p>

<figure>
<svg viewBox="0 0 720 300">
  <text x="10" y="20" font-weight="700">Pluggable optics</text>
  <rect x="20" y="40" width="110" height="80" rx="2" fill="none" stroke="#76b900" stroke-width="2"/>
  <text x="44" y="78">Switch</text><text x="48" y="96">ASIC</text>
  <path d="M130 80 C 250 80, 300 80, 440 80" stroke="#f5a524" stroke-width="3" fill="none" stroke-dasharray="6 4"/>
  <text x="170" y="70" class="m" font-size="12">15–30 cm board + connector, 15–30 dB loss</text>
  <rect x="440" y="50" width="150" height="60" rx="2" fill="none" stroke="#9b7bff" stroke-width="2"/>
  <text x="450" y="74" font-size="13">Pluggable module</text><text x="450" y="94" font-size="12" class="m">DSP + driver + optics</text>
  <path d="M590 80 L 700 80" stroke="#2fd5b4" stroke-width="3"/>
  <text x="620" y="70" class="m" font-size="12">fibre</text>
  <line x1="610" y1="40" x2="610" y2="125" stroke="#8a8a8a" stroke-dasharray="3 3"/><text x="580" y="140" class="m" font-size="11">front panel</text>
  <text x="10" y="190" font-weight="700">Co-packaged optics</text>
  <rect x="20" y="205" width="270" height="85" rx="2" fill="none" stroke="#8a8a8a"/>
  <text x="28" y="222" class="m" font-size="11">package substrate</text>
  <rect x="110" y="230" width="90" height="50" rx="2" fill="none" stroke="#76b900" stroke-width="2"/><text x="130" y="260">ASIC</text>
  <rect x="35" y="238" width="55" height="34" rx="2" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="44" y="259" font-size="11">OE</text>
  <rect x="220" y="238" width="55" height="34" rx="2" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="229" y="259" font-size="11">OE</text>
  <line x1="90" y1="255" x2="110" y2="255" stroke="#f5a524" stroke-width="3"/>
  <line x1="200" y1="255" x2="220" y2="255" stroke="#f5a524" stroke-width="3"/>
  <path d="M275 255 L 700 255" stroke="#2fd5b4" stroke-width="3"/>
  <text x="330" y="245" class="m" font-size="12">fibre from the package to the front panel</text>
  <text x="330" y="280" class="m" font-size="12">OE = optical engine; electrical path is a few mm, a few dB</text>
</svg>
<figcaption>The core move: shorten the lossy electrical path, because equalizing that loss is what costs most of the energy.</figcaption>
</figure>

<h2>Beachfront and faceplate</h2>
<p>Power isn't the only limit. Bits also need physical room to leave.</p>
<h3>Beachfront</h3>
<p>SerDes circuits must sit near the edge of the die, and each high-speed lane needs a differential pair of package balls plus surrounding grounds. A 102.4 Tb/s switch has 512 lanes in each direction, so 2,048 high-speed signal balls before grounds. The rate at which a package edge can pass bandwidth, in Tb/s per mm, is called <b>beachfront</b> or shoreline density. Beachfront density grows only as fast as lane rates do, and lane rates are the very thing that's getting harder.</p>
<h3>Faceplate</h3>
<p>A standard rack unit (1U) is about 44 mm tall and 440 mm wide, and fits about 32 OSFP cages. A 102.4 Tb/s switch therefore needs 3.2 Tb/s per cage to fit in 1U, or 64 cages of 1.6 Tb/s in 2U. Each doubling of switch bandwidth either doubles per-module bandwidth (and module power, in a space that's already hard to cool) or grows the box.</p>
<p>Optical fibre doesn't share these problems. A fibre is 125 µm across, ribbons are spaced at 250 µm or 127 µm, and over data-centre distances fibre loss is almost independent of data rate (Optical fundamentals explains why). The earlier the signal becomes light, the less of the electrical problem remains.</p>

<h2>Co-packaged optics</h2>
<p><b>Co-packaged optics (CPO)</b> places optical engines (a photonic chip plus driver and receiver electronics) on the same package substrate as the switch or accelerator. The electrical path shrinks from tens of centimetres to a few millimetres, and the path's loss from tens of dB to a few. That allows:</p>
<ul>
<li>a short-reach SerDes, or direct drive of the modulator, at about 1 pJ/bit instead of 5;</li>
<li>no DSP retimer in the optical path;</li>
<li>bandwidth leaving the package as fibre, which is far denser than copper.</li>
</ul>
<p>Vendors report total optical interconnect energy around 5–7 pJ/bit with CPO, against about 20 pJ/bit for DSP pluggables.</p>
<div class="lab-slot" data-lab="power"></div>

<h2>The scale-up problem</h2>
<p>Switches came first, but accelerators are the bigger driver. A set of GPUs linked by a very-high-bandwidth fabric (Nvidia's NVLink, or the UALink standard) can act as a single large accelerator. Today those links are copper, which reaches only a metre or two at 200 Gb/s per lane, limiting such a domain to roughly one rack.</p>
<details class="worked"><summary>Worked problem: optical scale-up with pluggables</summary>
<p>A current-generation GPU has about 1.8 TB/s of scale-up bandwidth, or 14.4 Tb/s. Suppose every link became an optical pluggable at 20 pJ/bit. What does that cost per GPU?</p>
<p>\(P = 20\times10^{-12} \times 14.4\times10^{12} \approx 290\) W per GPU, roughly a quarter to a third of the GPU's own power, and spread over dozens of modules around each board. At 5 pJ/bit the cost would be 72 W. This arithmetic is why optical I/O for accelerators is expected to be co-packaged rather than pluggable.</p>
</details>

<h2>Costs</h2>
<p>CPO is not free:</p>
<ul>
<li><b>Serviceability</b>: a failed pluggable is swapped in a minute; a failed engine is part of a package worth thousands of dollars.</li>
<li><b>Heat</b>: lasers and resonant optics are temperature-sensitive, and they sit beside a chip dissipating hundreds of watts.</li>
<li><b>Manufacturing</b>: package yield multiplies across every engine, and fibre must be attached to sub-micron tolerance.</li>
<li><b>Supply chain</b>: optics bought from many vendors become part of one vendor's package.</li>
</ul>
<p>The remaining chapters build the physics needed to judge these trade-offs: first the optical and electrical fundamentals, then the silicon photonic devices, then packaging, systems, and the industry.</p>

<div class="box key"><b>Key idea</b>I/O power is energy per bit times bandwidth. Bandwidth doubles every generation; electrical energy per bit doesn't fall, because the channel gets harder. CPO cuts energy per bit by shortening the electrical channel until there is almost nothing left to equalize.</div>
`,
  quiz: [
    { q: "A chip sends 25.6 Tb/s in each direction at 5 pJ/bit for the SerDes. SerDes power (both directions)?", o: ["~128 W", "~256 W", "~25 W", "~1.3 kW"], a: 1, why: "P = E·B = 5 pJ × 51.2 Tb/s = 256 W." },
    { q: "Why hasn't electrical SerDes energy per bit fallen much as switch bandwidth doubled?", o: ["Copper got more expensive", "Each faster generation faces more channel loss, needing more equalization", "Lasers got less efficient", "FEC was removed"], a: 1, why: "Loss in dB grows with frequency, so faster lanes need more equalization per bit." },
    { q: "Where does most of a DSP pluggable link's energy go?", o: ["The laser", "The fibre", "Compensating for the electrical path between chip and module", "The photodiode"], a: 2, why: "The host LR SerDes and module DSP together dominate, both equalizing the board channel." },
    { q: "A 102.4 Tb/s switch with 1.6T modules needs how many front-panel ports?", o: ["32", "64", "128", "16"], a: 1, why: "102.4 / 1.6 = 64, more than a 1U panel's ~32 OSFP cages." },
    { q: "Why is optical scale-up for GPUs expected to be co-packaged?", o: ["Copper is illegal in data centres", "Pluggables at ~20 pJ/bit would cost hundreds of watts per GPU", "GPUs can't use fibre", "NVLink requires co-packaging"], a: 1, why: "14.4 Tb/s × 20 pJ/bit ≈ 290 W per GPU." },
  ],
});
