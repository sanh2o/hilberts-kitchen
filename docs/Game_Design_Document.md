# Hilbert's Kitchen: Game Design Document

## Idea

Someone has endless time and an endless kitchen. Every choice opens a huge number of dishes and closes others. The game makes that visible, and shows that a huge set does not need storing if you can number it.

## One round

| Step | What the player sees | What happens underneath |
|---|---|---|
| 1. Pick a food | A wall of alcoves. Rows are flavour shelves. | The food sets the starting form (solid, drink, purée, crumb and so on). |
| 2. Pick a technique with a partner food | Rows are techniques (m), columns are foods (n). | The technique changes the form. The partner may close flavour shelves. |
| 3. Repeat | The wall changes glaze colour as you walk right. | Dishes left = the exact number of ways to finish. |
| 4. Serve | The cloche lifts. The alcoves behind show your ingredients. | The path becomes a room number. |

"Where this can lead" draws up to four real sample dishes from the lit alcove, so a path has a picture before you take it.

## Five whole paths

"Where this can lead" shows finished plates. The five-paths view shows the road to them, from left to right.

| Choice | Reason |
|---|---|
| Five at a time | Enough to compare, few enough to read. Arrows bring more, without end. |
| Each set differs | A different kind of dish and a different next technique per row, where possible |
| Walk it | A suggestion can be followed one pick at a time, and left at any point |
| Phone layout | The same five rows, stacked, with the thread running down the left edge. Sideways, the rows look as they do on a laptop |

## The dials

Each food has four settings: variety, state, cut or amount, and place. Arrow buttons are 42 to 46 pixels wide and 50 to 54 tall, sized for thumbs. The small line shows where you are in the list, such as "2 of 11". A dial with only one setting left loses its arrows.

## Counting

A state is (step, form, open shelves). The number of ways to finish from a state is:

> ways(state, r) = sum over techniques and partner shelves of (partner forms) × ways(next state, r − 1)

Only a few hundred states exist, so the exact count takes milliseconds with whole-number arithmetic. Nothing is estimated.

## Numbering

Small example: 2 foods × 2 techniques × 3 partners = 12 dishes, numbered 1 to 12. Room 8 is worked out, not looked up: rooms 7 to 12 start with the second food, rooms 7 to 9 use the first technique, and the second of those has the second partner.

The full kitchen uses the same method:

1. Dishes with one technique come first, then two, then three, without end.
2. Within a length, whole blocks of rooms are skipped using the counts above.
3. What is left over gives the variety, state, cut and place.

Every counting number is one dish and every dish is one counting number. That is the pairing in Hilbert's hotel. Numbering always uses the "Everything" pantry, so a room means the same dish in every diet mode.

## What narrows the choices

| Rule | Effect |
|---|---|
| Form | A soup cannot be skewered. Raw dough cannot be served. |
| 12 flavour shelves, 11 clashing pairs | Fruit closes sea and pungent. Chilli closes blossom and tart. |
| Places of origin | 36 for the first pick, then 3, then 2, then 1 |

The clashes are game rules, not culinary law.

## Look

| Element | Choice | Reason |
|---|---|---|
| Setting | Grand hotel kitchen, 1920s | Hilbert used the hotel in his lectures of the 1920s |
| Wall | Handmade glazed tile, brass arches, marble sills | Food colours stand out in pale lit alcoves |
| Alcove light | Six colours: hand, fire, water, smoke, cold, time | Shows the kind of technique before you read it |
| Type | Federo for titles, Jost for text and numbers | German lettering styles of 1909 and the 1920s, with clear digits |
| Threads | A bundle that thins from left to right | The shrinking choice, drawn |

## Sound

All live, no audio files: a tick per alcove, bells for choices, quiet background music, and a short tune for each dish made from its own path.

## Limits

- Dish names are assembled by rule, so some are odd.
- Tasting notes add up the tastes of the parts. They are a guide, not a measurement.
- Rooms go up to 60 techniques, which covers any 300-digit number.
