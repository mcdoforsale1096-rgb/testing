const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "..");
const SCAN_DIRS = ["src/js", "scripts"];

function collectJsFiles(dir, out) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectJsFiles(full, out);
    } else if (entry.isFile() && entry.name.endsWith(".js")) {
      out.push(full);
    }
  }
  return out;
}

const files = SCAN_DIRS.flatMap((dir) => collectJsFiles(path.join(ROOT, dir), [])).sort();

let failed = false;
for (const file of files) {
  try {
    execFileSync(process.execPath, ["--check", file], { stdio: "pipe" });
  } catch (err) {
    failed = true;
    console.error(`FAIL ${path.relative(ROOT, file)}`);
    console.error(String(err.stderr || err.message));
  }
}

if (failed) {
  process.exit(1);
}
console.log(`Syntax OK: ${files.length} files checked.`);
