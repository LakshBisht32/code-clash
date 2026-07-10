// Hidden tests live only here (backend), never shipped to the client bundle.
const problems = [
  {
    id: 0,
    title: "Add Two Numbers",
    difficulty: "Easy",
    description: "Given two integers, read them from stdin (space separated) and print their sum.",
    example: `Input:\n2 3\n\nOutput:\n5`,
    starterCode: {
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\n    return 0;\n}`,
      javascript: `function solve(){\n\n}`,
      python: `def solve():\n    pass`,
    },
    visibleTests: [{ input: "2 3", output: "5" }],
    hiddenTests: [
      { input: "2 3", output: "5" },
      { input: "10 20", output: "30" },
      { input: "100 200", output: "300" },
      { input: "-5 5", output: "0" },
    ],
  },
  {
    id: 1,
    title: "Maximum of Two Numbers",
    difficulty: "Easy",
    description: "Given two integers, read them from stdin (space separated) and print the larger one.",
    example: `Input:\n4 9\n\nOutput:\n9`,
    starterCode: {
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\n    return 0;\n}`,
      javascript: `function solve(){\n\n}`,
      python: `def solve():\n    pass`,
    },
    visibleTests: [{ input: "4 9", output: "9" }],
    hiddenTests: [
      { input: "4 9", output: "9" },
      { input: "10 2", output: "10" },
      { input: "-3 -7", output: "-3" },
      { input: "8 8", output: "8" },
    ],
  },
  {
    id: 2,
    title: "Reverse a String",
    difficulty: "Medium",
    description: "Read a single line string from stdin and print it reversed.",
    example: `Input:\nhello\n\nOutput:\nolleh`,
    starterCode: {
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\n    return 0;\n}`,
      javascript: `function solve(){\n\n}`,
      python: `def solve():\n    pass`,
    },
    visibleTests: [{ input: "hello", output: "olleh" }],
    hiddenTests: [
      { input: "hello", output: "olleh" },
      { input: "codeclash", output: "hsalcedoc" },
      { input: "a", output: "a" },
      { input: "racecar", output: "racecar" },
    ],
  },
  {
    id: 3,
    title: "Two Sum Count",
    difficulty: "Medium",
    description:
      "Read an integer n, then n integers, then a target integer (all space/newline separated). Print how many pairs of elements sum exactly to the target.",
    example: `Input:\n4\n1 2 3 4\n5\n\nOutput:\n2`,
    starterCode: {
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\n    return 0;\n}`,
      javascript: `function solve(){\n\n}`,
      python: `def solve():\n    pass`,
    },
    visibleTests: [{ input: "4\n1 2 3 4\n5", output: "2" }],
    hiddenTests: [
      { input: "4\n1 2 3 4\n5", output: "2" },
      { input: "3\n1 1 1\n2", output: "3" },
      { input: "5\n0 0 0 0 0\n0", output: "10" },
      { input: "2\n1 2\n10", output: "0" },
    ],
  },
  {
    id: 4,
    title: "Longest Increasing Run",
    difficulty: "Hard",
    description:
      "Read an integer n, then n integers. Print the length of the longest strictly increasing contiguous run.",
    example: `Input:\n6\n1 2 1 2 3 4\n\nOutput:\n4`,
    starterCode: {
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\n    return 0;\n}`,
      javascript: `function solve(){\n\n}`,
      python: `def solve():\n    pass`,
    },
    visibleTests: [{ input: "6\n1 2 1 2 3 4", output: "4" }],
    hiddenTests: [
      { input: "6\n1 2 1 2 3 4", output: "4" },
      { input: "1\n5", output: "1" },
      { input: "5\n5 4 3 2 1", output: "1" },
      { input: "5\n1 2 3 4 5", output: "5" },
    ],
  },
  {
    id: 5,
    title: "Balanced Brackets",
    difficulty: "Hard",
    description:
      "Read a line containing only the characters ()[]{}. Print \"YES\" if the brackets are balanced, otherwise \"NO\".",
    example: `Input:\n([]{})\n\nOutput:\nYES`,
    starterCode: {
      cpp: `#include <bits/stdc++.h>\nusing namespace std;\n\nint main() {\n\n    return 0;\n}`,
      javascript: `function solve(){\n\n}`,
      python: `def solve():\n    pass`,
    },
    visibleTests: [{ input: "([]{})", output: "YES" }],
    hiddenTests: [
      { input: "([]{})", output: "YES" },
      { input: "([)]", output: "NO" },
      { input: "((()))", output: "YES" },
      { input: "(", output: "NO" },
    ],
  },
];

export function getRandomProblemByDifficulty(difficulty) {
  const pool = problems.filter(
    (p) => p.difficulty.toLowerCase() === String(difficulty).toLowerCase()
  );

  const candidates = pool.length > 0 ? pool : problems;

  return candidates[Math.floor(Math.random() * candidates.length)];
}

export function getProblemById(id) {
  return problems.find((p) => p.id === Number(id));
}

export function sanitizeProblem(problem) {
  if (!problem) return null;

  const { hiddenTests, ...safe } = problem;

  return safe;
}

export default problems;
