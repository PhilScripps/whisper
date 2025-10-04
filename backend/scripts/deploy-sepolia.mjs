import { execSync } from "child_process";

// Simple Sepolia deployment wrapper in English.
// Requirements:
// - Environment variables: SEPOLIA_RPC_URL, MNEMONIC
// - Runs `npx hardhat deploy --network sepolia` in this backend directory

function ensureEnv(name) {
  const value = process.env[name];
  if (!value || String(value).trim().length === 0) {
    console.error(`Missing required environment variable: ${name}`);
    return false;
  }
  return true;
}

const requiredEnvs = ["SEPOLIA_RPC_URL", "MNEMONIC"];
const missing = requiredEnvs.filter((k) => !ensureEnv(k));
if (missing.length > 0) {
  console.error(
    "Please set the required environment variables before deploying (PowerShell example):\n" +
      "  $env:SEPOLIA_RPC_URL = \"https://your-sepolia-rpc\"\n" +
      "  $env:MNEMONIC = \"word1 word2 ... word12\"\n"
  );
  process.exit(1);
}

console.log("Starting deployment to Sepolia...");
try {
  execSync("npx hardhat deploy --network sepolia", { stdio: "inherit" });
  console.log("Deployment finished. Artifacts are in ./deployments/sepolia/");
} catch (err) {
  console.error("Deployment failed:", err?.message ?? err);
  process.exit(1);
}


