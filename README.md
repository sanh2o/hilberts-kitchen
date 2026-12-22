# Hilbert's Kitchen

**Play live:** https://sanh2o.github.io/hilberts-kitchen/

An endless tiled wall of lit alcoves, each holding a food. Pick one, pick what happens to it, walk right to the next wall, and repeat until a cloche lifts on a finished 3D dish.

Every dish has a single exact **room number** (up to 300 digits) that deterministically rebuilds the recipe, name, and procedural 3D plate — no dish database and no image sprites.

## By the numbers (v1.2)

- **354 foods**, **63 techniques**, **22 dish forms**
- **5-pick dishes:** 16.8 nonillion (all), 14.0 nonillion (vegetarian with eggs), 9.56 nonillion (vegan)
- **Zero-dependency client-side WebGL app:** 14 files (~1.25 MB), offline-capable PWA over HTTPS

## Controls

- Drag, scroll, or arrow keys to move along the wall (rows = techniques, columns = foods)
- `Space` spins to a random alcove; `Enter` or click chooses it
- `Backspace` goes back; `1`–`4` + `←`/`→` adjusts dials; `P` opens Five Paths; `/` searches

## Rebuild from source

```bash
cd source
npm install
node build.mjs --site https://sanh2o.github.io/hilberts-kitchen/
```

Outputs `Hilberts_Kitchen.html` (single self-contained offline file) and `web/` (hosted site).

## Run tests

```bash
node tests/engine_test.mjs
node tests/models_test.mjs
```

See [00_Master_Index.md](00_Master_Index.md) and [docs/Game_Design_Document.md](docs/Game_Design_Document.md) for full design and verification notes.

## Disclaimer & License

Dishes are combinatorial creations, not tested recipes — always verify allergies, cooking temperatures, and food safety before cooking.

MIT License (see `LICENSE`).
