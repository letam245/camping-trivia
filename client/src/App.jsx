import React, { useEffect, useRef, useState } from "react";
import { PICS } from "./data.jsx";

// In dev the API runs on port 3001 of whatever host served the page,
// so phones/laptops on the LAN reach the right machine.
const API = import.meta.env.DEV
  ? `http://${window.location.hostname}:3001/api`
  : "/api";

async function apiFetch(path, body) {
  const res = await fetch(`${API}${path}`, body ? {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  } : undefined);
  return res.json();
}

export default function App() {
  const [nameInput, setNameInput] = useState("");
  const [playerId, setPlayerId] = useState(null);
  const [gs, setGs] = useState(null);
  const pollRef = useRef(null);

  const startPolling = () => {
    clearInterval(pollRef.current);
    pollRef.current = setInterval(async () => {
      const state = await apiFetch("/state").catch(() => null);
      if (state) setGs(state);
    }, 1500);
  };

  // On page load: reset only if the previous game already finished.
  // A game in progress is left alone so players can rejoin it.
  useEffect(() => {
    apiFetch("/state")
      .then((s) => { if (s.phase === "podium") apiFetch("/restart", {}); })
      .catch(() => {});
    return () => clearInterval(pollRef.current);
  }, []);

  const join = async () => {
    const name = nameInput.trim();
    if (!name) return;
    const data = await apiFetch("/join", { name }).catch(() => null);
    if (!data) return;
    setPlayerId(data.playerId);
    setGs(data.state);
    startPolling();
  };

  const act = async (path, body) => {
    const state = await apiFetch(path, body || {}).catch(() => null);
    if (state) setGs(state);
  };

  if (!playerId) {
    return (
      <div className="shell">
        <Header />
        <section className="card center">
          <h2>Enter your name to play</h2>
          <div className="row" style={{ justifyContent: "center", marginTop: 20 }}>
            <input
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && join()}
              placeholder="Your name…"
              style={{ maxWidth: 260 }}
              autoFocus
            />
            <button className="btn primary" onClick={join}>Join</button>
          </div>
        </section>
      </div>
    );
  }

  if (!gs) return (
    <div className="shell">
      <Header />
      <section className="card center"><p className="muted">Connecting…</p></section>
    </div>
  );

  return <GameView gs={gs} playerId={playerId} act={act} />;
}

