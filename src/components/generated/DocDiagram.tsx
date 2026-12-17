export type DiagramId =
  | "pipeline"
  | "simd-relations"
  | "continuation-tree"
  | "binary-field"
  | "mosaic"
  | "soundness-budget"
  | "toolchain"
  | "settlement-paths"
  | "verify-stages";

const c = {
  base: "#07080A",
  panel: "#0D1014",
  raised: "#14181E",
  line: "#232A33",
  strong: "#333C48",
  ink: "#EDF1F5",
  dim: "#9DA8B5",
  faint: "#67717E",
  signal: "#F5B04A",
  signalDeep: "#C97E22",
  verified: "#4BD3A0",
  rejected: "#EF5F63",
};

function Marker({ id, color = c.strong }: { id: string; color?: string }) {
  return (
    <defs>
      <marker id={id} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill={color} />
      </marker>
    </defs>
  );
}

function Box({
  x,
  y,
  w,
  h,
  title,
  lines = [],
  accent,
  align = "middle",
  fill = c.panel,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines?: string[];
  accent?: boolean;
  align?: "middle" | "start";
  fill?: string;
}) {
  const tx = align === "middle" ? x + w / 2 : x + 14;
  return (
    <g>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        rx="4"
        fill={fill}
        stroke={accent ? c.signal : c.line}
        strokeWidth="1"
      />
      <text
        x={tx}
        y={y + (lines.length ? 22 : h / 2 + 4)}
        textAnchor={align}
        fill={accent ? c.signal : c.ink}
        fontSize="11.5"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        {title}
      </text>
      {lines.map((line, index) => (
        <text
          key={line}
          x={tx}
          y={y + 40 + index * 14}
          textAnchor={align}
          fill={c.faint}
          fontSize="10"
          fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        >
          {line}
        </text>
      ))}
    </g>
  );
}

function Arrow({
  d,
  marker,
  color = c.strong,
  dashed,
}: {
  d: string;
  marker: string;
  color?: string;
  dashed?: boolean;
}) {
  return (
    <path
      d={d}
      fill="none"
      stroke={color}
      strokeWidth="1.2"
      strokeDasharray={dashed ? "4 4" : undefined}
      markerEnd={`url(#${marker})`}
    />
  );
}

function Pipeline() {
  const steps = [
    { title: "RV64I guest", lines: ["ELF + SYS_HINT"] },
    { title: "Trace", lines: ["virtual cycles"] },
    { title: "SIMD R1CS", lines: ["over B and K"] },
    { title: "MosaicPCS", lines: ["Ligerito openings"] },
    { title: "Verifier", lines: ["statement only"] },
  ];
  return (
    <svg viewBox="0 0 720 280" role="img" aria-label="Magnetar proving pipeline from guest program to statement-only verifier">
      <Marker id="ar-pipeline" />
      {steps.map((step, index) => (
        <Box
          key={step.title}
          x={20 + index * 138}
          y={24}
          w={128}
          h={58}
          title={step.title}
          lines={step.lines}
          accent={index === 2}
        />
      ))}
      {[0, 1, 2, 3].map((index) => (
        <Arrow
          key={index}
          d={`M${148 + index * 138} 53 L${156 + index * 138} 53`}
          marker="ar-pipeline"
        />
      ))}

      <rect x="20" y="106" width="680" height="46" rx="4" fill={c.raised} stroke={c.line} />
      <text
        x="360"
        y="126"
        textAnchor="middle"
        fill={c.dim}
        fontSize="11"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        one shared bit-valued witness W
      </text>
      <text
        x="360"
        y="142"
        textAnchor="middle"
        fill={c.faint}
        fontSize="10"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        direct segments are committed · virtual segments are proved by auxiliary arguments
      </text>

      {[0, 1, 2].map((index) => (
        <Arrow
          key={`down-${index}`}
          d={`M${360 + (index - 1) * 230} 152 L${360 + (index - 1) * 230} 174`}
          marker="ar-pipeline"
        />
      ))}

      <Box
        x={20}
        y={176}
        w={216}
        h={58}
        title="Virtual Spartan"
        lines={["both relations, one inner sum-check"]}
      />
      <Box
        x={252}
        y={176}
        w={216}
        h={58}
        title="BinaryTwist · BinaryShout"
        lines={["memory and bytecode"]}
      />
      <Box
        x={484}
        y={176}
        w={216}
        h={58}
        title="BinaryRouter"
        lines={["shifts, sub-word stores"]}
      />

      <text
        x="360"
        y="262"
        textAnchor="middle"
        fill={c.faint}
        fontSize="10"
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
      >
        one commitment, one evaluation argument · ≈600 KiB proofs · 11–13 ms verify on 12 P-cores
      </text>
    </svg>
  );
}

