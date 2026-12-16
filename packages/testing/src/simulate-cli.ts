import { batchSucceeded, formatBatchReport, runHeadlessBatch } from "./simulate-batch.js";
import { parseSimulateArgs } from "./simulate-args.js";

const HELP = `Usage: pnpm simulate --matches <n> [--seed-prefix <prefix>] [--no-repeat-check]

Play eight-player Cinderwell matches in Node without a browser.
Uses local legal fallback bots because packages/ai is still a Wave 0 stub.
`;

export function runSimulateCli(argv: readonly string[] = process.argv.slice(2)): number {
  try {
    const options = parseSimulateArgs(argv);
    if (options.help) {
      process.stdout.write(HELP);
      return 0;
    }
    const result = runHeadlessBatch({
      matches: options.matches,
      seedPrefix: options.seedPrefix,
      checkRepeat: options.checkRepeat,
    });
    process.stdout.write(formatBatchReport(result));
    return batchSucceeded(result) ? 0 : 1;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    process.stderr.write(`${message}\n`);
    return 1;
  }
}

const invokedDirectly =
  process.argv[1] !== undefined &&
  (process.argv[1].endsWith("simulate-cli.ts") || process.argv[1].endsWith("simulate-cli.js"));

if (invokedDirectly) {
  process.exit(runSimulateCli());
}
