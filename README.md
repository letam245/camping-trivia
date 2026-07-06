# Campfire cook-off trivia

A hostable camping-food trivia game for team meetings. React frontend, Node/Express backend. The server saves the game to `server/data/game.json`, so an accidental page refresh mid-game keeps every score.

## The game

- 12 illustrated questions about camping food, 3 choices each, 10 points per correct answer
- Up to 30 individual players (paste a comma-separated list to add everyone at once)
- Host flow: read the question, reveal the answer, tap each player who got it right
- Live sorted scoreboard with manual +/- adjustments
- Automatic closest-guess tiebreakers whenever players are tied for 1st, 2nd, or 3rd
- Podium finale

## Requirements

Node.js 18 or newer.

## Run it

```bash
npm install        # installs the root helper (concurrently)
npm run setup      # installs server + client dependencies
npm run dev        # starts both; open http://localhost:5173
```

The Vite dev server (port 5173) proxies `/api` calls to the Node server (port 3001).

## Run the production build

```bash
npm start          # builds the client, then serves everything at http://localhost:3001
```

## Project layout

```
camping-trivia/
├── package.json          # root scripts (setup / dev / start)
├── server/
│   ├── index.js          # Express API + static hosting of the built client
│   └── data/game.json    # saved game state (created at runtime)
└── client/
    ├── index.html
    ├── vite.config.js    # dev proxy to the API
    └── src/
        ├── App.jsx       # all game phases: setup, game, tiebreak, podium
        ├── data.jsx      # question deck, tiebreakers, SVG illustrations
        ├── main.jsx
        └── styles.css    # campfire-night theme
```

## Customizing

- Edit questions, answers, and fun facts in `client/src/data.jsx` (`QUESTIONS`)
- Edit tiebreakers in the same file (`TIEBREAKERS`)
- Each question's illustration lives in the `PICS` array in the same order as the questions
- Point value is 10 per question; search for `10` in `client/src/App.jsx` to change it
