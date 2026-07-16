import type { SkillCategory } from "./types";

/** ── EDIT ME ── Skills grouped by what they are actually used for. */
export const skillCategories: SkillCategory[] = [
  {
    title: "Quantum Computing",
    note: "Simulation, circuits, and the linear algebra underneath them",
    skills: [
      { name: "Qiskit", detail: "circuits, simulators, transpilation" },
      { name: "State-vector simulation", detail: "implemented from scratch" },
      { name: "Quantum algorithms", detail: "Deutsch–Jozsa, Grover, teleportation" },
      { name: "Quantum information basics", detail: "entanglement, measurement, no-cloning" },
    ],
  },
  {
    title: "Cryptography & Security",
    note: "Protocol-level understanding, implemented rather than memorized",
    skills: [
      { name: "QKD protocols", detail: "BB84 implementation & analysis" },
      { name: "Classical cryptography", detail: "symmetric, RSA, Diffie–Hellman" },
      { name: "Post-quantum foundations", detail: "lattices, NIST PQC portfolio" },
      { name: "Network security", detail: "TLS, key exchange, threat modelling" },
    ],
  },
  {
    title: "Programming",
    note: "Daily languages and the standards I hold them to",
    skills: [
      { name: "Python", detail: "scientific computing, simulation" },
      { name: "TypeScript", detail: "typed application development" },
      { name: "C / C++", detail: "systems fundamentals, DSA" },
      { name: "SQL", detail: "relational modelling" },
    ],
  },
  {
    title: "Scientific Computing & Simulation",
    note: "Turning models of physical systems into trustworthy code",
    skills: [
      { name: "NumPy / SciPy", detail: "numerical methods" },
      { name: "Signal processing", detail: "matched filters, correlation, FFT" },
      { name: "Matplotlib", detail: "scientific visualization" },
      { name: "Simulation design", detail: "validation against theory" },
    ],
  },
  {
    title: "Web & Systems",
    note: "The engineering that makes research software usable",
    skills: [
      { name: "React / Next.js", detail: "interactive scientific UIs" },
      { name: "Node.js", detail: "APIs, real-time systems" },
      { name: "Three.js / Canvas", detail: "visualization, 3D scenes" },
      { name: "PostgreSQL", detail: "data modelling" },
    ],
  },
  {
    title: "Research Tools",
    note: "The workflow around the work",
    skills: [
      { name: "Git / GitHub", detail: "version control, collaboration" },
      { name: "LaTeX", detail: "technical writing" },
      { name: "Linux", detail: "development environment" },
      { name: "Jupyter", detail: "exploratory analysis" },
    ],
  },
];
