import type { ProjectDiagram as DiagramKind } from "@/data/types";

/**
 * Generated SVG schematics for project pages — original diagrams instead of
 * fake screenshots. Colors come from theme tokens, so each diagram adapts to
 * both the academic (light) and laboratory (dark) presentation.
 */
export function ProjectDiagram({ kind, title }: { kind: DiagramKind; title: string }) {
  return (
    <figure className="panel overflow-hidden">
      <div className="scrollbar-hidden overflow-x-auto p-6 sm:p-8">
        <svg
          viewBox="0 0 640 240"
          role="img"
          aria-label={`Schematic diagram: ${title}`}
          className="mx-auto h-auto w-full max-w-2xl min-w-[480px]"
        >
          {diagrams[kind]}
        </svg>
      </div>
      <figcaption className="border-t border-line px-6 py-3 font-mono text-[0.6875rem] uppercase tracking-[0.12em] text-ink-faint">
        Fig. — {title}
      </figcaption>
    </figure>
  );
}

const wire = "var(--line-strong)";
const ink = "var(--ink-secondary)";
const faint = "var(--ink-faint)";
const accent = "var(--accent)";
const accent2 = "var(--accent-2)";
const surface = "var(--surface)";
const raised = "var(--raised)";

const mono = {
  fontFamily: "var(--font-jetbrains), monospace",
  fontSize: 11,
} as const;
const monoSmall = { ...mono, fontSize: 9.5 } as const;

function GateBox({ x, y, label, color = accent }: { x: number; y: number; label: string; color?: string }) {
  return (
    <g>
      <rect x={x - 16} y={y - 16} width={32} height={32} rx={4} fill={surface} stroke={color} strokeWidth={1.5} />
      <text x={x} y={y + 4} textAnchor="middle" style={mono} fill={color}>
        {label}
      </text>
    </g>
  );
}

