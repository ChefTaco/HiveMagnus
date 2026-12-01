// Tests of public/install.sh, the bootstrap behind `curl -fsSL https://hivemagnus.com/install.sh | bash`.
// git, uname and the launcher are stubs in a temporary directory: nothing is downloaded or installed.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("../public/install.sh", import.meta.url));
const source = readFileSync(script, "utf8");
const repository = "https://github.com/ChefTaco/hive.git";

/** A sandbox with stub commands first on PATH. `git clone` writes a launcher that prints its arguments. */
function sandbox({ system = "Linux", machine = "x86_64", origin = repository, dirty = "" } = {}) {
  const root = mkdtempSync(join(tmpdir(), "hm-install-"));
  const bin = join(root, "bin");
  mkdirSync(bin);
  const stub = (name, body) => { writeFileSync(join(bin, name), `#!/usr/bin/env bash\n${body}\n`); chmodSync(join(bin, name), 0o755); };
  stub("uname", `case "$1" in -s) echo ${system};; -m) echo ${machine};; esac`);
  stub("git", `
printf '%s\\n' "$*" >> "${root}/git.log"
args=("$@")
for ((i = 0; i < \${#args[@]}; i++)); do
  case "\${args[i]}" in
    clone) target=\${args[\${#args[@]}-1]}
      mkdir -p "$target/.git"
      printf '#!/usr/bin/env bash\\nprintf "launcher:%%s\\\\n" "$*"\\nprintf "cwd:%%s\\\\n" "$PWD"\\n' > "$target/hive.sh"
      exit 0;;
    get-url) echo "${origin}"; exit 0;;
    status) printf '%s' "${dirty}"; exit 0;;
    pull) exit \${GIT_PULL_STATUS:-0};;
  esac
done`);
  const run = (args = [], env = {}, options = {}) => spawnSync("bash", [script, ...args], {
    encoding: "utf8", cwd: root, input: "", ...options,
    env: { PATH: `${bin}:/usr/bin:/bin`, HOME: join(root, "home"), ...env },
  });
  return { root, run, launcher: join(root, "home", ".local", "share", "hive", "launcher"), log: () => (existsSync(join(root, "git.log")) ? readFileSync(join(root, "git.log"), "utf8") : "") };
}

test("the script parses and runs only from its last line", () => {
  assert.equal(spawnSync("bash", ["-n", script]).status, 0);
  const lines = source.trimEnd().split("\n");
  assert.equal(lines.at(-1), 'main "$@"; exit', "a truncated download must not run a partial script");
  const body = lines.slice(lines.indexOf("main() {"), lines.lastIndexOf("}") + 1);
  const outside = lines.filter(line => !body.includes(line) && line.trim() && !line.startsWith("#"));
  assert.deepEqual(outside, ["set -Eeuo pipefail", "umask 077", 'main "$@"; exit']);
});

