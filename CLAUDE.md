# 新年红包大闯关 — how to change this game

Aaron's family Chinese New Year game. Live at https://aaronnaruto.github.io/hongbao-cny/ (GitHub Pages, branch `main`, root).
Full design + history: the claude.ai Project doc `claude/hongbao-design.md` (project "制作小游戏"). Talk to Aaron in Chinese.

## Files
- `index.html` (root) — the BUILT file that Pages serves. Never edit by hand.
- `src/index.html` — the game source (single file: art, levels, networking). Edit this.
- `src/build.py` — inlines `src/mqtt.min.js` into `src/index.html` and writes the root `index.html`.
- `src/h13.js`, `src/sim.js` — Heavy 13 engine copy + node simulation (keep in sync with the engine block in index.html).
- `src/art/` — art module sources (already inlined into index.html). `src/gen/` — puzzle generators (Slitherlink SAT check, rectangles).
- `src/tests/` — Playwright tests. They expect the source at `/home/claude/hongbao`: `cp -r src /home/claude/hongbao` first.
  - `broker.js` (local MQTT broker, `npm i mqtt@5 aedes@0.51 websocket-stream@5`), `lag.js` (slow line that can be cut).
  - t25 (3 phones over MQTT: host lock/return, finish, close), t26 (red-packet wall over MQTT), t21/t22/t14 (claude.ai room mock `fakeroom.js`), t16/t19 (single device flow, scores).
  - `pause_shim.js` simulates a locked phone (`__lock(true/false)`).

## Networking
- On `*.github.io` (or `?net=mqtt`) it uses two public MQTT brokers at once (EMQX + HiveMQ), de-duplicated. `?room=` changes the room, `?broker=` the servers.
- On claude.ai it uses the artifact `room` capability (artifact 178cddb9-772e-4f6f-b71f-56324184af1d — sharing there didn't work for family, so GitHub is the real one).
- Don't add reconnect calls on top of mqtt.js's own reconnect (that caused the "keeps disconnecting" bug).

## Workflow for any change
1. Edit `src/index.html`; `node --check` the script; run the relevant tests.
2. `python3 src/build.py`, commit, push to `main`. Live in ~1–2 minutes.
3. Never push while the family is playing (it reloads nobody, but a refresh mid-game picks up the new file).
4. Before the real game: remove the temporary buttons `#rst` (↺ 重来) and `#skip1` (⏭ 跳关).
