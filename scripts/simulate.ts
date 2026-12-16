import { runSimulateCli } from "../packages/testing/src/simulate-cli.ts";

process.exit(runSimulateCli(process.argv.slice(2)));
