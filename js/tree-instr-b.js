// Instrumentation and control, part B: instrument automation with Python, digital logic and FPGAs, and feedback control.

MODULES.push({
  id: "lab-python",
  group: "Instrumentation and control",
  title: "Instrument automation with Python",
  minutes: 50,
  summary: "Modern photonics measurements are scripts: a tunable laser, a power meter and a stage driven from Python over GPIB, USB or LAN. This chapter covers SCPI and VISA, the timing limits of software control, how to synchronise a laser sweep with a power meter by hardware triggering, how to move and process data with numpy, and how to write scripts that fail safely and produce reproducible results.",
  objectives: [
    "Write SCPI commands and queries and open GPIB, USB-TMC and LAN instruments with pyvisa",
    "Estimate the round-trip latency and throughput of each bus and explain why software timing limits a measurement",
    "Configure a hardware-triggered continuous laser sweep with a logging power meter, and choose sweep speed, step and averaging time for a given resonance linewidth",
    "Transfer and process sweep data with numpy, including binary block transfer and reference normalisation",
    "Structure a script with timeouts, error queue checks and safe shutdown, and record the metadata that makes a measurement reproducible",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A silicon ring resonator chip has a dozen rings with loaded Q between \(10^4\) and \(10^5\). You need the transmission of each from 1530 to 1570 nm at 1 pm resolution: 40,001 points per device. The obvious script sets the laser wavelength, waits for the laser to settle, reads the power meter and repeats. Each iteration involves a command, a settling wait, an operation-complete query and a power reading, and in practice costs 0.1–0.5 s. At 0.2 s per point one device takes 8,000 s, more than two hours, during which the chip temperature drifts by enough to move every resonance by several linewidths.</p>
<p>The same tunable laser can sweep continuously at 10 nm/s, crossing the whole band in 4 s. The problem becomes one of synchronisation: the power meter must sample at the exact moments the laser passes known wavelengths, 10,000 times per second, and the data must arrive in the computer intact and labelled. This chapter is about solving that problem well, and about the less glamorous discipline that keeps an automated measurement honest.</p>

<h2>SCPI: the language instruments speak</h2>
<p>Almost every bench instrument made since the 1990s accepts <b>SCPI</b> (Standard Commands for Programmable Instruments), a text protocol layered on the IEEE 488.2 conventions. Commands are ASCII strings arranged in a tree separated by colons, such as <code>SOURce:WAVelength 1550nm</code>. The capitalised part is the short form, so <code>SOUR:WAV 1550nm</code> is identical. A command ending in a question mark is a <b>query</b> and makes the instrument place a response in its output buffer, which the computer must then read.</p>
<p>A handful of IEEE 488.2 common commands work on everything:</p>
<table>
<tr><th>Command</th><th>Effect</th></tr>
<tr><td><code>*IDN?</code></td><td>Returns maker, model, serial number and firmware version</td></tr>
<tr><td><code>*RST</code></td><td>Resets to a defined default state</td></tr>
<tr><td><code>*CLS</code></td><td>Clears the status registers and error queue</td></tr>
<tr><td><code>*OPC?</code></td><td>Returns 1 when all pending operations have finished</td></tr>
<tr><td><code>SYST:ERR?</code></td><td>Pops the oldest entry from the error queue; <code>0,"No error"</code> when empty</td></tr>
</table>
<p>The error queue matters more than any other feature. An instrument that receives a malformed or out-of-range command usually does nothing visible: no exception reaches Python, the command is simply ignored, and an error is queued. A script that never reads <code>SYST:ERR?</code> can run for a week with the laser at the wrong power.</p>

<h2>VISA and the physical buses</h2>
<p><b>VISA</b> (Virtual Instrument Software Architecture) is a library that hides the transport: the same read and write calls work over GPIB, USB and Ethernet. In Python, <b>pyvisa</b> wraps a vendor VISA (NI-VISA or Keysight IO Libraries) or the pure-Python <code>pyvisa-py</code> backend. Each instrument is addressed by a resource string.</p>
<pre class="formula"><code>import pyvisa

rm = pyvisa.ResourceManager()      # vendor VISA; use ResourceManager("@py") for pyvisa-py
print(rm.list_resources())

pm = rm.open_resource("GPIB0::20::INSTR")                        # GPIB address 20
osa = rm.open_resource("TCPIP0::192.168.1.31::hislip0::INSTR")    # LAN, HiSLIP
laser = rm.open_resource("TCPIP0::192.168.1.32::5025::SOCKET")    # raw socket
laser.read_termination = "\n"      # sockets need explicit terminators
laser.write_termination = "\n"
for inst in (pm, osa, laser):
    inst.timeout = 5000            # milliseconds
    print(inst.query("*IDN?").strip())</code></pre>
<p>The buses differ in latency, throughput and how much trouble they cause.</p>
<table>
<tr><th>Bus</th><th>Typical throughput</th><th>Round-trip latency</th><th>Notes</th></tr>
<tr><td>GPIB (IEEE 488)</td><td class="r">0.5–1.5 MB/s</td><td class="r">0.1–1 ms</td><td>Up to 15 devices, 20 m total cable; robust and deterministic; needs an adapter</td></tr>
<tr><td>USB-TMC</td><td class="r">1–30 MB/s</td><td class="r">0.2–1 ms</td><td>Plug and play; addresses change with serial numbers; ground loops via the PC</td></tr>
<tr><td>LAN, VXI-11</td><td class="r">1–10 MB/s</td><td class="r">0.3–2 ms</td><td>Older RPC-based protocol, widely supported</td></tr>
<tr><td>LAN, HiSLIP</td><td class="r">10–100 MB/s</td><td class="r">0.1–1 ms</td><td>Modern IVI protocol with proper status and locking</td></tr>
<tr><td>LAN, raw socket</td><td class="r">10–100 MB/s</td><td class="r">0.1–1 ms</td><td>Usually port 5025; no status model, you handle terminators</td></tr>
</table>
<p>The latency column is the transport alone. The instrument's own command parser and measurement engine often add 1–50 ms, and on a desktop operating system the Python process can be descheduled for several milliseconds at unpredictable moments. A software loop that queries an instrument therefore achieves somewhere between tens and a few hundred readings per second, with a timing jitter of order a millisecond. For slow quantities such as temperature or a long-averaged power reading that is fine. For anything synchronised to a moving laser it is not.</p>

<h2>Step sweeps and continuous sweeps</h2>
<p>A tunable laser can be used in two ways. In <b>step mode</b> the laser moves to a wavelength, stops, settles, and then a measurement is taken. Every point has an accurately known, static wavelength, and the detector can average for as long as needed, so step mode suits slow, high-dynamic-range measurements and measurements with slow instruments (an optical spectrum analyser, a lock-in amplifier). The cost is time, set by the laser's settling time and the communication overhead per point.</p>
<p>In <b>continuous sweep mode</b> the laser moves at a constant speed \(v\) (typically 0.5–200 nm/s) and emits a TTL trigger pulse every time the wavelength advances by the step \(\Delta\lambda\). The trigger rate is</p>
$$f_\text{trig} = \frac{v}{\Delta\lambda},$$
<p>so 10 nm/s at 1 pm steps gives 10 kHz. The power meter is configured to <b>log</b>: it takes one reading per incoming trigger into internal memory, with an averaging time shorter than the trigger interval. At the end of the sweep the computer fetches both arrays in one transfer. No software is in the timing path, so the jitter between the wavelength and the reading is set by electronics, typically well under a microsecond.</p>

<figure>
<svg viewBox="0 0 720 210">
  <rect x="30" y="40" width="140" height="56" rx="6" fill="none" stroke="#76b900" stroke-width="2"/>
  <text x="52" y="64" font-size="13">tunable laser</text><text x="52" y="82" class="m" font-size="12">sweeping at v</text>
  <rect x="290" y="40" width="120" height="56" rx="6" fill="none" stroke="#9b7bff" stroke-width="2"/>
  <text x="315" y="73" font-size="13">ring chip</text>
  <rect x="530" y="40" width="150" height="56" rx="6" fill="none" stroke="#2fd5b4" stroke-width="2"/>
  <text x="550" y="64" font-size="13">power meter</text><text x="550" y="82" class="m" font-size="12">logging N points</text>
  <line x1="170" y1="68" x2="290" y2="68" stroke="#8a8a8a" stroke-width="3"/>
  <line x1="410" y1="68" x2="530" y2="68" stroke="#8a8a8a" stroke-width="3"/>
  <text x="200" y="58" class="m" font-size="12">fibre</text><text x="445" y="58" class="m" font-size="12">fibre</text>
  <path d="M100 96 L100 130 L605 130 L605 96" fill="none" stroke="#f5a524" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="250" y="124" font-size="12">trigger cable: one TTL pulse per step Δλ</text>
  <rect x="290" y="160" width="120" height="36" rx="6" fill="none" stroke="#8a8a8a" stroke-width="1.5"/>
  <text x="333" y="183" font-size="13">PC</text>
  <line x1="290" y1="178" x2="100" y2="178" stroke="#8a8a8a" stroke-dasharray="2 3"/><line x1="100" y1="178" x2="100" y2="132" stroke="#8a8a8a" stroke-dasharray="2 3"/>
  <line x1="410" y1="178" x2="605" y2="178" stroke="#8a8a8a" stroke-dasharray="2 3"/><line x1="605" y1="178" x2="605" y2="132" stroke="#8a8a8a" stroke-dasharray="2 3"/>
  <text x="430" y="198" class="m" font-size="12">GPIB/LAN: configure, arm, fetch</text>
</svg>
<figcaption>A hardware-triggered sweep. The PC configures and arms both instruments and collects the arrays afterwards; the timing travels on the trigger cable, never through software.</figcaption>
</figure>

<h3>Choosing speed, step and averaging time</h3>
<p>A resonance of loaded Q at wavelength \(\lambda_0\) has full width \(\delta\lambda = \lambda_0/Q\): 15.5 pm at Q = \(10^5\) and 1.55 pm at \(10^6\). Three conditions must hold together.</p>
<ul>
<li><b>Sampling</b>: at least 5–10 points per linewidth for a good Lorentzian fit, so \(\Delta\lambda \le \delta\lambda/5\).</li>
<li><b>Detector bandwidth</b>: the laser crosses the linewidth in a dwell time \(t_\text{res} = \delta\lambda/v\). The detector's time constant (or the meter's averaging time) must be much shorter, roughly \(\tau \lt t_\text{res}/20\), or the dip is broadened, made shallower and shifted in the sweep direction.</li>
<li><b>Trigger rate</b>: \(v/\Delta\lambda\) must not exceed what the power meter can log, typically 10 kHz to 1 MHz depending on the model.</li>
</ul>
<details class="worked" open><summary>Worked problem: a Q = 10⁵ ring at 10 nm/s</summary>
<p>\(\delta\lambda = 1550\ \text{nm}/10^5 = 15.5\) pm. At \(v = 10\) nm/s the dwell is \(t_\text{res} = 15.5\ \text{pm}/(10\ \text{nm/s}) = 1.55\) ms, so a detector time constant below about 80 µs (bandwidth above 2 kHz) is enough. A 1 pm step gives 15.5 points per linewidth and a 10 kHz trigger rate, and the averaging time must be below the 100 µs trigger interval. Now try software timing instead: with 1 ms of jitter the wavelength error is \(v\sigma_t = 10\) pm, two thirds of the linewidth, and the fitted Q comes out far too low. For a Q = \(10^6\) ring at the same speed the dwell falls to 155 µs, so the detector needs a bandwidth of tens of kHz and a step of 0.2–0.3 pm.</p>
</details>

<div class="lab-slot" data-lab="instr-sweep"></div>

<h3>Knowing the wavelength</h3>
<p>The trigger tells you when the laser was nominally at each step; it does not guarantee the laser was exactly there. A swept external-cavity laser's speed is not perfectly constant, especially just after the start of a sweep, and the absolute wavelength accuracy during a sweep is typically a few pm. Good lasers offer <b>wavelength logging</b>: an internal wavelength meter records the actual wavelength at each trigger, and the script fetches that array along with the power data. For better absolute accuracy, a fraction of the light is tapped to an <b>HCN or acetylene gas cell</b> whose absorption lines (HCN covers roughly 1527–1565 nm) are known to well under a picometre, and a fibre Mach-Zehnder interferometer provides a dense comb of fringes as a relative wavelength ruler. Resonance positions are then interpolated against those references rather than taken from the laser's display.</p>

<h3>A sweep script</h3>
<p>The commands below follow the style of the Keysight 816x command set; other vendors use different names for the same steps, so treat them as a template and check the programming manual.</p>
<pre class="formula"><code>n = 40001
laser.write("SOUR0:WAV:SWE:MODE CONT")
laser.write("SOUR0:WAV:SWE:STAR 1530nm")
laser.write("SOUR0:WAV:SWE:STOP 1570nm")
laser.write("SOUR0:WAV:SWE:STEP 1pm")
laser.write("SOUR0:WAV:SWE:SPE 10nm/s")
laser.write("SOUR0:WAV:SWE:LLOG 1")         # log the actual wavelength per trigger
laser.write("TRIG0:OUTP STF")               # output a trigger at each step

pm.write("SENS2:POW:RANG -10DBM")           # fixed range: no autorange during a sweep
pm.write("TRIG2:INP SME")                   # one reading per input trigger
pm.write(f"SENS2:FUNC:PAR:LOGG {n},50us")   # n points, 50 us averaging
pm.write("SENS2:FUNC:STAT LOGG,STAR")       # arm the logger
check_errors(laser); check_errors(pm)

laser.write("SOUR0:WAV:SWE STAR")
wait_until(lambda: int(laser.query("SOUR0:WAV:SWE?")) == 0, timeout_s=30)</code></pre>
<p>The fixed power range is not a detail. A power meter that autoranges mid-sweep pauses for milliseconds, misses triggers, and returns an array that is shorter than expected or, worse, the right length but misaligned. With a fixed range, the dynamic range of a single sweep is limited to about 40–60 dB; deeper features need a second sweep on a more sensitive range, stitched in software.</p>

<h2>Moving and processing data with numpy</h2>
<p>Instruments return arrays either as ASCII text (comma-separated numbers, about 12–16 bytes each) or as an IEEE 488.2 <b>definite-length binary block</b>: a header such as <code>#6160004</code> (one digit giving the number of length digits, then the byte count) followed by raw little- or big-endian floats. Binary is 3–4 times smaller and needs no parsing. For 40,001 single-precision points, 160 kB over GPIB at 1 MB/s takes 0.16 s, against about 0.6 s plus parsing for ASCII. pyvisa decodes the block directly into an array:</p>
<pre class="formula"><code>import numpy as np

lam = laser.query_binary_values("SOUR0:READ:DATA? LLOG", datatype="d",
                                container=np.array)        # metres, float64
p = pm.query_binary_values("SENS2:FUNC:RES?", datatype="f",
                           container=np.array)              # watts, float32
if lam.size != n or p.size != n:
    raise RuntimeError(f"expected {n} points, got {lam.size} and {p.size}")</code></pre>
<p>Raw power is not transmission. The laser's output power varies by tenths of a dB across the band and the fibre path adds wavelength-dependent loss, so every device sweep is divided by a <b>reference sweep</b> taken with the chip replaced by a through connection (or a straight waveguide on the chip). In linear units divide; in dB subtract. Everything after that is ordinary numpy: vectorised operations on whole arrays, never Python loops over points.</p>
<pre class="formula"><code>from scipy.signal import find_peaks
from scipy.optimize import curve_fit

T = p / p_ref                                  # linear transmission
T_db = 10 * np.log10(np.clip(T, 1e-12, None))
dips, _ = find_peaks(-T_db, prominence=3)      # resonances deeper than 3 dB

def lorentz_dip(x, x0, fwhm, depth, base):
    return base * (1 - depth / (1 + (2 * (x - x0) / fwhm) ** 2))

for i in dips:
    win = slice(max(i - 60, 0), i + 60)
    popt, _ = curve_fit(lorentz_dip, lam[win], T[win],
                        p0=(lam[i], 15e-12, 1 - T[i], 1.0))
    print(f"{popt[0]*1e9:.4f} nm  Q = {popt[0]/abs(popt[1]):.3g}")</code></pre>
<p>Fit in linear transmission, not in dB, since the Lorentzian is a linear-power shape and a fit in dB overweights the noisy bottom of a deep dip. Restrict the fitting window to a few linewidths so neighbouring resonances do not pull the fit.</p>

<h2>Errors, timeouts and safe shutdown</h2>
<p>Instrument scripts fail in a few predictable ways, and each has a standard defence.</p>
<ul>
<li><b>Silent command errors.</b> Read the error queue after configuration and after every sweep, and raise an exception if it is not empty.</li>
<li><b>Hung reads.</b> A query to an instrument that has nothing to say blocks until the VISA timeout, then raises <code>pyvisa.errors.VisaIOError</code>. Set the timeout deliberately: a few seconds for ordinary queries, longer around operations that are known to be slow, and never infinite.</li>
<li><b>Blind sleeps.</b> <code>time.sleep(5)</code> after starting a sweep is a guess. Poll a status query with a deadline instead, so the script continues as soon as the operation finishes and stops with a clear error if it never does.</li>
<li><b>Unsafe exits.</b> A crash must not leave an amplifier at full power or a heater at maximum current. Put the shutdown in a <code>finally</code> block.</li>
</ul>
<pre class="formula"><code>import time

def check_errors(inst):
    errs = []
    while True:
        code, msg = inst.query("SYST:ERR?").split(",", 1)
        if int(code) == 0:
            break
        errs.append((int(code), msg.strip()))
        if len(errs) &gt; 50:
            break
    if errs:
        raise RuntimeError(f"{inst.resource_name}: {errs}")

def wait_until(cond, timeout_s, poll_s=0.05):
    t_end = time.monotonic() + timeout_s
    while not cond():
        if time.monotonic() &gt; t_end:
            raise TimeoutError("instrument did not finish in time")
        time.sleep(poll_s)

try:
    laser.write("SOUR0:POW:STAT 1")
    run_measurement()
finally:
    laser.write("SOUR0:POW:STAT 0")            # light off whatever happened
    for inst in (laser, pm):
        inst.close()</code></pre>
<p>Use <code>time.monotonic()</code> for deadlines, because the wall clock can jump when the operating system synchronises its time. Wrap each instrument in a small class with methods such as <code>set_wavelength</code> and <code>fetch_log</code>, so command strings live in one place, and give each class a simulated twin that returns synthetic data. Measurement logic can then be tested without hardware, which is the only way to test the error paths at all.</p>

<h2>Reproducibility</h2>
<p>An automated measurement is only as useful as your ability to say, six months later, exactly how each file was produced. The habits that make this possible cost minutes:</p>
<ul>
<li>Save raw data (wavelength and power arrays, the reference sweep) before any processing, and never overwrite a file. Processed results are regenerated from raw data by a script.</li>
<li>Store metadata in the same file: every <code>*IDN?</code> string (which includes firmware), every setting the script sent, the timestamp, stage and chip temperature, the device identifier, and the version-control commit of the script itself.</li>
<li>Keep settings in a configuration file or dictionary rather than scattered literals, and save that dictionary with the data.</li>
<li>Use self-describing formats: HDF5 or numpy's compressed archives with a JSON metadata string, rather than bare CSV with column meanings in someone's head.</li>
</ul>
<pre class="formula"><code>import json, subprocess, datetime

meta = {
    "time": datetime.datetime.now().isoformat(),
    "laser": laser.query("*IDN?").strip(),
    "powermeter": pm.query("*IDN?").strip(),
    "sweep": {"start_nm": 1530, "stop_nm": 1570, "step_pm": 1, "speed_nm_s": 10},
    "stage_temp_C": tec.query("TEMP?").strip(),
    "script_commit": subprocess.check_output(["git", "rev-parse", "HEAD"]).decode().strip(),
}
np.savez_compressed(path, wavelength_m=lam, power_w=p, ref_w=p_ref,
                    meta=json.dumps(meta))</code></pre>
<p>Finally, repeat a measurement before believing it. Two sweeps of the same device a few minutes apart reveal drift, coupling instability and fitting fragility far more reliably than any error bar computed from a single sweep.</p>

<div class="box num"><b>Numbers to remember</b>Software round trip: about 1–10 ms per query with millisecond jitter. Trigger rate \(v/\Delta\lambda\): 10 nm/s at 1 pm is 10 kHz. Ring linewidth \(\lambda/Q\): 15.5 pm at Q = \(10^5\), 1.55 pm at \(10^6\). GPIB: about 1 MB/s, 15 devices, 20 m. Binary transfer: 4 bytes per float32 versus 12–16 bytes per ASCII number.</div>

<div class="box key"><b>Key idea</b>Use software to configure, arm and collect, and use hardware triggers for timing. A sweep is synchronised by a trigger cable and a logging detector, sized so that the step, detector bandwidth and trigger rate all match the narrowest feature. Around that core, an automated measurement needs error-queue checks, finite timeouts, a safe shutdown path and enough saved metadata to reproduce every file.</div>
`,
  quiz: [
    { q: "A laser sweeps at 20 nm/s with a trigger every 0.5 pm. What trigger rate must the power meter accept?", o: ["10 kHz", "20 kHz", "40 kHz", "400 kHz"], a: 2, why: "f = v/Δλ = 20 nm/s ÷ 0.5 pm = 20,000 pm/s ÷ 0.5 pm = 40,000 per second." },
    { q: "A script reads a power meter in a software loop while the laser sweeps at 5 nm/s. Timestamps have 2 ms of jitter. What wavelength error does this cause?", o: ["0.4 pm", "2.5 pm", "10 pm", "25 pm"], a: 2, why: "The error is v·σ = 5 nm/s × 2 ms = 10 pm, comparable to the 15.5 pm linewidth of a Q = 10⁵ ring at 1550 nm." },
    { q: "A command sent to an instrument has a typing error in one keyword. What usually happens?", o: ["pyvisa raises an exception immediately", "The instrument ignores the command and puts an entry in its error queue, which only SYST:ERR? reveals", "The instrument resets itself", "The VISA library corrects the spelling"], a: 1, why: "Writes are not acknowledged, so a bad command produces no Python error. The instrument queues an error, and only reading the error queue reveals the failure." },
    { q: "A Q = 10⁶ ring at 1550 nm is swept at 50 nm/s. Which detector time constant is the largest that still keeps the dip shape accurate (τ below about 1/20 of the dwell time)?", o: ["about 1.5 µs", "about 15 µs", "about 150 µs", "about 1.5 ms"], a: 0, why: "The linewidth is 1.55 pm, crossed in 1.55 pm ÷ 50 nm/s = 31 µs. One twentieth of that is about 1.5 µs, a detector bandwidth of roughly 100 kHz." },
    { q: "Why should the Lorentzian fit to a resonance dip be done on linear transmission rather than on the dB trace?", o: ["dB values cannot be negative", "curve_fit only accepts linear data", "The Lorentzian is a linear-power line shape, and fitting in dB overweights the noisy bottom of a deep dip", "Fitting in dB always gives a Q twice too high"], a: 2, why: "Taking the logarithm stretches the small, noisy values near the bottom of the dip, so those points dominate the residuals and bias the fit." },
  ],
});

MODULES.push({
  id: "dig-logic",
  group: "Instrumentation and control",
  title: "Digital logic and FPGAs",
  minutes: 50,
  summary: "When a measurement needs nanosecond timing or a feedback loop with deterministic sub-microsecond latency, a PC cannot help and an FPGA usually can. This chapter builds up from logic gates and flip-flops to clocked synchronous design and timing closure, finite-state machines, the resources inside an FPGA, the basics of describing hardware in Verilog, and the jobs FPGAs do in photonics labs.",
  objectives: [
    "Distinguish combinational from sequential logic and explain why synchronous design clocks every state change on one edge",
    "Apply the setup and hold constraints to find the maximum logic depth at a given clock frequency, and explain metastability and synchronisers",
    "Design a simple finite-state machine for a lab control task",
    "Describe the main FPGA resources (LUTs, flip-flops, block RAM, DSP slices, transceivers) and estimate the resources a signal-processing task needs",
    "Explain how FPGAs generate test patterns, implement lock-in detection and close fast feedback loops, and estimate the loop latency",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A laser must be locked to a cavity with a loop bandwidth of 200 kHz. A feedback loop whose delay is \(t_d\) has a phase lag of \(360°\times f\,t_d\) at frequency \(f\), so at 200 kHz a delay of 1 µs already costs 72°, most of the phase budget. A Python loop on a PC has a delay and jitter of order 0.1–10 ms, so it can only control things that change on timescales of seconds. A microcontroller does better, but its interrupt latency and software execution time still vary from cycle to cycle. What the lock needs is hardware that reads an ADC, computes, and writes a DAC on every clock cycle with exactly the same latency every time. That is a field-programmable gate array: a chip of configurable logic that you wire into a custom circuit by loading a configuration file.</p>
<p>To use an FPGA well you need the mental model of digital hardware, which is different from that of software. This chapter builds it from the bottom up and then returns to photonics.</p>

<h2>Combinational logic</h2>
<p>A <b>combinational</b> circuit has outputs that depend only on the present inputs. Gates (AND, OR, NOT, XOR) implement Boolean functions, and any function of \(n\) binary inputs can be written as a sum of products from its truth table. De Morgan's laws, \(\overline{A\cdot B} = \bar A + \bar B\) and \(\overline{A + B} = \bar A\cdot\bar B\), show that NAND alone (or NOR alone) is universal, which is why CMOS logic is built from those gates.</p>
<p>Numbers are bit vectors. An \(N\)-bit <b>two's complement</b> integer ranges from \(-2^{N-1}\) to \(2^{N-1}-1\), and addition and subtraction use the same circuit for signed and unsigned values. Signal-processing logic uses <b>fixed point</b>: a 16-bit word interpreted as an integer times \(2^{-15}\) represents values in \([-1, 1)\) with a resolution of \(3\times10^{-5}\). Multiplying two 16-bit numbers gives 32 bits, and every stage of a design has to decide which bits to keep. Overflow wraps around silently (a positive number that grows past the top becomes large and negative), so arithmetic in control loops is normally <b>saturating</b>: clamped to the extremes instead.</p>
<p>Gates are not instantaneous. Each has a propagation delay, and in a modern FPGA a signal passing through one logic element and its routing takes roughly 0.3–0.8 ns. A combinational path's output is meaningful only after its slowest path has settled; before that it may glitch through intermediate values.</p>

<h2>Sequential logic and the clock</h2>
<p>A <b>sequential</b> circuit has memory. The basic element is the edge-triggered <b>D flip-flop</b>: on each rising edge of the clock it copies its input D to its output Q and holds it until the next edge. A bank of flip-flops is a register. In a <b>synchronous</b> design every register in a block shares one clock, all state changes happen at clock edges, and between edges the combinational logic has one clock period to settle. The design can then be reasoned about as a sequence of discrete steps, like a discrete-time system, and the glitches inside the combinational logic never matter because nobody looks until the next edge.</p>

<h3>Setup and hold time</h3>
<p>A flip-flop samples correctly only if D is stable for a <b>setup time</b> \(t_\text{su}\) before the clock edge and a <b>hold time</b> \(t_h\) after it. For a path from one register to the next, the data leaves the first register a clock-to-output delay \(t_{cq}\) after the edge, passes through logic delay \(t_\text{logic}\), and must arrive before the next edge minus the setup time:</p>
$$t_{cq} + t_\text{logic,max} + t_\text{su} \le T_\text{clk} - t_\text{skew} - t_\text{jitter}.$$
<p>The hold constraint concerns the fastest path: new data must not arrive so soon that it corrupts the value being captured on the same edge,</p>
$$t_{cq} + t_\text{logic,min} \ge t_h + t_\text{skew}.$$
<p>Setup violations are fixed by slowing the clock or shortening the logic. Hold violations do not depend on the clock period at all, so slowing the clock never fixes them; the tools insert delay instead. The FPGA tools perform <b>static timing analysis</b> on every path and report the worst <b>slack</b> (the margin in the setup inequality). Negative slack means the design will fail on some chips at some temperatures, even if it appears to work on the bench today.</p>

<details class="worked" open><summary>Worked problem: how much logic fits in a clock cycle?</summary>
<p>A design runs at 250 MHz, so \(T_\text{clk} = 4\) ns. Take \(t_{cq} \approx 0.2\) ns, \(t_\text{su} \approx 0.1\) ns and 0.2 ns of combined skew and jitter. The logic budget is \(4 - 0.5 = 3.5\) ns. At 0.4–0.7 ns per level of logic and routing, about 5–8 levels fit. A 32-bit addition uses the dedicated carry chain and fits easily; a 32-bit multiply followed by an add and a comparison does not. The cure is <b>pipelining</b>: insert registers to split the computation across several cycles. Throughput stays at one result per clock, and the latency grows by one clock (4 ns) per stage, a trade that is almost always worth making.</p>
</details>

<h3>Metastability and clock domain crossing</h3>
<p>A signal from outside the clock domain, such as an external trigger or a signal from logic on another clock, can change at any moment, including inside the setup and hold window. A flip-flop caught that way can enter a <b>metastable</b> state, balanced between 0 and 1, and resolve randomly after an unbounded time. The probability that it is still unresolved after time \(t_r\) falls as \(e^{-t_r/\tau}\), with \(\tau\) of order tens of picoseconds in modern silicon, giving a mean time between failures</p>
$$\text{MTBF} = \frac{e^{t_r/\tau}}{T_0\, f_\text{clk}\, f_\text{data}},$$
<p>where \(T_0\) is a device-dependent window. The standard cure is a <b>two-flop synchroniser</b>: the asynchronous signal goes through two flip-flops in series before any logic uses it, giving the first one almost a whole clock period to resolve.</p>
<details class="worked"><summary>Worked problem: why the second flip-flop matters</summary>
<p>Take \(\tau = 50\) ps, \(T_0 = 0.1\) ns, \(f_\text{clk} = 250\) MHz and an asynchronous trigger toggling at 1 MHz, so the denominator is \(10^{-10}\times2.5\times10^8\times10^6 = 2.5\times10^4\ \text{s}^{-1}\). If the trigger feeds logic directly, leaving only 0.5 ns of slack to resolve, MTBF \(= e^{10}/2.5\times10^4 \approx 0.9\) s: a glitch every second. With a second flip-flop the resolution time becomes about 4 ns, and MTBF \(= e^{80}/2.5\times10^4 \approx 2\times10^{30}\) s. The parameters are illustrative, but the exponential is the point: one extra register turns a frequent failure into one that will never be seen. Multi-bit values crossing domains need more than this (a handshake or an asynchronous FIFO), because separately synchronised bits can resolve on different cycles.</p>
</details>

<h2>Finite-state machines</h2>
<p>Control logic in hardware is usually a <b>finite-state machine</b> (FSM): a register holds the current state, and combinational logic computes the next state and the outputs from the state and the inputs. In a <b>Moore</b> machine the outputs depend only on the state; in a <b>Mealy</b> machine they also depend directly on the inputs, which reacts one cycle sooner but can pass input glitches straight through. Moore machines with registered outputs are the safe default.</p>
<p>A typical photonics example is lock acquisition. A lock cannot simply be switched on, because the error signal of a resonance is only useful close to the resonance. The FSM scans the actuator until the photodiode signal shows the resonance, hands over to the feedback controller, and watches for loss of lock.</p>

<figure>
<svg viewBox="0 0 720 200">
  <circle cx="100" cy="100" r="42" fill="none" stroke="#8a8a8a" stroke-width="2"/><text x="82" y="105" font-size="13">IDLE</text>
  <circle cx="280" cy="100" r="42" fill="none" stroke="#f5a524" stroke-width="2"/><text x="258" y="105" font-size="13">SCAN</text>
  <circle cx="460" cy="100" r="42" fill="none" stroke="#9b7bff" stroke-width="2"/><text x="430" y="105" font-size="13">CAPTURE</text>
  <circle cx="640" cy="100" r="42" fill="none" stroke="#76b900" stroke-width="2"/><text x="610" y="105" font-size="13">LOCKED</text>
  <line x1="142" y1="100" x2="236" y2="100" stroke="#8a8a8a" stroke-width="1.5"/><path d="M236 95 L246 100 L236 105 Z" fill="#8a8a8a"/>
  <text x="160" y="90" class="m" font-size="11">enable</text>
  <line x1="322" y1="100" x2="416" y2="100" stroke="#8a8a8a" stroke-width="1.5"/><path d="M416 95 L426 100 L416 105 Z" fill="#8a8a8a"/>
  <text x="330" y="90" class="m" font-size="11">dip found</text>
  <line x1="502" y1="100" x2="596" y2="100" stroke="#8a8a8a" stroke-width="1.5"/><path d="M596 95 L606 100 L596 105 Z" fill="#8a8a8a"/>
  <text x="508" y="90" class="m" font-size="11">|e| small for N</text>
  <path d="M640 142 C 600 190, 320 190, 286 146" fill="none" stroke="#e5484d" stroke-width="1.5"/><path d="M282 152 L284 140 L292 148 Z" fill="#e5484d"/>
  <text x="400" y="190" class="m" font-size="11">|e| large for M cycles: lock lost</text>
  <path d="M460 58 C 430 20, 310 20, 284 56" fill="none" stroke="#e5484d" stroke-width="1.5"/><path d="M280 62 L282 50 L290 58 Z" fill="#e5484d"/>
  <text x="330" y="22" class="m" font-size="11">timeout</text>
</svg>
<figcaption>A lock-acquisition state machine. In SCAN the actuator ramps; in CAPTURE the controller runs but the lock is not yet trusted; LOCKED reports a valid lock to the outside world. Counting N or M consecutive cycles stops noise from toggling the state.</figcaption>
</figure>

<h2>Inside an FPGA</h2>
<p>An FPGA is a grid of configurable blocks joined by programmable routing, configured at power-up from a bitstream. The main resources are:</p>
<table>
<tr><th>Resource</th><th>What it is</th><th>Typical quantity</th></tr>
<tr><td>LUT</td><td>A 6-input look-up table: a 64-bit memory that implements any Boolean function of 6 inputs</td><td class="r">\(10^4\)–\(4\times10^6\)</td></tr>
<tr><td>Flip-flop</td><td>Registers, about two per LUT, plus fast carry chains for adders</td><td class="r">\(2\times10^4\)–\(8\times10^6\)</td></tr>
<tr><td>Block RAM</td><td>Dual-port memories of tens of kilobits each (36 kb in AMD devices)</td><td class="r">0.5–100 Mb total</td></tr>
<tr><td>DSP slice</td><td>Hard multiplier and accumulator, e.g. 27×18-bit multiply with 48-bit accumulate, at 500–900 MHz</td><td class="r">\(10^2\)–\(10^4\)</td></tr>
<tr><td>Clocking</td><td>PLLs and clock managers to synthesise and phase-shift clocks; low-skew global clock networks</td><td class="r">a few to tens</td></tr>
<tr><td>Transceivers</td><td>Serialisers with clock and data recovery, 10–32 Gb/s NRZ, and 56–112 Gb/s PAM4 in high-end parts</td><td class="r">0–100+ lanes</td></tr>
</table>
<p>A LUT is the reason the device is general: since any 6-input function is just 64 bits of truth table, synthesis tools map the design's logic onto LUTs, and wider functions onto trees of LUTs. DSP slices exist because a multiplier built from LUTs would take hundreds of them and run slowly. Some devices add hard processors (ARM cores in Zynq and Agilex SoC parts) and data converters: AMD's RFSoC family integrates ADCs sampling at several GS/s and DACs near 10 GS/s, which makes it a popular platform for fast photonics and quantum control electronics. At the low end, boards such as the Red Pitaya pair a small Zynq with two 125 MS/s, 14-bit ADCs and DACs, and are common in optics labs as programmable lock boxes.</p>

<details class="worked"><summary>Worked problem: DSP slices for a digital filter</summary>
<p>A 64-tap FIR filter on a 14-bit ADC stream at 250 MS/s needs 64 multiplications per sample. A DSP slice clocked at 250 MHz does one per cycle, so 64 slices suffice: a small fraction of a mid-range device. Now run the same filter on a 4 GS/s RFSoC ADC stream. The fabric cannot clock at 4 GHz, so the converter delivers 16 samples in parallel at 250 MHz, and the filter must process all 16 each cycle: \(64\times16 = 1024\) multipliers. Throughput in an FPGA comes from parallel hardware, and resource count scales with sample rate times filter length.</p>
</details>

<h2>Describing hardware: HDL basics</h2>
<p>FPGA designs are written in a <b>hardware description language</b>, usually Verilog/SystemVerilog or VHDL. The code looks like software but describes circuits that all run at once. A clocked block describes registers: everything assigned inside <code>always @(posedge clk)</code> becomes a flip-flop, and the non-blocking assignment <code>&lt;=</code> means "all of these update together at the edge". The example below is a PRBS7 generator, a 7-bit linear-feedback shift register for the polynomial \(x^7 + x^6 + 1\), which cycles through all 127 nonzero states.</p>
<pre class="formula"><code>module prbs7 (
  input  wire clk,
  input  wire rst,
  output wire bit_out
);
  reg [6:0] s;
  always @(posedge clk) begin
    if (rst) s &lt;= 7'h7F;                   // any nonzero seed
    else     s &lt;= {s[5:0], s[6] ^ s[5]};   // shift left, feed back taps 7 and 6
  end
  assign bit_out = s[6];
endmodule</code></pre>
<p>The flow from code to hardware has four stages: <b>simulation</b> of the design against a testbench, <b>synthesis</b> into LUTs, registers and DSP slices, <b>place and route</b> onto the physical device, and <b>timing analysis</b> against constraints that tell the tool each clock's frequency and each I/O's timing. Builds take minutes for small designs and hours for large ones, so bugs are found in simulation, not on the bench. Writing a clock constraint is not optional: without one, the tool does not know the timing target and cannot report a violation. High-level synthesis tools that compile C++ to hardware, and Python frameworks for prebuilt FPGA designs, lower the entry barrier, but the timing and resource reasoning above still applies.</p>

<h2>FPGAs in photonics labs</h2>
<h3>Pattern generation</h3>
<p>Driving a modulator with a pseudo-random bit sequence for eye diagrams and BER testing, as covered in the Oscilloscopes and high-speed test chapter, needs a pattern source at the line rate. An FPGA transceiver serialises a parallel word from the fabric: at 25 Gb/s with a 64-bit interface, the fabric supplies one word per cycle at \(25\times10^9/64 = 390.6\) MHz, so the LFSR is written in a parallel form that computes 64 PRBS bits per clock. The same transceivers, fed back through the device under test, check the received bits and count errors, which makes an FPGA board a cheap multi-channel BER tester. Slower outputs generate trigger patterns, pulse trains for gating lasers or acousto-optic modulators, and time-tagging of single-photon detector clicks with resolution of tens of picoseconds using carry-chain delay lines.</p>

<h3>Digital lock-in detection</h3>
<p>A lock-in amplifier, as described in the Noise chapter, multiplies the signal by sine and cosine references at the modulation frequency and low-pass filters the products. In an FPGA, a direct digital synthesiser (a phase accumulator addressing a sine table in block RAM) produces the references, two DSP slices form the products, and an accumulator or CIC filter integrates them. Averaging for a time \(T\) with a boxcar gives an equivalent noise bandwidth of \(1/(2T)\). The whole instrument uses a few percent of a small FPGA, and many channels at different frequencies can run in parallel, which is how multi-heater dither locks on photonic chips are read out.</p>
<pre class="formula"><code>always @(posedge clk) begin
  prod_i &lt;= adc * lo_cos;                    // each multiply maps to a DSP slice
  prod_q &lt;= adc * lo_sin;
  acc_i  &lt;= dump ? prod_i : acc_i + prod_i;  // boxcar integrate and dump
  acc_q  &lt;= dump ? prod_q : acc_q + prod_q;
end</code></pre>

<h3>Fast feedback</h3>
<p>For feedback, the figure of merit is the total latency from optical signal to actuator. A representative budget for a 125 MS/s board:</p>
<table>
<tr><th>Stage</th><th>Latency</th></tr>
<tr><td>Anti-alias filter and ADC pipeline</td><td class="r">60–100 ns</td></tr>
<tr><td>Digital filtering and PID (several pipelined clocks)</td><td class="r">30–80 ns</td></tr>
<tr><td>DAC and reconstruction filter</td><td class="r">40–80 ns</td></tr>
<tr><td><b>Total</b></td><td class="r"><b>about 150–250 ns</b></td></tr>
</table>
<p>At 200 ns the phase lag is \(360°\times f\times 200\ \text{ns}\), 7° at 100 kHz and 72° at 1 MHz, so loop bandwidths of a few hundred kHz are practical. That covers laser frequency locks through the injection current, cavity length locks with fast piezos, and stabilisation of modulator bias. Loops needing more bandwidth (MHz-scale Pound-Drever-Hall locks of a laser to a cavity) still often use analogue electronics, with an FPGA supervising acquisition and gain. The Feedback control chapter, which comes next, develops the theory that sets these limits.</p>

<div class="box num"><b>Numbers to remember</b>Clock period: 4 ns at 250 MHz; 5–8 logic levels fit. A 6-input LUT is a 64-bit truth table. DSP slice: about one 27×18 multiply-accumulate per clock at 500–900 MHz. Transceivers: up to 32 Gb/s NRZ, 56–112 Gb/s PAM4. Feedback latency of a fast FPGA board: about 0.2 µs; a PC: 0.1–10 ms. Delay phase: \(360°\times f\,t_d\).</div>

<div class="box key"><b>Key idea</b>An FPGA turns a computation into a fixed circuit clocked every few nanoseconds, so its latency is short and identical every cycle. The design rules follow from the flip-flop: every register-to-register path must settle within a clock period, asynchronous inputs must be synchronised, and throughput comes from parallel hardware and pipelining rather than a faster processor.</div>
`,
  quiz: [
    { q: "A design fails timing at 300 MHz with a setup violation. Which change cannot fix it?", o: ["Adding a pipeline register in the failing path", "Lowering the clock to 200 MHz", "Inserting extra delay buffers in the failing path", "Restructuring the logic to reduce levels"], a: 2, why: "A setup violation means the path is too slow; adding delay makes the violation worse. Pipelining, lowering the clock or shortening the logic all help. Extra delay is the cure for hold violations." },
    { q: "Lowering the clock frequency of a design that has a hold-time violation will:", o: ["Fix it, because there is more time per cycle", "Not fix it, because the hold constraint does not depend on the clock period", "Fix it only above room temperature", "Turn it into a setup violation"], a: 1, why: "The hold constraint t_cq + t_logic,min ≥ t_h + t_skew contains no T_clk: the new data races the capture on the same edge, whatever the period." },
    { q: "An FPGA transceiver sends 25.78125 Gb/s with a 64-bit fabric interface. What fabric clock does it need?", o: ["about 100 MHz", "about 200 MHz", "about 403 MHz", "about 806 MHz"], a: 2, why: "25.78125 × 10⁹ / 64 = 402.8 MHz: one 64-bit word per fabric clock cycle." },
    { q: "A feedback loop has 250 ns of total latency. What phase lag does that delay add at 500 kHz?", o: ["9°", "22.5°", "45°", "90°"], a: 2, why: "Phase = 360° × f × t_d = 360° × 5 × 10⁵ × 2.5 × 10⁻⁷ = 45°." },
    { q: "Why is an external asynchronous trigger passed through two flip-flops before use?", o: ["To double the clock rate", "To give a metastable first flip-flop almost a full clock period to resolve, which raises the MTBF exponentially", "To invert the signal twice", "To convert the trigger to differential signalling"], a: 1, why: "The probability of remaining metastable falls as exp(−t_r/τ); one extra clock period of resolution time multiplies the MTBF by an enormous factor." },
  ],
});

