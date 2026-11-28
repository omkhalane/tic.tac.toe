<div align="center">
<img src="assets/favicon.svg" width="80" alt="Grid 03 logo">
<h1>GRID / 03</h1>
<p><strong>Think ahead. Make your mark.</strong></p>
<p>A modern, dependency-free Tic Tac Toe arcade with AI, local multiplayer, timed matches, daily puzzles and persistent progression.</p>
<p><a href="https://omkhalane.github.io/tic.tac.toe/"><strong>Play live ↗</strong></a></p>
<img alt="HTML" src="https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white">
<img alt="CSS" src="https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white">
<img alt="JavaScript" src="https://img.shields.io/badge/Vanilla_JS-F7DF1E?logo=javascript&logoColor=black">


[Live game](https://omkhalane.github.io/tic.tac.toe/) · [Game modes](#game-modes) · [Local setup](#play) · [Development](#development) · [Report a bug](https://github.com/omkhalane/tic.tac.toe/issues)

![Grid 03 interface illustration](assets/preview.svg)

*Illustrative interface preview, not a captured browser screenshot.*
</div>
## Play

**[Launch Tic Tac Toe in your browser](https://omkhalane.github.io/tic.tac.toe/)** — no download required.

For local development, open the self-contained `index.html` in a modern browser or run a local static server:

```sh
git clone https://github.com/omkhalane/tic.tac.toe.git
cd tic.tac.toe
python3 -m http.server 8000
```

Visit [localhost:8000](http://localhost:8000) after starting the local server. No installation, account, backend or API key required.

## Game modes

| Mode | Description |
| --- | --- |
| Solo | Play as X or O against four computer difficulties. |
| Local multiplayer | Two players on the same device, with custom names. |
| Classic | One decisive win per match; draws can be replayed. |
| Series | First to two or three wins; draws do not advance the target. |
| Blitz | Ten seconds per turn; a timeout loses the round. |
| Daily puzzle | Find a unique immediate winning move; seven curated positions rotate daily at midnight UTC. |

### AI difficulty

Easy chooses randomly; Medium wins or blocks before choosing randomly; Hard adds center/corner preference; Legend uses full minimax. X always opens, and the engine supports perfect play with either mark by swapping mark perspectives.

### Arcade features

- Animated X/O board, winning-line highlights and confetti (respects reduced motion).
- Three color themes, optional synthesized audio, keyboard controls and responsive layouts.
- Undo and optimal hints in untimed regular rounds; disabled in Blitz and daily puzzles.
- Live match scores, rematch, round result and turn countdown.
- Browser-local XP, levels, lifetime AI statistics, streaks, achievements and recent round history.
- AI wins earn 10/20/35/60 XP by difficulty, draws earn 3 XP, daily puzzles earn 25 XP once per UTC date. Local rounds count toward a local-play achievement but do not grant XP. Progress is not competitive or server-verified.
- Clear progress button and persistent sound/theme settings. Private browsing or restricted storage may prevent persistence.

## Development

```
index.html             App shell
style.css              Responsive themes and motion
engine.js              Pure board rules and AI
arcade.js              Daily puzzles, XP and progression
script.js              Browser state and UI
assets/                Favicon and illustrative preview
tests/                 Node regression tests
.github/workflows/     Continuous integration
```

Run with Node.js 20+:

```sh
node --check engine.js
node --check arcade.js
node --check script.js
node --test tests/*.test.cjs
```

After editing CSS or JavaScript, run `node tools/sync-page.cjs` to regenerate the embedded assets in `index.html`. CI checks that they match. This prevents old cached CSS or JavaScript from mixing with a newly deployed page.

The tests cover winning lines, invalid moves, draws, tactical AI, exhaustive Legend defense, puzzle uniqueness, series targets and XP rewards. Browser checks also cover gameplay, settings, daily puzzles and turn transitions.

## Deployment

The game is published on [GitHub Pages](https://omkhalane.github.io/tic.tac.toe/) from `main` (root). See [deployment history](https://github.com/omkhalane/tic.tac.toe/deployments) and [automated checks](https://github.com/omkhalane/tic.tac.toe/actions). The published page is self-contained and requires no build step.

## Author

Built by [Om Khalane](https://github.com/omkhalane).
