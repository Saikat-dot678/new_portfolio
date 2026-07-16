import type { ExperienceItem } from "./types";

/**
 * ── EDIT ME ── Experience entries, newest-first.
 * Entries with `placeholder: true` are illustrative templates: they render
 * with a visible "placeholder" marker so the site never silently claims
 * unverified experience. Replace them with real entries and remove the flag.
 */
export const experience: ExperienceItem[] = [
  {
    role: "Independent Research & Development",
    organization: "Self-directed",
    type: "research",
    period: "2024 — present",
    location: "NIT Durgapur",
    summary:
      "Self-directed study and project work in quantum computing and cryptography alongside the B.Tech curriculum.",
    highlights: [
      "Built a browser-based quantum circuit composer with a from-scratch state-vector simulation engine",
      "Implemented a BB84 QKD protocol simulation with eavesdropping and error-rate analysis",
      "Developed signal-processing systems: a radar simulation platform and an audio direction-of-arrival estimator",
    ],
  },
  {
    role: "Research Intern",
    organization: "Add lab / institute name",
    type: "internship",
    period: "Add dates",
    summary:
      "Template entry for a research internship — replace with the real position when confirmed.",
    highlights: [
      "Describe the research problem you worked on",
      "Describe your specific contribution and its outcome",
    ],
    placeholder: true,
  },
  {
    role: "Open-Source Contributor",
    organization: "Add project name",
    type: "open-source",
    period: "Add dates",
    summary:
      "Template entry for open-source work — replace with real contributions (e.g. Qiskit ecosystem, scientific Python).",
    highlights: [
      "Link the merged pull requests or maintained modules",
    ],
    placeholder: true,
  },
  {
    role: "Student Community Role",
    organization: "Add club / society name",
    type: "community",
    period: "Add dates",
    summary:
      "Template entry for a campus technical role — replace with the real position (e.g. technical society, workshop instructor).",
    highlights: [
      "Describe what you organized, taught, or led",
    ],
    placeholder: true,
  },
];
