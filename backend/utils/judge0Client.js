// Uses Wandbox (https://wandbox.org), a free public compile/run API with no
// signup or API key required, instead of paid Judge0. (Piston's public API
// went whitelist-only, so that wasn't an option either.)
const WANDBOX_URL = process.env.WANDBOX_URL || "https://wandbox.org/api";

const compilerMap = {
  javascript: "nodejs-20.17.0",
  cpp: "gcc-13.2.0",
  python: "cpython-3.13.8",
};

const compilerOptions = {
  "gcc-13.2.0": "-std=gnu++17",
};

export async function runOnJudge0(language, code, input = "") {
  const compiler = compilerMap[language];

  if (!compiler) {
    throw new Error(`Unsupported language: ${language}`);
  }

  const body = {
    compiler,
    code,
    stdin: input,
    save: false,
  };

  if (compilerOptions[compiler]) {
    body["compiler-option-raw"] = compilerOptions[compiler];
  }

  const res = await fetch(`${WANDBOX_URL}/compile.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    throw new Error(`Wandbox compile failed: ${res.status}`);
  }

  const data = await res.json();

  // Normalize to the shape the rest of the app (and frontend) expects.
  return {
    stdout: data.program_output || "",
    stderr: data.program_error || "",
    compile_output: data.compiler_error || null,
    time: null,
    memory: null,
  };
}

export async function runHiddenTests(language, code, hiddenTests) {
  let passed = 0;

  for (const test of hiddenTests) {
    const result = await runOnJudge0(language, code, test.input);
    const output = (result.stdout || "").trim();

    if (output === test.output.trim()) {
      passed++;
    }
  }

  return {
    passed,
    total: hiddenTests.length,
    allPassed: passed === hiddenTests.length,
  };
}
