import type { WritingPost } from "./types";

/**
 * ── EDIT ME ── Articles and notes, newest-first.
 * Each post is a typed block list rendered at /writing/[slug].
 * Block types: p, h2, h3, list, code, quote, aside.
 */
export const writingPosts: WritingPost[] = [
  {
    slug: "bb84-from-first-principles",
    title: "BB84 from first principles",
    description:
      "Why measuring a photon in the wrong basis is not a bug but the entire security argument of quantum key distribution.",
    date: "2026-05-18",
    readingTime: "9 min",
    tags: ["quantum cryptography", "QKD", "BB84"],
    blocks: [
      {
        type: "p",
        text: "Every security guarantee in classical cryptography is conditional: RSA is safe if factoring is hard, AES is safe if nobody finds a better attack than brute force. BB84 — the first quantum key distribution protocol, proposed by Bennett and Brassard in 1984 — makes a different kind of promise. Its security rests on a law of physics: measuring a quantum system in the wrong basis irreversibly disturbs it.",
      },
      { type: "h2", text: "The setup" },
      {
        type: "p",
        text: "Alice wants to share a secret key with Bob over a channel that Eve can tap. Alice encodes each random bit into a photon's polarization, choosing randomly between two bases: rectilinear (0° = 0, 90° = 1) and diagonal (45° = 0, 135° = 1). Crucially, the two bases are conjugate — a photon prepared in one basis gives a perfectly random result when measured in the other.",
      },
      {
        type: "p",
        text: "Bob, who does not know Alice's basis choices, measures each arriving photon in a basis he picks at random. Half the time he guesses right and recovers Alice's bit perfectly; half the time he guesses wrong and gets noise. Afterwards, over a public channel, they reveal only their basis choices — never the bits — and keep the positions where the bases matched. This surviving half is the sifted key.",
      },
      { type: "h2", text: "Where Eve loses" },
      {
        type: "p",
        text: "Suppose Eve intercepts each photon, measures it, and sends a replacement to Bob — the intercept-resend attack. She faces the same problem Bob does: she does not know the basis. When she guesses wrong (half the time), her measurement projects the photon into her basis, destroying the original state. The replacement she forwards is then wrong in a way that survives even when Bob's basis matches Alice's.",
      },
      {
        type: "p",
        text: "Work out the arithmetic and it comes to this: each intercepted photon has a 25% chance of producing an error in a position where Alice and Bob's bases agreed — positions that would otherwise be error-free. So Alice and Bob sacrifice a random sample of their sifted key, compare it publicly, and estimate the quantum bit error rate (QBER). A full intercept-resend attack shows up as a glaring ~25% error rate.",
      },
      {
        type: "aside",
        title: "No-cloning, quietly doing the work",
        text: "Why can't Eve just copy the photon and measure the copy at leisure? The no-cloning theorem: no physical process can duplicate an unknown quantum state. Every attack must disturb the original, and disturbance is exactly what the protocol measures.",
      },
      { type: "h2", text: "From error rate to security" },
      {
        type: "p",
        text: "A real channel has noise even without Eve, so Alice and Bob cannot demand a zero QBER. Instead the protocol sets a threshold: below it, classical post-processing — error reconciliation to fix discrepancies, then privacy amplification to hash away whatever partial information Eve might hold — distills a shorter but provably secret key. Above the threshold, they abort. No key is ever produced on a channel that might be compromised.",
      },
      {
        type: "p",
        text: "This is the shape of the guarantee: BB84 does not prevent eavesdropping. It makes eavesdropping visible, and converts an information-theoretic bound on Eve's knowledge into a concrete post-processing recipe.",
      },
      { type: "h2", text: "What a simulation teaches" },
      {
        type: "p",
        text: "I implemented this pipeline — preparation, channel, measurement, sifting, QBER estimation — in my BB84 simulator project. The theory says intercept-resend injects 25% error; the simulation shows the estimate converging there as rounds accumulate, and shows something the proofs gloss over: at small sample sizes, statistical fluctuation makes an attacked channel and a noisy one genuinely hard to distinguish. The gap between an asymptotic security proof and a finite-key implementation is where the engineering lives.",
      },
      {
        type: "code",
        lang: "python",
        code: "# The core of intercept-resend, in miniature\nfor bit, basis in zip(alice_bits, alice_bases):\n    if eve_active:\n        eve_basis = random_basis()\n        bit = measure(prepare(bit, basis), eve_basis)  # state destroyed\n        basis = eve_basis                              # Eve re-encodes\n    bob_basis = random_basis()\n    bob_bit = measure(prepare(bit, basis), bob_basis)",
      },
      {
        type: "p",
        text: "If you want to internalize QKD, don't start from the security proof. Start from this loop, run it a hundred thousand times, and watch the 25% appear.",
      },
    ],
  },
  {
    slug: "simulating-qubits-with-state-vectors",
    title: "Simulating qubits with state vectors",
    description:
      "How a quantum circuit simulator actually works: amplitudes, bit masks, and why memory runs out at thirty-something qubits.",
    date: "2026-03-02",
    readingTime: "11 min",
    tags: ["quantum computing", "simulation", "TypeScript"],
    blocks: [
      {
        type: "p",
        text: "The fastest way to understand quantum computation is to build the thing textbooks say cannot scale: a classical simulator. Writing one forces every hand-wavy concept — superposition, entanglement, measurement — into concrete data structures. This note describes the engine behind my Quantum Circuit Composer.",
      },
      { type: "h2", text: "The state is just a vector" },
      {
        type: "p",
        text: "An n-qubit register is a complex vector of length 2ⁿ. Each index, read as an n-bit string, labels a basis state; the complex number stored there is its amplitude. The squared magnitude of an amplitude is the probability of observing that bit string on measurement. Three qubits means eight amplitudes; thirty qubits means a billion. That exponent is the whole story of why quantum computers might matter.",
      },
      {
        type: "code",
        lang: "typescript",
        code: "// |ψ⟩ for n qubits: interleaved re/im pairs, length 2^(n+1)\nconst state = new Float64Array(2 ** (n + 1));\nstate[0] = 1; // |00…0⟩ with amplitude 1",
      },
      { type: "h2", text: "Gates without matrices" },
      {
        type: "p",
        text: "A single-qubit gate is a 2×2 unitary, but applying it does not require building the full 2ⁿ×2ⁿ matrix. A gate on qubit k mixes each amplitude with exactly one partner: the amplitude whose index differs only in bit k. Iterate over all indices where bit k is 0, find the partner by flipping that bit, and apply the 2×2 matrix to the pair in place.",
      },
      {
        type: "code",
        lang: "typescript",
        code: "const bit = 1 << k;\nfor (let i = 0; i < dim; i++) {\n  if (i & bit) continue;        // visit each pair once\n  const j = i | bit;            // partner index\n  const [a, b] = [amp(i), amp(j)];\n  setAmp(i, add(mul(g00, a), mul(g01, b)));\n  setAmp(j, add(mul(g10, a), mul(g11, b)));\n}",
      },
      {
        type: "p",
        text: "Controlled gates are the same loop with one extra condition: only touch pairs where the control bit is 1. A CNOT is four lines of code, and seeing that demystifies it — entanglement is not a special subroutine, it emerges from ordinary index arithmetic applied to a shared amplitude vector.",
      },
      { type: "h2", text: "Where entanglement bites" },
      {
        type: "p",
        text: "Apply a Hadamard to qubit 0 of |00⟩ and the state factorizes: you could simulate each qubit separately. Apply a CNOT and you get (|00⟩+|11⟩)/√2 — a state that no assignment of independent per-qubit descriptions can reproduce. From that point on, the simulator must carry all 2ⁿ amplitudes, because correlations span the whole register. Entanglement is precisely the property that makes the factored representation collapse.",
      },
      {
        type: "aside",
        title: "The 30-qubit wall",
        text: "At double precision, n qubits need 2^(n+4) bytes: 30 qubits ≈ 16 GB, 40 qubits ≈ 16 TB. Better data structures (tensor networks) push further for shallow or weakly-entangled circuits, but for general circuits the exponential is not an implementation detail — it is the point.",
      },
      { type: "h2", text: "Measurement, honestly" },
      {
        type: "p",
        text: "Measuring qubit k means: sum the probability of all basis states where bit k is 1; draw a random number to pick the outcome; zero out every amplitude inconsistent with it; renormalize. Collapse, in code, is a masked in-place filter followed by a scalar multiply. Running thousands of shots is then just repeated sampling from the final distribution.",
      },
      {
        type: "p",
        text: "Every piece of quantum weirdness in the popular telling — superposition, entanglement, collapse — turns into a specific, testable few lines of numerical code. The weirdness that remains after you have written the simulator is the real weirdness: that nature apparently runs this algorithm with resources no classical machine can match.",
      },
    ],
  },
  {
    slug: "why-shors-algorithm-breaks-rsa",
    title: "Why Shor's algorithm breaks RSA — and what replaces it",
    description:
      "The period-finding trick at the heart of Shor's algorithm, and a field guide to the post-quantum schemes standardized to survive it.",
    date: "2026-01-14",
    readingTime: "8 min",
    tags: ["post-quantum cryptography", "quantum algorithms", "security"],
    blocks: [
      {
        type: "p",
        text: "RSA's security is the statement that multiplying two large primes is easy but recovering them from the product is hard. Shor's 1994 algorithm showed that a quantum computer makes it easy — not by trying divisors faster, but by converting factoring into a problem quantum mechanics is naturally good at: finding the period of a function.",
      },
      { type: "h2", text: "Factoring becomes period-finding" },
      {
        type: "p",
        text: "Pick a random a coprime to N. The function f(x) = aˣ mod N is periodic: some r makes aʳ ≡ 1 (mod N). A classical number-theory argument — no quantum mechanics involved — shows that with good probability, knowing r yields a nontrivial factor of N via gcd(a^(r/2) ± 1, N). The entire difficulty of factoring is compressed into finding r, and r can be astronomically large.",
      },
      { type: "h2", text: "Where the quantum speedup lives" },
      {
        type: "p",
        text: "A quantum register can evaluate f over a superposition of exponentially many x values, but that alone is useless — measuring would return one random sample. The insight is the quantum Fourier transform: applied to the register, it makes the amplitudes of all values interfere so that measurement outcomes concentrate near multiples of 1/r. Interference converts a global property of the function — its period — into a locally observable statistic. A few repetitions and a continued-fraction step recover r exactly.",
      },
      {
        type: "aside",
        title: "Not a general-purpose speedup",
        text: "Shor's algorithm attacks problems with hidden periodic structure: factoring, discrete logarithms (killing Diffie–Hellman and elliptic-curve cryptography too). Symmetric ciphers like AES only face Grover's quadratic speedup — doubling the key length restores the margin.",
      },
      { type: "h2", text: "The migration problem" },
      {
        type: "p",
        text: "No existing quantum computer can run Shor's algorithm at cryptographic scale; estimates require millions of physical qubits with error correction. But 'harvest now, decrypt later' makes the timeline irrelevant for long-lived secrets: traffic recorded today becomes readable the day the hardware arrives. That is why standardization could not wait.",
      },
      {
        type: "p",
        text: "In 2024, NIST finalized the first post-quantum standards. ML-KEM (Kyber) replaces key exchange, building security on the hardness of lattice problems — finding short vectors in high-dimensional lattices — for which no quantum speedup comparable to Shor's is known. ML-DSA (Dilithium) and SLH-DSA (SPHINCS+) cover signatures. Real deployments run hybrid modes: a classical exchange and a post-quantum exchange combined, so security holds if either survives.",
      },
      { type: "h2", text: "Two answers to one threat" },
      {
        type: "p",
        text: "It is worth keeping the two responses to quantum adversaries distinct. Post-quantum cryptography changes the math: new hardness assumptions, deployable on today's hardware, but still assumptions. Quantum key distribution changes the physics: security from measurement disturbance rather than computational hardness, at the cost of specialized hardware and distance limits. They are complements, not competitors — and the space between them is exactly where I want to work.",
      },
    ],
  },
];

export function getPost(slug: string): WritingPost | undefined {
  return writingPosts.find((p) => p.slug === slug);
}
