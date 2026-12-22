// The kitchen's techniques. A dish is always in one of these forms, and each
// technique says which forms it accepts and what they turn into.

// nouns: [name, model variant] for savoury plates and sweet plates.
export const FORMS = [
  { id: 'raw', name: 'Fresh plate', serve: 1, sav: [['salad', 0], ['slaw', 1], ['kachumber', 1], ['chopped salad', 0], ['tartare', 2]], swt: [['fruit salad', 0], ['macedonia', 1], ['fruit plate', 0], ['tartare', 2]] },
  { id: 'cooked', name: 'Cooked plate', serve: 1, sav: [['tray roast', 0], ['sauté', 1], ['bhaji', 1], ['warm salad', 0], ['hash', 1]], swt: [['warm fruit plate', 0], ['glazed plate', 1], ['roast fruit', 0]] },
  { id: 'soup', name: 'Soup', serve: 1, sav: [['soup', 0], ['broth', 1], ['bisque', 2], ['chowder', 0], ['shorba', 1], ['velouté', 2]], swt: [['sweet soup', 2], ['dessert soup', 0], ['nectar soup', 1]] },
  { id: 'stew', name: 'Stew', serve: 1, sav: [['stew', 0], ['curry', 1], ['ragoût', 0], ['rassa', 1], ['casserole', 0], ['tagine', 0]], swt: [['compote', 1], ['pot pudding', 0], ['warm conserve', 1]] },
  { id: 'puree', name: 'Purée', serve: 1, sav: [['purée', 0], ['dip', 0], ['chutney', 1], ['bharta', 1], ['mash', 0]], swt: [['coulis', 0], ['fruit butter', 1], ['curd', 0]] },
  { id: 'dough', name: 'Raw dough', serve: 0, sav: [['dough', 0]], swt: [['dough', 0]] },
  { id: 'baked', name: 'Bake', serve: 1, sav: [['pie', 0], ['tart', 1], ['loaf', 2], ['gratin', 3], ['buns', 4]], swt: [['cake', 5], ['tart', 1], ['crumble', 3], ['tea loaf', 2], ['pie', 0]] },
  { id: 'fried', name: 'Fried', serve: 1, sav: [['fritters', 0], ['pakora', 0], ['crisps', 1], ['croquettes', 2], ['tempura', 0]], swt: [['doughnuts', 3], ['beignets', 2], ['sweet fritters', 0]] },
  { id: 'frozen', name: 'Frozen', serve: 1, sav: [['savoury ice cream', 0], ['granita', 2], ['ice', 1]], swt: [['ice cream', 0], ['sorbet', 0], ['kulfi', 1], ['granita', 2], ['ice lolly', 1]] },
  { id: 'set', name: 'Set', serve: 1, sav: [['terrine', 1], ['savoury custard', 0], ['set mould', 0]], swt: [['panna cotta', 0], ['jelly', 0], ['flan', 0], ['set terrine', 1]] },
  { id: 'pickled', name: 'Preserve', serve: 1, sav: [['pickle', 0], ['achaar', 0], ['relish', 0], ['preserve', 0]], swt: [['conserve', 0], ['sweet pickle', 0], ['preserve', 0]] },
  { id: 'crumb', name: 'Crumb', serve: 1, sav: [['podi', 0], ['dukkah', 0], ['spice crumb', 0], ['seasoning', 0]], swt: [['praline crumb', 0], ['sweet dust', 0], ['crunch', 0]] },
  { id: 'parcel', name: 'Parcels', serve: 1, sav: [['dumplings', 0], ['momos', 0], ['rolls', 1], ['parcels', 2], ['dolmas', 1]], swt: [['modaks', 0], ['sweet parcels', 2], ['sweet rolls', 1]] },
  { id: 'candy', name: 'Confection', serve: 1, sav: [['brittle', 0], ['savoury fudge', 1], ['chikki', 0]], swt: [['brittle', 0], ['fudge', 1], ['chikki', 0], ['caramels', 1], ['barfi', 1]] },
  { id: 'foam', name: 'Mousse', serve: 1, sav: [['mousse', 0], ['espuma', 0], ['whip', 0]], swt: [['mousse', 0], ['fool', 0], ['syllabub', 0], ['cloud', 0]] },
  { id: 'drink', name: 'Drink', serve: 1, sav: [['tonic', 0], ['savoury cooler', 0], ['broth in a glass', 1], ['shrub', 0]], swt: [['cordial', 0], ['shake', 1], ['cooler', 0], ['sherbet', 0], ['latte', 1]] },
  { id: 'layered', name: 'Layers', serve: 1, sav: [['lasagne', 0], ['pavé', 0], ['layered bake', 0], ['club stack', 1]], swt: [['layer cake', 1], ['mille-feuille', 0], ['trifle slice', 0]] },
  { id: 'flat', name: 'Flatbread', serve: 1, sav: [['flatbread', 0], ['pizza', 0], ['tartine', 1], ['paratha', 0], ['open toast', 1]], swt: [['sweet flatbread', 0], ['sweet toast', 1], ['dessert pizza', 0]] },
  { id: 'skewer', name: 'Skewers', serve: 1, sav: [['skewers', 0], ['kebabs', 0], ['satay', 0], ['tikka', 0]], swt: [['fruit skewers', 0], ['sweet skewers', 0]] },
  { id: 'noodles', name: 'Noodles', serve: 1, sav: [['noodles', 0], ['pasta', 0], ['noodle bowl', 0], ['chow', 0]], swt: [['sweet noodles', 0], ['sweet vermicelli', 0]] },
  { id: 'pilaf', name: 'Grain bowl', serve: 1, sav: [['pilaf', 0], ['risotto', 0], ['khichdi', 0], ['pulao', 0], ['grain bowl', 0]], swt: [['sweet pilaf', 0], ['rice pudding', 0], ['porridge', 0]] },
  { id: 'patty', name: 'Kofta', serve: 1, sav: [['koftas', 0], ['cutlets', 1], ['vadas', 1], ['arancini', 0]], swt: [['ladoos', 0], ['truffles', 0], ['sweet cakes', 1]] },
];
const F = Object.fromEntries(FORMS.map((f, i) => [f.id, i]));
const SERVABLE = FORMS.filter(f => f.serve).map(f => f.id);

