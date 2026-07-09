import React, { useEffect, useRef, useState } from 'react';
import { PICS } from './data.jsx';

// In dev the API runs on port 3001 of whatever host served the page,
// so phones/laptops on the LAN reach the right machine.
const API = import.meta.env.DEV
	? `http://${window.location.hostname}:3001/api`
	: '/api';

async function apiFetch(path, body) {
	const res = await fetch(
		`${API}${path}`,
		body
			? {
					method: 'POST',
					headers: { 'Content-Type': 'application/json' },
					body: JSON.stringify(body)
				}
			: undefined
	);
	return res.json();
}

export default function App() {
	const [nameInput, setNameInput] = useState('');
	const [playerId, setPlayerId] = useState(null);
	const [gs, setGs] = useState(null);
	const pollRef = useRef(null);

	const startPolling = () => {
		clearInterval(pollRef.current);
		pollRef.current = setInterval(async () => {
			const state = await apiFetch('/state').catch(() => null);
			if (state) setGs(state);
		}, 1500);
	};

	// On page load: reset only if the previous game already finished.
	// A game in progress is left alone so players can rejoin it.
	useEffect(() => {
		apiFetch('/state')
			.then((s) => {
				if (s.phase === 'podium') apiFetch('/restart', {});
			})
			.catch(() => {});
		return () => clearInterval(pollRef.current);
	}, []);

	const join = async () => {
		const name = nameInput.trim();
		if (!name) return;
		const data = await apiFetch('/join', { name }).catch(() => null);
		if (!data) return;
		setPlayerId(data.playerId);
		setGs(data.state);
		startPolling();
	};

	// If the game was reset (we're no longer in the player list), go back
	// to the name-entry screen.
	useEffect(() => {
		if (!playerId || !gs) return;
		if (gs.phase === 'lobby' && !gs.players.find((p) => p.id === playerId)) {
			clearInterval(pollRef.current);
			setPlayerId(null);
			setGs(null);
			setNameInput('');
		}
	}, [gs, playerId]);

	const act = async (path, body) => {
		const state = await apiFetch(path, body || {}).catch(() => null);
		if (state) setGs(state);
	};

	if (!playerId) {
		return (
			<div className='shell'>
				<Header />
				<section className='card center'>
					<h2>Enter your name to play</h2>
					<div
						className='row'
						style={{ justifyContent: 'center', marginTop: 20 }}>
						<input
							value={nameInput}
							onChange={(e) => setNameInput(e.target.value)}
							onKeyDown={(e) => e.key === 'Enter' && join()}
							placeholder='Your name…'
							style={{ maxWidth: 260 }}
							autoFocus
						/>
						<button className='btn primary' onClick={join}>
							Join
						</button>
					</div>
				</section>
			</div>
		);
	}

	if (!gs)
		return (
			<div className='shell'>
				<Header />
				<section className='card center'>
					<p className='muted'>Connecting…</p>
				</section>
			</div>
		);

	return <GameView gs={gs} playerId={playerId} act={act} />;
}

