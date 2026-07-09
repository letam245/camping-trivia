const express = require("express");
const fs = require("fs");
const path = require("path");
const QUESTIONS = require("./questions");

const app = express();
const PORT = process.env.PORT || 3001;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "game.json");

app.use(express.json({ limit: "1mb" }));

// ---- CORS for Vite dev ----
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,DELETE,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// ---- game state ----

function freshState() {
  return {
    phase: "lobby",
    cur: 0,
    players: [],
    answers: {},
    revealAt: null,  // timestamp when auto-reveal fires
    openAt: null,    // timestamp when the reading countdown ends and answers open
    winner: null,    // name of first player to answer correctly
    tbPlayers: null, // ids allowed to answer the current tie-breaker question
    tbBase: null     // scores as of tie-breaker start, so Q12 grouping ignores Q11's point
  };
}

let G = freshState();

function save() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.writeFileSync(DATA_FILE, JSON.stringify(G, null, 2));
  } catch {}
}

function publicState() {
  const q = QUESTIONS[G.cur];
  const now = Date.now();
  const deadline = G.phase === "reading" ? G.openAt : G.revealAt;
  const timeLeft = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : null;
  return {
    phase: G.phase,
    cur: G.cur,
    total: QUESTIONS.length,
    players: G.players,
    answers: G.answers,
    timeLeft,
    winner: G.phase === "reveal" ? G.winner : null,
    tbPlayers: G.tbPlayers,
    question: ["lobby", "podium", "tiebreak-intro"].includes(G.phase) ? null : {
      q: q.q,
      opts: q.opts,
      fact: G.phase === "reveal" ? q.fact : null,
      correctAnswer: G.phase === "reveal" ? q.a : null
    }
  };
}

function checkAutoReveal() {
  // Reading countdown finished: unblur the choices and open answering.
  if (G.phase === "reading" && G.openAt && Date.now() >= G.openAt) {
    G.phase = "question";
    G.openAt = null;
    save();
  }
  if (G.phase === "question" && G.revealAt && Date.now() >= G.revealAt) {
    G.phase = "reveal";
    G.revealAt = null;
    save();
  }
}

// Load saved state on boot.
try {
  const saved = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
  const validPhases = ["lobby", "reading", "question", "reveal", "podium", "tiebreak-intro"];
  if (saved && validPhases.includes(saved.phase)) G = { ...freshState(), ...saved };
} catch {}

// ---- API ----

app.get("/api/state", (_req, res) => {
  checkAutoReveal();
  res.json(publicState());
});

// Join / rejoin with a name. Returns the player's id (name used as id for simplicity).
app.post("/api/join", (req, res) => {
  const name = String(req.body.name || "").trim().slice(0, 30);
  if (!name) return res.status(400).json({ error: "name required" });
  // The host joining always starts a clean slate: fresh lobby, no players.
  if (isAdmin(name)) {
    G = freshState();
    try { fs.unlinkSync(DATA_FILE); } catch {}
  }
  if (!G.players.find((p) => p.id === name)) {
    G.players.push({ id: name, name, score: 0 });
    save();
  }
  res.json({ playerId: name, state: publicState() });
});

const GAME_ADMIN = "host";
const isAdmin = (playerId) => String(playerId || "").trim().toLowerCase() === GAME_ADMIN;

app.post("/api/start", (req, res) => {
  if (!isAdmin(req.body.playerId)) return res.status(403).json(publicState());
  if (G.phase !== "lobby") return res.json(publicState());
  G.players = G.players.map((p) => ({ ...p, score: 0 }));
  G.cur = 0;
  G.phase = "reading";
  G.answers = {};
  G.winner = null;
  G.tbPlayers = null;
  G.revealAt = null;
  G.openAt = Date.now() + 10000;
  save();
  res.json(publicState());
});

app.post("/api/answer", (req, res) => {
  checkAutoReveal();
  const { playerId, optIdx } = req.body;
  if (G.phase !== "question") return res.json(publicState());
  // Question 1 is a practice question — only the host may answer it.
  if (G.cur === 0 && !isAdmin(playerId)) return res.json(publicState());
  // Tie-breaker questions only accept answers from the tied players.
  if (G.tbPlayers && !G.tbPlayers.includes(playerId)) return res.json(publicState());
  // Players may change their pick until the answer is revealed or time runs out.
  const idx = Number(optIdx);
  if (idx < 0 || idx > 2) return res.json(publicState());
  G.answers[playerId] = idx;
  // The practice question awards no points.
  if (G.cur === 0 && idx === QUESTIONS[0].a) {
    G.phase = "reveal";
    G.revealAt = null;
    save();
    return res.json(publicState());
  }
  if (idx === QUESTIONS[G.cur].a) {
    // The 1st-place tie-breaker pays 2 points so the champion outranks the
    // 2nd-place tie-breaker winner (who gets 1) on the podium.
    const pts = G.cur === MAIN_ROUNDS ? 2 : 1;
    G.players = G.players.map((p) =>
      p.id === playerId ? { ...p, score: p.score + pts } : p
    );
    // First correct answer ends the round immediately.
    const winner = G.players.find((p) => p.id === playerId);
    G.winner = winner ? winner.name : playerId;
    G.phase = "reveal";
    G.revealAt = null;
  }
  save();
  res.json(publicState());
});