export const KINDS = {
  L: 'liquids', F: 'fats and oils', A: 'sour things', S: 'sweeteners', P: 'spices and powders', H: 'herbs and leaves',
  X: 'solid foods', G: 'grains, seeds and nuts', W: 'wrappers', B: 'flours and binders', K: 'woods and smokes', C: 'live cultures',
  N: 'salts and seasonings', J: 'setting agents', Z: 'spirits', O: 'noodles and pasta', E: 'breads', U: 'whipping liquids', D: 'cheeses', Q: 'coatings',
};

export const ELEMENTS = {
  hand:  { name: 'By hand',  light: '#fff3dc', ink: '#6b5a34' },
  fire:  { name: 'By fire',  light: '#ffb27a', ink: '#a63c12' },
  water: { name: 'By water', light: '#a9d8ea', ink: '#1c6480' },
  smoke: { name: 'By smoke', light: '#cfc6d8', ink: '#5a4a6e' },
  cold:  { name: 'By cold',  light: '#cfe6ff', ink: '#2f5f9c' },
  time:  { name: 'By time',  light: '#d5e3a4', ink: '#5a6e1c' },
};

// id | element | icon | phrase | described as | kinds | from>to list ("*" = every servable form stays as it is) | what is going on
const RAW = `
toss|hand|bowl|Toss with|tossed|XHGN|raw>raw cooked>cooked fried>raw noodles>noodles pickled>raw pilaf>pilaf|Tossing coats every piece in a thin film. Salt in the mix starts pulling water out by osmosis, so a dressed salad wilts within minutes.
marinate|hand|bowl|Marinate in|marinated|LAN|raw>raw skewer>skewer patty>patty|A marinade works mostly on the outer few millimetres. Salt travels deeper than acid or spice, which stay close to the surface.
massage|hand|bowl|Massage with|massaged|NAF|raw>raw|Rubbing leaves or roots with salt breaks cell walls. The bitterness softens and the volume drops by half.
pound|hand|mortar|Pound with|pounded|HPG|raw>puree cooked>puree fried>puree pickled>puree crumb>puree|Crushing bursts cells instead of slicing them, so more aroma oils escape. A pounded pesto smells stronger than a blended one.
blend|hand|blender|Blend with|blended|LXAFD|raw>puree cooked>puree soup>soup stew>puree pickled>puree pilaf>puree|Blades spinning thousands of times a minute shear cells into a smooth suspension and whip in a little air.
drinkup|hand|glass|Blitz into a drink with|blitzed|L|raw>drink puree>drink frozen>drink set>drink candy>drink|Your tongue stops feeling separate particles below about 0.03 mm. Blend that finely and a drink seems like one smooth liquid.
knead|hand|dough|Knead into dough with|kneaded|B|raw>dough puree>dough cooked>dough crumb>dough pilaf>dough|Water and motion link wheat proteins into gluten, a stretchy net that traps gas. Flours without gluten rely on starch instead.
stuff|hand|wrap|Stuff with|stuffed|XGDH|raw>parcel dough>parcel patty>parcel|A stuffing cooks in its own steam, so it stays moist while the outside browns.
wrap|hand|wrap|Wrap in|wrapped|W|raw>parcel cooked>parcel puree>parcel stew>parcel noodles>parcel pilaf>parcel patty>parcel crumb>parcel|A wrapper is a tiny oven. Steam stays inside, and leaves such as banana or vine lend their own scent.
layer|hand|layers|Layer with|layered|XDHWEG|raw>layered cooked>layered puree>layered flat>layered baked>layered stew>layered|Layers keep flavours separate until the bite, so the mouth meets contrast instead of an average.
shape|hand|ball|Bind and shape with|shaped|BPGE|puree>patty cooked>patty dough>patty crumb>patty pilaf>patty candy>patty|A binder glues the pieces: starch swells when heated, egg proteins knit into a mesh.
skewer|hand|skewer|Thread on skewers with|skewered|XD|raw>skewer cooked>skewer patty>skewer fried>skewer|Gaps between pieces let hot air reach every side. Packed tight, the middles steam instead of browning.
grind|hand|mortar|Grind dry with|ground|GPN|fried>crumb baked>crumb flat>crumb candy>crumb raw>crumb pickled>crumb|Smaller pieces mean more surface. Halving the grain size doubles the area that meets your tongue.
whip|hand|whisk|Whip with|whipped|U|puree>foam soup>foam set>foam drink>foam frozen>foam candy>foam|Whisking folds in air. Proteins or fat line each bubble and stop it from collapsing.
emulsify|hand|whisk|Emulsify with|emulsified|FQ|puree>puree soup>soup drink>foam stew>stew|Oil breaks into droplets a few thousandths of a millimetre wide. Lecithin or mustard keeps them from merging again.
fold|hand|fold|Fold in|folded|XGHSD|dough>dough foam>foam puree>puree frozen>frozen pilaf>pilaf|Folding turns the mix over gently. Stirring would burst the bubbles that hold it up.
crown|hand|crown|Crown with|crowned|XHGD|*|The last thing added is the first thing smelled. Garnish shapes flavour before the first bite.
dust|hand|dust|Dust with|dusted|P|*|Dry powder on the surface hits the tongue directly, so a pinch on top tastes stronger than a pinch stirred in.
drizzle|hand|drizzle|Drizzle with|drizzled|FSANQ|*|Fat carries aromas that water cannot dissolve and releases them slowly as you chew.
crust|hand|coat|Roll in|crusted|GPH|cooked>cooked patty>patty parcel>parcel frozen>frozen set>set candy>candy baked>baked skewer>skewer|A dry coat adds crunch. Texture contrast is one reason a food stays interesting past the third bite.
dip|hand|coat|Dip in|dipped|Q|raw>candy baked>baked candy>candy frozen>frozen patty>patty fried>fried skewer>skewer|A coating sets as it cools. Tempered chocolate snaps because its cocoa butter has packed into one tidy crystal form.
spread|hand|toastie|Pile onto|piled|E|puree>flat stew>flat cooked>flat set>flat raw>flat pickled>flat foam>flat|Bread is an edible plate. Its open crumb soaks up juice that a real plate would leave behind.
noodle|hand|noodles|Roll and cut into noodles with|hand-cut|BP|dough>noodles|Rolling lines up the gluten in sheets. That is why a noodle bites back.
tossnoodle|hand|noodles|Toss through|tossed|O|raw>noodles cooked>noodles stew>noodles puree>noodles fried>noodles pickled>noodles|Starchy cooking water thickens the sauce and helps it cling to every strand.
roast|fire|oven|Roast with|roasted|FHPX|raw>cooked cooked>cooked pickled>cooked patty>patty skewer>skewer parcel>parcel|Above about 140 °C, sugars and amino acids meet in the Maillard reaction and make hundreds of new aroma compounds.
grill|fire|grill|Grill over|grilled|K|raw>cooked cooked>cooked skewer>skewer patty>patty flat>flat parcel>parcel set>cooked|Dripping fat hits the coals and burns into smoke, which lands back on the food. That is most of the grilled taste.
stirfry|fire|wok|Stir-fry with|stir-fried|XNFH|raw>cooked cooked>cooked noodles>noodles pickled>cooked pilaf>pilaf|A very hot wok evaporates water faster than the food releases it, so things sear instead of stewing.
deepfry|fire|fryer|Deep-fry in|deep-fried|F|raw>fried cooked>fried patty>fried parcel>parcel dough>fried noodles>fried layered>layered set>fried|The bubbles are steam rushing out. While it flows, oil cannot get in. Greasy food means the oil was too cool.
sear|fire|pan|Pan-sear in|seared|F|raw>cooked patty>patty set>cooked layered>layered parcel>parcel pilaf>patty|A sear adds browned flavour. It does not seal in juice, which is an old kitchen myth.
bake|fire|oven|Bake with|baked|XDGH|dough>baked puree>baked stew>baked cooked>baked foam>baked raw>baked layered>layered noodles>baked pilaf>baked|Trapped gas expands, then proteins and starch set around it. The bubble walls become the crumb.
griddle|fire|pan|Cook flat on a griddle with|griddled|FP|dough>flat puree>flat pilaf>flat|A thin round on hot iron cooks in about a minute. Steam splits the layers and puffs it up.
caramelise|fire|caramel|Caramelise with|caramelised|S|raw>cooked cooked>cooked baked>baked puree>candy drink>candy|Table sugar breaks down around 160 to 170 °C into brown, bitter, buttery molecules. No protein is needed.
torch|fire|torch|Torch under a layer of|torched|SDF|set>set foam>foam layered>layered baked>baked cooked>cooked frozen>frozen|A flame hits the top at over 1,000 °C while the middle stays cool. That gives crack on cream.
flambe|fire|flame|Flambé with|flambéed|Z|cooked>cooked candy>candy baked>baked skewer>skewer frozen>frozen set>set flat>flat|Alcohol vapour burns with a blue flame. Some alcohol always stays in the dish.
toastdry|fire|pan|Dry-toast with|toasted|PG|crumb>crumb flat>flat baked>baked raw>cooked|Dry heat drives off water first, then builds nutty compounds called pyrazines.
tadka|fire|ladle|Finish with a tadka of|tempered|PH|soup>soup stew>stew puree>puree raw>raw cooked>cooked noodles>noodles pickled>pickled pilaf>pilaf set>set|Whole spices bloom in hot fat. Their aromas dissolve in oil, then spread through the dish when it lands with a crackle.
toffee|fire|caramel|Boil down to toffee with|boiled down|S|puree>candy drink>candy crumb>candy soup>candy|Boiling sugar is a thermometer of its own. At 150 °C only about 1% water is left, and it cools to a hard crack.
smoke|smoke|smoke|Smoke over|smoked|K|*|Smouldering wood breaks its lignin into guaiacol and syringol. Those two molecules are what smoky means.
coldsmoke|smoke|smoke|Cold-smoke with|cold-smoked|K|cooked>cooked soup>soup set>set drink>drink frozen>frozen foam>foam raw>raw|Below about 30 °C smoke scents the surface without cooking it.
reduce|water|reduce|Reduce with|reduced|LSA|soup>stew stew>stew drink>candy puree>puree|Simmering off water concentrates everything left behind. Half the volume means double the salt.
simmer|water|pot|Simmer in|simmered|L|raw>soup cooked>soup pickled>soup crumb>soup puree>soup parcel>soup noodles>soup patty>stew fried>stew stew>soup|At 85 to 95 °C, tough collagen melts into gelatin and starch grains swell. A hard boil would shred both.
braise|water|braise|Braise in|braised|LAZ|raw>stew cooked>stew skewer>stew patty>stew parcel>stew pickled>stew|Half under liquid, lid on, for hours. The top steams while the bottom stews.
steam|water|steam|Steam over|steamed|LH|raw>cooked dough>baked parcel>parcel layered>layered patty>patty puree>set noodles>noodles|Steam at 100 °C carries far more energy than boiling water. The extra is released as it condenses on the food.
poach|water|pot|Poach in|poached|L|raw>cooked patty>patty parcel>parcel foam>foam set>set|A gentle 70 to 80 °C sets proteins softly. A boil would squeeze the water out of them.
grain|water|grain|Cook together with|pot-cooked|G|raw>pilaf cooked>pilaf soup>pilaf stew>pilaf puree>pilaf pickled>pilaf|Starch grains drink up to several times their weight in water and gel between about 60 and 75 °C.
confit|water|confit|Cook slowly under|confit|F|raw>cooked pickled>cooked cooked>cooked|Fat holds a steady low heat and keeps air away. That was a way to preserve food before refrigerators.
infuse|water|cup|Steep in|steeped|L|raw>drink crumb>drink cooked>drink pickled>drink candy>drink|Hot liquid pulls out aroma quickly and tannin slowly. Steep too long and bitterness catches up.
deglaze|water|pan|Deglaze with|deglazed|ALZ|cooked>stew fried>stew skewer>cooked patty>stew|The brown film stuck to the pan is called fond. A splash of liquid dissolves it into instant sauce.
curdle|water|curdle|Curdle with|curdled|A|drink>set soup>set foam>set|Acid cancels the charge that keeps milk proteins apart. They clump into curds, and that is how paneer is made.
setgel|cold|mould|Set with|set|JB|puree>set soup>set drink>set foam>set stew>set|Agar gels near 35 to 40 °C and holds until about 85 °C. Gelatin melts below body heat, so it dissolves in the mouth.
freeze|cold|freeze|Freeze with|frozen|LSX|puree>frozen drink>frozen foam>frozen soup>frozen set>frozen raw>frozen|Slow freezing grows large ice crystals that feel gritty. Sugar lowers the freezing point and keeps it scoopable.
churn|cold|churn|Churn with|churned|ULD|puree>frozen drink>frozen foam>frozen frozen>frozen candy>frozen|Churning breaks ice crystals as they form and beats in air. Cheap ice cream can be half air.
chill|cold|freeze|Chill over ice with|chilled|LHA|soup>soup drink>drink set>set foam>foam raw>raw puree>puree|Cold dulls sweetness. Melted ice cream tastes sugary because the recipe was balanced for a frozen tongue.
snow|cold|snow|Shave into snow with|shaved|LS|frozen>frozen set>frozen|Shaved ice melts almost at once because so much surface touches the tongue.
freezedry|cold|snow|Freeze-dry with|freeze-dried|NPS|raw>crumb puree>crumb frozen>crumb foam>candy|In a vacuum, ice turns straight into vapour. The shape stays and the water leaves. Astronauts eat it.
ferment|time|jar|Ferment with|fermented|C|raw>pickled cooked>pickled puree>puree dough>dough drink>drink soup>soup pilaf>pickled crumb>puree|Microbes eat sugar and leave acid, gas and savoury flavour. The acid keeps harmful bacteria out.
pickle|time|jar|Pickle in|pickled|A|raw>pickled cooked>pickled fried>pickled patty>pickled set>pickled|A pH below 4.6 stops the bacteria that cause botulism. The crunch survives because the pectin does.
cure|time|cure|Cure in|cured|NS|raw>pickled set>set cooked>pickled|Salt and sugar pull out water until microbes have none to use. The flesh turns dense and glassy.
dry|time|sun|Dry into crisps with|dried|PNH|raw>fried puree>fried cooked>fried pickled>crumb noodles>fried pilaf>fried|Drying concentrates flavour and stops spoilage. Moulds need moisture to grow.
rest|time|clock|Age with|aged|HCPZ|baked>baked candy>candy pickled>pickled stew>stew drink>drink set>set|Time lets flavours diffuse and mellow. Many stews really do taste better on the second day.
oilkeep|time|jar|Preserve under|preserved|F|cooked>pickled raw>pickled pickled>pickled set>pickled patty>pickled|Oil keeps air out but not bacteria. Real kitchens add acid or keep it cold.
proof|time|dough|Prove with|proved|C|dough>dough|Yeast turns sugar into gas and alcohol. One gram holds roughly ten billion cells.
candyin|time|candy|Candy slowly in|candied|S|raw>candy cooked>candy pickled>candy|Sugar moves in as water moves out, day by day, until the fruit is a preserve you can slice.
`;

export const PROCESSES = RAW.trim().split('\n').map((line, id) => {
  const c = line.split('|');
  if (c.length !== 8) throw new Error('Technique line has ' + c.length + ' columns: ' + line);
  const [key, el, icon, phrase, past, kinds, map, note] = c;
  const to = new Array(FORMS.length).fill(-1);
  if (map.trim() === '*') for (const s of SERVABLE) to[F[s]] = F[s];
  else for (const m of map.trim().split(/\s+/)) {
    const [a, b] = m.split('>');
    if (!(a in F) || !(b in F)) throw new Error('Bad form in ' + key + ': ' + m);
    to[F[a]] = F[b];
  }
  return { id, key, el, icon, phrase, past, kinds, to, note };
});
export const FORM_ID = F;
export const PROC = Object.fromEntries(PROCESSES.map(p => [p.key, p.id]));
