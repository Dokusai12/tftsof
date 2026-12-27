const script = process.argv[2] ?? "unknown";

const reasons = {
  "test:e2e":
    "Playwright end-to-end tests require a playable client match flow. Wave 0 ships contracts and a foundation shell only.",
  simulate:
    "Headless match simulation requires a working match engine and combat loop. Those systems are not implemented in Wave 0.",
};

const reason = reasons[script] ?? `Script '${script}' is not available in this wave.`;
console.error(`${script} is not available yet.\n${reason}`);
process.exit(1);
