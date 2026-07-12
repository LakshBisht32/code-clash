// Short-lived store bridging the HTTP judge0 submit endpoint (which actually
// runs the hidden tests) and the socket "submit-code" event (which reports a
// battle result). The socket handler reads from here instead of trusting
// passed/total sent directly by the client, so a submission can't be faked
// by emitting the socket event by hand.
const submissions = new Map();

const TTL_MS = 5 * 60 * 1000;

function key(roomCode, username) {
  return `${roomCode}:${username}`;
}

export function recordVerifiedSubmission(roomCode, username, result) {
  submissions.set(key(roomCode, username), {
    ...result,
    at: Date.now(),
  });
}

export function getVerifiedSubmission(roomCode, username) {
  const k = key(roomCode, username);
  const entry = submissions.get(k);

  if (!entry) return null;
  if (Date.now() - entry.at > TTL_MS) {
    submissions.delete(k);
    return null;
  }

  return entry;
}
