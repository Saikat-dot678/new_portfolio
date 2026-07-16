import type { EducationItem } from "./types";

/** ── EDIT ME ── Add entries newest-first. */
export const education: EducationItem[] = [
  {
    degree: "B.Tech",
    field: "Computer Science and Engineering",
    institution: "National Institute of Technology, Durgapur",
    period: "2024 — 2028",
    location: "Durgapur, West Bengal, India",
    status: "In progress",
    description:
      "Undergraduate study focused on the theoretical foundations of computing alongside self-directed work in quantum information and cryptography.",
    coursework: [
      "Data Structures & Algorithms",
      "Discrete Mathematics",
      "Linear Algebra",
      "Probability & Statistics",
      "Digital Logic",
      "Computer Organization",
      // TODO: keep this list in sync with completed semesters.
    ],
    academicInterests: [
      "Quantum information theory",
      "Cryptography and security proofs",
      "Algorithm design",
      "Scientific computing",
    ],
    highlights: [
      // TODO: add verified achievements (rank, GPA, awards) as they happen.
      "Self-directed study in quantum computing alongside the core curriculum",
      "Building a portfolio of quantum-computing and simulation projects",
    ],
  },
];
