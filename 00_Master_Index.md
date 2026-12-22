# HilbertsKitchen Folder: Master Index

| File / folder | What it is |
|---|---|
| `Hilberts_Kitchen.html` | **Play this.** One self-contained file (1.09 MB). Double-click to open in Chrome or Safari. Works offline. |
| `web/` | **Put this on your server.** The same game as a small website: 14 files, 1.25 MB. Installs like an app and works offline over HTTPS. |
| `00_Master_Index.md` | This file: index and summary. |
| `docs/Server_Setup.md` | How to put `web/` on a server, with tested Caddy and nginx settings. |
| `docs/Game_Design_Document.md` | How the game, the counting and the numbering work, with the design choices. |
| `docs/Adding_Foods_and_Techniques.md` | How to add a food or technique (one line of text each) and rebuild. |
| `docs/screenshots/` | 8 screenshots: front door to finished dish, the five-paths view, and phones upright and sideways. |
| `source/` | Readable source. Rebuild with `npm install`, then `node build.mjs`. |
| `tests/` | Four automated tests: the maths, the 3D models, a full playthrough, and the website used like a phone. |

### Source files

| File | Contents |
|---|---|
| `source/data_pantry.js` | 354 foods, one line each: varieties, colours, shape, taste, flavour shelf |
| `source/data_processes.js` | 63 techniques, 22 dish forms, food science notes |
| `source/engine.js` | Exact counting, room numbers, dish names, tasting notes, recipes |
| `source/mesh_kit.js` | Small 3D modelling kit: surfaces, tubes, leaves, colour mixing |
| `source/food_models.js` | A 3D model for every food in every cut and state |
| `source/dish_models.js` | The finished-dish builder: 46 kinds and styles of plate |
| `source/materials.js`, `wall.js`, `stage.js` | Surfaces and lighting, the endless wall, the marble counter and cloche |
| `source/strands.js`, `icons.js`, `audio.js` | Path threads, technique icons, live sound |
| `source/main.js`, `template.html`, `styles.css` | Screens, input, camera, layout |
| `source/device.js`, `mobile.css` | Phones and tablets: layouts, turning sideways, back button, carrying on after a break, sending a link |
| `source/sw.js`, `site.json`, `web_files/` | Offline copy, the website's name and colours, its icons and preview picture |
| `source/build.mjs` | Makes both the single file and `web/` |

---

## Summary: Hilbert's Kitchen (v1.2, 22 Dec 2026)

An endless tiled wall of lit alcoves, each holding a food. Pick one, pick what happens to it, walk right to the next wall, and repeat until a cloche lifts on a finished 3D dish.

### The numbers

| | Vegetarian with eggs | Vegan | Everything |
|---|---|---|---|
| Starting ingredients (food × variety × state × cut × place) | 5,590,656 | 5,239,296 | 5,943,168 |
| Dishes with 5 picks | 14.0 nonillion (10^30) | 9.56 nonillion | 16.8 nonillion |

### How storage was solved

| Problem | Answer |
|---|---|
| Too many dishes to store | No dish is stored. Every dish has one **room number**, and the number alone rebuilds the recipe, name and 3D plate. |
| Too many pictures | There are no picture files. Food and dishes are modelled by code when you look at them. |
| Saved favourites | The cookbook saves only room numbers, roughly 35 bytes per 5-pick dish. |

### Controls

| Input | Action |
|---|---|
| Drag, scroll or arrow keys | Move along the wall. Rows are techniques, columns are foods |
| Space | Spin to a random alcove |
| Enter, or click the lit alcove | Choose it and walk right |
| Backspace, or a past pick in the bottom rail | Go back |
| Arrows on the ticket's four dials | Change variety, state, cut or amount, and place. Hold an arrow to run through the list, or swipe the word |
| 1 to 4, then ← → | The same dials from the keyboard. ↑ ↓ moves between dials, Esc returns to the wall |
| P, or "See 5 paths" | Five whole pathways, from here to the plate |
| / | Search for a food or technique |
| Drag on a finished dish | Turn the plate |

### On phones and tablets

| Feature | What it does |
|---|---|
| Upright | Wall on top, ticket under your thumb |
| Sideways | Wall on the left, ticket on the right. You can turn the phone in the middle of a game |
| Carry on | Close the page part-way and the front door offers to pick up where you were |
| Back button | Closes a window first, then goes to the front door |
| Notches and home bar | Buttons stay clear of them |
| Slower phones | Smaller shadows and fewer kept pictures. Resolution drops if frames run slow |

### The five-paths view

| Part | What it does |
|---|---|
| Each row | One whole pathway: every technique and food still to come, then the finished plate |
| Through the lit alcove / Through any alcove | Paths that use the food you are looking at, or paths that could start with anything on this wall |
| ← → arrows | Five more paths. Earlier sets are kept, so you can go back |
| Walk it | Lights that path's alcove on each wall. Press Choose to follow it, or pick something else to leave it |
| Serve it now | Jumps to the plate. "Back to the wall" returns you to where you were |

### Rules worth knowing

| Rule | Detail |
|---|---|
| Choices shrink | Each food sits on one of 12 flavour shelves. Clashing shelves close as you pick. |
| Never zero | The staples shelf clashes with nothing, so every kitchen state has a way on. All 528 states were checked. |
| Never finished | "Keep cooking" adds one more pick to a served dish. |
| Truly endless | Room 1, room 2, room 3 and so on each give a different dish. This copy accepts numbers up to 300 digits. |

### Tests run

| Check | Result |
|---|---|
| Room → dish → room, up to 300 digits | 921 of 921 match |
| Dish → room → dish | 400 of 400 match |
| Exact count against brute force | 6 of 6 match |
| Dishes left shrink at every pick | 1,500 of 1,500 games |
| Choices on the wall also shrink | About 91% of steps. Some techniques open more options, for example from a stew. |
| Every food in every cut and every state (6,794 models) | No errors |
| 1,500 random dishes | No errors |
| Scripted playthrough: search, dials (tap, hold, swipe, keys), mouse, back, serve, keep cooking, five paths, rooms, cookbook | All 23 steps pass |
| Walking a suggested path pick by pick | Ends at exactly the dish shown |
| Website copy used like a phone, in Chrome: loading from a sub-folder, touch, sideways, back button, carry on, links, offline, install | All 16 steps pass |
| The same in Safari's engine (WebKit), without offline and install | All 13 steps pass |
| Screens from 320 × 568 to 1440 × 900, upright and sideways | Looked at one by one |
| Caddy 2.10.2 and nginx 1.24.0 with the settings in `docs/Server_Setup.md` | It loads and plays over HTTPS |
| Clean install and rebuild from `source/` | Identical files |
| A real phone, your own server, and frame rate on real hardware | **Not tested.** Testing ran without a graphics card, on phone-sized screens in desktop browsers. |

### Good to know

- Adding or removing foods or techniques renumbers the rooms, so old room numbers would show different dishes. Copy the folder first if you have favourites.
- Dishes are combinations, not tested recipes. Check allergies, cooking temperatures and preserving rules before making one.

### Version log

| Version | Date | Notes |
|---|---|---|
| 1.2 | 22 Dec 2026 | New `web/` folder for a server. Reworked phone layouts, upright and sideways. Carry on, back button, links, offline play. Room numbers are unchanged. |
| 1.1 | 22 Dec 2026 | Arrow dials replace the dropdowns. New five-paths view. "Back to the wall" after jumping to a dish. Room numbers are unchanged, so saved dishes still open. |
| 1.0 | 22 Dec 2026 | First release |
