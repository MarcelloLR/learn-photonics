MODULES.push({
  id: "ind-map",
  group: "The photonics industry",
  title: "The photonics stack and market map",
  minutes: 30,
  summary: "Photonics sells into almost every industry, but value sits at different layers in each. This chapter lays out the stack from device to application and maps where demand is strongest.",
  objectives: [
    "Place a photonic product at the device, packaging, system or application layer, and say where the value is captured",
    "Name the main application sectors of photonics and the areas of strongest current demand",
    "Explain why the same physics appears in very different markets",
  ],
  body: String.raw`
<h2>Four layers</h2>
<p>A photonic product is easier to understand once placed in a stack of four layers:</p>
<table>
<tr><th>Layer</th><th>What is made</th><th>Examples</th><th>Typical buyer</th></tr>
<tr><td>Device</td><td>Chips and components</td><td>Lasers, modulators, photodiodes, PICs, fibre, lenses</td><td>Module and instrument makers</td></tr>
<tr><td>Packaging</td><td>Devices joined to light, electricity and heat</td><td>Fibre attach, hermetic packages, co-packaged engines</td><td>Module makers, system vendors</td></tr>
<tr><td>System</td><td>A working product built from packaged parts</td><td>Transceivers, LiDAR units, spectrometers, instruments, control stacks</td><td>OEMs, operators, labs</td></tr>
<tr><td>Application</td><td>A solution to one industry's problem</td><td>Pipeline leak monitoring, crop analytics, AI cluster networking</td><td>End users in that industry</td></tr>
</table>
<p>Each layer depends on the one below and sells to the one above. The physics lives mostly in the device layer; the cost often lives in packaging; the customer relationship lives in the system and application layers. Co-packaged optics shows all four at once: modulators and lasers (device), sub-micron fibre attach and thermal design (packaging, the hardest part), SerDes and switch design (system), and AI cluster networking (application).</p>

<h3>Where value is captured</h3>
<p>Margins and defensibility differ by layer:</p>
<ul>
<li><b>Devices</b> win on performance and on manufacturing know-how that takes years to build. A better modulator or a lower-noise detector can be sold to many system makers.</li>
<li><b>Packaging</b> is often the largest share of a photonic module's cost, because alignment, testing and yield are expensive (the Packaging and integration chapter works through the yield arithmetic). Companies that make packaging cheap and repeatable capture value that device physics alone cannot.</li>
<li><b>Systems</b> win on integration: knowing which devices to combine, how to control and calibrate them, and how to make the result reliable. Much of a system's value is in software, firmware and calibration.</li>
<li><b>Applications</b> win on customer knowledge: understanding a mining company's or a farmer's problem well enough to deliver an answer rather than an instrument.</li>
</ul>

<h2>Where photonics is used</h2>
<p>The same handful of devices (lasers, modulators, detectors, fibres, waveguides) appears across a remarkably wide set of markets. Areas marked with a dagger (†) have the strongest demand in the mid-2020s.</p>
<table>
<tr><th>Sector</th><th>Applications</th></tr>
<tr><td>Communications</td><td>Data-centre interconnect and co-packaged optics†, optical circuit switching†, telecom networks, satellite laser links, undersea cables</td></tr>
<tr><td>Computing</td><td>Optical and analog photonic computing, photonic quantum computing</td></tr>
<tr><td>Sensing</td><td>LiDAR†, distributed fibre sensing (pipelines, rail, power lines), gas spectroscopy, hyperspectral imaging (mining, agriculture, recycling), navigation gyroscopes</td></tr>
<tr><td>Biomedical</td><td>Optical coherence tomography, optical wearables, lab-on-chip diagnostics, microscopy</td></tr>
<tr><td>Industrial</td><td>Laser cutting and welding, lithography light sources, wafer inspection, machine vision</td></tr>
<tr><td>Defence and space</td><td>Free-space laser communications, rangefinders, RF photonics for radar</td></tr>
<tr><td>Science and quantum</td><td>Lasers and modulators for quantum computers†, quantum networks, optical clocks</td></tr>
</table>

<h3>Why demand concentrates where the money is</h3>
<p>Communications has the most money today, driven by AI data centres: the I/O bottleneck chapter shows why optical interconnect grows with every generation of switches and accelerators. Sensing reaches more distinct markets, each smaller, with a longer path from prototype to sale, but with far less competition from the largest semiconductor companies. Quantum and science buy small volumes at high prices and demand extreme performance (narrow linewidths, low noise, precise modulation), which makes them a common first market for new device technologies.</p>

<h2>Shared physics, different products</h2>
<p>A single device class often serves several sectors with different specifications:</p>
<ul>
<li>A narrow-linewidth laser at 1550 nm serves coherent telecom, FMCW LiDAR, distributed fibre sensing, and gas spectroscopy.</li>
<li>An InGaAs photodiode serves optical receivers, short-wave infrared cameras, spectrometers and power meters.</li>
<li>A low-voltage electro-optic modulator serves data-centre links, microwave photonics, quantum control and LiDAR.</li>
</ul>
<p>The specifications change (speed for telecom, noise for sensing, power handling for industrial), but the underlying physics and much of the manufacturing are shared. A device that wins in one sector can often be adapted to another. The next chapter turns that observation into a way of finding platform technologies.</p>

<details class="worked"><summary>Worked problem: placing a product in the stack</summary>
<p>A company sells a box that monitors a 40 km oil pipeline for leaks and third-party digging, using the pipeline's existing telecom fibre. Which layer is the company in, and what does the company buy from the layers below?</p>
<p>The company is at the application layer: the customer buys leak and intrusion alerts, not an instrument. Underneath sits a distributed acoustic sensing interrogator (system layer), which contains a narrow-linewidth laser, an acousto-optic or electro-optic modulator, an optical amplifier and balanced photodetectors (devices) in packaged modules. The company's own value lies in signal processing, event classification and integration with the operator's control room. The Distributed fibre sensing chapter explains the physics.</p>
</details>

<details class="worked"><summary>Worked problem: where the cost goes</summary>
<p>A transceiver module sells for $400. The module's photonic chip costs $25 and the electronic chips $60. Assembly, fibre attach and test take the rest of the bill of materials and labour. What does that imply about where to innovate?</p>
<p>The chips are about a fifth of the price. Most of the remaining cost is in packaging, test and yield loss, plus margin. A cheaper laser saves little; a way to attach fibre passively, or to test at wafer level before packaging, saves far more. The Building a photonics company chapter has a lab for exploring that balance.</p>
</details>

<div class="box key"><b>Key idea</b>Photonic value is spread across four layers: physics in devices, cost in packaging, integration in systems, and customer knowledge in applications. The same few devices serve many markets, so understanding the stack shows both where demand is and where a new company can stand.</div>
`,
  quiz: [
    { q: "In a co-packaged optics switch, which layer is usually considered the hardest?", o: ["Application", "Packaging (fibre attach, thermal)", "Fibre manufacturing", "Software"], a: 1, why: "Sub-micron fibre attach, heat and yield make packaging the hardest layer for CPO." },
    { q: "A company sells crop-health maps to farmers, built from a drone-mounted hyperspectral camera bought from a supplier. Which layer is the company in?", o: ["Device", "Packaging", "System", "Application"], a: 3, why: "The customer buys an answer (crop health), not the camera." },
    { q: "Why is quantum computing often a first market for new photonic devices?", o: ["High volume", "Low performance requirements", "Small volumes at high prices with extreme performance needs", "No competition from any supplier"], a: 2, why: "Quantum and science customers pay for performance at low volume, which suits early-stage devices." },
    { q: "Which device serves telecom, LiDAR and fibre sensing alike?", o: ["A 905 nm pulsed laser", "A narrow-linewidth 1550 nm laser", "A microbolometer", "A CMOS image sensor"], a: 1, why: "Coherent detection in all three relies on narrow linewidth at 1550 nm." },
    { q: "In many photonic modules, the largest share of cost is in...", o: ["The fibre", "The photonic chip", "Packaging, test and yield", "The datasheet"], a: 2, why: "Alignment, test time and yield loss usually dominate over chip cost." },
  ],
});

