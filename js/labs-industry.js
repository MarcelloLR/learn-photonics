LABS.push({
  id: "ind-cost", title: "Photonic module unit cost", module: "ind-company",
  desc: "Cost per good unit = (die cost / die yield + package + test) / assembly yield + NRE / volume. Test cost is test time times the hourly cost of a tester and operator. A first-order model that ignores margins, overheads and learning curves.",
  render(el) {
    const out = readout(el);
    const bars = document.createElement("div"); bars.className = "bars";
    const v = sliders(el, [
      { k: "die", label: "Die cost", v: 25, min: 2, max: 200, step: 1, unit: "$" },
      { k: "ydie", label: "Die yield", v: 80, min: 30, max: 100, step: 1, unit: "%" },
      { k: "pkg", label: "Packaging and fibre attach", v: 60, min: 5, max: 300, step: 5, unit: "$" },
      { k: "tmin", label: "Test time per unit", v: 5, min: 0.5, max: 60, step: 0.5, unit: "min" },
      { k: "rate", label: "Tester + operator cost", v: 150, min: 30, max: 400, step: 10, unit: "$/h" },
      { k: "yasm", label: "Assembly yield", v: 90, min: 50, max: 100, step: 1, unit: "%" },
      { k: "nre", label: "NRE (masks, tooling)", v: 400, min: 20, max: 2000, step: 10, unit: "k$" },
      { k: "logN", label: "Lifetime volume", v: 3, min: 2, max: 6, step: 0.1, unit: "units", fmt: (x) => Math.round(10 ** x).toLocaleString() },
    ], draw);
    el.insertBefore(el.lastChild, el.firstChild);
    el.appendChild(bars);
    const leg = document.createElement("div"); leg.className = "legend";
    leg.innerHTML = `<span><i style="background:var(--accent)"></i>Die</span><span><i style="background:var(--violet)"></i>Packaging</span><span><i style="background:var(--warn)"></i>Test</span><span><i style="background:var(--bad)"></i>Assembly yield loss</span><span><i style="background:var(--accent-2)"></i>NRE share</span>`;
    el.appendChild(leg);
    function draw() {
      const N = 10 ** v.logN, ya = v.yasm / 100;
      const die = v.die / (v.ydie / 100), pkg = v.pkg, test = (v.tmin / 60) * v.rate;
      const base = die + pkg + test, loss = base / ya - base, nre = (v.nre * 1000) / N;
      const total = base + loss + nre;
      const parts = { die, pkg, test, loss, nre };
      const top = Object.entries(parts).sort((a, b) => b[1] - a[1])[0][0];
      el.state = { ...v, total, top, die, pkg, test, loss, nre, N };
      const seg = (x, c) => `<div class="seg" style="width:${(100 * x) / total}%;background:${c}"></div>`;
      bars.innerHTML = `<div class="bar"><span>Cost per good unit</span><div class="track">${seg(die, "var(--accent)")}${seg(pkg, "var(--violet)")}${seg(test, "var(--warn)")}${seg(loss, "var(--bad)")}${seg(nre, "var(--accent-2)")}</div><span class="mono">$${Math.round(total)}</span></div>`;
      const names = { die: "Die", pkg: "Packaging", test: "Test", loss: "Assembly yield loss", nre: "NRE share" };
      out([
        ["Cost per good unit", "$" + Math.round(total).toLocaleString(), css("--accent")],
        ["Largest share", names[top] + " (" + Math.round((100 * parts[top]) / total) + "%)"],
        ["Test cost per unit", "$" + fmt(test, 1)],
        ["NRE per unit", "$" + fmt(nre, 1)],
      ]);
    }
    draw();
  },
});

window.EXTRA_GUIDES = Object.assign(window.EXTRA_GUIDES || {}, {
  "ind-cost": {
    goal: "Where does the cost of a photonic module go, and how does the answer change with volume?",
    tasks: [
      { do: "Predict the largest cost at 1,000 units. Then raise the lifetime volume to 100,000 units.", check: (s) => s.N >= 99000,
        why: "At 1,000 units the $400k NRE adds $400 to every unit and dominates. At 100,000 units the NRE share falls to $4, and packaging becomes the largest cost. Early products are expensive because of NRE, not because of the chip." },
      { do: "Keeping high volume, raise the test time to 30 minutes per unit.", check: (s) => s.N >= 99000 && s.tmin >= 30,
        why: "At $150 per hour, 30 minutes of test costs $75 per unit, more than the die. Test time is one of the most effective levers in high-volume photonics, which is why wafer-level and parallel testing matter." },
      { do: "Bring the test time back to 5 minutes, then drop the assembly yield to 60%.", check: (s) => s.tmin <= 5 && s.yasm <= 60,
        why: "Every failed assembly throws away the die, the package and the test time already spent, adding about two-thirds to the cost of a good unit. Packaging yield, not chip cost, often decides whether a photonic product is profitable." },
      { do: "Restore 90% assembly yield, then halve the die cost. How much does the unit cost fall?", check: (s) => s.yasm >= 90 && s.die <= 13,
        why: "Only about $17, a small fraction of the total. Cheaper chips matter less than cheaper packaging and test, unless the die is the dominant cost to begin with." },
    ],
  },
});