app.post("/api/reveal", (req, res) => {
  if (!isAdmin(req.body.playerId)) return res.status(403).json(publicState());
  if (G.phase !== "question") return res.json(publicState());
  G.phase = "reveal";
  G.revealAt = null;
  save();
  res.json(publicState());
});

const MAIN_ROUNDS = 11; // the last two questions are the tie-breaker round

// Players tied at the Nth-highest pre-tiebreak score (0 = highest, 1 = second-highest).
function tbGroup(rankIdx) {
  if (!G.tbBase) return [];
  const scores = [...new Set(Object.values(G.tbBase))].sort((a, b) => b - a);
  const target = scores[rankIdx];
  if (target === undefined) return [];
  return Object.keys(G.tbBase).filter((id) => G.tbBase[id] === target);
}

app.post("/api/next", (req, res) => {
  if (!isAdmin(req.body.playerId)) return res.status(403).json(publicState());
  if (G.phase !== "reveal") return res.json(publicState());
  if (G.cur === MAIN_ROUNDS - 1) {
    G.phase = "tiebreak-intro";
    G.revealAt = null;
  } else if (G.cur < QUESTIONS.length - 1) {
    const lastWinner = G.winner;
    G.cur += 1;
    // Each later tie-breaker drops the previous one's winner: Q12 the group
    // minus the new champion plays for 2nd, Q13 the rest play for 3rd.
    if (G.cur > MAIN_ROUNDS) {
      G.tbPlayers = (G.tbPlayers || tbGroup(0)).filter((id) => id !== lastWinner);
      // Fewer than 2 left: the last player takes the next place automatically,
      // so skip the remaining tie-breaker question(s) and show the results.
      if (G.tbPlayers.length < 2) {
        G.phase = "podium";
        G.revealAt = null;
        G.openAt = null;
        save();
        return res.json(publicState());
      }
    }
    G.phase = "reading";
    G.answers = {};
    G.winner = null;
    G.revealAt = null;
    G.openAt = Date.now() + 10000;
  } else {
    G.phase = "podium";
    G.revealAt = null;
  }
  save();
  res.json(publicState());
});

app.post("/api/tiebreak-start", (req, res) => {
  if (!isAdmin(req.body.playerId)) return res.status(403).json(publicState());
  if (G.phase !== "tiebreak-intro") return res.json(publicState());
  // Freeze scores now: Q11 is for the group tied at the highest score,
  // Q12 for the group tied at the second-highest, regardless of Q11's outcome.
  G.tbBase = {};
  G.players.filter((p) => !isAdmin(p.id)).forEach((p) => { G.tbBase[p.id] = p.score; });
  G.tbPlayers = tbGroup(0);
  G.cur = MAIN_ROUNDS;
  G.phase = "reading";
  G.answers = {};
  G.winner = null;
  G.revealAt = null;
  G.openAt = Date.now() + 10000;
  save();
  res.json(publicState());
});

// Host may end the game early during the tie-breaker round.
app.post("/api/finish", (req, res) => {
  if (!isAdmin(req.body.playerId)) return res.status(403).json(publicState());
  G.phase = "podium";
  G.revealAt = null;
  G.openAt = null;
  save();
  res.json(publicState());
});

app.post("/api/restart", (req, res) => {
  // Anyone may clear a finished game (page-load reset); mid-game resets are admin-only.
  if (G.phase !== "podium" && !isAdmin(req.body.playerId)) {
    return res.status(403).json(publicState());
  }
  G = freshState();
  try { fs.unlinkSync(DATA_FILE); } catch {}
  res.json(publicState());
});

// Serve built client in production.
const dist = path.join(__dirname, "..", "client", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^(?!\/api).*/, (_req, res) => res.sendFile(path.join(dist, "index.html")));
}

app.listen(PORT, () => {
  console.log(`Campfire trivia server running on http://localhost:${PORT}`);
});
