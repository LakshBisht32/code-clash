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

const REQUEST_TIMEOUT_MS = 15000;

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

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  let res;

  try {
    res = await fetch(`${WANDBOX_URL}/compile.json`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
  } catch (err) {
    if (err.name === "AbortError") {
      throw new Error("Wandbox request timed out");
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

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
  // Run every hidden test concurrently instead of one-at-a-time - each is
  // an independent round trip to Wandbox, so sequencing them just adds up
  // their latencies for no reason. A test that errors or times out (see
  // REQUEST_TIMEOUT_MS above) simply doesn't count as passed, rather than
  // failing the whole submission.
  const results = await Promise.allSettled(
    hiddenTests.map((test) => runOnJudge0(language, code, test.input))
  );

  let passed = 0;

  results.forEach((result, i) => {
    if (result.status !== "fulfilled") return;

    const output = (result.value.stdout || "").trim();

    if (output === hiddenTests[i].output.trim()) {
      passed++;
    }
  });

  return {
    passed,
    total: hiddenTests.length,
    allPassed: passed === hiddenTests.length,
  };
}