function SimdRelations() {
  return (
    <svg viewBox="0 0 720 300" role="img" aria-label="One shared witness checked by an R1CS over GF(2) and an R1CS over GF(2^128)">
      <Marker id="ar-simd" />
      <rect x="20" y="24" width="160" height="196" rx="4" fill={c.panel} stroke={c.line} />
      <text x="100" y="44" textAnchor="middle" fill={c.ink} fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        witness W
      </text>
      <text x="100" y="60" textAnchor="middle" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        one row per SIMD instance
      </text>
      {[0, 1, 2, 3, 4].map((row) => (
        <g key={row}>
          <rect x="36" y={72 + row * 28} width="128" height="20" rx="2" fill={row === 2 ? c.raised : c.base} stroke={c.line} />
          <text x="100" y={86 + row * 28} textAnchor="middle" fill={row === 2 ? c.signal : c.dim} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {row === 2 ? "w₂ · instance j" : `w${row} · bits`}
          </text>
        </g>
      ))}

      <Arrow d="M180 92 L232 76" marker="ar-simd" />
      <Arrow d="M180 152 L232 168" marker="ar-simd" />

      <Box
        x={234}
        y={40}
        w={230}
        h={76}
        title="R1CS over B = GF(2)"
        lines={["datapath logic and control bits", "(A₁z) ∘ (B₁z) = C₁z"]}
        align="start"
      />
      <Box
        x={234}
        y={132}
        w={230}
        h={76}
        title="R1CS over K = GF(2¹²⁸)"
        lines={["word-wide checks packed per row", "(A₂z) ∘ (B₂z) = C₂z"]}
        align="start"
        accent
      />

      <Arrow d="M464 78 L512 108" marker="ar-simd" />
      <Arrow d="M464 170 L512 140" marker="ar-simd" />

      <Box
        x={514}
        y={70}
        w={186}
        h={110}
        title="Virtual Spartan"
        lines={["two outer sum-checks", "one inner sum-check on W", "one claim per segment"]}
        align="start"
      />

      <text x="360" y="256" textAnchor="middle" fill={c.dim} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        both relations constrain the same W, so one proof cannot carry two different witnesses
      </text>
      <text x="360" y="278" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        state between consecutive cycles is chained inside an instance; boundaries are bound to the public input
      </text>
    </svg>
  );
}

function ContinuationTree() {
  return (
    <svg viewBox="0 0 720 320" role="img" aria-label="Continuations folded into a tree of proofs">
      <Marker id="ar-cont" />
      {[0, 1, 2, 3].map((index) => (
        <g key={index}>
          <rect x={36 + index * 170} y={236} width="146" height="50" rx="4" fill={c.panel} stroke={c.line} />
          <text x={109 + index * 170} y={256} textAnchor="middle" fill={c.ink} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            chunk {index + 1}
          </text>
          <text x={109 + index * 170} y={272} textAnchor="middle" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            segment proof
          </text>
        </g>
      ))}

      <Arrow d="M109 236 L200 200" marker="ar-cont" />
      <Arrow d="M279 236 L232 200" marker="ar-cont" />
      <Arrow d="M445 236 L500 200" marker="ar-cont" />
      <Arrow d="M615 236 L532 200" marker="ar-cont" />

      <Box x={150} y={150} w={170} h={48} title="merge_two" lines={["fold two proofs"]} />
      <Box x={400} y={150} w={170} h={48} title="merge_two" lines={["fold two proofs"]} />

      <Arrow d="M235 150 L300 116" marker="ar-cont" />
      <Arrow d="M485 150 L420 116" marker="ar-cont" />

      <Box x={260} y={66} w={200} h={48} title="root proof" lines={["one statement, 32-byte input"]} accent />

      <text x="596" y="150" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        wrap_leaf
      </text>
      <text x="596" y="166" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        step_ivc
      </text>
      <text x="596" y="182" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        verifier ELF: 130,640 B
      </text>

      <text x="360" y="304" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        O(1)-boundary memory linkage keeps cross-chunk checks constant-sized while the trace grows
      </text>
    </svg>
  );
}

