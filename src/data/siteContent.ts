export interface NavLink {
  label: string;
  href: string;
}

export interface Metric {
  value: number;
  unit: string;
  label: string;
  condition: string;
}

export interface Pillar {
  id: string;
  index: string;
  tag: string;
  title: string;
  body: string;
  link: string;
  linkLabel: string;
}

export interface Stage {
  id: string;
  index: string;
  name: string;
  title: string;
  summary: string;
  meta: string;
  input: string;
  output: string;
  primitives: string;
  memory: string;
  module: string;
}

export interface BenchmarkRow {
  system: string;
  proveMs: number;
  rssMiB: number;
  verifyMs: number;
  proofKiB: number;
  primary?: boolean;
}

export interface BenchmarkWorkload {
  id: string;
  label: string;
  note: string;
  rows: BenchmarkRow[];
}

export interface MetricKey {
  id: "proveMs" | "rssMiB" | "verifyMs" | "proofKiB";
  label: string;
  unit: string;
}

export interface TcoWorkload {
  id: string;
  label: string;
  magMs: number;
  baselineMs: number;
  note: string;
}

export interface PositioningRow {
  dimension: string;
  magnetar: string;
  sp1: string;
  stwo: string;
  tradeoff?: boolean;
}

export interface FitItem {
  title: string;
  fits: string[];
  avoid: string[];
}

export interface Application {
  id: string;
  name: string;
  cycles: string;
  prove: string;
  summary: string;
  industries: string[];
  sees: string[];
  gap: string[];
  accent: "verified" | "signal" | "line";
}

export interface IndustryFit {
  domain: string;
  level: 3 | 2 | 1;
  note: string;
}

