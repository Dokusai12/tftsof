const userAgent = process.env.npm_config_user_agent ?? "";
if (!userAgent.includes("pnpm")) {
  console.error("Cinderwell uses pnpm workspaces. Run `pnpm install` from the repository root.");
  process.exit(1);
}
