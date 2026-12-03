# Hollow Manor

A hide-and-seek horror game for 2–3 players in a haunted two-storey mansion, played in the browser.
One player hides by turning into furniture and lights the candles; the others hunt them.
Bots fill empty seats, and you can play solo.

Live: https://endearing-sopapillas-f48f01.netlify.app

## How it's put together

- `public/index.html` is the whole game: one self-contained page that Netlify serves.
- `src/` holds the game code in parts (core, world, textures, renderers, networking, host rules, bots, client, main loop).
- `build.py` joins the parts into the last `<script>` of `public/index.html`. Run `python3 build.py` after editing anything in `src/`.
- `netlify.toml` tells Netlify to publish the `public` folder as it is. Every push to `main` goes live.

## Versions

- v6 (Dec 2026): no torch (seekers see by a soft glow), aim that snaps to objects and tap-to-check on phones, short waits after wrong guesses, the house map while seekers' eyes are shut, candles always shown to the hider, Become random, salt/scream/sneak removed.