MODULES.push({
  id: "ind-platforms",
  group: "The photonics industry",
  title: "Platform technologies",
  minutes: 25,
  summary: "A platform technology is one product line that serves many applications. This chapter explains how to recognize one, where to look for them, and how to judge whether a new technology could become one.",
  objectives: [
    "Define a platform technology and distinguish a platform from a point solution",
    "Use component catalogues, trade shows, market reports and roadmaps to map a technology's applications",
    "Evaluate a candidate platform on performance, manufacturability, ecosystem and cost trajectory",
  ],
  body: String.raw`
<h2>Platforms and point solutions</h2>
<p>A <b>point solution</b> solves one problem for one customer type. A <b>platform technology</b> is a capability that many products in many markets are built on. Platforms are attractive because development cost is paid once and recovered across markets, and because each new market adds volume that pushes cost down for all the others.</p>
<p>Photonics has several clear examples:</p>
<ul>
<li><b>Semiconductor diode lasers</b>: telecom, data centres, LiDAR, sensing, laser pumps, printers, medical devices.</li>
<li><b>Silicon photonics</b>: born for data-centre transceivers, now used for LiDAR, biosensing, quantum and co-packaged optics.</li>
<li><b>InGaAs detectors and cameras</b>: receivers, spectroscopy, short-wave infrared imaging, sorting machines.</li>
<li><b>Erbium-doped fibre amplifiers</b>: long-haul telecom first, then fibre lasers, sensing and free-space links.</li>
<li><b>Thin-film lithium niobate modulators</b>: an emerging candidate, with uses in data-centre links, microwave photonics, quantum control and frequency combs.</li>
</ul>

<h2>Finding platforms in practice</h2>
<h3>Component catalogues, browsed by application</h3>
<p>Large component and instrument companies (Thorlabs, Coherent, Lumentum, Hamamatsu and others) organize their websites both by product type and by application. Browsing by application and noting which product lines appear under many application pages is a quick way to see platforms. A product family that appears under spectroscopy, metrology, biomedical imaging and communications is a platform; one that appears under only one heading is usually a point solution.</p>
<h3>Trade shows</h3>
<p>Exhibition floors show what is actually for sale, which papers do not. Photonics West (SPIE, in San Francisco each January) covers the whole field, with lasers, sensing, biomedical and industrial photonics. OFC (each March in the US) covers optical communications, including co-packaged optics. Walking the floor and asking exhibitors which markets buy each product gives a current, practical market map.</p>
<h3>Market reports</h3>
<p>Market research firms such as Yole Group publish detailed reports by application and technology; their free summaries and press releases give market sizes, growth rates and the main suppliers. Treat their numbers as estimates and compare more than one source.</p>
<h3>Roadmaps</h3>
<p>Industry roadmaps, such as the Integrated Photonic Systems Roadmap coordinated by AIM Photonics and MIT, describe where technical progress is expected and which applications are expected to drive the next generation of each platform.</p>

<h2>Judging a candidate platform</h2>
<p>When a new technology appears (a new modulator material, a new laser structure, a new detector), four questions estimate whether the technology could become a platform:</p>
<ol>
<li><b>Performance</b>: is the advantage large (a factor, not a percent) on a specification that several markets care about? A modulator with a tenth of the drive voltage matters to data centres, radio-over-fibre and quantum control at once.</li>
<li><b>Manufacturability</b>: can the technology be made on wafers, in volume, with yield? Technologies that require hand assembly rarely become platforms.</li>
<li><b>Ecosystem</b>: are there foundries, design kits, packaging partners and test equipment? A platform needs other companies to build on.</li>
<li><b>Cost trajectory</b>: does cost fall with volume? Wafer-scale processes and shared foundries make the answer yes.</li>
</ol>

<details class="worked"><summary>Worked problem: is thin-film lithium niobate a platform?</summary>
<p><b>Performance</b>: Pockels modulators in thin-film lithium niobate reach drive voltages of about a volt and bandwidths above 100 GHz with low optical loss, a large advantage over silicon's free-carrier modulators (the Optical modulators chapter derives silicon's limits). Several markets care: data-centre links, microwave photonics, quantum control, and frequency combs.</p>
<p><b>Manufacturability</b>: wafer-scale thin-film lithium niobate is now produced, though at smaller wafer sizes and volumes than silicon. <b>Ecosystem</b>: a few foundries and startups offer processes; design kits are early. <b>Cost</b>: falling as wafer size and volume grow.</p>
<p>The verdict in the mid-2020s: a strong candidate platform whose ecosystem is still forming, which is exactly the stage at which new companies have room.</p>
</details>

<details class="worked"><summary>Worked problem: mapping applications for one product line</summary>
<p>Take a 1550 nm narrow-linewidth laser module. Listing every application page under which such a module appears in component catalogues gives, typically: coherent communications, FMCW LiDAR, distributed acoustic sensing, gas spectroscopy, interferometric metrology, and atomic or quantum experiments (after frequency conversion). Six distinct markets share one product line, which is the signature of a platform.</p>
</details>

<div class="box key"><b>Key idea</b>Platforms are product lines that recur across many applications. Catalogues browsed by application, trade-show floors, market reports and roadmaps reveal them, and four tests (performance, manufacturability, ecosystem, cost trajectory) estimate whether a new technology could become one.</div>
`,
  quiz: [
    { q: "What distinguishes a platform technology from a point solution?", o: ["Higher price", "Use across many products and markets", "A single large customer", "Being patented"], a: 1, why: "A platform's development cost is shared across many applications." },
    { q: "Which trade show focuses on optical communications, including co-packaged optics?", o: ["Photonics West", "OFC", "CES", "SEMICON"], a: 1, why: "OFC is the main optical communications conference and exhibition." },
    { q: "A technology needs hand assembly for every unit. Which platform test does the technology fail?", o: ["Performance", "Manufacturability", "Ecosystem", "Physics"], a: 1, why: "Platforms need wafer-scale, high-yield manufacturing." },
    { q: "Why browse a component company's website by application rather than by product?", o: ["Prices are lower", "Products that appear under many applications reveal platforms", "Datasheets are longer", "Only application pages list wavelengths"], a: 1, why: "Recurrence across application pages is the signature of a platform." },
    { q: "Thin-film lithium niobate's main advantage over silicon modulators is...", o: ["Lower cost today", "A strong Pockels effect giving low drive voltage and high bandwidth", "Built-in lasers", "Larger wafers"], a: 1, why: "The Pockels effect gives about-1 V drive and 100+ GHz bandwidth with low loss." },
  ],
});