function BinaryField() {
  const bits = ["β₀", "β₁", "β₂", "β₃", "β₄", "β₅", "β₆"];
  return (
    <svg viewBox="0 0 720 300" role="img" aria-label="Bits over GF(2) packed into one element of GF(2^128)">
      <Marker id="ar-field" />
      <text x="20" y="28" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        witness bits · B = GF(2)
      </text>
      {bits.map((bit, index) => (
        <g key={bit}>
          <rect x={20 + index * 44} y={44} width="36" height="36" rx="3" fill={c.panel} stroke={c.line} />
          <text x={38 + index * 44} y={67} textAnchor="middle" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {bit}
          </text>
        </g>
      ))}
      <text x="330" y="68" fill={c.faint} fontSize="12" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        …
      </text>
      <rect x="360" y="44" width="56" height="36" rx="3" fill={c.panel} stroke={c.line} />
      <text x="388" y="67" textAnchor="middle" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        β₁₂₇
      </text>

      <text x="20" y="112" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        extension field · K = GF(2¹²⁸)
      </text>
      <Arrow d="M200 86 L200 130 L262 130" marker="ar-field" />
      <rect x="264" y="106" width="250" height="48" rx="4" fill={c.raised} stroke={c.signal} />
      <text x="389" y="128" textAnchor="middle" fill={c.signal} fontSize="11.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        x = Σ βᵢ · xᵢ
      </text>
      <text x="389" y="144" textAnchor="middle" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        one K element carries up to 128 bits
      </text>

      <text x="360" y="204" textAnchor="middle" fill={c.ink} fontSize="12" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        c · (Σ βᵢ·xᵢ) = Σ βᵢ·yᵢ
      </text>
      <text x="360" y="224" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        replaces up to b individual bit constraints with one field constraint
      </text>
      <text x="360" y="262" textAnchor="middle" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        addition is XOR · multiplication is carry-less with hardware reduction
      </text>
      <text x="360" y="282" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        trace stays bit-valued; only the commitment view is packed
      </text>
    </svg>
  );
}

function Mosaic() {
  return (
    <svg viewBox="0 0 720 340" role="img" aria-label="MosaicPCS packs all committed polynomials into one commitment">
      <Marker id="ar-mosaic" />
      <text x="20" y="24" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        one polynomial G over disjoint subcubes
      </text>
      {[0, 1, 2, 3].map((index) => (
        <g key={index}>
          <rect x={20 + index * 172} y={36} width="156" height="46" rx="3" fill={c.panel} stroke={c.line} />
          <text x={98 + index * 172} y={56} textAnchor="middle" fill={c.ink} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            p{index + 1} · suffix s{index + 1}
          </text>
          <text x={98 + index * 172} y={72} textAnchor="middle" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            direct or auxiliary
          </text>
        </g>
      ))}

      <Arrow d="M360 82 L360 104" marker="ar-mosaic" />
      <text x="372" y="100" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        lift for free: G̃(r‖sᵢ) = p̃ᵢ(r)
      </text>

      <Box x={20} y={110} w={300} h={46} title="batch claims" lines={["sum-check, degree two per variable"]} align="start" />

      <Arrow d="M170 156 L170 182" marker="ar-mosaic" />
      <Box x={20} y={184} w={300} h={46} title="ring switching" lines={["claim on G̃ → claim on packed P̃_G"]} align="start" />

      <Arrow d="M170 230 L170 258" marker="ar-mosaic" />
      <Box
        x={20}
        y={260}
        w={330}
        h={50}
        title="cm_G · one evaluation argument"
        lines={["one commitment and one opening for the whole proof"]}
        align="start"
        accent
      />

      <rect x="380" y="110" width="320" height="200" rx="4" fill={c.base} stroke={c.line} />
      <text x="400" y="136" fill={c.ink} fontSize="11" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        Ligerito PCS
      </text>
      <text x="400" y="162" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        hash-based, binary extension field
      </text>
      <text x="400" y="184" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        rate 1/4 · Q = 182 queries
      </text>
      <text x="400" y="206" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        SHA-256 Merkle paths
      </text>
      <text x="400" y="228" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        120-bit proven unique decoding
      </text>
      <text x="400" y="262" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        no trusted setup
      </text>
      <text x="400" y="282" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        no curve or lattice commitment
      </text>
    </svg>
  );
}

