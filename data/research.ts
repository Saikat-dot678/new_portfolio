import type { ResearchArea } from "./types";

/**
 * ── EDIT ME ── Research interests, presented as genuine areas of inquiry.
 * `status`: "active" (currently working on), "exploring" (studying),
 * "foundational" (background that informs the rest).
 */
export const researchAreas: ResearchArea[] = [
  {
    id: "quantum-computing",
    title: "Quantum Computing & Simulation",
    question: "How far can classical machines take us in understanding quantum programs?",
    description:
      "I build state-vector simulators and circuit-composition tools to develop an operational intuition for quantum computation — how gates compose, how entanglement propagates, and where classical simulation hits its exponential wall. Building the tools is my way of learning the theory rigorously.",
    topics: ["State-vector simulation", "Circuit synthesis", "Qiskit", "Gate decomposition", "Measurement & noise"],
    status: "active",
  },
  {
    id: "qkd",
    title: "Quantum Key Distribution",
    question: "What does it take to turn a security proof into a working protocol?",
    description:
      "QKD is where quantum information meets real security engineering. I implement protocol simulations — BB84 with eavesdropping models, error estimation, and privacy amplification — to understand the gap between idealized proofs and deployable systems.",
    topics: ["BB84", "Eavesdropping models", "Error reconciliation", "Privacy amplification", "Device assumptions"],
    status: "active",
  },
  {
    id: "pqc",
    title: "Post-Quantum Cryptography",
    question: "How should classical infrastructure prepare for quantum adversaries?",
    description:
      "Even before large quantum computers exist, harvest-now-decrypt-later makes migration urgent. I study lattice-based schemes and the NIST PQC portfolio, focusing on how new primitives integrate into existing protocols and where the migration costs actually lie.",
    topics: ["Lattice-based cryptography", "ML-KEM / ML-DSA", "Hybrid key exchange", "Migration strategy"],
    status: "exploring",
  },
  {
    id: "network-security",
    title: "Network Security & Privacy",
    question: "How do cryptographic guarantees survive contact with real networks?",
    description:
      "Protocols fail at their boundaries. I am interested in the applied side of security — authenticated key exchange, TLS internals, and privacy-preserving system design — because that is where quantum-safe primitives will eventually have to live.",
    topics: ["Authenticated key exchange", "TLS", "Protocol analysis", "Privacy-preserving systems"],
    status: "exploring",
  },
  {
    id: "scientific-simulation",
    title: "Scientific Simulation & Signal Processing",
    question: "Can well-built software make physical systems easier to reason about?",
    description:
      "From radar propagation to acoustic direction-of-arrival estimation, I build simulation platforms that model physical phenomena numerically. This work sharpens the same skills quantum simulation demands: numerical stability, visualization, and honest validation against theory.",
    topics: ["Radar modelling", "DSP", "Direction-of-arrival estimation", "Digital twins", "Numerical methods"],
    status: "foundational",
  },
];
