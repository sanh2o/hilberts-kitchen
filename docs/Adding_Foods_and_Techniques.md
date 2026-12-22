# Adding Foods and Techniques

**Before you start:** any change to these lists renumbers the rooms. Copy the folder if you have saved favourites.

## Add a food

Add one line to `source/data_pantry.js`:

```
Name | shelf | kinds | diet | group | shape | skin | flesh | taste | varieties
Tomato|u|XA|v|V|round r=.5 sy=.82 lobes=5 dep=.05 calyx=1 gloss=1|#d42a1e|#e85a44|3301400|Roma*.85,Green Zebra#8cac3c,Pusa Ruby
```

| Column | Values |
|---|---|
| shelf | n staples, f fruit, g green, e earthy, p pungent, u savoury, s sea, w warm spice, t toasted, b blossom and tart, d creamy, h hot |
| kinds | L liquid, F fat, A sour, S sweet, P powder, H herb, X solid, G grain or nut, W wrapper, B flour, K wood, C culture, N seasoning, J setting agent, Z spirit, O noodle, E bread, U whips up, D cheese, Q coating |
| diet | v plant, m dairy or honey, e egg, f seafood, a meat |
| group | V fruit or vegetable, L leaf, G grain or nut, M meat, fish or tofu-like, D cheese, Q liquid, P powder or spice, C paste, B bread, K wood |
| shape | Copy the shape from a similar food and change the numbers |
| taste | Seven digits 0 to 5: sweet, sour, salty, bitter, savoury, rich, hot |
| varieties | `Name`, `Name#colour`, `Name*size`. Start with `=` if the variety is a full name of its own |

## Add a technique

Add one line to `source/data_processes.js`:

```
id | element | icon | phrase | described as | kinds | from>to list | science note
simmer|water|pot|Simmer in|simmered|L|raw>soup cooked>soup|At 85 to 95 °C, tough collagen melts into gelatin.
```

- `kinds` says which foods can be the partner.
- `from>to` says what each dish form becomes. A single `*` keeps every servable form as it is.
- Icons are listed in `source/icons.js`.

## Rebuild and test

```
cd source
npm install
node build.mjs
cd ..
node tests/engine_test.mjs
```

`engine_test.mjs` also checks that no choice can lead to a dead end. `models_test.mjs` needs the `three` package where Node can find it, and `playthrough_test.mjs` needs `playwright-core` and Chrome.