function SoundnessBudget() {
  const x = (bits: number) => 60 + (bits - 80) * 12;
  const rows = [
    { label: "Magnetar", bits: 120, color: c.signal, note: "every round ≤ 2⁻¹²⁰" },
    { label: "SP1 Hypercube", bits: 100, color: c.faint, note: "released target" },
    { label: "Jolt-Dory", bits: 100, color: c.faint, note: "BN254 pairing" },
    { label: "Jolt-Akita", bits: 122, color: c.faint, note: "lattice, sum-check loss" },
    { label: "ZisK (stated)", bits: 128, color: c.faint, note: "hash switched to BLAKE3" },
  ];
  return (
    <svg viewBox="0 0 720 300" role="img" aria-label="Security level comparison across zkVMs">
      <Marker id="ar-budget" />
      <text x="60" y="26" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        provable security, in bits
      </text>
      {rows.map((row, index) => (
        <g key={row.label}>
          <text x="20" y={56 + index * 38} fill={row.color === c.signal ? c.ink : c.dim} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {row.label}
          </text>
          <rect x={60} y={44 + index * 38} width={x(row.bits) - 60} height="16" rx="2" fill={row.color} opacity={row.color === c.signal ? 0.9 : 0.28} />
          <text x={x(row.bits) + 8} y={56 + index * 38} fill={c.dim} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {row.bits} · {row.note}
          </text>
        </g>
      ))}

      <line x1="60" y1="246" x2="660" y2="246" stroke={c.line} />
      {[80, 96, 100, 112, 120, 128].map((tick) => (
        <g key={tick}>
          <line x1={x(tick)} y1="246" x2={x(tick)} y2="252" stroke={c.strong} />
          <text x={x(tick)} y="268" textAnchor="middle" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {tick}
          </text>
        </g>
      ))}
      <text x="360" y="290" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        120 bits uses only proven proximity gaps inside the unique decoding radius
      </text>
    </svg>
  );
}

function Toolchain() {
  return (
    <svg viewBox="0 0 720 260" role="img" aria-label="Guest, hint, prover, proof and verifier in the local toolchain">
      <Marker id="ar-tool" />
      <Box x={20} y={34} w={160} h={54} title="guest ELF" lines={["no_std Rust → RV64I"]} />
      <Box x={20} y={112} w={160} h={54} title="hint transcript" lines={["SYS_HINT bytes"]} />

      <Arrow d="M180 61 L232 92" marker="ar-tool" />
      <Arrow d="M180 139 L232 116" marker="ar-tool" />

      <Box
        x={234}
        y={64}
        w={190}
        h={94}
        title="Prover"
        lines={["ZkMode::Standard", "120-bit target", "chunk size configurable"]}
        align="start"
        accent
      />

      <Arrow d="M424 92 L470 76" marker="ar-tool" />
      <Arrow d="M424 130 L470 146" marker="ar-tool" />

      <Box x={472} y={50} w={150} h={52} title="proof" lines={["≈600 KiB native"]} />
      <Box x={472} y={122} w={150} h={52} title="public input" lines={["32-byte digest"]} />

      <Arrow d="M622 76 L660 96" marker="ar-tool" />
      <Arrow d="M622 148 L660 128" marker="ar-tool" />

      <Box x={600} y={92} w={104} h={60} title="verify" lines={["native or WASM"]} />

      <text x="360" y="200" textAnchor="middle" fill={c.dim} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        the host links the prover as a library; no local proving service to operate
      </text>
      <text x="360" y="224" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        verification needs only the proof and the public input, not the ELF or the hint
      </text>
    </svg>
  );
}