test("it names only the Hive repository and the site", () => {
  const urls = [...source.matchAll(/https?:\/\/[^\s"')]+/g)].map(match => match[0]);
  for (const url of urls) assert.match(url, /^https:\/\/(github\.com\/ChefTaco\/(hive\.git|HiveMagnus\/blob\/main\/public\/install\.sh)|hivemagnus\.com\/(install\.sh|guides\/hive\.md))$/, url);
});

test("without a terminal, guided setup is refused before anything is fetched", t => {
  const box = sandbox();
  t.after(() => rmSync(box.root, { recursive: true, force: true }));
  // setsid detaches the controlling terminal, so /dev/tty cannot be opened, as in a pipeline or a CI job.
  const result = spawnSync("setsid", ["--wait", "bash", script], { encoding: "utf8", cwd: box.root, input: "", env: { PATH: `${join(box.root, "bin")}:/usr/bin:/bin`, HOME: join(box.root, "home") } });
  assert.equal(result.status, 1);
  assert.match(result.stderr, /needs a terminal/);
  assert.equal(box.log(), "");
});

test("explicit arguments run without a terminal, from the caller's directory", t => {
  const box = sandbox();
  t.after(() => rmSync(box.root, { recursive: true, force: true }));
  const result = spawnSync("setsid", ["--wait", "bash", script, "plan", "--config", "installation.json"], { encoding: "utf8", cwd: box.root, input: "", env: { PATH: `${join(box.root, "bin")}:/usr/bin:/bin`, HOME: join(box.root, "home") } });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /^launcher:plan --config installation\.json$/m);
  assert.match(result.stdout, new RegExp(`^cwd:${box.root}$`, "m"));
  assert.match(box.log(), new RegExp(`clone --quiet --depth 1 ${repository} ${box.launcher}`));
});

test("a second run updates the launcher instead of cloning again", t => {
  const box = sandbox();
  t.after(() => rmSync(box.root, { recursive: true, force: true }));
  assert.equal(box.run(["plan"]).status, 0);
  const again = box.run(["status"]);
  assert.equal(again.status, 0, again.stderr);
  assert.match(again.stdout, /^launcher:status$/m);
  assert.equal(box.log().match(/clone/g).length, 1);
  assert.match(box.log(), /pull --quiet --ff-only/);
});

test("a failed update continues with the launcher already there", t => {
  const box = sandbox();
  t.after(() => rmSync(box.root, { recursive: true, force: true }));
  assert.equal(box.run(["plan"]).status, 0);
  const again = box.run(["status"], { GIT_PULL_STATUS: "1" });
  assert.equal(again.status, 0);
  assert.match(again.stderr, /could not update the launcher/);
  assert.match(again.stdout, /^launcher:status$/m);
});

test("HIVE_LAUNCHER_DIR chooses where the launcher lives", t => {
  const box = sandbox();
  t.after(() => rmSync(box.root, { recursive: true, force: true }));
  const directory = join(box.root, "elsewhere", "launcher");
  assert.equal(box.run(["plan"], { HIVE_LAUNCHER_DIR: directory }).status, 0);
  assert.ok(existsSync(join(directory, "hive.sh")));
  assert.ok(!existsSync(box.launcher));
});

test("a directory that is not the Hive launcher is refused", async t => {
  await t.test("another origin", () => {
    const box = sandbox({ origin: "https://example.com/other.git" });
    t.after(() => rmSync(box.root, { recursive: true, force: true }));
    assert.equal(box.run(["plan"]).status, 0);
    const again = box.run(["plan"]);
    assert.equal(again.status, 1);
    assert.match(again.stderr, /was not cloned from/);
    assert.doesNotMatch(again.stdout, /launcher:/);
  });
  await t.test("local changes", () => {
    const box = sandbox({ dirty: " M hive.sh" });
    t.after(() => rmSync(box.root, { recursive: true, force: true }));
    assert.equal(box.run(["plan"]).status, 0);
    const again = box.run(["plan"]);
    assert.equal(again.status, 1);
    assert.match(again.stderr, /has local changes/);
  });
  await t.test("not a checkout", () => {
    const box = sandbox();
    t.after(() => rmSync(box.root, { recursive: true, force: true }));
    mkdirSync(box.launcher, { recursive: true });
    const result = box.run(["plan"]);
    assert.equal(result.status, 1);
    assert.match(result.stderr, /is not a Hive launcher checkout/);
    assert.equal(box.log(), "");
  });
});

test("other systems and architectures are refused before anything is fetched", async t => {
  for (const [options, message] of [[{ system: "Darwin" }, /installs on Linux/], [{ machine: "riscv64" }, /unsupported architecture riscv64/]]) {
    await t.test(JSON.stringify(options), () => {
      const box = sandbox(options);
      t.after(() => rmSync(box.root, { recursive: true, force: true }));
      const result = box.run(["plan"]);
      assert.equal(result.status, 1);
      assert.match(result.stderr, message);
      assert.equal(box.log(), "");
    });
  }
});