MODULES.push({
  id: "ind-company",
  group: "The photonics industry",
  title: "Building a photonics company",
  minutes: 35,
  summary: "Photonics companies face long iteration cycles, foundry dependence and packaging costs that software companies never see. This chapter covers the economics, the business models, and where a systems-oriented founder adds the most value.",
  objectives: [
    "Explain how fabrication cycles, NRE and qualification shape a photonics company's timeline and capital needs",
    "Compare business models: components, modules, systems, and applications",
    "Estimate unit cost from die cost, packaging, test, yield and NRE amortization",
    "Identify where systems and software skills create leverage in a photonics company",
  ],
  body: String.raw`
<h2>What is different from software</h2>
<p>A software company can ship a change in an afternoon. A photonics company that changes a chip design waits for a fabrication run: typically three to six months through a foundry, followed by weeks of packaging and testing. Five consequences follow:</p>
<ul>
<li><b>Few iterations</b>: a device team may get two to four design cycles a year. Each cycle has to test as many ideas as possible, which rewards careful simulation and well-planned test structures.</li>
<li><b>Fixed costs before revenue</b>: masks, foundry runs, test equipment, clean-room access and packaging tooling cost money before the first unit sells. This one-time cost is called <b>NRE</b> (non-recurring engineering).</li>
<li><b>Qualification</b>: customers in telecom, automotive, aerospace and industrial markets require reliability testing (temperature cycling, damp heat, long-duration ageing) before they buy. Telecom components commonly follow Telcordia reliability standards, and qualification alone can take many months.</li>
<li><b>Supply chain</b>: wafers, lasers, packaging and test often come from different suppliers, each with separate lead times.</li>
<li><b>Capital intensity</b>: early rounds fund hardware, equipment and long timelines, so investors with hardware experience matter.</li>
</ul>

<h2>Fabless photonics</h2>
<p>Most new photonics companies don't own a fab. They design chips with a foundry's <b>process design kit</b> and have them made on <b>multi-project wafer</b> (MPW) runs, where many customers share one wafer and split the mask and processing costs. MPW runs let a startup test a design for a small fraction of a dedicated run's cost, at the price of fixed schedules and the foundry's standard process. The Design, fabrication and test chapter describes the flow.</p>
<p>Owning a fab makes sense only for a process no foundry offers, and even then companies often start in shared university or government clean rooms before building their own.</p>

<h2>Business models</h2>
<table>
<tr><th>Model</th><th>Sells</th><th>Strengths</th><th>Risks</th></tr>
<tr><td>Component</td><td>Chips or packaged devices</td><td>Scales across many customers; deep technical moat</td><td>Far from end users; price pressure; long sales cycles into OEMs</td></tr>
<tr><td>Module</td><td>Transceivers, light engines, sensor heads</td><td>Captures packaging value; clear specifications</td><td>Competes with large, efficient module makers</td></tr>
<tr><td>System</td><td>Instruments, LiDAR units, interrogators</td><td>Owns integration, software and calibration; higher margins</td><td>Must master many disciplines at once</td></tr>
<tr><td>Application</td><td>Answers and services for one industry</td><td>Closest to customer pain; recurring revenue possible</td><td>Depends on others' hardware; must know the industry deeply</td></tr>
</table>
<p>Many successful companies move along this table over time: a system company builds a key component in-house once volume justifies the investment, or a component company adds modules to capture packaging value.</p>

<h2>Unit economics</h2>
<p>The cost of one good unit has four parts:</p>
$$C_\text{unit} = \frac{C_\text{die}/Y_\text{die} + C_\text{package} + C_\text{test}}{Y_\text{assembly}} + \frac{\text{NRE}}{N},$$
<p>where \(Y\) are yields and \(N\) is the number of units over which the NRE is amortized. At low volume the NRE term dominates, so early units are expensive whatever the chip costs. At high volume, packaging, test time and assembly yield dominate. Test time is easy to underestimate: an optical tester and an operator can cost a hundred dollars or more per hour, so ten minutes of test per unit is a significant cost.</p>
<div class="lab-slot" data-lab="ind-cost"></div>

<h2>Where systems skills create leverage</h2>
<p>In a photonics company the device physicist is essential, but a large share of the product's value and difficulty lies elsewhere:</p>
<ul>
<li><b>Control and calibration</b>: rings need thermal locking, modulators need bias control, lasers need wavelength locking (the Feedback control chapter). These loops are software and firmware.</li>
<li><b>Test automation</b>: automated measurement, data pipelines and analysis decide how fast a team learns from each fabrication run and how cheaply units are tested (the Instrument automation with Python chapter).</li>
<li><b>Integration</b>: knowing how photonic parts behave inside a real machine, alongside electronics, software and the customer's own systems.</li>
<li><b>Customer translation</b>: turning an industry's problem into specifications a device team can design to.</li>
</ul>
<p>A common founding team pairs a device expert with a systems and business founder for this reason.</p>

<h2>Funding and ecosystems</h2>
<p>Photonics companies typically combine several kinds of funding: venture capital from investors with hardware experience, government research grants and contracts (in the US, programmes such as SBIR, and defence and energy agencies), strategic investment from large companies that want access to the technology, and early revenue from development contracts or scientific customers.</p>
<p>Deep-tech ecosystems, in any country, grow around a few ingredients: universities producing trained people, shared fabrication and test facilities, anchor customers in local industries willing to pilot new technology, patient capital, and founders who have seen a company built elsewhere. Industries such as mining, agriculture, energy and infrastructure, which need sensing more than data-centre bandwidth, can serve as anchor customers for optical sensing companies.</p>

<details class="worked"><summary>Worked problem: when does a design pay for the masks?</summary>
<p>A dedicated foundry run with a new mask set costs $400,000 in NRE. Each unit costs $120 to make and test, and sells for $300. How many units must be sold to recover the NRE?</p>
<p>Each unit contributes $300 − $120 = $180 toward fixed costs, so recovery needs 400,000 / 180 ≈ 2,200 units, before any of the team's salaries. An MPW run at a tenth of the NRE recovers in about 220 units, which is why startups stay on MPW runs until demand is proven.</p>
</details>

<div class="box key"><b>Key idea</b>Photonics companies are shaped by slow fabrication cycles, NRE, qualification and packaging cost. Fabless design on shared foundry runs keeps early costs down, and much of the leverage lies in control, test automation, integration and customer translation: the systems side of the stack.</div>
`,
  quiz: [
    { q: "What is NRE?", o: ["Net recurring earnings", "One-time engineering and tooling cost before production", "A reliability standard", "A type of laser"], a: 1, why: "Non-recurring engineering: masks, runs, tooling paid once." },
    { q: "Why do startups use multi-project wafer runs?", o: ["Faster than any other option", "Many customers share one wafer, splitting mask and processing costs", "They avoid all design rules", "They include packaging"], a: 1, why: "Cost sharing makes test runs affordable." },
    { q: "NRE is $200k, and each unit earns $100 above unit cost. Units to recover NRE?", o: ["200", "2,000", "20,000", "200,000"], a: 1, why: "200,000 / 100 = 2,000." },
    { q: "At high volume, which costs usually dominate a photonic module?", o: ["Masks", "Packaging, test and assembly yield", "Design software", "Patents"], a: 1, why: "NRE amortizes away; per-unit packaging and test remain." },
    { q: "Which is a systems-side source of leverage in a photonics company?", o: ["Growing crystals", "Control loops, calibration and test automation", "Lithography", "Wafer bonding"], a: 1, why: "Locking, calibration and automated test are software and firmware problems central to the product." },
  ],
});

GLOSSARY.push(
  ["Platform technology", "A capability or product line that many products in many markets are built on."],
  ["Point solution", "A product that solves one problem for one type of customer."],
  ["NRE", "Non-recurring engineering: one-time design, mask and tooling costs paid before production."],
  ["MPW", "Multi-project wafer: a foundry run shared by many customers to split costs."],
  ["PDK", "Process design kit: a foundry's validated component library and design rules."],
  ["Qualification", "Reliability testing (temperature, humidity, ageing) a customer requires before buying."],
  ["Photonics West", "SPIE's annual photonics conference and exhibition in San Francisco each January."],
  ["Electro-optics", "The narrowest field: an electric field changing light, as in modulators and EO switches."],
  ["Optoelectronics", "Converting between light and electricity: lasers and photodetectors."],
);
