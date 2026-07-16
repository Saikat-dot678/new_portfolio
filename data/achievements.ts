import type { Achievement } from "./types";

/**
 * ── EDIT ME ── Achievements, programs, and community involvement.
 * Entries with `placeholder: true` render with a visible "placeholder"
 * marker — the site never presents unverified achievements as fact.
 *
 * Common entries to add once completed/verified:
 *  - Qiskit Global Summer School (kind: "program")
 *  - Microsoft Learn Student Ambassador (kind: "community")
 *  - GitHub Campus Expert (kind: "community")
 *  - IEEE membership / activities (kind: "community")
 *  - Hackathon results (kind: "competition")
 *  - Scholarships (kind: "scholarship")
 */
export const achievements: Achievement[] = [
  {
    title: "Program or summer school",
    organization: "e.g. Qiskit Global Summer School",
    date: "Add year",
    description:
      "Template entry — replace with a program you have completed, with the year and any certificate link.",
    kind: "program",
    placeholder: true,
  },
  {
    title: "Community role",
    organization: "e.g. IEEE Student Branch, MLSA, GitHub Campus Expert",
    date: "Add dates",
    description:
      "Template entry — replace with a verified community position and what you did in it.",
    kind: "community",
    placeholder: true,
  },
  {
    title: "Competition result",
    organization: "e.g. hackathon or programming contest",
    date: "Add year",
    description:
      "Template entry — replace with a real result: event name, placement, and what you built.",
    kind: "competition",
    placeholder: true,
  },
];