const diagrams: Record<DiagramKind, React.ReactNode> = {
  /* Quantum circuit: 3 wires, H, CNOTs, measurement */
  circuit: (
    <g>
      {[70, 120, 170].map((y, i) => (
        <g key={y}>
          <text x={36} y={y + 4} textAnchor="middle" style={mono} fill={ink}>{`q${i}`}</text>
          <line x1={56} y1={y} x2={560} y2={y} stroke={wire} strokeWidth={1.5} />
        </g>
      ))}
      <GateBox x={120} y={70} label="H" />
      {/* CNOT q0→q1 */}
      <line x1={200} y1={70} x2={200} y2={120} stroke={accent2} strokeWidth={1.5} />
      <circle cx={200} cy={70} r={4} fill={accent2} />
      <circle cx={200} cy={120} r={9} fill="none" stroke={accent2} strokeWidth={1.5} />
      <line x1={200} y1={111} x2={200} y2={129} stroke={accent2} strokeWidth={1.5} />
      {/* CNOT q1→q2 */}
      <line x1={280} y1={120} x2={280} y2={170} stroke={accent2} strokeWidth={1.5} />
      <circle cx={280} cy={120} r={4} fill={accent2} />
      <circle cx={280} cy={170} r={9} fill="none" stroke={accent2} strokeWidth={1.5} />
      <line x1={280} y1={161} x2={280} y2={179} stroke={accent2} strokeWidth={1.5} />
      <GateBox x={360} y={170} label="T" />
      <GateBox x={360} y={70} label="Rz" />
      {/* Measurements */}
      {[70, 120, 170].map((y) => (
        <g key={`m${y}`}>
          <rect x={444} y={y - 16} width={32} height={32} rx={4} fill={raised} stroke={ink} strokeWidth={1.2} />
          <path d={`M 452 ${y + 8} A 8 8 0 0 1 468 ${y + 8}`} fill="none" stroke={ink} strokeWidth={1.2} />
          <line x1={460} y1={y + 8} x2={466} y2={y - 4} stroke={ink} strokeWidth={1.2} />
        </g>
      ))}
      <text x={530} y={124} textAnchor="middle" style={mono} fill={faint}>c[3]</text>
      <text x={320} y={28} textAnchor="middle" style={mono} fill={faint}>|ψ⟩ = state-vector engine · 2ⁿ amplitudes</text>
    </g>
  ),

  /* QKD: Alice → quantum channel (Eve tap) → Bob, classical channel below */
  qkd: (
    <g>
      <rect x={40} y={60} width={96} height={56} rx={6} fill={surface} stroke={accent} strokeWidth={1.5} />
      <text x={88} y={84} textAnchor="middle" style={mono} fill={ink}>Alice</text>
      <text x={88} y={102} textAnchor="middle" style={monoSmall} fill={faint}>bits · bases</text>
      <rect x={504} y={60} width={96} height={56} rx={6} fill={surface} stroke={accent} strokeWidth={1.5} />
      <text x={552} y={84} textAnchor="middle" style={mono} fill={ink}>Bob</text>
      <text x={552} y={102} textAnchor="middle" style={monoSmall} fill={faint}>measure</text>
      {/* Quantum channel */}
      <line x1={136} y1={88} x2={504} y2={88} stroke={wire} strokeWidth={1.5} strokeDasharray="6 5" />
      <text x={320} y={72} textAnchor="middle" style={monoSmall} fill={faint}>quantum channel · photons</text>
      {/* Photon */}
      <circle cx={230} cy={88} r={5} fill={accent} />
      <text x={230} y={110} textAnchor="middle" style={monoSmall} fill={accent}>|ψ⟩</text>
      {/* Eve tap */}
      <line x1={320} y1={88} x2={320} y2={150} stroke={accent2} strokeWidth={1.5} />
      <rect x={280} y={150} width={80} height={44} rx={6} fill={surface} stroke={accent2} strokeWidth={1.5} strokeDasharray="4 3" />
      <text x={320} y={170} textAnchor="middle" style={mono} fill={accent2}>Eve</text>
      <text x={320} y={186} textAnchor="middle" style={monoSmall} fill={faint}>intercept-resend</text>
      <text x={320} y={214} textAnchor="middle" style={monoSmall} fill={accent2}>disturbance → QBER ≈ 25%</text>
      {/* Classical channel */}
      <path d="M 88 60 C 88 24, 552 24, 552 60" fill="none" stroke={wire} strokeWidth={1.2} />
      <text x={320} y={30} textAnchor="middle" style={monoSmall} fill={faint}>public classical channel · sifting · error estimation</text>
    </g>
  ),

  /* Radar: emitter, sweep, targets, return */
  radar: (
    <g>
      <rect x={40} y={150} width={90} height={50} rx={6} fill={surface} stroke={accent} strokeWidth={1.5} />
      <text x={85} y={172} textAnchor="middle" style={mono} fill={ink}>TX/RX</text>
      <text x={85} y={188} textAnchor="middle" style={monoSmall} fill={faint}>matched filter</text>
      {/* Beam wedge */}
      <path d="M 130 175 L 560 60 L 560 210 Z" fill="var(--accent-soft)" stroke="none" opacity={0.7} />
      <line x1={130} y1={175} x2={560} y2={60} stroke={wire} strokeWidth={1} />
      <line x1={130} y1={175} x2={560} y2={210} stroke={wire} strokeWidth={1} />
      {/* Range arcs */}
      {[120, 220, 320].map((r) => (
        <path
          key={r}
          d={`M ${130 + r * 0.97} ${175 - r * 0.26} A ${r} ${r} 0 0 1 ${130 + r * 0.99} ${175 + r * 0.08}`}
          fill="none"
          stroke={wire}
          strokeWidth={1}
          strokeDasharray="3 5"
        />
      ))}
      {/* Targets */}
      <circle cx={330} cy={130} r={5} fill={accent2} />
      <text x={330} y={114} textAnchor="middle" style={monoSmall} fill={accent2}>target · RCS σ₁</text>
      <circle cx={470} cy={180} r={4} fill={accent2} />
      <text x={470} y={202} textAnchor="middle" style={monoSmall} fill={accent2}>target · RCS σ₂</text>
      {/* Echo */}
      <path d="M 322 138 C 260 170, 200 178, 136 176" fill="none" stroke={accent} strokeWidth={1.2} strokeDasharray="5 4" />
      <text x={228} y={200} textAnchor="middle" style={monoSmall} fill={faint}>echo · delay τ → range</text>
      <text x={320} y={34} textAnchor="middle" style={mono} fill={faint}>P_r ∝ 1/R⁴ · noise · clutter · CFAR threshold</text>
    </g>
  ),

  /* Audio DOA: source, wavefronts, mic array, bearing */
  audio: (
    <g>
      {/* Source */}
      <circle cx={110} cy={80} r={6} fill={accent2} />
      <text x={110} y={60} textAnchor="middle" style={monoSmall} fill={accent2}>source</text>
      {/* Wavefronts */}
      {[40, 80, 120, 160].map((r) => (
        <circle key={r} cx={110} cy={80} r={r} fill="none" stroke={wire} strokeWidth={1} strokeDasharray="4 6" />
      ))}
      {/* Mic array */}
      {[0, 1, 2, 3].map((i) => {
        const x = 400 + i * 46;
        return (
          <g key={i}>
            <line x1={x} y1={150} x2={x} y2={178} stroke={ink} strokeWidth={1.5} />
            <circle cx={x} cy={144} r={7} fill={surface} stroke={ink} strokeWidth={1.5} />
            <text x={x} y={196} textAnchor="middle" style={monoSmall} fill={faint}>{`m${i}`}</text>
          </g>
        );
      })}
      {/* Incidence line + angle */}
      <line x1={120} y1={86} x2={400} y2={140} stroke={accent} strokeWidth={1.2} strokeDasharray="6 4" />
      <path d="M 360 148 A 40 40 0 0 0 368 133" fill="none" stroke={accent} strokeWidth={1.2} />
      <text x={344} y={128} textAnchor="middle" style={mono} fill={accent}>θ</text>
      {/* Delay annotation */}
      <text x={492} y={110} textAnchor="middle" style={monoSmall} fill={faint}>Δt between pairs → GCC-PHAT</text>
      <text x={492} y={126} textAnchor="middle" style={monoSmall} fill={faint}>θ = f(Δt, geometry)</text>
      <text x={320} y={226} textAnchor="middle" style={mono} fill={faint}>time-difference-of-arrival → bearing estimate</text>
    </g>
  ),

  /* Room digital twin: isometric room + state sync */
  room: (
    <g>
      {/* Isometric room */}
      <path d="M 120 130 L 240 80 L 360 130 L 240 180 Z" fill={raised} stroke={ink} strokeWidth={1.2} />
      <path d="M 120 130 L 120 190 L 240 240 L 240 180 Z" fill={surface} stroke={ink} strokeWidth={1.2} />
      <path d="M 360 130 L 360 190 L 240 240 L 240 180 Z" fill={surface} stroke={ink} strokeWidth={1.2} />
      {/* Devices */}
      <circle cx={200} cy={140} r={4} fill={accent} />
      <circle cx={280} cy={150} r={4} fill={accent} />
      <circle cx={240} cy={205} r={4} fill={accent2} />
      <text x={240} y={62} textAnchor="middle" style={monoSmall} fill={faint}>physical room · sensors</text>
      {/* Sync arrows */}
      <path d="M 380 150 C 420 150, 420 150, 452 150" fill="none" stroke={accent} strokeWidth={1.4} markerEnd="url(#arrow)" />
      <text x={416} y={138} textAnchor="middle" style={monoSmall} fill={accent}>ws deltas</text>
      <defs>
        <marker id="arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={accent} />
        </marker>
      </defs>
      {/* State store + render */}
      <rect x={456} y={96} width={140} height={48} rx={6} fill={surface} stroke={ink} strokeWidth={1.2} />
      <text x={526} y={116} textAnchor="middle" style={mono} fill={ink}>state model</text>
      <text x={526} y={132} textAnchor="middle" style={monoSmall} fill={faint}>canonical · versioned</text>
      <rect x={456} y={168} width={140} height={48} rx={6} fill={surface} stroke={accent2} strokeWidth={1.2} />
      <text x={526} y={188} textAnchor="middle" style={mono} fill={accent2}>three.js scene</text>
      <text x={526} y={204} textAnchor="middle" style={monoSmall} fill={faint}>projection of state</text>
      <line x1={526} y1={144} x2={526} y2={168} stroke={wire} strokeWidth={1.4} />
    </g>
  ),

  /* Attendance system: actors → check-in → records */
  attendance: (
    <g>
      {/* Volunteers */}
      {[60, 105, 150].map((y, i) => (
        <g key={y}>
          <circle cx={80} cy={y} r={10} fill={surface} stroke={ink} strokeWidth={1.2} />
          <path d={`M 66 ${y + 26} a 14 12 0 0 1 28 0`} fill="none" stroke={ink} strokeWidth={1.2} />
          <line x1={104} y1={y + 4} x2={196} y2={104 + i * 2} stroke={wire} strokeWidth={1} />
        </g>
      ))}
      <text x={80} y={210} textAnchor="middle" style={monoSmall} fill={faint}>volunteers</text>
      {/* Check-in */}
      <rect x={200} y={78} width={120} height={56} rx={6} fill={surface} stroke={accent} strokeWidth={1.5} />
      <text x={260} y={102} textAnchor="middle" style={mono} fill={ink}>check-in</text>
      <text x={260} y={120} textAnchor="middle" style={monoSmall} fill={faint}>single action · undo</text>
      {/* Auth */}
      <rect x={200} y={158} width={120} height={40} rx={6} fill={surface} stroke={accent2} strokeWidth={1.2} strokeDasharray="4 3" />
      <text x={260} y={182} textAnchor="middle" style={monoSmall} fill={accent2}>role-based access</text>
      <line x1={260} y1={158} x2={260} y2={134} stroke={wire} strokeWidth={1.2} />
      {/* DB */}
      <ellipse cx={430} cy={84} rx={44} ry={12} fill={raised} stroke={ink} strokeWidth={1.2} />
      <path d="M 386 84 L 386 132 A 44 12 0 0 0 474 132 L 474 84" fill={raised} stroke={ink} strokeWidth={1.2} />
      <text x={430} y={116} textAnchor="middle" style={monoSmall} fill={ink}>events · records</text>
      <line x1={320} y1={106} x2={384} y2={106} stroke={accent} strokeWidth={1.4} markerEnd="url(#arrow2)" />
      <defs>
        <marker id="arrow2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={accent} />
        </marker>
      </defs>
      {/* Reports */}
      <rect x={520} y={80} width={84} height={52} rx={6} fill={surface} stroke={ink} strokeWidth={1.2} />
      <line x1={532} y1={96} x2={592} y2={96} stroke={wire} strokeWidth={1.5} />
      <line x1={532} y1={106} x2={580} y2={106} stroke={wire} strokeWidth={1.5} />
      <line x1={532} y1={116} x2={586} y2={116} stroke={wire} strokeWidth={1.5} />
      <text x={562} y={150} textAnchor="middle" style={monoSmall} fill={faint}>history · export</text>
      <line x1={474} y1={106} x2={518} y2={106} stroke={wire} strokeWidth={1.2} />
    </g>
  ),

  /* Generic network */
  network: (
    <g>
      {[
        [120, 120], [240, 70], [240, 170], [360, 120], [480, 70], [480, 170],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={8} fill={surface} stroke={accent} strokeWidth={1.5} />
      ))}
      {[
        [120, 120, 240, 70], [120, 120, 240, 170], [240, 70, 360, 120], [240, 170, 360, 120],
        [360, 120, 480, 70], [360, 120, 480, 170], [240, 70, 240, 170],
      ].map(([x1, y1, x2, y2], i) => (
        <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={wire} strokeWidth={1.2} />
      ))}
      <text x={320} y={220} textAnchor="middle" style={mono} fill={faint}>node topology</text>
    </g>
  ),
};
