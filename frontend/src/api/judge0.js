import http from "./http.js";
import { API_URL } from "../config.js";

// Run code once against custom input (Run button)
export async function runCode(language, code, input = "") {
  const response = await http.post(`${API_URL}/judge0/run`, {
    language,
    code,
    input,
  });

  return response.data;
}

// Run all hidden test cases server-side (Submit button)
export async function submitCode(roomCode, language, code) {
  const response = await http.post(`${API_URL}/judge0/submit`, {
    roomCode,
    language,
    code,
  });

  return response.data;
}
