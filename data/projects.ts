import type { Project } from "./types";

/**
 * ── EDIT ME ── Project case studies, featured-first.
 * Each entry drives a full page at /projects/[slug].
 * Links with `placeholder: true` render with an "update link" hint — replace
 * the href and remove the flag. Numbers and results are written as honest
 * descriptions; sharpen them with real measurements as they become available.
 */
export const projects: Project[] = [
  {
    slug: "quantum-circuit-composer",
    title: "Quantum Circuit Composer",
    tagline: "A visual environment for building and simulating quantum circuits in the browser",
    summary:
      "An interactive circuit editor with a built-in state-vector simulator: drag gates onto qubit wires, watch amplitudes and probabilities update live, and inspect entanglement as it forms.",
    category: "software",
    status: "active",
    period: "2025 — present",
    featured: true,
    technologies: ["TypeScript", "React", "Canvas", "Complex linear algebra", "Web Workers"],
    problem:
      "Learning quantum computation from matrices alone is slow and unintuitive. Existing composers are either cloud-locked or hide the state evolution that beginners most need to see.",
    motivation:
      "I wanted a tool where the quantum state is a first-class citizen — where placing a Hadamard gate immediately shows superposition forming, and a CNOT visibly entangles amplitudes. Building the simulator myself forced me to internalize the linear algebra instead of outsourcing it to a library.",
    architecture: [
      "The core is a dependency-free state-vector engine: an n-qubit register is a complex vector of length 2ⁿ, and each gate application is a sparse unitary applied in-place with bit-masked indexing rather than full matrix construction.",
      "Simulation runs inside a Web Worker so a deep circuit never blocks the editor UI. The editor itself is a React component tree over a declarative circuit model — gates are data, and the rendered circuit is a pure function of that model.",
      "Visualization layers (probability bars, phase discs, measurement histograms) subscribe to simulation snapshots, so adding a new view requires no changes to the engine.",
    ],
    features: [
      "Drag-and-drop gate placement on multi-qubit wires",
      "Live state-vector, probability, and phase visualization after every edit",
      "Standard gate set: H, X, Y, Z, S, T, rotations, CNOT, CZ, SWAP, and measurement",
      "Shot-based measurement sampling with histogram output",
      "Circuit export for reproducing experiments in Qiskit",
    ],
    challenges: [
      "Applying controlled gates efficiently without materializing 2ⁿ×2ⁿ matrices — solved with bit-mask index arithmetic over amplitude pairs",
      "Keeping the UI responsive during repeated simulation of larger registers — solved by moving the engine into a worker and debouncing edits",
      "Rendering global phase honestly: deciding what to show (relative phase) and what to hide (global phase) without misleading learners",
    ],
    results: [
      "A working end-to-end composer: circuits built visually simulate correctly against Qiskit reference outputs for the supported gate set",
      "The engine doubles as a standalone TypeScript library used by my other quantum experiments",
    ],
    limitations: [
      "State-vector simulation is exponential in qubit count, so the practical ceiling is a browser-memory-bound register size",
      "No noise models yet — simulation is ideal/unitary",
    ],
    futureWork: [
      "Density-matrix mode with configurable noise channels",
      "Step-through debugging with state diffs per gate",
      "Shareable circuit permalinks",
    ],
    links: [
      // TODO: replace with the real repository URL.
      { label: "Source code", href: "https://github.com/your-username/quantum-circuit-composer", kind: "github", placeholder: true },
      { label: "Live demo", href: "https://example.com/composer", kind: "demo", placeholder: true },
    ],
    diagram: "circuit",
    metrics: [
      { label: "Engine", value: "State-vector" },
      { label: "Gate set", value: "Universal" },
      { label: "Runtime", value: "In-browser" },
    ],
  },
  {
    slug: "bb84-qkd-simulator",
    title: "BB84 QKD Simulator",
    tagline: "Simulating quantum key distribution with an adversary in the channel",
    summary:
      "A protocol-level simulation of BB84 quantum key distribution: photon-by-photon basis choices, an optional intercept-resend eavesdropper, error-rate estimation, and key sifting — showing exactly why eavesdropping is detectable.",
    category: "research",
    status: "in-progress",
    period: "2025 — present",
    featured: true,
    technologies: ["Python", "NumPy", "Qiskit", "Matplotlib"],
    problem:
      "The security argument of BB84 — that measurement disturbs quantum states, so an eavesdropper leaves statistical fingerprints — is usually presented as a proof sketch. Seeing the QBER rise as Eve intercepts photons makes the argument concrete and quantitative.",
    motivation:
      "QKD is the topic I most want to pursue in research. Implementing the full protocol pipeline — preparation, transmission, sifting, error estimation — is the most honest way to understand which security claims depend on physics and which depend on engineering assumptions.",
    architecture: [
      "The simulation models each photon as a prepared qubit: Alice draws random bits and bases, Bob measures in independently random bases, and sifting keeps only matched-basis rounds.",
      "Eve is a pluggable channel strategy. The baseline intercept-resend attack measures in a random basis and re-transmits, which provably injects a ~25% error rate into the sifted key.",
      "A statistics layer estimates QBER from a sacrificed key sample and decides whether to abort, mirroring the structure of real protocol implementations.",
    ],
    features: [
      "Full BB84 pipeline: preparation, channel, measurement, sifting, QBER estimation",
      "Pluggable eavesdropping strategies with intercept-resend implemented",
      "Configurable channel noise separate from adversarial disturbance",
      "Plots of QBER versus interception rate matching theoretical predictions",
      "Qiskit backend option to run the same rounds as real circuits",
    ],
    challenges: [
      "Separating adversarial error from channel noise in the estimator — the core tension real QKD systems face",
      "Designing the code so 'Eve' is an interface, making new attack models one class rather than a rewrite",
    ],
    results: [
      "Simulated QBER under intercept-resend converges to the theoretical 25% as round count grows, validating the implementation against theory",
      "The abort logic correctly distinguishes quiet channels from attacked ones at realistic sample sizes",
    ],
    futureWork: [
      "Error reconciliation (cascade) and privacy amplification stages",
      "Photon-number-splitting attack model and decoy-state countermeasure",
      "E91 entanglement-based variant",
    ],
    links: [
      // TODO: replace with the real repository URL.
      { label: "Source code", href: "https://github.com/your-username/bb84-simulator", kind: "github", placeholder: true },
    ],
    diagram: "qkd",
    metrics: [
      { label: "Protocol", value: "BB84" },
      { label: "Attack model", value: "Intercept-resend" },
      { label: "QBER @ full Eve", value: "≈ 25%" },
    ],
  },
  {
    slug: "radar-simulation-platform",
    title: "Radar Simulation Platform",
    tagline: "A configurable radar environment for studying detection, range, and clutter",
    summary:
      "A simulation platform that models radar pulse propagation, target echoes, noise, and clutter, with a live scope display — built to study how detection probability degrades with range, RCS, and interference.",
    category: "simulation",
    status: "completed",
    period: "2024 — 2025",
    featured: true,
    technologies: ["Python", "NumPy", "SciPy", "Signal processing", "Visualization"],
    problem:
      "Radar behaviour is governed by a chain of competing effects — the radar range equation, thermal noise, clutter returns, and processing gain. Reasoning about them in isolation is easy; understanding their combined effect on real detection decisions requires simulation.",
    motivation:
      "This project began as a way to learn classical signal processing properly: matched filtering, threshold detection, and false-alarm control are foundational ideas that echo through every measurement problem, including quantum measurement.",
    architecture: [
      "A scenario layer defines targets (range, velocity, radar cross-section) and environment parameters; a propagation layer applies the range equation, path delays, and Doppler shifts to synthesized pulses.",
      "The receiver chain implements matched filtering and CFAR-style thresholding over the returned signal plus noise and clutter.",
      "A display layer renders A-scope and PPI-style views so parameter changes are immediately visible as detection behaviour.",
    ],
    features: [
      "Pulse synthesis with configurable PRF, pulse width, and carrier parameters",
      "Target echoes with range attenuation and Doppler shift",
      "Additive noise and clutter models",
      "Matched-filter receiver with threshold detection",
      "Interactive scope visualization of returns and detections",
    ],
    challenges: [
      "Getting units and scaling honest across the range equation so results are physically plausible rather than merely pretty",
      "Balancing simulation fidelity against interactivity — coarse-graining the parts that do not affect the studied quantities",
    ],
    results: [
      "Detection probability curves produced by the simulator follow the expected trends against SNR and range",
      "The platform serves as a reusable base for signal-processing experiments",
    ],
    links: [
      // TODO: replace with the real repository URL.
      { label: "Source code", href: "https://github.com/your-username/radar-simulation", kind: "github", placeholder: true },
    ],
    diagram: "radar",
    metrics: [
      { label: "Domain", value: "RF / DSP" },
      { label: "Receiver", value: "Matched filter" },
      { label: "Display", value: "A-scope · PPI" },
    ],
  },
  {
    slug: "audio-direction-of-arrival",
    title: "Audio Direction-of-Arrival System",
    tagline: "Estimating where sound comes from using microphone-array signal processing",
    summary:
      "A direction-of-arrival estimation system that localizes sound sources from microphone-array recordings using cross-correlation time-delay estimation, with a live bearing display.",
    category: "hardware",
    status: "completed",
    period: "2025",
    featured: false,
    technologies: ["Python", "NumPy", "DSP", "Microphone arrays"],
    problem:
      "A sound arriving at spatially separated microphones is delayed between them by an amount that encodes its direction. Recovering that direction robustly — despite noise, reverberation, and sampling limits — is a classic estimation problem.",
    motivation:
      "I wanted a project where a physical measurement, a mathematical model, and software estimation had to agree with each other. DOA estimation is small enough to build alone and deep enough to punish sloppy signal processing.",
    architecture: [
      "Synchronized multi-channel capture feeds a GCC-PHAT cross-correlation stage that estimates inter-microphone time delays.",
      "A geometry solver converts delay estimates into bearing angles given the array layout, with outlier rejection across microphone pairs.",
      "A visualization layer plots the estimated bearing in real time against the array geometry.",
    ],
    features: [
      "Multi-channel audio capture and alignment",
      "GCC-PHAT time-delay estimation, robust to moderate reverberation",
      "Bearing computation from array geometry",
      "Live polar visualization of estimated source direction",
    ],
    challenges: [
      "Sampling-rate limits quantize time delays — sub-sample interpolation of the correlation peak was needed for usable angular resolution",
      "Reverberant rooms create spurious correlation peaks; PHAT weighting and pair-consistency checks tame them",
    ],
    results: [
      "The system tracks a moving sound source with bearing estimates consistent with ground-truth positions in test recordings",
    ],
    links: [
      // TODO: replace with the real repository URL.
      { label: "Source code", href: "https://github.com/your-username/audio-doa", kind: "github", placeholder: true },
    ],
    diagram: "audio",
    metrics: [
      { label: "Method", value: "GCC-PHAT" },
      { label: "Output", value: "Bearing (°)" },
    ],
  },
  {
    slug: "room-digital-twin",
    title: "Room Digital Twin",
    tagline: "A live 3D replica of a physical room driven by sensor state",
    summary:
      "A digital-twin experiment that mirrors a physical room in an interactive 3D scene, synchronizing device and environment state so the virtual room reflects reality.",
    category: "software",
    status: "in-progress",
    period: "2025 — present",
    featured: false,
    technologies: ["TypeScript", "Three.js", "WebSockets", "Node.js"],
    problem:
      "Digital twins promise a single live model of a physical space, but most demos are static 3D models with no real state behind them. The interesting problems are in the synchronization layer: state representation, update flow, and drift between the twin and reality.",
    motivation:
      "This is my sandbox for real-time systems design — modelling state, streaming updates, and rendering them — skills that transfer directly to scientific dashboards and instrument interfaces.",
    architecture: [
      "A state server holds the canonical room model (devices, lighting, occupancy) and broadcasts deltas over WebSockets.",
      "The browser client renders the room in Three.js and applies state deltas to scene objects, so the 3D view is a projection of the state model rather than a hand-animated scene.",
      "Simulated sensor feeds stand in for hardware, keeping the synchronization pipeline testable end-to-end.",
    ],
    features: [
      "Interactive 3D room scene with orbit navigation",
      "Live state synchronization over WebSockets",
      "Declarative mapping from state model to scene objects",
      "Simulated sensor feeds for repeatable testing",
    ],
    challenges: [
      "Designing a state schema that stays stable as new device types are added",
      "Reconciling out-of-order updates without visible glitches in the scene",
    ],
    results: [
      "State changes propagate from the simulated sensors to the rendered room with no manual refresh, validating the end-to-end pipeline",
    ],
    futureWork: [
      "Real sensor hardware integration",
      "Historical state playback",
    ],
    links: [
      // TODO: replace with the real repository URL.
      { label: "Source code", href: "https://github.com/your-username/room-digital-twin", kind: "github", placeholder: true },
    ],
    diagram: "room",
    metrics: [
      { label: "Transport", value: "WebSockets" },
      { label: "Render", value: "Three.js" },
    ],
  },
  {
    slug: "volunteer-attendance-system",
    title: "Volunteer Attendance System",
    tagline: "A lightweight attendance and coordination tool for volunteer teams",
    summary:
      "A web application for registering volunteers, recording event attendance, and giving organizers a clear picture of participation — built to replace error-prone spreadsheets for student-run events.",
    category: "software",
    status: "completed",
    period: "2024 — 2025",
    featured: false,
    technologies: ["TypeScript", "Next.js", "PostgreSQL", "Auth"],
    problem:
      "Volunteer-run events track attendance in ad-hoc spreadsheets that fall apart under concurrent editing, produce no history, and make participation impossible to audit afterwards.",
    motivation:
      "A practical tool for a real organizational need — and a chance to practice the unglamorous parts of software engineering: data modelling, authentication, and interfaces that non-technical organizers can operate under event-day pressure.",
    architecture: [
      "A relational schema models volunteers, events, and attendance records with integrity constraints doing the correctness work.",
      "Server-rendered pages keep the organizer flows fast on low-end devices; check-in is a single-action flow designed for queues.",
      "Role-based access separates organizers from volunteers.",
    ],
    features: [
      "Volunteer registration and profiles",
      "Per-event attendance capture designed for fast check-in",
      "Participation history and export for reporting",
      "Role-based organizer access",
    ],
    challenges: [
      "Making check-in fast and mistake-tolerant during a physical queue — undo mattering more than validation dialogs",
      "Modelling attendance edge cases (partial attendance, late registration) without complicating the common path",
    ],
    results: [
      "Replaced spreadsheet workflows for event attendance with an auditable system",
    ],
    links: [
      // TODO: replace with the real repository URL.
      { label: "Source code", href: "https://github.com/your-username/volunteer-attendance", kind: "github", placeholder: true },
    ],
    diagram: "attendance",
  },
];

export const featuredProjects = projects.filter((p) => p.featured);

export function getProject(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}
