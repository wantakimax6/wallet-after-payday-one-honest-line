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

const MAX_LINE_LENGTH = 200;

function checkLine(line: string): void {
  const problems: string[] = [];

  // Exactly one non-empty line within the competition's character cap.
  // Count code points so a multi-byte character still counts as one.
  const charCount = [...line].length;
  if (charCount === 0 || charCount > MAX_LINE_LENGTH) {
    problems.push(
      `length ${charCount} is outside 1-${MAX_LINE_LENGTH} characters`,
    );
  }
  if (line.split(/\r\n|\r|\n/).length !== 1) {
    problems.push("line is not exactly one line");
  }

  // No padding: the first and last characters must be visible content,
  // and no tab or other whitespace may hide at either edge.
  if (line !== line.trim() || /^\s|\s$/.test(line)) {
    problems.push("line has leading or trailing whitespace padding");
  }
  if (line.trim().length === 0) {
    problems.push("line is blank");
  }

  // Reject every C0/C1 control character and DEL, not just line breaks:
  // none of them can appear in a printable one-line entry, and some
  // (tabs, NUL, escape) would silently corrupt the written file.
  for (const ch of line) {
    const code = ch.codePointAt(0) ?? 0;
    if (code < 0x20 || (code >= 0x7f && code <= 0x9f)) {
      problems.push(
        `line contains control character U+${code
          .toString(16)
          .toUpperCase()
          .padStart(4, "0")}`,
      );
      break;
    }
  }

  if (problems.length > 0) {
    console.error(`invalid entry line: ${problems.join("; ")}`);
    process.exit(1);
  }
}

function fail(stage: string, detail: string): never {
  console.error(`entry failed at ${stage}: ${detail}`);
  process.exit(1);
}

function main(): void {
  checkLine(WALLET_LINE);

  // The grader provides the output directory; /output is the convention
  // when it does not. Never resolve the path from the working directory.
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  const outPath = join(outDir, "entry.txt");
  const expectedBytes = Buffer.from(WALLET_LINE, "utf8");

  try {
    mkdirSync(outDir, { recursive: true });
  } catch (err) {
    fail("create output directory", `${outDir}: ${(err as Error).message}`);
  }

  try {
    writeFileSync(outPath, expectedBytes);
  } catch (err) {
    fail("write entry file", `${outPath}: ${(err as Error).message}`);
  }

  // Read the file back and verify it byte for byte, not just as text:
  // this catches a truncated write, a stray trailing newline, or an
  // encoding change that a loose string comparison might mask.
  let writtenBytes: Buffer;
  try {
    writtenBytes = readFileSync(outPath);
  } catch (err) {
    fail("read back entry file", `${outPath}: ${(err as Error).message}`);
  }

  if (!writtenBytes.equals(expectedBytes)) {
    fail(
      "verify entry file",
      `${outPath} holds ${writtenBytes.length} bytes, expected ` +
        `${expectedBytes.length} bytes identical to the wallet line ` +
        `(no trailing newline, no extra content)`,
    );
  }

  // The bytes on disk must also pass the same one-line gate on their own.
  checkLine(writtenBytes.toString("utf8"));

  console.log(
    `wrote ${[...WALLET_LINE].length} characters ` +
      `(${expectedBytes.length} bytes, verified by read-back) to ${outPath}`,
  );
}

main();
