<div align="center">
  <img src="assets/favicon.svg" width="80" alt="Tic Tac Toe icon">
  <h1>Tic Tac Toe</h1>
  <p><strong>Three in a row. Four levels of challenge. One perfect move.</strong></p>
  <p>A responsive, dependency-free browser game with tactical AI and an unbeatable minimax opponent.</p>
  <p><a href="#quick-start">Quick start</a> · <a href="#difficulty-levels">AI modes</a> · <a href="#testing">Testing</a></p>
  <img alt="HTML5" src="https://img.shields.io/badge/HTML5-structure-E34F26?logo=html5&logoColor=white">
  <img alt="CSS3" src="https://img.shields.io/badge/CSS3-responsive-1572B6?logo=css3&logoColor=white">
  <img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-vanilla-F7DF1E?logo=javascript&logoColor=black">
</div>

## Overview

A single-player implementation of the classic 3×3 game, built with HTML, CSS and vanilla JavaScript. Play as X against the computer, experiment with different difficulty levels and track wins, losses and draws during a match.

![Illustrated game interface](assets/preview.svg)

*Design illustration of the game interface (not a browser screenshot).*

## Features

- Four computer difficulty levels, including full minimax search.
- Responsive dark interface with distinct X and O marks and winning-line highlights.
- Optional player name, live turn announcements and keyboard-operable controls.
- Match scoreboard, new-round controls and full reset.
- No dependencies, API keys, backend or build step.

## Difficulty levels

| Level | Strategy |
| --- | --- |
| Easy | Random legal moves. |
| Medium | Wins immediately when possible, otherwise blocks immediate threats or plays randomly. |
| Hard | Medium tactics plus center and corner preference. |
| Legend | Full minimax search, favoring quicker wins and delaying losses. Perfect play cannot beat this opponent. |

## Quick start

```bash
git clone https://github.com/omkhalane/tic.tac.toe.git
cd tic.tac.toe
python3 -m http.server 8000
```

Visit [localhost:8000](http://localhost:8000), or open `index.html` directly in a modern browser.

1. Enter an optional name and choose a difficulty.
2. Start a match, then select an empty square. You play X.
3. Complete a row, column or diagonal before the computer does.
4. Select **New round** to retain match scores or **Reset match** to clear them. Starting a new match also clears scores.

## Project structure

```text
tic.tac.toe/
├── index.html             # Semantic game interface
├── style.css              # Responsive visual design
├── engine.js              # Pure rules and AI
├── script.js              # UI and match state
├── assets/
│   ├── favicon.svg        # Game mark
│   └── preview.svg        # Interface illustration
└── tests/
    └── engine.test.cjs    # Rules and AI regression tests
```

## Testing

Use Node.js 20 or later; no package installation is required.

```bash
node --test tests/engine.test.cjs
node --check script.js
```

The engine suite checks every winning line, draws, illegal moves, immutability, tactical moves and every human response against the deterministic Legend opponent.

For browser validation, start a match at each difficulty, try repeated clicks, restart while the computer is thinking, reset mid-round, and verify scores and keyboard navigation.

## Deployment

This project is ready for static hosting. To publish on GitHub Pages, open **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, and save. GitHub will display the published URL after deployment.

## Contributing

Open an issue or submit a pull request with a description of the improvement and relevant test coverage.

## Author

Built by [Om Khalane](https://github.com/omkhalane).