MODULES.push({
  id: "dig-control",
  group: "Instrumentation and control",
  title: "Feedback control",
  minutes: 55,
  summary: "Rings drift with temperature, modulator bias points wander and lasers walk off their grid. Feedback holds them in place. This chapter introduces plant and loop transfer functions, PID control, gain and phase margins and the limits set by delay, discrete-time implementation, and three workhorse photonic loops: ring resonance locking with heaters, Mach-Zehnder modulator bias control, and laser wavelength locking.",
  objectives: [
    "Model a thermal actuator as a first-order plant with delay and write the loop gain, sensitivity and closed-loop transfer functions",
    "Explain the role of each PID term, predict the steady-state error of proportional control, and design a PI controller by pole-zero cancellation",
    "Compute phase and gain margins and the bandwidth limit imposed by loop delay",
    "Implement a PID controller in discrete time, including sampling delay, derivative filtering and anti-windup",
    "Derive the error signals used to lock ring resonances, MZM bias points and laser wavelengths, and choose a suitable loop bandwidth for each",
  ],
  body: String.raw`
<h2>The question</h2>
<p>A silicon microring with loaded Q of \(2\times10^4\) at 1550 nm has a linewidth of \(1550/2\times10^4 = 78\) pm. Silicon's thermo-optic coefficient, \(dn/dT \approx 1.8\times10^{-4}\ \text{K}^{-1}\), shifts the resonance by about 70–80 pm/K. A temperature change of one kelvin, which a nearby transmitter switching on can easily cause, moves the resonance by a full linewidth and turns a working filter or modulator into a dead one. The ring has a heater, so the fix is clear in outline: measure how far the ring is from the laser and adjust the heater to compensate. Doing that fast, without oscillation, and from an error signal that is not as convenient as it looks, is the subject of feedback control.</p>
<p>The same structure appears all over a photonics lab: modulator bias points drift, laser wavelengths wander, fibre polarisation rotates, and optical alignment creeps. This chapter develops the control theory once and applies it to three standard photonic loops. It relies on the Laplace and Fourier descriptions of linear systems from the Linear systems and convolution chapter.</p>

<h2>Plant, controller and loop</h2>
<figure>
<svg viewBox="0 0 720 200">
  <circle cx="80" cy="80" r="14" fill="none" stroke="#8a8a8a" stroke-width="1.5"/><text x="74" y="85" font-size="13">Σ</text>
  <text x="20" y="72" class="m" font-size="12">r</text><line x1="30" y1="80" x2="66" y2="80" stroke="#8a8a8a" stroke-width="1.5"/>
  <text x="62" y="108" class="m" font-size="12">−</text>
  <line x1="94" y1="80" x2="150" y2="80" stroke="#8a8a8a" stroke-width="1.5"/><text x="114" y="72" class="m" font-size="12">e</text>
  <rect x="150" y="55" width="110" height="50" rx="6" fill="none" stroke="#76b900" stroke-width="2"/><text x="166" y="78" font-size="13">controller</text><text x="190" y="96" class="m" font-size="12">C(s)</text>
  <line x1="260" y1="80" x2="330" y2="80" stroke="#8a8a8a" stroke-width="1.5"/><text x="290" y="72" class="m" font-size="12">u</text>
  <rect x="330" y="55" width="110" height="50" rx="6" fill="none" stroke="#f5a524" stroke-width="2"/><text x="352" y="78" font-size="13">heater</text><text x="355" y="96" class="m" font-size="12">P(s) e^(−sL)</text>
  <line x1="440" y1="80" x2="506" y2="80" stroke="#8a8a8a" stroke-width="1.5"/>
  <circle cx="520" cy="80" r="14" fill="none" stroke="#8a8a8a" stroke-width="1.5"/><text x="514" y="85" font-size="13">Σ</text>
  <line x1="520" y1="20" x2="520" y2="66" stroke="#e5484d" stroke-width="1.5"/><text x="530" y="32" font-size="12">d (ambient drift)</text>
  <line x1="534" y1="80" x2="690" y2="80" stroke="#8a8a8a" stroke-width="1.5"/><text x="640" y="72" class="m" font-size="12">y (detuning)</text>
  <line x1="610" y1="80" x2="610" y2="160" stroke="#8a8a8a" stroke-width="1.5"/>
  <rect x="330" y="135" width="110" height="46" rx="6" fill="none" stroke="#2fd5b4" stroke-width="2"/><text x="350" y="157" font-size="13">photodiode</text><text x="365" y="173" class="m" font-size="12">H(s)</text>
  <line x1="610" y1="160" x2="440" y2="160" stroke="#8a8a8a" stroke-width="1.5"/>
  <line x1="330" y1="160" x2="80" y2="160" stroke="#8a8a8a" stroke-width="1.5"/><line x1="80" y1="160" x2="80" y2="94" stroke="#8a8a8a" stroke-width="1.5"/>
</svg>
<figcaption>The standard feedback loop. The plant is the heater and ring, the disturbance is ambient temperature drift, and the sensor turns detuning into a voltage.</figcaption>
</figure>
<p>The <b>plant</b> is the thing being controlled. A heater on a ring is well modelled as a first-order low-pass with a pure delay:</p>
$$P(s) = \frac{K}{1 + s\tau}\, e^{-sL}.$$
<p>The gain \(K\) is the heater efficiency (resonance shift per unit power, typically 0.1–0.5 nm/mW for an ordinary heater and several times more with thermal undercut), the time constant \(\tau\) is the thermal response (a few µs to tens of µs for integrated heaters), and \(L\) collects the delays of the ADC, the logic, the DAC and heat diffusion. The <b>loop gain</b> is the product around the loop, \(\mathcal{L}(s) = C(s)P(s)H(s)\). Two closed-loop functions follow from the block diagram:</p>
$$S(s) = \frac{1}{1 + \mathcal{L}(s)}, \qquad T(s) = \frac{\mathcal{L}(s)}{1 + \mathcal{L}(s)}.$$
<p>The <b>sensitivity</b> \(S\) is the transfer from disturbance \(d\) to output \(y\): where \(|\mathcal{L}| \gg 1\), disturbances are suppressed by the factor \(|\mathcal{L}|\). The <b>complementary sensitivity</b> \(T\) is the transfer from reference and from sensor noise to the output. Since \(S + T = 1\), a loop cannot suppress disturbances and ignore sensor noise at the same frequency. High loop gain is wanted where disturbances live (low frequencies, for thermal drift) and low gain where sensor noise dominates.</p>

<h2>PID control</h2>
<p>The <b>PID</b> controller combines three actions on the error \(e = r - y\):</p>
$$C(s) = K_p + \frac{K_i}{s} + K_d s, \qquad u(t) = K_p e + K_i\!\int e\,dt + K_d\frac{de}{dt}.$$
<p><b>Proportional</b> action pushes harder the further the system is from target. On its own it leaves a <b>steady-state error</b>: to hold a heater at a nonzero power, the error must be nonzero. For a step disturbance \(d_0\) and plant DC gain \(K = 1\), the residual is</p>
$$e_\infty = \frac{d_0}{1 + K_p}.$$
<p><b>Integral</b> action accumulates error for as long as any remains, so the only possible steady state is \(e = 0\); \(C(s)\) has infinite gain at DC, and \(S(0) = 0\). <b>Derivative</b> action responds to the rate of change, adding phase lead that can damp a sluggish loop. Pure derivative gain amplifies high-frequency noise without limit, so it is always filtered, \(K_d s/(1 + sT_f)\), and is often omitted entirely in photonic loops where the sensor is noisy.</p>

<details class="worked" open><summary>Worked problem: a PI lock designed by pole-zero cancellation</summary>
<p>Express the heater command in picometres of resonance shift, so \(K = 1\); take \(\tau = 50\) µs and \(L = 5\) µs. Write the PI controller as \(C(s) = K_p(1 + sT_i)/(sT_i)\) with \(T_i = K_p/K_i\). Choosing \(T_i = \tau\) cancels the plant pole:</p>
$$\mathcal{L}(s) = \frac{K_p}{s\tau}\,e^{-sL}.$$
<p>The loop is now a pure integrator with delay. Its gain crosses unity at \(\omega_c = K_p/\tau\); with \(K_p = 4\), \(\omega_c = 8\times10^4\) rad/s (12.7 kHz), and \(K_i = K_p/\tau = 80\ \text{ms}^{-1}\). The integrator contributes −90° and the delay \(-\omega_c L = -0.4\) rad \(= -23°\), so the phase margin is \(180 - 90 - 23 = 67°\). Without delay the error would decay as \(e^{-\omega_c t}\) with time constant 12.5 µs; in simulation, with the delay included, a 200 pm initial offset falls inside ±4 pm in about 20 µs with under 1% overshoot. A proportional-only loop with \(K_p = 6\) would instead leave \(200/7 = 29\) pm of error forever.</p>
</details>

<div class="lab-slot" data-lab="instr-pid"></div>

<h3>Saturation and windup</h3>
<p>Real actuators saturate: a heater cannot deliver negative power or more than its maximum. If the error stays large while the actuator is pinned, the integrator keeps accumulating, and when the error finally reverses the controller has to unwind that excess before the actuator moves, producing a large overshoot. <b>Anti-windup</b> stops integrating while the output is saturated in the direction of the error (conditional integration), or feeds the saturation difference back into the integrator. Every practical controller includes it.</p>

<h2>Stability margins and the delay limit</h2>
<p>A loop becomes unstable when the signal returning around the loop arrives inverted and at least as large as it left: \(\mathcal{L}(j\omega) = -1\). Two margins measure the distance from that point.</p>
<ul>
<li><b>Phase margin</b>: \(180° + \angle\mathcal{L}(j\omega_c)\) at the gain crossover \(|\mathcal{L}(j\omega_c)| = 1\).</li>
<li><b>Gain margin</b>: \(1/|\mathcal{L}(j\omega_{180})|\) at the frequency where the phase reaches −180°.</li>
</ul>
<p>The phase margin predicts the step response. A useful rule for loops that behave like a second-order system is damping ratio \(\zeta \approx \text{PM}/100°\):</p>
<table>
<tr><th>Phase margin</th><th>Damping ratio ζ</th><th>Step overshoot</th></tr>
<tr><td class="r">30°</td><td class="r">0.3</td><td class="r">37%</td></tr>
<tr><td class="r">45°</td><td class="r">0.45</td><td class="r">21%</td></tr>
<tr><td class="r">60°</td><td class="r">0.6</td><td class="r">9.5%</td></tr>
<tr><td class="r">70°</td><td class="r">0.7</td><td class="r">4.6%</td></tr>
</table>
<p>Delay is the fundamental limit. A delay \(L\) adds phase \(-\omega L\) with no change in gain, and it cannot be compensated by any causal controller. If the rest of the loop is integrator-like (−90°) and a 60° margin is wanted, the delay may use only 30°, which gives</p>
$$\omega_c \lesssim \frac{0.52}{L}, \qquad f_c \lesssim \frac{1}{12L}.$$
<p>A 5 µs loop delay therefore caps the crossover near 17 kHz, a 200 ns FPGA loop near 400 kHz, and a 10 ms software loop near 8 Hz. The Digital logic and FPGAs chapter is, in this sense, a chapter about buying loop bandwidth.</p>
<details class="worked"><summary>Worked problem: ultimate gain of the proportional loop</summary>
<p>With \(C = K_p\) and the plant above, the phase reaches −180° when \(\arctan(\omega\tau) + \omega L = \pi\). Solving numerically for \(\tau = 50\) µs and \(L = 5\) µs gives \(\omega_{180} = 0.326\ \text{rad/µs}\): the plant contributes 86.5° and the delay 93.5°. The gain there is \(K_p/\sqrt{1 + (\omega_{180}\tau)^2} = K_p/16.4\), so the loop oscillates for \(K_p \ge 16.4\) with a period of \(2\pi/\omega_{180} = 19\) µs. At \(K_p = 4\) the gain margin is \(16.4/4 = 4.1\), or 12 dB. Without the delay the phase would approach −90° asymptotically and never reach −180°: a first-order plant without delay cannot oscillate at any gain, and it is the delay that sets the limit.</p>
</details>

<h2>Discrete-time control</h2>
<p>Controllers in FPGAs and microcontrollers sample the error every \(T_s\) seconds and update the actuator through a DAC that holds each value until the next update. The <b>zero-order hold</b> behaves, at frequencies well below \(1/T_s\), like an extra delay of \(T_s/2\), and the computation adds up to one more sample. A practical rule is to sample 10–20 times faster than the crossover frequency, so the sampling phase lag stays at a few tens of degrees or less. For the heater lock with \(f_c = 12.7\) kHz, sampling at 250 kHz adds a hold delay of 2 µs and costs \(\omega_c T_s/2 = 8\times10^4 \times 2\times10^{-6} = 0.16\) rad, or 9°.</p>
<p>The PID becomes a difference equation. With backward-difference integration and a first-order filter on the derivative:</p>
<pre class="formula"><code>def pid_step(e, st, Kp, Ki, Kd, Ts, Tf, umin, umax):
    # st holds the integrator, the previous error and the filtered derivative
    d_raw = (e - st["e_prev"]) / Ts
    st["d"] += (d_raw - st["d"]) * Ts / (Tf + Ts)     # low-pass the derivative
    u = Kp * e + st["I"] + Kd * st["d"]
    u_sat = min(max(u, umin), umax)
    if u == u_sat or (u &gt; umax and e &lt; 0) or (u &lt; umin and e &gt; 0):
        st["I"] += Ki * e * Ts                        # integrate only when not winding up
    st["e_prev"] = e
    return u_sat</code></pre>
<p>In fixed-point hardware the details become concrete. The integrator needs extra bits, because \(K_i T_s\) is a small number: with \(K_i = 8\times10^4\ \text{s}^{-1}\) and \(T_s = 4\) µs, \(K_iT_s = 0.32\), but with a 125 MHz update rate it is \(6.4\times10^{-4}\), so a 16-bit error multiplied by that coefficient loses its low bits unless the accumulator is 32 bits or more. Integrators must saturate rather than wrap, and gains are often powers of two so multiplications become bit shifts.</p>

<h2>Photonic loop 1: locking a ring resonance</h2>
<p>The difficult part of a ring lock is the error signal. A photodiode on the through port sees a Lorentzian dip that is symmetric in detuning: the same power on either side of resonance, so the signal says how far but not which way. Three standard solutions:</p>
<ul>
<li><b>Side-of-fringe locking</b>: lock the through-port power to a setpoint partway down the dip, for example 50%, where the slope gives a signed error. Simple, but the lock point is detuned from resonance and laser power fluctuations shift it.</li>
<li><b>Dither locking</b>: add a small modulation at frequency \(f_m\) to the heater and demodulate the photodiode signal at \(f_m\) with a lock-in. The demodulated signal is proportional to the derivative of the transmission, which is antisymmetric and crosses zero exactly on resonance. The dither must be small compared with the linewidth, and \(f_m\) must sit within the heater's bandwidth.</li>
<li><b>Drop-port or in-resonator monitoring</b>: maximise the power in the ring itself, measured by a drop-port photodiode or by the photoconductance of the doped heater or waveguide, often using a dither or a step-and-compare search.</li>
</ul>
<p>Two complications are specific to rings. The heater shifts the resonance in proportion to electrical power \(V^2/R\), so the plant gain \(d\lambda/dV = 2\eta V/R\) changes with the operating point and vanishes at zero voltage; commanding power (by taking a square root before the DAC) linearises the loop. Second, with milliwatts circulating, absorption self-heats the ring and red-shifts the resonance, producing thermal bistability: approaching from the blue side, the resonance is dragged along by the laser, while from the red side it snaps away. Acquisition is therefore done by sweeping the heater so the resonance approaches the laser from the stable side, which is the job of the state machine in the Digital logic and FPGAs chapter. The loop bandwidth needed is modest, tens of hertz to tens of kHz, because thermal drift is slow; the challenge is keeping the lock robust over hours.</p>

<h2>Photonic loop 2: Mach-Zehnder modulator bias</h2>
<p>A Mach-Zehnder modulator transmits \(P = \tfrac{P_0}{2}\left[1 + \cos\phi\right]\) with \(\phi = \pi V/V_\pi + \phi_0\), and the offset \(\phi_0\) drifts with temperature and, in lithium niobate, with slow charge migration under DC bias. Intensity modulation (NRZ, PAM4) needs the bias at <b>quadrature</b>, \(\phi = \pi/2\), where the transfer is most linear. Coherent IQ modulators need each child MZM at <b>null</b>, \(\phi = \pi\), and the two arms at 90° relative phase.</p>
<p>The standard technique is a small dither \(\phi = \phi_b + \beta\sin\omega_d t\). Using the Jacobi-Anger expansion,</p>
$$\cos(\phi_b + \beta\sin\omega_d t) = J_0(\beta)\cos\phi_b - 2J_1(\beta)\sin\phi_b\,\sin\omega_d t + 2J_2(\beta)\cos\phi_b\cos 2\omega_d t + \dots$$
<p>The first-harmonic amplitude is proportional to \(\sin\phi_b\), which is zero at peak and null and changes sign through them, so it is the error signal for a null lock. The second-harmonic amplitude is proportional to \(\cos\phi_b\), which crosses zero at quadrature, so it is the error signal for a quadrature lock. For small \(\beta\), \(J_1 \approx \beta/2\) and \(J_2 \approx \beta^2/8\), so the second harmonic is much weaker, and quadrature locks often use a ratio of the average power to the peak instead.</p>
<details class="worked"><summary>Worked problem: dither amplitude</summary>
<p>An MZM has \(V_\pi = 5\) V. A 30 mV dither gives \(\beta = \pi\times0.03/5 = 0.019\) rad. At quadrature the intensity modulation is \(\pm\beta\) relative to the mean, about ±1.9%, which adds a small amplitude tone to the data, usually tolerable. At null the first-harmonic slope is \(J_1(\beta) \approx 0.0094\) of \(P_0\) per radian of bias error, so a bias error of 0.01 rad (0.6°) produces a tone of about \(10^{-4}P_0\): a dither lock needs a low-noise photodiode and narrow lock-in bandwidth. Because bias drift is slow, loop bandwidths of 1–100 Hz with dither frequencies of 1–10 kHz are typical.</p>
</details>

<h2>Photonic loop 3: laser wavelength locking</h2>
<p>Lasers drift in wavelength with temperature and ageing, and three levels of reference are common.</p>
<ul>
<li><b>Etalon wavelength lockers</b>, built into tunable transmitters, split off a little light through a solid etalon whose free spectral range matches the channel grid (50 or 100 GHz), and lock the ratio of filtered to unfiltered photocurrent to the etalon slope. Using the ratio cancels laser power changes. Accuracy is typically ±1–2.5 GHz over life, and the loop acts on the laser temperature or tuning section with bandwidths of hertz to kilohertz.</li>
<li><b>Gas-cell references</b> lock to a molecular absorption line, acetylene (roughly 1510–1540 nm) or HCN (roughly 1527–1565 nm), using a dither or a frequency-modulation sideband for a derivative error signal. Linear absorption lines are a few hundred MHz to about a GHz wide, and locks to their centres reach MHz-level reproducibility; saturated-absorption techniques go further.</li>
<li><b>Cavity locks</b> use the Pound-Drever-Hall method: phase-modulate the laser, detect the reflection from a high-finesse cavity, and demodulate to obtain an antisymmetric error signal with a wide capture range. With a fast current actuator, loop bandwidths of 1 MHz or more narrow a laser's linewidth from kHz-MHz to the Hz level set by the cavity.</li>
</ul>
<p>Wide-bandwidth locks typically split the correction between two actuators: a fast one with small range (the injection current, or a piezo) and a slow one with large range (temperature). The slow loop integrates the fast actuator's output and drives it back to the centre of its range, so the fast loop never saturates. The same structure appears in thermal ring locks that use a fast heater and the chip's thermoelectric cooler.</p>

<div class="box num"><b>Numbers to remember</b>Silicon ring thermal shift: about 70–80 pm/K. P-only steady-state error: \(1/(1 + K_p)\) of the disturbance. Delay limit: \(f_c \lesssim 1/(12L)\) for 60° margin with an integrator-like loop. Phase margin to overshoot: 45° about 21%, 60° about 9%. Sample 10–20 times above crossover. MZM dither: first harmonic \(\propto \sin\phi_b\) (null lock), second harmonic \(\propto\cos\phi_b\) (quadrature lock).</div>

<div class="box key"><b>Key idea</b>A feedback loop suppresses disturbances by the loop gain, integral action removes steady-state error, and loop delay sets the attainable bandwidth through the phase it costs. In photonic locks the hard part is usually the error signal: symmetric resonances and cosine transfer functions need side-of-fringe offsets, dithers or modulation sidebands to say which way to correct.</div>
`,
  quiz: [
    { q: "A heater lock uses proportional control only, with plant DC gain 1 and Kp = 9. A step disturbance of 150 pm is applied. What is the steady-state error?", o: ["0 pm", "15 pm", "16.7 pm", "135 pm"], a: 1, why: "e∞ = d₀/(1 + Kp) = 150/10 = 15 pm. Only integral action drives the error to zero." },
    { q: "A loop's gain crosses unity at 20 kHz. The rest of the loop contributes −90°, and the total delay is 5 µs. What is the phase margin?", o: ["54°", "36°", "90°", "18°"], a: 0, why: "The delay costs 360° × 20 kHz × 5 µs = 36°, so the phase is −126° and the margin is 180 − 126 = 54°." },
    { q: "Which harmonic of the photodiode signal is used to lock an MZM to the null (minimum transmission) point with a bias dither?", o: ["The DC component", "The second harmonic, which is proportional to cos φ_b", "The third harmonic only", "The first harmonic, which is proportional to sin φ_b and changes sign through the null"], a: 3, why: "The first harmonic ∝ J₁(β) sin φ_b vanishes at φ_b = π and changes sign, giving a signed error. The second harmonic ∝ cos φ_b vanishes at quadrature." },
    { q: "Why does the through-port power of a ring resonator, used directly, make a poor error signal for locking to the centre of resonance?", o: ["The photodiode is too slow", "The dip is symmetric in detuning, so power gives the size of the detuning but not its sign", "The power is always zero on resonance", "The heater cannot reach the resonance"], a: 1, why: "Equal powers occur on either side of resonance. Side-of-fringe offsets or a dither (derivative) signal are needed to know which way to correct." },
    { q: "A heater controller samples at 100 kHz and has crossover at 10 kHz. About how much phase does the zero-order hold alone cost at crossover?", o: ["1.8°", "18°", "36°", "90°"], a: 1, why: "The hold acts like a delay of T_s/2 = 5 µs. At 10 kHz that is 360° × 10⁴ × 5 × 10⁻⁶ = 18°. This is why sampling 10–20 times faster than crossover is the usual rule." },
  ],
});
