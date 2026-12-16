export interface SimulateCliOptions {
  readonly matches: number;
  readonly seedPrefix: string;
  readonly checkRepeat: boolean;
  readonly help: boolean;
}

export const DEFAULT_SIMULATE_MATCHES = 10;
export const DEFAULT_SEED_PREFIX = "cinderwell-sim";

function readFlagValue(argv: readonly string[], index: number, flag: string): string {
  const inline = argv[index];
  if (inline !== undefined && inline.startsWith(`${flag}=`)) {
    return inline.slice(flag.length + 1);
  }
  const next = argv[index + 1];
  if (next === undefined || next.startsWith("-")) {
    throw new Error(`Missing value for ${flag}.`);
  }
  return next;
}

export function parseSimulateArgs(argv: readonly string[]): SimulateCliOptions {
  let matches = DEFAULT_SIMULATE_MATCHES;
  let seedPrefix = DEFAULT_SEED_PREFIX;
  let checkRepeat = true;
  let help = false;

  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token === undefined) {
      continue;
    }
    if (token === "--") {
      continue;
    }
    if (token === "--help" || token === "-h") {
      help = true;
      continue;
    }
    if (token === "--matches" || token.startsWith("--matches=")) {
      const raw = token.startsWith("--matches=") ? token.slice("--matches=".length) : readFlagValue(argv, index, "--matches");
      if (!token.startsWith("--matches=")) {
        index += 1;
      }
      const parsed = Number(raw);
      if (!Number.isInteger(parsed) || parsed < 1) {
        throw new Error("--matches must be a positive integer.");
      }
      matches = parsed;
      continue;
    }
    if (token === "--seed-prefix" || token.startsWith("--seed-prefix=")) {
      seedPrefix = token.startsWith("--seed-prefix=")
        ? token.slice("--seed-prefix=".length)
        : readFlagValue(argv, index, "--seed-prefix");
      if (!token.startsWith("--seed-prefix=")) {
        index += 1;
      }
      if (seedPrefix.length === 0) {
        throw new Error("--seed-prefix must be non-empty.");
      }
      continue;
    }
    if (token === "--no-repeat-check") {
      checkRepeat = false;
      continue;
    }
    throw new Error(`Unknown argument '${token}'.`);
  }

  return { matches, seedPrefix, checkRepeat, help };
}

export function matchSeed(seedPrefix: string, index: number): string {
  return `${seedPrefix}-${index}`;
}