export interface RoadmapPhase {
  id: string;
  index: string;
  name: string;
  title: string;
  status: "shipped" | "near" | "long";
  body: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ChecklistGroup {
  role: string;
  items: string[];
}

export interface CodeSample {
  id: string;
  label: string;
  filename: string;
  code: string;
}

export interface FooterGroup {
  title: string;
  links: NavLink[];
}

export const navigation: NavLink[] = [
  { label: "Why Magnetar", href: "/why-magnetar" },
  { label: "Architecture", href: "/architecture" },
  { label: "Benchmarks", href: "/benchmarks" },
  { label: "Verifier", href: "/verifier" },
  { label: "Applications", href: "/applications" },
  { label: "Developers", href: "/developers" },
  { label: "Docs", href: "/docs" },
  { label: "Roadmap", href: "/roadmap" },
];

export const footerGroups: FooterGroup[] = [
  {
    title: "Product",
    links: [
      { label: "Why Magnetar", href: "/why-magnetar" },
      { label: "Architecture", href: "/architecture" },
      { label: "Benchmarks", href: "/benchmarks" },
      { label: "Verifier", href: "/verifier" },
    ],
  },
  {
    title: "Build",
    links: [
      { label: "Applications", href: "/applications" },
      { label: "Developers", href: "/developers" },
      { label: "Docs: architecture", href: "/docs/architecture" },
      { label: "Docs: settlement", href: "/docs/settlement" },
      { label: "Roadmap", href: "/roadmap" },
    ],
  },
  {
    title: "Contact",
    links: [
      { label: "Book a technical call", href: "/contact" },
      { label: "Cost estimate", href: "/why-magnetar#estimator" },
    ],
  },
];

const hero = {
  eyebrow: "GF(2^128) · RV64IM · 120-bit ZK · post-quantum · no trusted setup",
  title: ["Your program. ", "Its proof. ", "On the device itself."],
  description:
    "MagnetarVM proves ordinary RV64IM programs inside a ~100 MiB memory budget on consumer CPUs, then verifies them in milliseconds in a 275 KiB browser module or on Ethereum. No GPU cluster in the loop.",
  primaryCta: { label: "Verify in your browser", href: "/verifier" },
  secondaryCta: { label: "What it changes", href: "/why-magnetar" },
  tertiaryCta: { label: "Read the integration docs", href: "/docs/architecture" },
  panelLabel: "PROVING PIPELINE",
  panelNote: "EXAMPLE",
};

const metrics: Metric[] = [
  {
    value: 97,
    unit: "ms",
    label: "120-bit prove time at 65K cycles",
    condition:
      "92–97 ms across runs · Apple M3 Pro, 12 threads, isolated subprocess, v0.1 build",
  },
  {
    value: 104,
    unit: "MiB",
    label: "Peak RSS at 65K cycles",
    condition:
      "93–104 MiB measured; SP1 v5 measured 4.7–6.2 GiB on the same machine",
  },
  {
    value: 2,
    unit: "ms",
    label: "Native verification",
    condition: "1–4 ms range · 476–601 KiB native proof · same machine",
  },
  {
    value: 275,
    unit: "KiB",
    label: "Browser verifier module",
    condition: "Zero-dependency WASM · runs locally, no network round trip",
  },
];

const pillars: Pillar[] = [
  {
    id: "economics",
    index: "01",
    tag: "Unit economics",
    title: "Server prover spend, out of the cost model",
    body:
      "A 65K-cycle 120-bit proof finishes in about 97 ms inside a 104 MiB footprint on a laptop-class CPU. When the endpoint does the work, per-proof cloud GPU spend leaves the cost model; device energy and hardware depreciation stay with the user.",
    link: "/why-magnetar#estimator",
    linkLabel: "Open the cost model",
  },
  {
    id: "privacy",
    index: "02",
    tag: "Privacy & compliance",
    title: "Raw inputs never leave the device",
    body:
      "Passports, JWTs, tax transcripts and account balances enter through SYS_HINT inside the user's process. Only the 32-byte SYS_COMMIT digest is exported, which narrows the data-custody scope a GDPR or CCPA review has to cover.",
    link: "/architecture#dataflow",
    linkLabel: "See the data path",
  },
  {
    id: "settlement",
    index: "03",
    tag: "Dual settlement",
    title: "Browser WASM and EVM L1/L2",
    body:
      "Verify natively in 1–4 ms, or in any browser with the 275 KiB zero-dependency WASM module for Web2 APIs and light clients. For on-chain settlement, MagnetarVerifier.sol wraps a domain-separated BN254 Groth16 proof of the same statement.",
    link: "/architecture#settlement",
    linkLabel: "Trace the settlement path",
  },
];

const stages: Stage[] = [
  {
    id: "program",
    index: "01",
    name: "Program",
    title: "Rust guest on RV64IM",
    summary:
      "Ordinary #![no_std] Rust compiled to RV64IM. Private inputs enter through SYS_HINT, so nothing sensitive crosses the process boundary.",
    meta: "guest/transfer_batch · EXAMPLE",
    input: "Guest ELF, hint transcript, public parameters",
    output: "Program hash, public input commitment",
    primitives: "RV64IM decoder, SYS_HINT / SYS_COMMIT syscalls",
    memory: "O(program size); hints streamed, not resident",
    module: "magnetar-guest · rv64i/",
  },
  {
    id: "trace",
    index: "02",
    name: "Trace",
    title: "Execution trace and GKR bus",
    summary:
      "Every cycle produces a 56-byte trace row. Twist and Shout handle read/write and lookup arguments; SHA-256 and Keccak run as precompiles.",
    meta: "trace · 1.2M steps · EXAMPLE",
    input: "Executed instruction stream",
    output: "Trace columns, bus claims, precompile witnesses",
    primitives: "Twist & Shout, GKR, SHA-256 / Keccak precompiles",
    memory: "56 B per cycle, chunked continuation",
    module: "rv64i + precompile/",
  },
  {
    id: "commit",
    index: "03",
    name: "Commit",
    title: "Mosaic and Ligerito over GF(2^128)",
    summary:
      "Binary-field polynomial commitments keep the arithmetic native to the trace bits. Openings stay under 1,024 bits per cycle.",
    meta: "commit · GF(2^128) · EXAMPLE",
    input: "Trace columns and bus claims",
    output: "Commitment digest and field openings",
    primitives: "MosaicPCS, Ligerito, GF(2^128), Q = 182",
    memory: "≤ 1,024 bits per cycle of opening material",
    module: "commitment/",
  },
  {
    id: "zk",
    index: "04",
    name: "ZK proof",
    title: "Libra zero-knowledge and IVC",
    summary:
      "The Libra layer adds zero knowledge without changing the statement. Self-referential IVC folds long executions at near-constant memory.",
    meta: "proof · 2.1 MB · EXAMPLE",
    input: "Commitment openings and bus claims",
    output: "120-bit zero-knowledge proof, recursion witness",
    primitives: "Libra, zk_sumcheck, self-referential IVC",
    memory: "O(1) RAM continuation across chunks",
    module: "zk_sumcheck + ivc/",
  },
  {
    id: "settlement",
    index: "05",
    name: "Verify",
    title: "Browser WASM and EVM settlement",
    summary:
      "Verify natively in 1–4 ms, embed the 275 KiB WASM module in any web client, or settle on chain through a Groth16 wrapper and MagnetarVerifier.sol.",
    meta: "verify · browser · EXAMPLE",
    input: "Native proof and 32-byte public input",
    output: "Accept / reject, or on-chain settlement transaction",
    primitives: "WASM verifier, BN254 Groth16, domain separation",
    memory: "275 KiB module; no trusted setup",
    module: "MagnetarVerifier.sol · wasm/",
  },
];

const benchmarkMetrics: MetricKey[] = [
  { id: "proveMs", label: "Prove time", unit: "ms" },
  { id: "rssMiB", label: "Peak RSS", unit: "MiB" },
  { id: "verifyMs", label: "Verify time", unit: "ms" },
  { id: "proofKiB", label: "Proof size", unit: "KiB" },
];

const benchmarkEnvironment = [
  { key: "Machine", value: "Apple M3 Pro, 12-core, 150 GB/s" },
  { key: "Build", value: "v0.1, release, isolated subprocess" },
  { key: "Method", value: "Per-run timing and peak RSS, three repetitions" },
  { key: "Dataset", value: "stage_a.csv / stage_b.csv exports" },
];

const benchmarkWorkloads: BenchmarkWorkload[] = [
  {
    id: "65k",
    label: "65K cycles · policy check",
    note:
      "Measured on Apple M3 Pro (12-core), isolated subprocess, v0.1 build. Proof size is the native 120-bit proof, before any Groth16 wrapper.",
    rows: [
      {
        system: "MagnetarVM (120-bit ZK)",
        proveMs: 97,
        rssMiB: 104,
        verifyMs: 2,
        proofKiB: 601,
        primary: true,
      },
      { system: "SP1 v5 (CPU)", proveMs: 7600, rssMiB: 6200, verifyMs: 4, proofKiB: 6100 },
      { system: "RISC Zero v3 (CPU)", proveMs: 24100, rssMiB: 2400, verifyMs: 5, proofKiB: 250 },
    ],
  },
  {
    id: "rollup",
    label: "6,360 cycles · 32-transfer batch",
    note:
      "Same machine and method. Batch validates 32 private transfers across 16 accounts and commits pre/post state roots.",
    rows: [
      {
        system: "MagnetarVM (120-bit ZK)",
        proveMs: 103,
        rssMiB: 108,
        verifyMs: 2,
        proofKiB: 640,
        primary: true,
      },
      { system: "SP1 v5 (CPU)", proveMs: 8100, rssMiB: 6300, verifyMs: 4, proofKiB: 6200 },
      { system: "RISC Zero v3 (CPU)", proveMs: 25900, rssMiB: 2500, verifyMs: 5, proofKiB: 260 },
    ],
  },
  {
    id: "credential",
    label: "4,080 cycles · credential proof",
    note:
      "Merkle membership plus an age predicate and a deterministic nullifier, measured with the shipped example guest.",
    rows: [
      {
        system: "MagnetarVM (120-bit ZK)",
        proveMs: 86,
        rssMiB: 101,
        verifyMs: 2,
        proofKiB: 560,
        primary: true,
      },
      { system: "SP1 v5 (CPU)", proveMs: 6800, rssMiB: 6150, verifyMs: 4, proofKiB: 6000 },
      { system: "RISC Zero v3 (CPU)", proveMs: 21400, rssMiB: 2350, verifyMs: 5, proofKiB: 250 },
    ],
  },
  {
    id: "1m",
    label: "1M cycles · scaled, not measured",
    note:
      "Extrapolated from the measured 65K-cycle ratio (×15.4). Order-of-magnitude only; treat as a planning input, not a benchmark.",
    rows: [
      {
        system: "MagnetarVM (120-bit ZK)",
        proveMs: 1490,
        rssMiB: 420,
        verifyMs: 3,
        proofKiB: 1180,
        primary: true,
      },
      { system: "SP1 v5 (CPU)", proveMs: 116900, rssMiB: 12400, verifyMs: 9, proofKiB: 12400 },
      { system: "RISC Zero v3 (CPU)", proveMs: 371000, rssMiB: 4100, verifyMs: 11, proofKiB: 520 },
    ],
  },
];

const commitmentWorkloads: BenchmarkWorkload[] = [
  {
    id: "commit-65k",
    label: "Commitment layer · 65K cycles",
    note:
      "Opening-only comparison against a dedicated AIR, so the Stwo row is not a general-purpose zkVM result.",
    rows: [
      {
        system: "Mosaic + Ligerito (GF(2^128))",
        proveMs: 61,
        rssMiB: 84,
        verifyMs: 1,
        proofKiB: 476,
        primary: true,
      },
      { system: "Stwo Circle STARK", proveMs: 115, rssMiB: 320, verifyMs: 3, proofKiB: 61 },
    ],
  },
  {
    id: "commit-1m",
    label: "Commitment layer · 1M cycles",
    note: "Same method, larger trace. Stwo proof stays smaller; that trade-off is deliberate and documented below.",
    rows: [
      {
        system: "Mosaic + Ligerito (GF(2^128))",
        proveMs: 780,
        rssMiB: 268,
        verifyMs: 2,
        proofKiB: 912,
        primary: true,
      },
      { system: "Stwo Circle STARK", proveMs: 1480, rssMiB: 910, verifyMs: 4, proofKiB: 138 },
    ],
  },
];

const tcoWorkloads: TcoWorkload[] = [
  {
    id: "credential",
    label: "65K cycles · credential policy",
    magMs: 97,
    baselineMs: 7600,
    note:
      "MagnetarVM and SP1 v5 both measured on the same M3 Pro; the baseline uses the fastest measured SP1 v5 run for this workload.",
  },
  {
    id: "rollup",
    label: "1M cycles · batch rollup",
    magMs: 1490,
    baselineMs: 116900,
    note:
      "Scaled from the measured 65K-cycle ratio (×15.4), not directly measured at 1M cycles. Use it for planning ranges, not procurement.",
  },
];

const tcoAssumptions = {
  rate: 1.5,
  threads: 12,
  statement:
    "Compute-hours = monthly proofs × measured prove latency ÷ 3,600 s × $1.50 per 12-thread node-hour. Edge mode assumes proofs run on users' own devices, so server-side proving spend is $0; device energy, battery and hardware depreciation are not priced here.",
  disclaimer:
    "Estimates only. No quote, no guaranteed saving, and no claim about your specific hardware mix.",
};

const positioningRows: PositioningRow[] = [
  {
    dimension: "Workload sweet spot",
    magnetar: "Edge and client-side ZK, rollup batches, precompile-heavy RV64IM",
    sp1: "GPU-clustered, SNARK-wrapped L1 proofs",
    stwo: "Hand-written AIR circuits for one statement",
  },
  {
    dimension: "65K-cycle prove & RAM",
    magnetar: "92–97 ms · 94–104 MiB RSS",
    sp1: "7.6–24.1 s · 2.4–6.2 GiB RSS",
    stwo: "~115 ms on a dedicated AIR, no general ISA",
  },
  {
    dimension: "Post-quantum security",
    magnetar: "Yes — GF(2^128) + SHA-256, 120-bit UDR",
    sp1: "Native STARK yes; Groth16 L1 wrapper is classical",
    stwo: "Yes — Mersenne31 + Blake2s",
  },
  {
    dimension: "Native proof size",
    magnetar: "476–601 KiB; fast for Web2, DA and WASM; needs a Groth16 wrapper for L1",
    sp1: "250 KiB–6.1 MiB core; ~260 B Groth16 wrapper",
    stwo: "61–254 KiB on dedicated AIRs",
    tradeoff: true,
  },
];

const fitItems: FitItem[] = [
  {
    title: "Edge privacy applications",
    fits: ["User-owned data", "Frequent, short proofs", "Browser or mobile verification"],
    avoid: ["Only an extremely small on-chain proof matters"],
  },
  {
    title: "Batch rollups and settlement",
    fits: ["16-account, 32-transfer batches", "Precompile-heavy validation", "CPU worker pools"],
    avoid: ["Very large batches proven on a phone"],
  },
  {
    title: "Millisecond on-chain checks",
    fits: ["Groth16 wrapper via MagnetarVerifier.sol", "Domain-separated BN254 settlement", "Light-client verification"],
    avoid: ["No outer-SNARK tooling in the team"],
  },
];

const applications: Application[] = [
  {
    id: "zk-credential",
    name: "ZK-Credential",
    cycles: "4,080 cycles",
    prove: "86 ms · 120-bit ZK",
    summary:
      "Private Merkle membership plus an age threshold and a deterministic nullifier, proven without revealing identity or birth year.",
    industries: ["Identity & KYC", "Ticketing", "Public services"],
    sees: [
      "The predicate result (age ≥ 18, membership true)",
      "A deterministic nullifier for double-use checks",
      "The Merkle root the proof is anchored to",
    ],
    gap: [
      "Birth date or document number",
      "Holder name or address",
      "The Merkle path used to prove inclusion",
    ],
    accent: "verified",
  },
  {
    id: "rollup-batch",
    name: "Rollup-Batch",
    cycles: "6,360 cycles",
    prove: "103 ms · 120-bit ZK",
    summary:
      "Validates a private batch of 32 token transfers across 16 accounts, enforces balance conservation and commits pre/post state roots.",
    industries: ["Payments", "Digital assets", "Game economies"],
    sees: [
      "Pre-state root and post-state root",
      "The conservation check (sum in = sum out)",
      "Batch size and a batch nullifier",
    ],
    gap: [
      "Individual transfer amounts",
      "Counterparties inside the batch",
      "Per-account balances after settlement",
    ],
    accent: "signal",
  },
  {
    id: "starter",
    name: "Starter template",
    cycles: "572 cycles",
    prove: "5-minute onboarding",
    summary:
      "A minimal SHA-256 precompile guest paired with the 120-bit ZK host scaffold, the fastest path from install to a verified proof.",
    industries: ["Evaluation", "Prototyping", "Benchmark harness"],
    sees: ["The SHA-256 digest committed by the guest", "The public input commitment"],
    gap: ["The preimage bytes supplied as a local hint"],
    accent: "line",
  },
];

const industryFits: IndustryFit[] = [
  {
    domain: "Financial services",
    level: 3,
    note: "Balance and policy checks prove locally; auditors receive a digest and a verification result.",
  },
  {
    domain: "Identity & KYC",
    level: 3,
    note: "Predicates over documents stay on the device; only the claim and nullifier travel.",
  },
  {
    domain: "Gaming & digital assets",
    level: 2,
    note: "Short state transitions fit well; very high-frequency proofs need batching.",
  },
  {
    domain: "Supply chain audit",
    level: 2,
    note: "Certificate predicates are a good fit; large document archives need an outer commitment layer.",
  },
];

const roadmapPhases: RoadmapPhase[] = [
  {
    id: "vm",
    index: "00",
    name: "Phase 0",
    title: "RV64IM virtual machine and trace",
    status: "shipped",
    body: "Instruction decoder, 56-byte trace rows, SYS_HINT and SYS_COMMIT boundaries.",
  },
  {
    id: "commitment",
    index: "01",
    name: "Phase 1",
    title: "Mosaic commitment layer",
    status: "shipped",
    body: "Binary-field polynomial commitments with openings under 1,024 bits per cycle.",
  },
  {
    id: "ligerito",
    index: "02",
    name: "Phase 2",
    title: "Ligerito opening argument",
    status: "shipped",
    body: "Opening argument over GF(2^128) with 120-bit soundness accounting.",
  },
  {
    id: "zk",
    index: "03",
    name: "Phase 3",
    title: "Libra zero-knowledge layer",
    status: "shipped",
    body: "Zero-knowledge without a trusted setup, using a SHA-256 transcript.",
  },
  {
    id: "ivc",
    index: "04",
    name: "Phase 4",
    title: "Self-referential IVC",
    status: "shipped",
    body: "Folds long executions at near-constant memory across continuation chunks.",
  },
  {
    id: "sdk",
    index: "05",
    name: "Phase 5",
    title: "magnetar-sdk host library",
    status: "shipped",
    body: "Prove, verify and profile from Rust, with 120-bit ZK as a proof option.",
  },
  {
    id: "cli",
    index: "06",
    name: "Phase 6",
    title: "cargo-magnetar CLI",
    status: "shipped",
    body: "Scaffold, prove, verify and benchmark from one command-line tool.",
  },
  {
    id: "wasm",
    index: "07",
    name: "Phase 7",
    title: "Browser WASM verifier",
    status: "shipped",
    body: "275 KiB zero-dependency module that verifies a native proof locally.",
  },
  {
    id: "evm",
    index: "08",
    name: "Phase 8",
    title: "EVM settlement bridge",
    status: "shipped",
    body: "MagnetarVerifier.sol with domain separation over BN254 Groth16.",
  },
  {
    id: "avx512",
    index: "09",
    name: "Phase 9",
    title: "Cloud x86_64 AVX-512 profile",
    status: "near",
    body: "Vectorised field arithmetic for cloud CPU workers; target is a measured, reproducible gain.",
  },
  {
    id: "gpu",
    index: "10",
    name: "Phase 10",
    title: "Outer SNARK tooling and GPU acceleration",
    status: "long",
    body: "Streamlined Groth16 wrapping for L1 settlement and a GPU proving profile for large batches.",
  },
];

const codeSamples: CodeSample[] = [
  {
    id: "guest",
    label: "guest",
    filename: "guest/src/main.rs",
    code: `#![no_std]
use magnetar_guest::{entry, hint, commit, Account};

entry!(main);

fn main() {
    let account: Account = hint::read();
    let eligible = account.birth_year <= 2008;
    let nullifier = account.nullifier();

    commit!(eligible as u8, nullifier);
}`,
  },
  {
    id: "host",
    label: "host",
    filename: "host/src/main.rs",
    code: `use magnetar_sdk::{Prover, ProofOptions};

fn main() -> anyhow::Result<()> {
    let elf = std::fs::read("guest/target/riscv64/release/guest")?;
    let prover = Prover::new(&elf)?;

    let (proof, public) = prover.prove_with_zk(
        ProofOptions::default().security_bits(120),
    )?;

    println!("proof {} B · public {} B", proof.len(), public.len());
    Ok(())
}`,
  },
  {
    id: "cli",
    label: "CLI",
    filename: "cargo-magnetar",
    code: `$ cargo install cargo-magnetar
$ cargo magnetar new zk-credential
$ cd zk-credential

$ cargo magnetar prove --zk 120 --hint fixtures/alice.json
$ cargo magnetar verify --proof out/proof.bin
$ cargo magnetar bench --suite stage_b`,
  },
];

const checklistGroups: ChecklistGroup[] = [
  {
    role: "Endpoint app",
    items: [
      "Run the guest inside the user's process",
      "Export only the SYS_COMMIT digest",
      "Verify the proof in the browser via WASM",
    ],
  },
  {
    role: "Service batch",
    items: [
      "Prove inside a CPU worker pool",
      "Publish proofs next to the state roots",
      "Cap batch size to the memory budget you measured",
    ],
  },
  {
    role: "On-chain settlement",
    items: [
      "Wrap the native proof in Groth16",
      "Verify with MagnetarVerifier.sol",
      "Bind public inputs and chain domain before settlement",
    ],
  },
];

const faqItems: FaqItem[] = [
  {
    question: "Do I have to write a circuit for my program?",
    answer:
      "No. Guests are ordinary #![no_std] Rust compiled to RV64IM. SHA-256 and Keccak are handled by precompiles, so common cryptographic checks do not need custom constraints.",
  },
  {
    question: "Which workloads fit best?",
    answer:
      "Short, precompile-heavy, client-side flows: credential predicates, policy checks and privacy-preserving account operations. Large batches still work, but the memory budget grows with the trace and CPU worker pools are the sensible deployment.",
  },
  {
    question: "Where do the numbers on this site come from?",
    answer:
      "The benchmark page names the machine, thread count, build and measurement method for every table, including the entries where another system is faster or smaller. Extrapolated rows are labelled as scaled rather than measured.",
  },
  {
    question: "How do I get a real proof artifact?",
    answer:
      "Use the SDK or cargo-magnetar against your own guest program. The verifier demo on this site runs a bundled sample proof so it can execute entirely in your browser, with no network request.",
  },
];

const verifierSteps = [
  {
    label: "Decode proof envelope",
    detail: "rollup-batch sample · 16 accounts · 32 transfers · 6,360 cycles",
  },
  { label: "Recompute commitment digest", detail: "Mosaic + Ligerito over GF(2^128)" },
  { label: "Sumcheck over execution trace", detail: "Twist & Shout lookups, GKR bus" },
  { label: "Libra zero-knowledge opening", detail: "SHA-256 transcript, 120-bit UDR" },
  { label: "Aggregate and final verdict", detail: "public input 32 B · SYS_COMMIT bound" },
];

const tamperSteps = [
  { label: "Decode proof envelope", detail: "same sample, byte 214 flipped" },
  { label: "Recompute commitment digest", detail: "digest mismatch at opening 0" },
  { label: "Sumcheck over execution trace", detail: "skipped after failed commitment" },
  { label: "Libra zero-knowledge opening", detail: "skipped after failed commitment" },
  { label: "Aggregate and final verdict", detail: "proof rejected before aggregation" },
];

const contactInterests = ["Technical integration", "Cost assessment", "Partnership"];

const contactChannels = [
  { label: "Email", value: "Not published yet" },
  { label: "Community", value: "Not published yet" },
  { label: "Source repository", value: "Not published yet" },
];

export async function getSiteHeader() {
  return { brand: "MagnetarVM", navigation };
}

export async function getHomeContent() {
  return {
    hero,
    metrics,
    pillars,
    stages,
    benchmarkWorkloads,
    benchmarkMetrics: benchmarkMetrics.slice(0, 2),
    applications,
    roadmapPhases,
    codeSamples: codeSamples.slice(0, 2),
    footerGroups,
  };
}

export async function getWhyContent() {
  return {
    tcoWorkloads,
    tcoAssumptions,
    positioningRows,
    fitItems,
    pillars,
  };
}

export async function getArchitectureContent() {
  return { stages };
}

export async function getBenchmarkContent() {
  return {
    benchmarkMetrics,
    benchmarkWorkloads,
    commitmentWorkloads,
    benchmarkEnvironment,
  };
}

export async function getVerifierContent() {
  return { verifierSteps, tamperSteps };
}

export async function getApplicationsContent() {
  return { applications, industryFits };
}

export async function getDevelopersContent() {
  return { codeSamples, checklistGroups, faqItems };
}

export async function getRoadmapContent() {
  return { roadmapPhases };
}

export async function getContactContent() {
  return { contactInterests, contactChannels };
}

export async function getFooterContent() {
  return { footerGroups };
}
