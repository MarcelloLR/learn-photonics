// The curriculum as a set of trees. A chapter (module) can appear in several trees; each tree
// lists its chapters in reading order, in sections. Stage follows the study plan: 1 = electrical
// and signal foundations, 2 = optics and devices, 3 = integration and instrumentation,
// 4 = device depth, 5 = applications.
window.TREES = [
  {
    id: "circuits", stage: 1, title: "Circuits and electronics",
    summary: "Every photonic device has electronics driving or reading it. Circuit laws, transistors, amplifiers, photodiode receivers, and laser and modulator drivers.",
    prereqs: [],
    sections: [{ chapters: ["circ-laws", "circ-active", "circ-amps", "circ-tia", "circ-drive"] }],
  },
  {
    id: "signals", stage: 1, title: "Signals and systems",
    summary: "The language of modulation, bandwidth, noise and sampling: linear systems, Fourier analysis, data conversion, noise, and coherent detection.",
    prereqs: [],
    sections: [{ chapters: ["sig-lti", "sig-fourier", "sig-sampling", "sig-noise", "sig-mod"] }],
  },
  {
    id: "optics", stage: 2, title: "Optics and photonics fundamentals",
    summary: "Waves, polarization, beams, interference, light–matter interaction and electro-optic effects, then fibre and link budgets.",
    prereqs: [],
    sections: [{ chapters: ["opt-waves", "opt-beams", "opt-coherence", "opt-matter", "opt-eo", "optics"] }],
  },
  {
    id: "devices", stage: 2, title: "Semiconductor devices",
    summary: "How lasers, detectors and transistors work: bands and carriers, the pn junction, photodetectors, light emitters, and the MOSFET.",
    prereqs: ["circuits"],
    sections: [{ chapters: ["dev-bands", "dev-pn", "dev-detectors", "dev-emitters", "dev-mos"] }],
  },
  {
    id: "integrated", stage: 3, title: "Integrated photonics",
    summary: "How photonic chips are designed and made: platforms, waveguides, interferometers, modulators, detectors and coupling, and the design-to-test flow.",
    prereqs: ["optics", "devices"],
    sections: [{ chapters: ["int-platforms", "guide", "interfere", "modulate", "detect", "int-design"] }],
  },
  {
    id: "rf", stage: 3, title: "Electromagnetics and RF",
    summary: "Transmission lines, S-parameters and matching, high-speed electrical links, and microwave photonics.",
    prereqs: ["circuits", "signals"],
    sections: [{ chapters: ["tline", "rf-sparams", "rf-matching", "signaling", "serdes", "rf-photonics"] }],
  },
  {
    id: "instrument", stage: 3, title: "Instrumentation and control",
    summary: "The lab skills photonics work runs on: fibre handling, optical and high-speed measurement, instrument automation, FPGAs, and feedback control.",
    prereqs: ["signals"],
    sections: [
      { title: "Measurement", chapters: ["lab-fibre", "lab-measure", "lab-scope", "lab-python"] },
      { title: "Digital design and control", chapters: ["dig-logic", "dig-control"] },
    ],
  },
  {
    id: "lasers", stage: 4, title: "Lasers and photonic integrated circuits",
    summary: "Device-level depth: laser sources, rate equations and dynamics, single-frequency and tunable lasers, and III-V and heterogeneous integration.",
    prereqs: ["devices", "integrated"],
    sections: [{ chapters: ["lasers", "las-rate", "las-single", "las-pic"] }],
  },
  {
    id: "sensing", stage: 5, title: "Optical sensing",
    summary: "Measuring the world with light: LiDAR, distributed fibre sensing, spectroscopy, hyperspectral imaging, and optical gyroscopes.",
    prereqs: ["optics", "signals", "devices"],
    sections: [{ chapters: ["sen-lidar", "sen-fibre", "sen-spec", "sen-imaging", "sen-gyro"] }],
  },
  {
    id: "cpo", stage: 5, title: "Co-packaged optics",
    summary: "Moving the optical engine into the switch or accelerator package: the I/O bottleneck, the physics underneath, packaging, systems, and the industry.",
    prereqs: ["integrated", "rf"],
    sections: [
      { title: "Foundations", chapters: ["why", "optics", "tline", "signaling", "serdes"] },
      { title: "Silicon photonics", chapters: ["guide", "interfere", "modulate", "detect", "lasers", "mux"] },
      { title: "Integration", chapters: ["packaging", "products"] },
      { title: "Judgement", chapters: ["tradeoffs"] },
      { title: "Context", chapters: ["world", "future"] },
    ],
  },
  {
    id: "industry", stage: 5, title: "The photonics industry",
    summary: "Where photonics is used and sold: the stack from device to application, the market map, platform technologies, and what building a photonics company involves.",
    prereqs: [],
    sections: [{ chapters: ["ind-map", "ind-platforms", "ind-company", "world"] }],
  },
];

window.STAGES = { 1: "Stage 1 · Electrical foundations", 2: "Stage 2 · Optics and devices", 3: "Stage 3 · Integration and instrumentation", 4: "Stage 4 · Device depth", 5: "Applications" };
