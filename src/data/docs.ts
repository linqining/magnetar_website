export type FigureId =
  | "pipeline"
  | "simd-relations"
  | "continuation-tree"
  | "binary-field"
  | "mosaic"
  | "soundness-budget"
  | "toolchain"
  | "settlement-paths"
  | "verify-stages";

export type DocBlock =
  | { kind: "paragraph"; text: string }
  | { kind: "list"; items: string[] }
  | { kind: "code"; title: string; code: string }
  | { kind: "table"; head: string[]; rows: string[][] }
  | { kind: "note"; title: string; text: string }
  | { kind: "figure"; id: FigureId; caption: string };

export interface DocSection {
  id: string;
  title: string;
  blocks: DocBlock[];
}

export interface DocPage {
  slug: string;
  eyebrow: string;
  title: string;
  summary: string;
  meta: string[];
  sections: DocSection[];
}

export interface DocSummary {
  slug: string;
  title: string;
  summary: string;
}

const docPages: DocPage[] = [
  {
    slug: "architecture",
    eyebrow: "Documentation · Architecture",
    title: "Pipeline architecture",
    summary:
      "How a guest program becomes a 120-bit ZK proof, stage by stage, with the input, output and memory contract of each step.",
    meta: ["Audience: protocol and VM engineers", "Applies to: v0.1", "Reading time: 9 min"],
    sections: [
      {
        id: "overview",
        title: "Five stages, one statement",
        blocks: [
          {
            kind: "paragraph",
            text:
              "A MagnetarVM proof covers one claim: the guest program, executed on the private hint transcript, produced the committed public output. Every stage below exists to make that claim checkable without revealing the transcript.",
          },
          {
            kind: "figure",
            id: "pipeline",
            caption:
              "The full path: guest program, trace, two SIMD relations, auxiliary arguments, one packed commitment, and a verifier that never re-executes the program.",
          },
          {
            kind: "table",
            head: ["Stage", "Input", "Output"],
            rows: [
              ["Program", "Guest ELF, hint transcript", "Program hash, public input commitment"],
              ["Trace", "Executed instruction stream", "Trace columns, bus claims, precompile witnesses"],
              ["Commitment", "Trace columns and bus claims", "Commitment digest, field openings"],
              ["ZK proof", "Openings and bus claims", "120-bit ZK proof, recursion witness"],
              ["Settlement", "Native proof, 32-byte public input", "Accept / reject, or on-chain transaction"],
            ],
          },
          {
            kind: "note",
            title: "EXAMPLE values",
            text:
              "Node labels and sizes shown across this site (6,360 cycles, 640 KiB, 16 accounts) come from the shipped sample guest. They are labelled EXAMPLE wherever they appear and are not customer data.",
          },
        ],
      },
      {
        id: "guest",
        title: "Guest contract",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Guests are ordinary #![no_std] Rust compiled to RV64IM. The guest has no ambient file system, clock or network access; the only inbound channel is SYS_HINT and the only outbound channel is SYS_COMMIT.",
          },
          {
            kind: "list",
            items: [
              "SYS_HINT reads private input bytes supplied by the local caller; they never enter the proof transcript directly.",
              "SYS_COMMIT writes public output values; the runtime binds them into a 32-byte digest that travels with the proof.",
              "Guest programs are deterministic: the same ELF and hint transcript always produce the same trace and the same digest.",
            ],
          },
          {
            kind: "code",
            title: "guest/src/main.rs",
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
        ],
      },
      {
        id: "trace",
        title: "Execution trace and bus",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Each executed instruction emits a 56-byte trace row. Register reads and writes are handled as permutation claims, lookups as multiset claims, and both are aggregated over a GKR bus so the commitment layer sees a small number of column polynomials instead of per-instruction constraints.",
          },
          {
            kind: "figure",
            id: "simd-relations",
            caption:
              "Both relations read the same bit-valued witness W. Packing a selection over K turns up to 128 bit constraints into a single field equation, which is why the second relation exists at all.",
          },
          {
            kind: "table",
            head: ["Component", "Role"],
            rows: [
              ["Twist", "Read/write permutation argument for registers and memory"],
              ["Shout", "Lookup argument for table-like operations"],
              ["GKR", "Aggregates bus claims into a compact proof"],
              ["Precompiles", "SHA-256 and Keccak executed natively, with witnesses committed"],
            ],
          },
          {
            kind: "paragraph",
            text:
              "Long executions are split into continuation chunks. Chunk boundaries are part of the trace, so the recursion layer can fold them without re-running the whole program in memory.",
          },
        ],
      },
      {
        id: "commitment",
        title: "Commitment and zero knowledge",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Trace columns are committed with Mosaic over GF(2^128), and opened with Ligerito. Binary-field arithmetic keeps the commitment work aligned with the bit-level trace instead of emulating a prime field.",
          },
          {
            kind: "list",
            items: [
              "Openings stay under 1,024 bits per cycle of trace.",
              "The Libra layer adds zero knowledge without changing the statement being proven.",
              "Self-referential IVC folds chunks at near-constant memory, which is what keeps the 65K-cycle run inside roughly 100 MiB.",
            ],
          },
          {
            kind: "figure",
            id: "continuation-tree",
            caption:
              "Chunk proofs fold pairwise. The verifier itself is an RV64I program small enough to run inside the zkVM, which is what makes the recursion self-referential.",
          },
          {
            kind: "note",
            title: "Proof size is the visible cost",
            text:
              "Native 120-bit proofs land at 476–601 KiB. That is convenient for Web2 and WASM verification, and it is larger than dedicated AIR proofs. On-chain settlement uses an outer Groth16 wrapper, described in the settlement document.",
          },
        ],
      },
      {
        id: "dataflow",
        title: "Where private data stops",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Private input enters through SYS_HINT inside the caller's own process. The proof and the 32-byte public input are the only artifacts that leave the device, which is why the custody scope of a review covers the digest rather than the raw record.",
          },
          {
            kind: "list",
            items: [
              "Stays local: document scans, JWTs, balances, tax transcripts and the hint transcript itself.",
              "Leaves the device: the proof, the public input digest, and the boolean result a verifier computes.",
              "Never leaves: the Merkle paths, preimages and intermediate trace values used to build the proof.",
            ],
          },
          {
            kind: "code",
            title: "host/src/main.rs",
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
        ],
      },
      {
        id: "budget",
        title: "Memory budget",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Peak resident memory scales with the trace and the continuation policy, not with the number of accounts. The table below repeats the figures published on the benchmark page, including the row that is extrapolated rather than measured.",
          },
          {
            kind: "table",
            head: ["Workload", "Prove", "Peak RSS", "Basis"],
            rows: [
              ["4,080 cycles · credential", "86 ms", "101 MiB", "Measured, M3 Pro 12-core"],
              ["6,360 cycles · batch", "103 ms", "108 MiB", "Measured, M3 Pro 12-core"],
              ["65K cycles · policy", "97 ms", "104 MiB", "Measured, M3 Pro 12-core"],
              ["1M cycles · rollup", "1,490 ms", "420 MiB", "Scaled from the 65K ratio"],
            ],
          },
          {
            kind: "note",
            title: "Planning input, not a guarantee",
            text:
              "The 1M-cycle row is an order-of-magnitude extrapolation. Measure your own guest before you size a worker pool, and keep the measurement conditions in the report.",
          },
        ],
      },
    ],
  },
  {
    slug: "cryptography",
    eyebrow: "Documentation · Cryptographic primitives",
    title: "Cryptographic construction",
    summary:
      "Binary fields, Mosaic commitments, Ligerito openings, Twist and Shout, Libra and IVC, plus the exact boundary of the post-quantum claim.",
    meta: ["Audience: cryptography and security reviewers", "Applies to: v0.1", "Reading time: 11 min"],
    sections: [
      {
        id: "field",
        title: "Why a binary field",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The trace is a sequence of bits: opcodes, register indices, memory addresses. Committing to that trace over GF(2^128) avoids the field emulation cost that prime-field systems pay on every bit-level operation.",
          },
          {
            kind: "figure",
            id: "binary-field",
            caption:
              "Packing 128 witness bits into one field element. A word-wide selection over K replaces up to 128 individual bit constraints, which is the arithmetic saving behind the two-relation design.",
          },
          {
            kind: "list",
            items: [
              "Elements are 128-bit values; addition is XOR, multiplication uses carry-less reduction.",
              "Field arithmetic is post-quantum friendly: no discrete-log assumption and no elliptic curve in the native path.",
              "The same field is used for commitments, openings and the recursion layer, so there is no cross-field bridging inside the proof.",
            ],
          },
          {
            kind: "table",
            head: ["Parameter", "Value"],
            rows: [
              ["Field", "GF(2^128)"],
              ["Security target", "120-bit unique decoding radius"],
              ["Transcript hash", "SHA-256"],
              ["Trusted setup", "Not required"],
            ],
          },
        ],
      },
      {
        id: "mosaic",
        title: "Mosaic commitments and Ligerito openings",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Mosaic commits to trace columns as codewords over the binary field. Ligerito produces opening arguments for the committed columns; both are designed so the verifier's work stays small in a WASM module.",
          },
          {
            kind: "figure",
            id: "mosaic",
            caption:
              "Four steps, one commitment: lift each component claim onto G, batch the claims with a degree-two sum-check, switch rings onto packed elements, then run a single Ligerito evaluation argument.",
          },
          {
            kind: "list",
            items: [
              "Opening material is bounded at 1,024 bits per cycle of trace.",
              "Challenges are derived from a SHA-256 transcript that binds the program hash and the public input.",
              "Commitment digests are the value a verifier compares; the opening proves the digest matches the committed columns.",
            ],
          },
        ],
      },
      {
        id: "lookups",
        title: "Twist, Shout and GKR",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Register traffic is a permutation problem and table lookups are a multiset problem. Twist handles the permutation claims for reads and writes, Shout handles lookups, and GKR aggregates the resulting bus claims so they can be checked with a small number of evaluations.",
          },
          {
            kind: "paragraph",
            text:
              "Precompiles for SHA-256 and Keccak sit inside this layer: the guest calls an instruction, the precompile computes the result, and its witness is committed like any other trace column.",
          },
        ],
      },
      {
        id: "zk",
        title: "Libra zero knowledge and IVC",
        blocks: [
          {
            kind: "paragraph",
            text:
              "A sumcheck proof reveals intermediate evaluations. Libra masks those evaluations so the verifier learns only the statement is true, not which hint values produced it. Self-referential IVC then folds continuation chunks and carries the accumulated claim forward.",
          },
          {
            kind: "list",
            items: [
              "Zero knowledge is added without changing the statement or the public input.",
              "Recursion keeps memory close to constant across chunks instead of holding the full trace.",
              "The IVC circuit is self-referential, so a new phase does not require a new trusted setup — there is none to rotate.",
            ],
          },
        ],
      },
      {
        id: "soundness",
        title: "Soundness accounting",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The native proof targets 120-bit soundness, accounted through the unique decoding radius of the binary-field code plus the query count in the opening argument. A verifier that rejects a valid proof is a liveness bug; a verifier that accepts an invalid proof is a soundness bug, and the tamper case on the verifier page exists to make that distinction observable.",
          },
          {
            kind: "figure",
            id: "soundness-budget",
            caption:
              "Where 120 bits sits next to released targets of other systems. Higher is not automatically better; what matters is which assumptions produce the number.",
          },
          {
            kind: "table",
            head: ["Question", "Answer"],
            rows: [
              ["Soundness target", "120-bit UDR accounting"],
              ["Hash assumption", "SHA-256, modelled as a random oracle"],
              ["Setup assumption", "None in the native path"],
              ["Post-quantum", "Yes for the native proof; wrapper caveat below"],
            ],
          },
        ],
      },
      {
        id: "boundary",
        title: "The post-quantum boundary",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The native proof is post-quantum: binary fields and SHA-256. The optional on-chain wrapper is a BN254 Groth16 proof, which is classical cryptography. Claiming otherwise would be inaccurate.",
          },
          {
            kind: "list",
            items: [
              "Browser and service verification use the native proof, so they stay inside the post-quantum boundary.",
              "L1 settlement goes through the Groth16 wrapper; its security depends on BN254 and the wrapping circuit.",
              "Public inputs and chain domain are bound at wrap time, so a wrapper cannot be replayed on another chain or another statement.",
            ],
          },
          {
            kind: "note",
            title: "What this page is not",
            text:
              "This is an engineering summary, not a security proof. Parameters, transcript order and wrapper construction are the parts to audit; they are published with the code so a reviewer can check them directly.",
          },
        ],
      },
    ],
  },
  {
    slug: "sdk",
    eyebrow: "Documentation · SDK and CLI",
    title: "SDK and command line",
    summary:
      "Install the toolchain, scaffold a project, prove from the host, verify natively or in WASM, and reproduce the published benchmark suites.",
    meta: ["Audience: application developers", "Applies to: v0.1", "Reading time: 8 min"],
    sections: [
      {
        id: "install",
        title: "Install and scaffold",
        blocks: [
          {
            kind: "paragraph",
            text:
              "cargo-magnetar generates the guest, host and fixture layout together. There is no local proving service to run: the host links the prover as a library.",
          },
          {
            kind: "code",
            title: "terminal",
            code: `$ cargo install cargo-magnetar
$ cargo magnetar new zk-credential
$ cd zk-credential

$ cargo magnetar prove --zk 120 --hint fixtures/alice.json
$ cargo magnetar verify --proof out/proof.bin`,
          },
        ],
      },
      {
        id: "layout",
        title: "Project layout",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The scaffold keeps the guest and the host in separate crates so the guest can be compiled to RV64IM without pulling in host dependencies.",
          },
          {
            kind: "code",
            title: "generated project",
            code: `zk-credential/
├── guest/
│   ├── Cargo.toml
│   └── src/main.rs        # no_std guest program
├── host/
│   ├── Cargo.toml
│   └── src/main.rs        # prover and verifier
├── fixtures/
│   └── alice.json         # private hint input
└── Magnetar.toml          # chunking and proof options`,
          },
        ],
      },
      {
        id: "guest",
        title: "Guest program",
        blocks: [
          {
            kind: "paragraph",
            text:
              "A guest reads hints, computes, and commits the public result. SHA-256 and Keccak are available as precompiles, so common commitments do not need hand-written constraints.",
          },
          {
            kind: "code",
            title: "guest/src/main.rs",
            code: `#![no_std]
use magnetar_guest::{entry, hint, commit, Account};

entry!(main);

fn main() {
    let account: Account = hint::read();
    let eligible = account.birth_year <= 2008;
    commit!(eligible as u8, account.nullifier());
}`,
          },
        ],
      },
      {
        id: "prover",
        title: "Proving and verifying from the host",
        blocks: [
          {
            kind: "paragraph",
            text:
              "ProofOptions controls the security target, the chunk size and whether zero knowledge is enabled. The 120-bit target is the default in generated projects and in every example on this site.",
          },
          {
            kind: "figure",
            id: "toolchain",
            caption:
              "The host flow: guest ELF plus hint transcript in, proof plus 32-byte public input out, then a verifier that needs nothing else.",
          },
          {
            kind: "code",
            title: "host/src/main.rs",
            code: `use magnetar_sdk::{Prover, ProofOptions};

let prover = Prover::new(&elf)?;
let options = ProofOptions::default()
    .security_bits(120)
    .chunk_cycles(1 << 16)
    .zero_knowledge(true);

let (proof, public) = prover.prove_with_zk(options)?;
let verdict = prover.verify(&proof, &public)?;
assert!(verdict.accepted);`,
          },
          {
            kind: "list",
            items: [
              "The prover returns the native proof and the 32-byte public input together.",
              "Verification is a pure function over those two artifacts; it does not need the guest ELF or the hint transcript.",
              "For browser verification, export the proof bytes and load them with the WASM module described in the settlement document.",
            ],
          },
        ],
      },
      {
        id: "cli",
        title: "CLI reference",
        blocks: [
          {
            kind: "table",
            head: ["Command", "What it does"],
            rows: [
              ["cargo magnetar new <name>", "Scaffold a guest, host and fixture layout"],
              ["cargo magnetar prove --zk 120", "Prove with a 120-bit zero-knowledge target"],
              ["cargo magnetar verify --proof <path>", "Verify a native proof and print the verdict"],
              ["cargo magnetar bench --suite stage_b", "Run the zkVM comparison suite"],
              ["cargo magnetar bench --suite stage_a", "Run the commitment-layer comparison suite"],
            ],
          },
          {
            kind: "note",
            title: "Results stay on disk",
            text:
              "Benchmark runs write CSV rows to benchmarks/results/ with machine, thread count and build metadata attached, which is how the tables on this site remain traceable.",
          },
        ],
      },
      {
        id: "bench",
        title: "Reproducing the published numbers",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The harness runs each system in an isolated subprocess, records wall-clock prove and verify time plus peak RSS, and repeats each workload three times. Publish the machine and build next to any number you quote from your own run.",
          },
          {
            kind: "code",
            title: "terminal",
            code: `$ cargo magnetar bench --suite stage_b
$ cargo magnetar bench --suite stage_a

# outputs
benchmarks/results/stage_b.csv
benchmarks/results/stage_a.csv`,
          },
          {
            kind: "paragraph",
            text:
              "If a figure cannot be measured on your hardware, mark it as scaled. The 1M-cycle rows on the benchmark page are labelled that way for the same reason.",
          },
        ],
      },
    ],
  },
  {
    slug: "settlement",
    eyebrow: "Documentation · Settlement",
    title: "Settlement and verification",
    summary:
      "Verify in a browser or settle on Ethereum: what each path checks, how the wrapper is bound, and which failures must stop a settlement.",
    meta: ["Audience: protocol and backend engineers", "Applies to: v0.1", "Reading time: 9 min"],
    sections: [
      {
        id: "paths",
        title: "Two settlement paths",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The same native proof can be checked in a browser, in a service, or settled on chain through an outer SNARK. The statement is identical; only the verifier and the trust boundary change.",
          },
          {
            kind: "figure",
            id: "settlement-paths",
            caption:
              "The native proof serves browser and service verification. Only the Groth16 wrapper crosses into classical cryptography, and only that branch touches a chain.",
          },
          {
            kind: "table",
            head: ["Path", "Verifier", "Typical use"],
            rows: [
              ["Native / WASM", "275 KiB zero-dependency module", "Web2 APIs, light clients, client-side checks"],
              ["Rust service", "magnetar-sdk verify", "Batch workers, CI, internal attestations"],
              ["EVM L1/L2", "MagnetarVerifier.sol (BN254 Groth16)", "On-chain state transitions and payouts"],
            ],
          },
        ],
      },
      {
        id: "wasm",
        title: "Browser WASM verification",
        blocks: [
          {
            kind: "paragraph",
            text:
              "The WASM verifier is compiled from the same code path as the native verifier. It takes the proof and the 32-byte public input, runs the commitment, sumcheck, ZK opening and aggregate checks, and returns a verdict.",
          },
          {
            kind: "list",
            items: [
              "No network access: the proof and public input are supplied by your app.",
              "No trusted setup and no chain RPC dependency.",
              "A failed binding aborts before aggregation, so the reported reason points at the check that broke.",
            ],
          },
          {
            kind: "code",
            title: "app/verify.ts",
            code: `import { verify } from "@magnetar/verifier-wasm";

const verdict = await verify({
  proof: proofBytes,
  publicInput: digest,
});

if (!verdict.accepted) {
  throw new Error(\`rejected at \${verdict.stage}: \${verdict.reason}\`);
}`,
          },
          {
            kind: "note",
            title: "Bundled demo is example data",
            text:
              "The verifier page on this site runs a proof artifact shipped with the page. It demonstrates the checks, not a proof produced in your session.",
          },
        ],
      },
      {
        id: "evm",
        title: "On-chain settlement",
        blocks: [
          {
            kind: "paragraph",
            text:
              "On chain, the native proof is wrapped into a BN254 Groth16 proof and verified by MagnetarVerifier.sol. The wrapper is the classical part of the system; the native proof it attests to remains post-quantum.",
          },
          {
            kind: "list",
            items: [
              "Public inputs are bound into the wrapper at wrap time; they cannot be swapped afterwards.",
              "A chain domain is included in the wrapper statement to prevent cross-chain replay.",
              "The verifier contract exposes the accepted root and the proof identifier so settlement can be idempotent.",
              "The wrapper ceremony is out of scope for the native prover: budget for it as you would any Groth16 deployment.",
            ],
          },
          {
            kind: "code",
            title: "contracts/Settle.sol",
            code: `function settle(
    bytes calldata wrappedProof,
    bytes32 publicInput,
    uint256 domain
) external {
    magnetarVerifier.verify(wrappedProof, publicInput, domain);
    _applyTransition(publicInput);
}`,
          },
        ],
      },
      {
        id: "size",
        title: "Proof size and cost",
        blocks: [
          {
            kind: "paragraph",
            text:
              "Native proofs are large by design: the size buys fast Web2, DA and WASM verification. The on-chain wrapper is small, and the L1 cost that matters is the wrapper plus the calldata you publish.",
          },
          {
            kind: "table",
            head: ["Example", "Native proof", "On-chain form"],
            rows: [
              ["4,080 cycles · credential", "560 KiB", "Groth16 wrapper, three public inputs"],
              ["6,360 cycles · batch", "640 KiB", "Groth16 wrapper, state roots bound"],
              ["65K cycles · policy", "601 KiB", "Groth16 wrapper, policy digest bound"],
            ],
          },
          {
            kind: "note",
            title: "No gas figures here",
            text:
              "Gas depends on the chain, the verifier deployment and the calldata you attach. Measure on the chain you deploy to instead of quoting a number from another network.",
          },
        ],
      },
      {
        id: "failures",
        title: "Failure modes that must stop settlement",
        blocks: [
          {
            kind: "figure",
            id: "verify-stages",
            caption:
              "Verification is a fixed sequence. Each stage either passes or aborts the whole verdict, which is why a rejection can name the stage instead of only failing.",
          },
          {
            kind: "list",
            items: [
              "Commitment digest mismatch: the proof does not match the public input you are about to apply.",
              "Wrong chain domain: the wrapper was produced for another deployment.",
              "Stale state root: the transition already applied, or applies to a root you no longer accept.",
              "Unbound public input: the wrapper verifies but the contract applies a different statement.",
              "Verifier contract outside your audited deployment: an upgrade or proxy change you did not review.",
            ],
          },
          {
            kind: "paragraph",
            text:
              "Each of these must abort the transaction. A verifier that accepts everything, or a contract that applies a transition after a failed check, is worse than no proof at all.",
          },
        ],
      },
      {
        id: "checklist",
        title: "Before you settle",
        blocks: [
          {
            kind: "list",
            items: [
              "Verify the native proof and log the verifier version that produced the verdict.",
              "Bind the public input, the chain domain and the root you intend to apply.",
              "Make settlement idempotent on the proof identifier.",
              "Keep the wrapper parameters and their provenance next to the deployment.",
              "Re-run the tamper case in staging: a flipped byte must be rejected before it can reach the chain.",
            ],
          },
        ],
      },
    ],
  },
];

export async function getDocsIndex(): Promise<DocSummary[]> {
  return docPages.map(({ slug, title, summary }) => ({ slug, title, summary }));
}

export async function getDocPage(slug: string) {
  const index = docPages.findIndex((page) => page.slug === slug);
  if (index < 0) return null;
  return {
    page: docPages[index],
    prev: index > 0 ? docPages[index - 1] : null,
    next: index < docPages.length - 1 ? docPages[index + 1] : null,
    index: docPages.map(({ slug: itemSlug, title }) => ({ slug: itemSlug, title })),
  };
}