function GameView({ gs, playerId, act }) {
	const q = gs.question;
	const myAnswer = gs.answers?.[playerId];
	const isAdminName = (n) =>
		String(n || '')
			.trim()
			.toLowerCase() === 'host';
	const sorted = gs.players
		.filter((p) => !isAdminName(p.name))
		.sort((a, b) => b.score - a.score);
	const me = gs.players.find((p) => p.id === playerId);
	const isAdmin = isAdminName(playerId);

	// During the tie-breaker, the scoreboard narrows to the players tied for the lead.
	const inTiebreak = gs.phase === 'tiebreak-intro' || gs.cur >= 11;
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
		if (gs.phase !== 'reading' || gs.timeLeft === null) {
			setTimeLeft(null);
			return;
		}
		setTimeLeft(gs.timeLeft);
		tickRef.current = setInterval(() => {
			setTimeLeft((t) => (t !== null && t > 0 ? t - 1 : t));
		}, 1000);
		return () => clearInterval(tickRef.current);
	}, [gs.phase, gs.cur, gs.timeLeft]);

	return (
		<div className='shell'>
			<Header />

			{gs.phase === 'lobby' && (
				<section className='card'>
					<h2>Waiting room</h2>
					<p className='muted'>
						Share this page with your team. Anyone can start.
					</p>
					<div className='chips' style={{ minHeight: 40 }}>
						{sorted.length === 0 ? (
							<span className='muted small'>No players yet…</span>
						) : (
							sorted.map((p) => (
								<span
									key={p.id}
									className={`chip ${p.id === playerId ? 'chip-me' : ''}`}>
									{p.name}
								</span>
							))
						)}
					</div>
					<div className='row spread'>
						{isAdmin ? (
							<button
								className='btn primary big'
								disabled={sorted.length < 1}
								onClick={() => act('/start', { playerId })}>
								Start game
							</button>
						) : (
							<span className='muted small'>
								Waiting for the Host to start the game…
							</span>
						)}
						<span className='muted'>
							{sorted.length} player{sorted.length !== 1 ? 's' : ''}
						</span>
					</div>
				</section>
			)}

			{gs.phase === 'tiebreak-intro' && (
				<section className='card center tiebreak'>
					<h2>Tie-breaker round!</h2>
					<p className='muted'>
						Question 1: the top players compete for 1st place. Question 2: the
						rest compete for 2nd. Question 3: whoever is left competes for
						3rd. First correct answer wins.
					</p>
					<p className='question'>
						Tied at {topScore} pts:{' '}
						{tiedLeaders.map((p) => p.name).join(' vs ')}
					</p>
					{isAdmin ? (
						<button
							className='btn primary big'
							onClick={() => act('/tiebreak-start', { playerId })}>
							Start tie-breaker
						</button>
					) : (
						<p className='muted small'>
							Waiting for the Host to start the tie-breaker…
						</p>
					)}
				</section>
			)}

			{(gs.phase === 'reading' ||
				gs.phase === 'question' ||
				gs.phase === 'reveal') &&
				q && (
				<>
					{gs.cur === 0 && (
						<p className='tiebreak-label'>
							Practice question · host only, no points
						</p>
					)}
					{gs.cur >= 11 && (
						<p className='tiebreak-label'>
							Tie-breaker · question {gs.cur - 10} of 3
							{gs.tbPlayers && gs.tbPlayers.length > 0
								? ` — ${gs.tbPlayers.join(', ')}`
								: ''}
						</p>
					)}
					<section
						className={`card postcard ${gs.cur >= 11 ? 'tiebreak' : ''}`}>
						<div className='art'>
							{PICS[gs.cur]}
							<span className='stamp'>
								{gs.cur === 0
									? 'Practice'
									: gs.cur >= 11
										? `TB ${gs.cur - 10}/3`
										: `${gs.cur}/10`}
							</span>
						</div>
						<div className='qbody'>
							{timeLeft !== null && (
								<div className='timer-bar-track'>
									<div
										className={`timer-bar-fill ${timeLeft <= 5 ? 'urgent' : ''}`}
										style={{ width: `${(timeLeft / 10) * 100}%` }}
									/>
								</div>
							)}
							<div className='timer-row'>
								<p className='question'>{q.q}</p>
								{timeLeft !== null && (
									<div className={`timer ${timeLeft <= 5 ? 'urgent' : ''}`}>
										{timeLeft}
									</div>
								)}
							</div>
							<div
								className={`opts ${gs.phase === 'reading' ? 'opts-blurred' : ''}`}>
								{q.opts.map((o, i) => {
									let cls = '';
									if (gs.phase === 'reveal') {
										if (i === q.correctAnswer) cls = 'correct';
										else if (i === myAnswer) cls = 'wrong';
									} else if (i === myAnswer) {
										cls = 'selected';
									}
									return (
										<button
											key={i}
											className={`opt ${cls}`}
											disabled={
												gs.phase !== 'question' ||
												!isContender ||
												(gs.cur === 0 && !isAdmin)
											}
											onClick={() => act('/answer', { playerId, optIdx: i })}>
											<span className='letter'>{'ABC'[i]}</span>
											{o}
										</button>
									);
								})}
							</div>

							{gs.phase === 'reading' && (
								<div className='question-footer'>
									<span className='muted small'>
										Read the question — answers unlock when the timer hits
										zero!
									</span>
								</div>
							)}

							{gs.phase === 'question' && (
								<div className='question-footer'>
									<span className='muted small'>
										{!isContender &&
											'Spectating — only tied players can answer.'}
									</span>
									{isAdmin && (
										<button
											className='btn'
											onClick={() => act('/reveal', { playerId })}>
											Reveal early
										</button>
									)}
								</div>
							)}

						</div>

						{gs.phase === 'reveal' && (
							<div className='revealbox'>
								{gs.winner && (
									<p className='winner-banner'>
										🏆 {gs.winner} got it first!
									</p>
								)}
								{myAnswer === undefined ? (
									<p className='muted small'>
										{gs.winner || gs.cur === 0 ? '' : "Time's up!"}
									</p>
								) : myAnswer !== q.correctAnswer ? (
									<p style={{ color: 'var(--fire)', fontWeight: 500 }}>
										Not quite.
									</p>
								) : null}
								<p className='muted small'>Fun fact: {q.fact}</p>
								{isAdmin ? (
									<div className='row'>
										{gs.cur < gs.total - 1 && (
											<button
												className='btn primary big'
												onClick={() => act('/next', { playerId })}>
												{gs.cur === 10 ? 'Tie-breaker' : 'Next question'}
											</button>
										)}
										{gs.cur >= 11 && (
											<button
												className='btn big'
												onClick={() => act('/finish', { playerId })}>
												Show result
											</button>
										)}
									</div>
								) : (
									<p className='muted small'>
										Waiting for the Host to continue…
									</p>
								)}
							</div>
						)}
					</section>

					<section className='card'>
						<h3>{inTiebreak ? 'Tie-breaker standings' : 'Scoreboard'}</h3>
						<div className='scores'>
							{board.map((p, rank) => (
								<div
									key={p.id}
									className={`scorerow ${p.id === playerId ? 'scorerow-me' : ''}`}>
									<span className='name'>
										{rank + 1}. {p.name}
										{p.id === playerId ? ' (you)' : ''}
									</span>
									<span className='pts'>
										{p.score} pt{p.score !== 1 ? 's' : ''}
									</span>
								</div>
							))}
						</div>
					</section>
				</>
			)}

			{gs.phase === 'podium' && (
				<section className='card center'>
					<h2>Final results</h2>
					<div className='podium'>
						{[1, 0, 2].map((idx, col) => {
							const p = sorted[idx];
							if (!p) return <div key={col} className='spot' />;
							const meta = [
								{ label: '1st', h: 150, cls: 'gold' },
								{ label: '2nd', h: 110, cls: 'silver' },
								{ label: '3rd', h: 85, cls: 'bronze' }
							][idx];
							return (
								<div key={col} className='spot'>
									<span className='name'>
										{p.name}
										{p.id === playerId ? ' 🫵' : ''}
									</span>
									<span className='muted small'>
										{p.score} pt{p.score !== 1 ? 's' : ''}
									</span>
									<div
										className={`block ${meta.cls}`}
										style={{ height: meta.h }}>
										{meta.label}
									</div>
								</div>
							);
						})}
					</div>
					<div className='restlist'>
						{sorted.slice(3).map((p, i) => (
							<div key={p.id} className='scorerow'>
								<span>
									{i + 4}. {p.name}
									{p.id === playerId ? ' (you)' : ''}
								</span>
								<span className='muted'>
									{p.score} pt{p.score !== 1 ? 's' : ''}
								</span>
							</div>
						))}
					</div>
					{isAdmin && (
						<button
							className='btn primary'
							style={{ marginTop: 16 }}
							onClick={() => act('/restart', { playerId })}>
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
		<header className='masthead'>
			<img src='/dyrt-logo.svg' alt='The Dyrt' className='brand-logo' />
			<h1>Campfire cook-off</h1>
			<span className='masthead-sub'>camping food trivia</span>
		</header>
	);
}
