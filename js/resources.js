// Curated references. Papers and books link to a Google Scholar search, which always resolves.
const scholar = (q) => "https://scholar.google.com/scholar?q=" + encodeURIComponent(q);

window.RESOURCES = [
  {
    section: "Textbooks",
    items: [
      { t: "The Art of Electronics", by: "P. Horowitz, W. Hill (Cambridge)", for: "Circuits and electronics", url: scholar("Horowitz Hill The Art of Electronics") },
      { t: "Signals and Systems", by: "A. Oppenheim, A. Willsky (Prentice Hall)", for: "Signals and systems", url: scholar("Oppenheim Willsky Signals and Systems") },
      { t: "Solid State Electronic Devices", by: "B. Streetman, S. Banerjee (Pearson)", for: "Semiconductor devices", url: scholar("Streetman Banerjee Solid State Electronic Devices") },
      { t: "Physics of Semiconductor Devices", by: "S. M. Sze, K. Ng (Wiley)", for: "Semiconductor devices, detectors, lasers", url: scholar("Sze Ng Physics of Semiconductor Devices") },
      { t: "Photonics: Optical Electronics in Modern Communications", by: "A. Yariv, P. Yeh (Oxford)", for: "Electro-optic and nonlinear effects, lasers", url: scholar("Yariv Yeh Photonics Optical Electronics in Modern Communications") },
      { t: "Silicon Photonics Design: From Devices to Systems", by: "L. Chrostowski, M. Hochberg (Cambridge, 2015)", for: "Silicon waveguides through Photodetectors", url: scholar("Chrostowski Hochberg Silicon Photonics Design") },
      { t: "Fundamentals of Photonics", by: "B. Saleh, M. Teich (Wiley)", for: "Optical fundamentals, waveguides, interference", url: scholar("Saleh Teich Fundamentals of Photonics") },
      { t: "Fiber-Optic Communication Systems", by: "G. Agrawal (Wiley)", for: "Optical fundamentals, multiplexing", url: scholar("Agrawal Fiber-Optic Communication Systems") },
      { t: "Diode Lasers and Photonic Integrated Circuits", by: "L. Coldren, S. Corzine, M. Mašanović (Wiley)", for: "Light sources", url: scholar("Coldren Corzine Masanovic Diode Lasers and Photonic Integrated Circuits") },
      { t: "Microwave Engineering", by: "D. Pozar (Wiley)", for: "Transmission lines", url: scholar("Pozar Microwave Engineering") },
      { t: "Signal and Power Integrity, Simplified", by: "E. Bogatin (Prentice Hall)", for: "Transmission lines, signaling", url: scholar("Bogatin Signal and Power Integrity Simplified") },
      { t: "Advanced Signal Integrity for High-Speed Digital Designs", by: "S. Hall, H. Heck (Wiley)", for: "Transmission lines, SerDes and equalization", url: scholar("Hall Heck Advanced Signal Integrity for High-Speed Digital Designs") },
      { t: "Design of Integrated Circuits for Optical Communications", by: "B. Razavi (Wiley)", for: "SerDes, drivers, TIAs, clock recovery", url: scholar("Razavi Design of Integrated Circuits for Optical Communications") },
    ],
  },
  {
    section: "Papers and reviews",
    items: [
      { t: "Certain topics in telegraph transmission theory", by: "H. Nyquist, Trans. AIEE (1928)", for: "Signaling and bit errors", url: scholar("Nyquist Certain topics in telegraph transmission theory") },
      { t: "Electrooptical effects in silicon", by: "R. Soref, B. Bennett, IEEE J. Quantum Electronics (1987)", for: "Optical modulators", url: scholar("Soref Bennett Electrooptical effects in silicon") },
      { t: "Silicon optical modulators", by: "G. Reed et al., Nature Photonics (2010)", for: "Optical modulators", url: scholar("Reed Mashanovich Gardes Thomson Silicon optical modulators Nature Photonics") },
      { t: "Silicon microring resonators", by: "W. Bogaerts et al., Laser & Photonics Reviews (2012)", for: "Interferometers and resonators", url: scholar("Bogaerts Silicon microring resonators Laser Photonics Reviews") },
      { t: "High-performance Ge-on-Si photodetectors", by: "J. Michel, J. Liu, L. Kimerling, Nature Photonics (2010)", for: "Photodetectors and fibre coupling", url: scholar("Michel Liu Kimerling High-performance Ge-on-Si photodetectors") },
      { t: "Single-chip microprocessor that communicates directly using light", by: "C. Sun et al., Nature (2015)", for: "Optical I/O on logic chips", url: scholar("Sun single-chip microprocessor that communicates directly using light Nature 2015") },
      { t: "Roadmap on silicon photonics", by: "D. Thomson et al., Journal of Optics (2016)", for: "Silicon photonics overview", url: scholar("Thomson Roadmap on silicon photonics Journal of Optics 2016") },
      { t: "TeraPHY: a chiplet technology for low-power, high-bandwidth in-package optical I/O", by: "M. Wade et al., IEEE Micro (2020)", for: "Commercial systems, optical I/O chiplets", url: scholar("Wade TeraPHY chiplet in-package optical I/O IEEE Micro") },
      { t: "Co-packaged datacenter optics: opportunities and challenges", by: "C. Minkenberg et al., IET Optoelectronics (2021)", for: "The I/O bottleneck, system trade-offs", url: scholar("Minkenberg Co-packaged datacenter optics opportunities and challenges") },
    ],
  },
  {
    section: "Standards and industry bodies",
    items: [
      { t: "Optical Internetworking Forum (OIF)", by: "CEI electrical specs, 3.2T CPO module, External Laser Small Form Factor Pluggable", for: "SerDes, packaging, light sources", url: "https://www.oiforum.com" },
      { t: "IEEE P802.3dj task force", by: "200 Gb/s per lane Ethernet; public meeting slides", for: "Signaling, SerDes, FEC", url: "https://www.ieee802.org/3/dj/" },
      { t: "UCIe Consortium", by: "Universal Chiplet Interconnect Express", for: "Die-to-die links, optical I/O chiplets", url: "https://www.uciexpress.org" },
      { t: "Ultra Ethernet Consortium", by: "Ethernet for AI and HPC networks", for: "Industry and geopolitics", url: "https://ultraethernet.org" },
      { t: "Consortium for On-Board Optics (COBO)", by: "On-board and co-packaged optics specifications", for: "Packaging and integration", url: "https://www.onboardoptics.org" },
    ],
  },
  {
    section: "Conferences",
    items: [
      { t: "OFC", by: "Optical Fiber Communication Conference, every March: the main venue for CPO results", for: "All chapters", url: "https://www.ofcconference.org" },
      { t: "ECOC", by: "European Conference on Optical Communication, every September", for: "All chapters", url: scholar("ECOC European Conference on Optical Communication co-packaged optics") },
      { t: "Hot Chips", by: "Architecture talks from Nvidia, Broadcom, Intel and others", for: "Commercial systems", url: "https://hotchips.org" },
      { t: "ISSCC", by: "IEEE International Solid-State Circuits Conference: state-of-the-art SerDes and optical transceiver circuits", for: "SerDes and equalization", url: scholar("ISSCC 224Gb/s PAM4 transceiver") },
      { t: "ECTC", by: "IEEE Electronic Components and Technology Conference: packaging, hybrid bonding, fibre attach", for: "Packaging and integration", url: scholar("ECTC co-packaged optics fiber attach") },
    ],
  },
  {
    section: "Industry: catalogues, shows, reports and roadmaps",
    items: [
      { t: "Thorlabs", by: "Optics, optomechanics and instruments; browse by application", for: "Platform technologies, lab skills", url: "https://www.thorlabs.com" },
      { t: "Hamamatsu Photonics", by: "Detectors, light sources and cameras; browse by application", for: "Platform technologies, sensing", url: "https://www.hamamatsu.com" },
      { t: "Coherent", by: "Lasers, optical components and transceivers", for: "Platform technologies", url: "https://www.coherent.com" },
      { t: "Lumentum", by: "Lasers and optical components for communications and sensing", for: "Platform technologies", url: "https://www.lumentum.com" },
      { t: "Photonics West", by: "SPIE's photonics conference and exhibition, San Francisco, each January", for: "Platform technologies", url: "https://spie.org/pw" },
      { t: "Yole Group", by: "Market reports by application; free summaries and press releases", for: "The photonics stack and market map", url: "https://www.yolegroup.com" },
      { t: "Integrated Photonic Systems Roadmap", by: "AIM Photonics and MIT", for: "Platform technologies, integrated photonics", url: scholar("Integrated Photonic Systems Roadmap AIM Photonics") },
    ],
  },
  {
    section: "Energy and industry context",
    items: [
      { t: "Energy and AI", by: "International Energy Agency (2025)", for: "Industry and geopolitics", url: "https://www.iea.org/reports/energy-and-ai" },
    ],
  },
];
