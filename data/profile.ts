import type { Profile } from "./types";

/**
 * ── EDIT ME ────────────────────────────────────────────────────────────────
 * Central identity file. Everything here appears on the site and in metadata.
 * Links marked `placeholder: true` are rendered with a subtle "update" hint —
 * replace the URL and remove the flag once the real profile exists.
 */
export const profile: Profile = {
  name: "Saikat Khan",
  role: "B.Tech CSE · NIT Durgapur",
  headline:
    "Undergraduate researcher exploring quantum computing, quantum cryptography, and the systems that make them practical.",
  intro:
    "I am a Computer Science undergraduate at NIT Durgapur working at the intersection of quantum information and security. I build simulators, cryptographic experiments, and scientific software — from quantum circuit tools to signal-processing systems — with the long-term goal of contributing to research in quantum key distribution and post-quantum cryptography.",
  currentFocus: [
    "Quantum circuit simulation and visualization tooling",
    "BB84 and QKD protocol implementations",
    "Post-quantum cryptography fundamentals",
    "Signal processing and simulation systems",
  ],
  location: "Durgapur, West Bengal, India",
  email: "saikatkhan4676@gmail.com",
  // TODO: replace with the deployed production URL.
  siteUrl: "https://saikatkhan.example.com",
  links: [
    {
      label: "Email",
      href: "mailto:saikatkhan4676@gmail.com",
      icon: "email",
    },
    {
      // TODO: replace with your real GitHub username.
      label: "GitHub",
      href: "https://github.com/your-username",
      icon: "github",
      placeholder: true,
    },
    {
      // TODO: replace with your real LinkedIn profile.
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/your-profile",
      icon: "linkedin",
      placeholder: true,
    },
    {
      // TODO: add your CV at public/cv.pdf and remove the placeholder flag.
      label: "CV",
      href: "/cv.pdf",
      icon: "cv",
      placeholder: true,
    },
  ],
  keywords: [
    "quantum computing",
    "quantum information",
    "quantum cryptography",
    "quantum key distribution",
    "post-quantum cryptography",
    "network security",
    "scientific simulation",
    "computer science research",
    "NIT Durgapur",
  ],
};