function SettlementPaths() {
  return (
    <svg viewBox="0 0 720 330" role="img" aria-label="Native proof verified in browser or service, or wrapped for EVM settlement">
      <Marker id="ar-settle" />
      <Box x={20} y={132} w={150} h={62} title="native proof" lines={["≈600 KiB", "32-byte input"]} />

      <Arrow d="M170 148 L232 92" marker="ar-settle" />
      <Arrow d="M170 163 L232 163" marker="ar-settle" />
      <Arrow d="M170 178 L232 236" marker="ar-settle" />

      <Box x={234} y={56} w={220} h={44} title="WASM verifier" lines={["browser, zero dependency"]} align="start" />
      <Box x={234} y={140} w={220} h={44} title="Rust verifier" lines={["services, CI, attestations"]} align="start" />
      <Box x={234} y={222} w={220} h={44} title="BN254 Groth16 wrapper" lines={["compresses the statement"]} align="start" accent />

      <Arrow d="M454 244 L512 244" marker="ar-settle" />
      <Box x={514} y={222} w={186} h={44} title="EVM verifier" lines={["on-chain settlement"]} align="start" />

      <line x1="470" y1="30" x2="470" y2="300" stroke={c.strong} strokeDasharray="5 5" />
      <text x="478" y="30" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        post-quantum
      </text>
      <text x="386" y="30" fill={c.dim} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        native path
      </text>

      <text x="360" y="300" textAnchor="middle" fill={c.dim} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        browser and service verification stay inside the hash-based boundary
      </text>
      <text x="360" y="320" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        the wrapper is classical cryptography and is deployed separately from the prover
      </text>
    </svg>
  );
}

function VerifyStages() {
  const stages = [
    { title: "1 · bind the transcript", note: "program hash and public input, SHA-256" },
    { title: "2 · open the commitment", note: "Merkle paths against cm_G" },
    { title: "3 · check the reductions", note: "Virtual Spartan, Twist, Shout, Router" },
    { title: "4 · check ZK masking", note: "masked sum-checks, blinded products" },
    { title: "5 · return the verdict", note: "accept, or name the stage that failed" },
  ];
  return (
    <svg viewBox="0 0 720 340" role="img" aria-label="Order of checks performed by the statement-only verifier">
      <Marker id="ar-verify" />
      {stages.map((stage, index) => (
        <g key={stage.title}>
          <rect
            x="30"
            y={20 + index * 58}
            width="420"
            height="44"
            rx="4"
            fill={index === 4 ? c.raised : c.panel}
            stroke={index === 4 ? c.verified : c.line}
          />
          <text x="46" y={38 + index * 58} fill={index === 4 ? c.verified : c.ink} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {stage.title}
          </text>
          <text x="46" y={53 + index * 58} fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
            {stage.note}
          </text>
        </g>
      ))}
      {[0, 1, 2, 3].map((index) => (
        <Arrow key={index} d={`M240 ${64 + index * 58} L240 ${78 + index * 58}`} marker="ar-verify" />
      ))}

      <Arrow d="M450 168 L520 168" marker="ar-verify" color={c.rejected} dashed />
      <rect x="522" y="132" width="178" height="72" rx="4" fill={c.base} stroke={c.rejected} strokeDasharray="4 4" />
      <text x="611" y="156" textAnchor="middle" fill={c.rejected} fontSize="10.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        abort
      </text>
      <text x="611" y="174" textAnchor="middle" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        no transition is applied
      </text>
      <text x="611" y="190" textAnchor="middle" fill={c.faint} fontSize="9.5" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        settlement stops here
      </text>

      <text x="360" y="320" textAnchor="middle" fill={c.faint} fontSize="10" fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace">
        verifier work is dominated by SHA-256 hashing and GF(2¹²⁸) arithmetic
      </text>
    </svg>
  );
}

const diagrams: Record<DiagramId, () => JSX.Element> = {
  pipeline: Pipeline,
  "simd-relations": SimdRelations,
  "continuation-tree": ContinuationTree,
  "binary-field": BinaryField,
  mosaic: Mosaic,
  "soundness-budget": SoundnessBudget,
  toolchain: Toolchain,
  "settlement-paths": SettlementPaths,
  "verify-stages": VerifyStages,
};

export function DocDiagram({ id }: { id: DiagramId }) {
  const Render = diagrams[id];
  return <Render />;
}
