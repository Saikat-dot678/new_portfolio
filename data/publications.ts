import type { Publication } from "./types";

/**
 * ── EDIT ME ── Publications and research output.
 * The list is intentionally empty: the site renders a professional
 * "research in progress" state instead of inventing publications.
 *
 * When you have real output, add entries like:
 *
 * {
 *   title: "Simulating intercept-resend attacks on BB84",
 *   authors: ["Saikat Khan"],
 *   venue: "arXiv preprint",
 *   year: "2027",
 *   type: "preprint",
 *   abstract: "…",
 *   arxiv: "2701.00000",
 *   doi: "10.0000/example",
 *   links: [
 *     { label: "PDF", href: "/papers/bb84.pdf" },
 *     { label: "Code", href: "https://github.com/…" },
 *   ],
 * }
 */
export const publications: Publication[] = [];

/** Work currently moving toward publishable output — shown on /publications. */
export const inProgressResearch = [
  {
    title: "BB84 protocol simulation with adversarial channel models",
    stage: "Active project",
    description:
      "Extending the QKD simulator with error reconciliation and privacy amplification, toward a complete, documented protocol study.",
  },
  {
    title: "Classical simulation limits of quantum circuits",
    stage: "Study notes",
    description:
      "Working notes on state-vector simulation techniques and where entanglement makes classical simulation intractable.",
  },
];