function GameView({ gs, playerId, act }) {
  const q = gs.question;
  const myAnswer = gs.answers?.[playerId];
  const isAdminName = (n) => String(n || "").trim().toLowerCase() === "tammy host";
  const sorted = gs.players
    .filter((p) => !isAdminName(p.name))
    .sort((a, b) => b.score - a.score);
  const me = gs.players.find((p) => p.id === playerId);
  const isAdmin = isAdminName(playerId);

  // During the tie-breaker, the scoreboard narrows to the players tied for the lead.
  const inTiebreak = gs.phase === "tiebreak-intro" || gs.cur >= 10;
  const topScore = sorted.length ? sorted[0].score : 0;
  const tiedLeaders = gs.tbPlayers
    ? sorted.filter((p) => gs.tbPlayers.includes(p.id))
    : sorted.filter((p) => p.score === topScore);
  const board = inTiebreak ? tiedLeaders : sorted;
  const isContender = !gs.tbPlayers || gs.tbPlayers.includes(playerId);

  // Smooth local countdown: reset instantly when a new question arrives,
  // resync to the server's timeLeft on every poll.
  const [timeLeft, setTimeLeft] = useState(gs.timeLeft);
  const tickRef = useRef(null);

  useEffect(() => {
    clearInterval(tickRef.current);
    if (gs.phase !== "question" || gs.timeLeft === null) {
      setTimeLeft(null);
      return;
    }
    setTimeLeft(gs.timeLeft);
    tickRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t !== null && t > 0) {
          if (t === 1 && isAdmin) act("/reveal", { playerId }); // time's up — reveal immediately
          return t - 1;
        }
        return t;
      });
    }, 1000);
    return () => clearInterval(tickRef.current);
  }, [gs.phase, gs.cur, gs.timeLeft]);

  return (
    <div className="shell">
      <Header />

      {gs.phase === "lobby" && (
        <section className="card">
          <h2>Waiting room</h2>
          <p className="muted">Share this page with your team. Anyone can start.</p>
          <div className="chips" style={{ minHeight: 40 }}>
            {sorted.length === 0
              ? <span className="muted small">No players yet…</span>
              : sorted.map((p) => (
                  <span key={p.id} className={`chip ${p.id === playerId ? "chip-me" : ""}`}>
                    {p.name}
                  </span>
                ))}
          </div>
          <div className="row spread">
            {isAdmin ? (
              <button
                className="btn primary big"
                disabled={sorted.length < 1}
                onClick={() => act("/start", { playerId })}
              >
                Start game
              </button>
            ) : (
              <span className="muted small">Waiting for Tammy to start the game…</span>
            )}
            <span className="muted">{sorted.length} player{sorted.length !== 1 ? "s" : ""}</span>
          </div>
        </section>
      )}

      {gs.phase === "tiebreak-intro" && (
        <section className="card center tiebreak">
          <h2>Tie-breaker round!</h2>
          <p className="muted">
            Question 1 settles the tie for first place, question 2 settles the tie for
            second. First correct answer wins the point.
          </p>
          <p className="question">
            Tied at {topScore} pts: {tiedLeaders.map((p) => p.name).join(" vs ")}
          </p>
          {isAdmin ? (
            <button className="btn primary big" onClick={() => act("/tiebreak-start", { playerId })}>
              Start tie-breaker
            </button>
          ) : (
            <p className="muted small">Waiting for Tammy to start the tie-breaker…</p>
          )}
        </section>
      )}

      {(gs.phase === "question" || gs.phase === "reveal") && q && (
        <>
          {gs.cur >= 10 && (
            <p className="tiebreak-label">Tie-breaker · question {gs.cur - 9} of 2</p>
          )}
          <section className={`card postcard ${gs.cur >= 10 ? "tiebreak" : ""}`}>
            <div className="art">
              {PICS[gs.cur]}
              <span className="stamp">{gs.cur >= 10 ? `TB ${gs.cur - 9}/2` : `${gs.cur + 1}/10`}</span>
            </div>
            <div className="qbody">
              {timeLeft !== null && (
                <div className="timer-bar-track">
                  <div
                    className={`timer-bar-fill ${timeLeft <= 10 ? "urgent" : ""}`}
                    style={{ width: `${(timeLeft / 20) * 100}%` }}
                  />
                </div>
              )}
              <div className="timer-row">
                <p className="question">{q.q}</p>
                {timeLeft !== null && (
                  <div className={`timer ${timeLeft <= 10 ? "urgent" : ""}`}>{timeLeft}</div>
                )}
              </div>
              <div className="opts">
                {q.opts.map((o, i) => {
                  let cls = "";
                  if (gs.phase === "reveal") {
                    if (i === q.correctAnswer) cls = "correct";
                    else if (i === myAnswer) cls = "wrong";
                  } else if (i === myAnswer) {
                    cls = "selected";
                  }
                  return (
                    <button
                      key={i}
                      className={`opt ${cls}`}
                      disabled={gs.phase === "reveal" || !isContender}
                      onClick={() => act("/answer", { playerId, optIdx: i })}
                    >
                      <span className="letter">{"ABC"[i]}</span>{o}
                    </button>
                  );
                })}
              </div>

              {gs.phase === "question" && (
                <div className="question-footer">
                  <span className="muted small">
                    {!isContender && "Spectating — only tied players can answer. "}
                    {Object.keys(gs.answers).length} / {gs.tbPlayers ? gs.tbPlayers.length : gs.players.length} answered
                  </span>
                  {isAdmin && (
                    <button className="btn" onClick={() => act("/reveal", { playerId })}>Reveal early</button>
                  )}
                </div>
              )}

              {gs.phase === "reveal" && (
                <div className="revealbox">
                  {gs.winner && (
                    <p className="winner-banner">🏆 {gs.winner} got it first!</p>
                  )}
                  {myAnswer === undefined
                    ? <p className="muted small">{gs.winner ? "" : "Time's up!"}</p>
                    : myAnswer !== q.correctAnswer
                      ? <p style={{ color: "var(--fire)", fontWeight: 500 }}>Not quite.</p>
                      : null}
                  <p className="muted small">{q.fact}</p>
                  {isAdmin ? (
                    <button className="btn primary big" onClick={() => act("/next", { playerId })}>
                      {gs.cur === gs.total - 1 ? "Finish game" : "Next question"}
                    </button>
                  ) : (
                    <p className="muted small">Waiting for Tammy to continue…</p>
                  )}
                </div>
              )}
            </div>
          </section>

          <section className="card">
            <h3>{inTiebreak ? "Tie-breaker standings" : "Scoreboard"}</h3>
            <div className="scores">
              {board.map((p, rank) => (
                <div key={p.id} className={`scorerow ${p.id === playerId ? "scorerow-me" : ""}`}>
                  <span className="name">
                    {rank + 1}. {p.name}{p.id === playerId ? " (you)" : ""}
                  </span>
                  <span className="pts">{p.score} pt{p.score !== 1 ? "s" : ""}</span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {gs.phase === "podium" && (
        <section className="card center">
          <h2>Final results</h2>
          <div className="podium">
            {[1, 0, 2].map((idx, col) => {
              const p = sorted[idx];
              if (!p) return <div key={col} className="spot" />;
              const meta = [
                { label: "1st", h: 150, cls: "gold" },
                { label: "2nd", h: 110, cls: "silver" },
                { label: "3rd", h: 85, cls: "bronze" }
              ][idx];
              return (
                <div key={col} className="spot">
                  <span className="name">{p.name}{p.id === playerId ? " 🫵" : ""}</span>
                  <span className="muted small">{p.score} pt{p.score !== 1 ? "s" : ""}</span>
                  <div className={`block ${meta.cls}`} style={{ height: meta.h }}>{meta.label}</div>
                </div>
              );
            })}
          </div>
          <div className="restlist">
            {sorted.slice(3).map((p, i) => (
              <div key={p.id} className="scorerow">
                <span>{i + 4}. {p.name}{p.id === playerId ? " (you)" : ""}</span>
                <span className="muted">{p.score} pt{p.score !== 1 ? "s" : ""}</span>
              </div>
            ))}
          </div>
          {isAdmin && (
            <button className="btn primary" style={{ marginTop: 16 }} onClick={() => act("/restart", { playerId })}>
              Play again
            </button>
          )}
        </section>
      )}
    </div>
  );
}

function Header() {
  return (
    <header className="masthead">
      <img src="/dyrt-logo.svg" alt="The Dyrt" className="brand-logo" />
      <h1>Campfire cook-off</h1>
      <span className="masthead-sub">camping food trivia</span>
    </header>
  );
}
