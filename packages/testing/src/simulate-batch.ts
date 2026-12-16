import { matchesAreRepeatable, runHeadlessMatch, type HeadlessMatchResult } from "./simulate-match.js";
import { matchSeed } from "./simulate-args.js";

export interface SeedRepeatCheck {
  readonly seed: string;
  readonly repeated: boolean;
  readonly firstHash: string;
  readonly secondHash: string;
}

export interface HeadlessBatchResult {
  readonly requested: number;
  readonly completed: number;
  readonly failed: number;
  readonly completionRate: number;
  readonly exceptions: readonly { readonly seed: string; readonly message: string }[];
  readonly seedRepeat: SeedRepeatCheck | null;
  readonly matches: readonly HeadlessMatchResult[];
  readonly durationMs: number;
}

export function runHeadlessBatch(options: {
  readonly matches: number;
  readonly seedPrefix: string;
  readonly checkRepeat: boolean;
}): HeadlessBatchResult {
  if (!Number.isInteger(options.matches) || options.matches < 1) {
    throw new Error("Batch size must be a positive integer.");
  }

  const startedAt = Date.now();
  const matches: HeadlessMatchResult[] = [];
  const exceptions: { seed: string; message: string }[] = [];

  for (let index = 0; index < options.matches; index += 1) {
    const seed = matchSeed(options.seedPrefix, index);
    const result = runHeadlessMatch({ seed, matchId: `headless-batch-${seed}` });
    matches.push(result);
    if (result.exception !== null) {
      exceptions.push({ seed, message: result.exception });
    } else if (!result.completed) {
      exceptions.push({
        seed,
        message: `Match ended in phase '${result.phase}' without final_results.`,
      });
    }
  }

  let seedRepeat: SeedRepeatCheck | null = null;
  if (options.checkRepeat && matches[0] !== undefined) {
    const first = matches[0];
    const second = runHeadlessMatch({
      seed: first.seed,
      matchId: `headless-batch-${first.seed}`,
    });
    seedRepeat = {
      seed: first.seed,
      repeated: matchesAreRepeatable(first, second),
      firstHash: first.stateHash,
      secondHash: second.stateHash,
    };
    if (second.exception !== null) {
      exceptions.push({ seed: `${first.seed}#repeat`, message: second.exception });
    }
  }

  const completed = matches.filter((match) => match.completed).length;
  return {
    requested: options.matches,
    completed,
    failed: options.matches - completed,
    completionRate: completed / options.matches,
    exceptions,
    seedRepeat,
    matches,
    durationMs: Date.now() - startedAt,
  };
}

export function formatBatchReport(result: HeadlessBatchResult): string {
  const lines = [
    "Cinderwell headless match simulation",
    `Matches requested: ${result.requested}`,
    `Completed: ${result.completed}`,
    `Failed: ${result.failed}`,
    `Completion rate: ${(result.completionRate * 100).toFixed(1)}%`,
    `Exceptions: ${result.exceptions.length}`,
  ];
  if (result.seedRepeat === null) {
    lines.push("Seed repeat check: skipped");
  } else {
    lines.push(
      `Seed repeat check: ${result.seedRepeat.repeated ? "identical" : "MISMATCH"} (seed ${result.seedRepeat.seed})`,
    );
    lines.push(`  first hash:  ${result.seedRepeat.firstHash}`);
    lines.push(`  second hash: ${result.seedRepeat.secondHash}`);
  }
  lines.push(`Duration: ${result.durationMs} ms`);
  for (const exception of result.exceptions) {
    lines.push(`Exception [${exception.seed}]: ${exception.message}`);
  }
  for (const match of result.matches) {
    const winner = match.winnerId ?? "none";
    lines.push(
      `Match ${match.seed}: ${match.completed ? "completed" : "failed"} winner=${winner} rounds=${match.roundIndex} combats=${match.combatCount} commands=${match.commandCount} hash=${match.stateHash}`,
    );
  }
  return `${lines.join("\n")}\n`;
}

export function batchSucceeded(result: HeadlessBatchResult): boolean {
  if (result.completed !== result.requested || result.exceptions.length > 0) {
    return false;
  }
  if (result.seedRepeat !== null && !result.seedRepeat.repeated) {
    return false;
  }
  return true;
}
