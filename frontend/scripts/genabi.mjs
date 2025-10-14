import { execSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

const CONTRACT_NAME = "Whisper";

const rel = "../backend";
const outdir = path.resolve("./abi");

if (!fs.existsSync(outdir)) {
  fs.mkdirSync(outdir);
}

const dir = path.resolve(rel);
const dirname = path.basename(dir);

const line = "\n===================================================================\n";

if (!fs.existsSync(dir)) {
  console.error(
    `${line}Unable to locate ${rel}. Expecting <root>/Whisper/${dirname}${line}`
  );
  process.exit(1);
}

const deploymentsDir = path.join(dir, "deployments");

function readDeploymentOptional(chainName, chainId, contractName) {
  const chainDeploymentDir = path.join(deploymentsDir, chainName);
  if (!fs.existsSync(chainDeploymentDir)) {
    return undefined;
  }
  const filePath = path.join(chainDeploymentDir, `${contractName}.json`);
  if (!fs.existsSync(filePath)) {
    return undefined;
  }
  const jsonString = fs.readFileSync(filePath, "utf-8");
  const obj = JSON.parse(jsonString);
  obj.chainId = chainId;
  return obj;
}

const deployLocalhost = readDeploymentOptional("localhost", 31337, CONTRACT_NAME);
const deploySepolia = readDeploymentOptional("sepolia", 11155111, CONTRACT_NAME);

// Prefer Sepolia ABI if available; otherwise fallback to localhost
const selectedAbiSource = deploySepolia ?? deployLocalhost;
if (!selectedAbiSource) {
  console.error(
    `${line}No deployments found. Please deploy backend to either 'sepolia' or 'localhost' first.${line}`
  );
  process.exit(1);
}

const tsCode = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}ABI = ${JSON.stringify({ abi: selectedAbiSource.abi }, null, 2)} as const;
`;
const tsAddresses = `
/*
  This file is auto-generated.
  Command: 'npm run genabi'
*/
export const ${CONTRACT_NAME}Addresses = {
  "11155111": { address: "${deploySepolia ? deploySepolia.address : "0x0000000000000000000000000000000000000000"}", chainId: 11155111, chainName: "sepolia" },
  "31337": { address: "${deployLocalhost ? deployLocalhost.address : "0x0000000000000000000000000000000000000000"}", chainId: 31337, chainName: "hardhat" },
};
`;

fs.writeFileSync(path.join(outdir, `${CONTRACT_NAME}ABI.ts`), tsCode, "utf-8");
fs.writeFileSync(
  path.join(outdir, `${CONTRACT_NAME}Addresses.ts`),
  tsAddresses,
  "utf-8"
);
console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}ABI.ts`)}`);
console.log(`Generated ${path.join(outdir, `${CONTRACT_NAME}Addresses.ts`)}`);


