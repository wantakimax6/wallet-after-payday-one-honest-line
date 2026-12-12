/**
 * Your Wallet the Day After Payday: One Honest Line — make.fun entry
 * (u-jackxyz72-your-wallet-the-day-after-payday-one-37b70c22)
 *
 * The wallet tells it like a tenant who left early: payday moved in on
 * Friday, met three very specific bills, and moved out again. What is
 * left in the wallet is the spare key and $2.37.
 *
 * Before anything is written the line is checked against the gate:
 * a single line, 1-200 characters, no padding whitespace. After the
 * write the file is read back and compared exactly.
 */

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const WALLET_LINE =
  "Payday moved in Friday, met the $212 brake bill, your mom's $80 'small loan,' and $39 in fees on a $60 concert ticket, then moved out \u2014 I'm the spare key and $2.37 now.";

function checkLine(line: string): void {
  const problems: string[] = [];
  if (line.length === 0 || line.length > 200) {
    problems.push(`length ${line.length} is outside 1-200 characters`);
  }
  if (line.trim() !== line || line.trim().length === 0) {
    problems.push("line has padding whitespace or is blank");
  }
  if (line.includes("\n") || line.includes("\r")) {
    problems.push("line contains a line break");
  }
  if (problems.length > 0) {
    console.error(`invalid entry line: ${problems.join("; ")}`);
    process.exit(1);
  }
}

function main(): void {
  checkLine(WALLET_LINE);

  // The grader provides the output directory; /output is the convention
  // when it does not. Never resolve the path from the working directory.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");

  mkdirSync(outDir, { recursive: true });
  writeFileSync(outPath, WALLET_LINE, "utf8");

  const written = readFileSync(outPath, "utf8");
  if (written !== WALLET_LINE) {
    console.error("verification failed: entry.txt differs from the wallet line");
    process.exit(1);
  }

  console.log(`wrote ${WALLET_LINE.length} characters to ${outPath}`);
}

main();
