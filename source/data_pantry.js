// The pantry. One line per food:
// Name | family | kinds | diet | group | shape | skin | flesh | taste | varieties
//
// family : flavour shelf (see FAMILIES)
// kinds  : what a food can do in a process (see KINDS)
// diet   : v plant, m dairy or honey, e egg, f fish or seafood, a meat
// group  : which conditions and cuts apply (see GROUPS)
// taste  : seven digits 0-5 = sweet sour salty bitter umami rich hot
// variety: Name, Name#colour, Name*scale. "=Name" replaces the food's own name.

export const FAMILIES = [
  { id: 'n', name: 'Staples',        hint: 'water, salt, flour, oil, sugar', color: '#d9d3c0' },
  { id: 'f', name: 'Fruit',          hint: 'orchard, tropical and berry',    color: '#e2476a' },
  { id: 'g', name: 'Green',          hint: 'leaves, herbs, pods',            color: '#5fa83c' },
  { id: 'e', name: 'Earthy',         hint: 'roots, mushrooms, pulses',       color: '#a4703c' },
  { id: 'p', name: 'Pungent',        hint: 'onion, garlic, mustard',         color: '#b9a3cf' },
  { id: 'u', name: 'Savoury',        hint: 'tomato, soy, slow-cooked depth', color: '#b8402c' },
  { id: 's', name: 'Sea',            hint: 'seaweed, fish, shellfish',       color: '#3a8fa8' },
  { id: 'w', name: 'Warm spice',     hint: 'cinnamon, cumin, cardamom',      color: '#c9772a' },
  { id: 't', name: 'Toasted',        hint: 'nuts, seeds, cocoa, coffee',     color: '#7a4a2a' },
  { id: 'b', name: 'Blossom & tart', hint: 'citrus, flowers, vinegar',       color: '#efc22e' },
  { id: 'd', name: 'Creamy',         hint: 'milk, butter, cheese',           color: '#efe3b4' },
  { id: 'h', name: 'Hot',            hint: 'chilli and pepper',              color: '#d8261c' },
];

// Pairs of shelves that close each other. Everything else gets along.
export const CLASHES = [
  ['f', 's'], ['f', 'p'], ['g', 't'], ['e', 'b'], ['p', 'b'],
  ['u', 'b'], ['s', 't'], ['s', 'd'], ['s', 'w'], ['h', 'b'], ['p', 't'],
];

export const GROUPS = {
  V: { cond: ['fresh', 'sun-dried', 'smoked', 'pickled', 'fermented', 'frozen', 'charred', 'candied', 'salt-cured', 'blanched', 'honey-soaked', 'slow-aged'],
       cut:  ['whole', 'halved', 'sliced', 'diced', 'julienned', 'minced', 'grated', 'puréed', 'in ribbons', 'in wedges', 'crushed', 'powdered'] },
  L: { cond: ['fresh', 'sun-dried', 'smoked', 'pickled', 'fermented', 'frozen', 'charred', 'candied', 'blanched', 'salted'],
       cut:  ['whole', 'torn', 'shredded', 'minced', 'bruised', 'as stems', 'puréed', 'powdered'] },
  G: { cond: ['raw', 'toasted', 'soaked', 'sprouted', 'smoked', 'salted', 'candied', 'fermented', 'frozen', 'sun-dried'],
       cut:  ['whole', 'cracked', 'halved', 'slivered', 'flaked', 'ground', 'as a paste', 'powdered'] },
  M: { cond: ['fresh', 'smoked', 'salt-cured', 'dry-aged', 'brined', 'marinated', 'charred', 'frozen', 'air-dried', 'spice-rubbed'],
       cut:  ['whole', 'halved', 'sliced', 'diced', 'minced', 'in strips', 'shredded', 'in cubes'] },
  D: { cond: ['fresh', 'smoked', 'aged', 'brined', 'charred', 'frozen', 'marinated', 'herb-rubbed'],
       cut:  ['in a block', 'sliced', 'in cubes', 'grated', 'crumbled', 'whipped', 'shaved', 'melted'] },
  Q: { cond: ['plain', 'chilled', 'reduced', 'smoked', 'spiced', 'herb-infused', 'fermented', 'frozen', 'salted', 'sweetened'],
       cut:  ['by the drop', 'a splash', 'a spoonful', 'a ladleful', 'a cupful', 'a jugful', 'a potful', 'a mist'] },
  P: { cond: ['plain', 'toasted', 'smoked', 'aged', 'stone-ground', 'sifted', 'salted', 'sweetened'],
       cut:  ['a pinch', 'a spoonful', 'a handful', 'a cupful', 'a drift', 'a crust', 'a ring', 'a cloud'] },
  B: { cond: ['fresh', 'toasted', 'day-old', 'smoked', 'buttered', 'charred', 'frozen', 'seeded'],
       cut:  ['whole', 'halved', 'sliced', 'in cubes', 'in strips', 'crumbled', 'torn', 'rolled'] },
  C: { cond: ['fresh', 'smoked', 'aged', 'chilled', 'salted', 'herb-infused', 'spiced', 'sweetened'],
       cut:  ['a spoonful', 'a dollop', 'a swirl', 'a smear', 'a potful', 'a jarful', 'a thin layer', 'whipped'] },
  K: { cond: ['dry', 'damp', 'seasoned', 'aged', 'salted', 'spiced'],
       cut:  ['in chips', 'in chunks', 'in shavings', 'as sawdust', 'as logs', 'as embers'] },
};

// Every first ingredient comes from one of 36 places. Later steps open fewer of them.
export const PLACES = ["a volcanic island", "a river delta", "the high mountains", "the sea coast", "monsoon country", "a desert oasis", "the forest edge", "the lake country", "the northern plains", "an old city market", "a rooftop garden", "a valley orchard", "a hill station", "a monastery garden", "a floating market", "a lighthouse rock", "a prairie farm", "a canal-side plot", "a night market", "a cloud forest", "a terraced hillside", "a fishing village", "a railway-town bazaar", "an island spice garden", "a glacier valley", "a mangrove shore", "a caravan stop", "a windmill field", "a backwater village", "a walled kitchen garden", "a black-soil farm", "a red-soil farm", "a mountain pass", "a sheltered cove", "a village courtyard", "a greenhouse in winter"];

const RAW = `
Apple|f|X|v|V|round r=.5 sy=.92 dimT=.34 dimB=.14 lobes=5 dep=.012 stem=1 streak=1|#c2263a|#f3e7bd|4200000|Honeycrisp,Granny Smith#8fb63c,Fuji#cf4a4a,Gala#d8623f,Pink Lady#d9566a,Braeburn#b03a34,McIntosh#a51f30,Golden Delicious#dcc24c,Ambri#c94b40,=Cox's Orange Pippin#cf7a35
Pear|f|X|v|V|pear stem=1|#b8c04a|#f4efcf|4100000|Bartlett,Bosc#9b6c36,Anjou#9db44a,Comice#c5b457,Nashi#cfae5a,Forelle#c9763f,Conference#97963f
Mango|f|XA|v|V|round r=.46 sy=1.18 sx=.82 tilt=.5 skew=.2 blush=1|#f0a01e|#f7a823|5200010|Alphonso,Kesar#ee8d22,Langra#9fb24c,Dasheri#d9b13a,Ataulfo#f2c02c,Kent#b7573a,Totapuri#e8b53a,Himsagar#dfae3f,Chaunsa#e6bb48,Tommy Atkins#b9423a
Banana|f|X|v|V|long len=1.35 r=.15 bend=.9 facets=5 tips=1 n=3|#f0cd3a|#f6eac0|4100000|Cavendish,Elaichi*.7,Nendran*1.15#d9b740,Red Dacca#a3443c,Lady Finger*.75,Blue Java#9fb8a4,Gros Michel
Strawberry|f|X|v|V|berry seeds=1 calyx=1 n=5|#d81f2e|#f0a0a0|4200000|Albion,Chandler,Mara des Bois#b81a30,Gariguette#e23b30,Seascape,Mahabaleshwar#d42a34,White Pineberry#f0dcd0
Blueberry|f|X|v|V|pile el=sphere s=.13 n=34 crown=1|#3b4a86|#8c86b0|3200000|Duke,Bluecrop,Patriot,Wild lowbush*.7,Legacy,Pink Lemonade#d47d9a
Raspberry|f|X|v|V|drupe n=9|#cf2850|#e2607c|3300000|Heritage,Autumn Bliss,Golden#e4a93c,Tulameen,Black#3a1e36,Glen Ample
Blackberry|f|X|v|V|drupe n=9|#2b1a35|#6a2c58|3310000|Marion,Triple Crown,Chester,Loch Ness,Himalayan
Cherry|f|X|v|V|cherry n=7|#9c1226|#b8304a|4200000|Bing#5e0f1e,Rainier#e9a552,Montmorency#d8242c,Morello#6a0f22,Lapins,Sweetheart
Grape|f|XA|v|V|cluster r=.16 n=26|#7d3a6e|#c4cf9a|4200000|Thompson#a9c05a,Concord#2f2349,Kyoho#3b1d3c,Shine Muscat#b5cc62,Flame#b04050,Sonaka#c0c470,Moon Drops#1f1a38,Black Corinth*.6#2e2038
Peach|f|X|v|V|round r=.48 sy=.95 dimT=.18 crease=1 blush=1 fuzz=1|#f0a35a|#f7cf80|4200000|Redhaven#e07a45,Donut*1#efb070,Elberta,White Lady#f0c4a0,Georgia Belle#eab98a,Indian Blood#a8404a
Plum|f|X|v|V|round r=.42 sy=1.05 dimT=.1 crease=1 bloom=1 n=3|#5b2350|#d99a4a|3300000|Santa Rosa#8a2438,Damson*.7#32264e,Mirabelle*.6#e2b434,Greengage#9caa48,Satsuma#7a2030,Victoria#b05070
Apricot|f|X|v|V|round r=.36 sy=.98 dimT=.1 crease=1 blush=1 fuzz=1 n=3|#f2a53c|#f4b050|4200000|Blenheim,Hunza*.8,Moorpark,Tilton,Bergeron#ee8a3a
Fig|f|X|v|V|fig n=3|#3f2640|#b8405a|5000000|Black Mission,Brown Turkey#6a3f38,Kadota#a8b058,Calimyrna#b8b868,Poona#7a4a5a,Adriatic#8fa850
Date|f|XS|v|V|pile el=bean s=.24 n=12 gloss=1|#6a3418|#a86a34|5000010|Medjool*1.15,Deglet Noor#a8622c,Barhi#c98a3a,Zahidi#b87a3a,Ajwa*.85#2e1a14,Sukkari#c08a48
Pomegranate|f|XA|v|V|round r=.5 sy=.96 lobes=6 dep=.03 crownT=1 arils=1|#b82a34|#c01838|3310000|Wonderful,Bhagwa#d0303a,Ganesh#d8806a,Angel Red,Parfianka#c23a40,Kandahar
Pineapple|f|XA|v|V|scales r=.38 h=1 rows=9 crownL=1|#c98a2a|#f6d54a|4300000|Queen,=MD-2 pineapple,Smooth Cayenne#b87a34,Sugarloaf#8f9a4a,Red Spanish#b8603a,Vazhakulam
Papaya|f|X|v|V|pear long=1|#e89a30|#f07a38|4000000|Solo,Red Lady#8fae4a,Maradol#dc8a30,Tainung#a0b04a,Coorg Honeydew
Guava|f|X|v|V|round r=.44 sy=1.05 bump=.02 crownT=.5 n=2|#a8c24a|#f28a90|3200000|Allahabad Safeda#c8d070,Lalit#d0c458,Thai white,Ruby Supreme,Strawberry*.7#b8303a
Lychee|f|X|v|V|round r=.25 bump=.05 n=6|#c83a4a|#f4f0ea|4100000|Shahi,Bombai,Mauritius,Brewster,No Mai Tsze
Jackfruit|f|X|v|V|round r=.55 sy=1.3 bump=.05 spikes=1|#a8a040|#f0c040|4000000|Black Gold,Mai 1,Singapore,Kapa,Varikka,Golden Nugget#c8b040
Kiwi|f|XA|v|V|round r=.32 sy=1.15 fuzz=1 n=3|#7a5a30|#8fbe3c|3300000|Hayward,Golden#b8923a,Hardy*.55#7a9a3c,Bruno,Red-hearted
Muskmelon|f|X|v|V|round r=.55 net=1 lobes=9 dep=.03|#c8b078|#f2a860|4000000|Cantaloupe,Charentais#b8c49a,Galia#c8b858,Hami#d8b850,Honeydew#d8e0b0,Kajari#d0703a,Piel de Sapo#5a7a3a
Watermelon|f|XL|v|V|round r=.6 sy=1.08 stripes=1|#2f6a34|#e8404a|4000000|Crimson Sweet,Sugar Baby#1f4a2a,Yellow Doll,Densuke#1a2a1c,Charleston Gray#8fb08a,Moon and Stars
Dragon fruit|f|X|v|V|scales r=.42 h=.95 rows=5 loose=1|#d8307a|#f4eef0|2100000|White-fleshed,Red-fleshed#c82868,Yellow#e8c040,Physical Graffiti#c03080
Passion fruit|f|XA|v|V|round r=.36 bump=.012 n=3|#5a2a4a|#e8b030|3400000|Purple,Yellow#e0b040,Panama Red#a83a40,Sweet Granadilla#e89a40
Persimmon|f|X|v|V|round r=.46 sy=.8 lobes=4 dep=.04 calyx=2|#e8702a|#ee8a30|5000000|Fuyu,Hachiya#d8501f,Sharon,Triumph,Hyakume#d89040
Chikoo|f|X|v|V|round r=.36 fuzz=1 stem=.4 n=3|#8a5a34|#c08a58|5000000|Kalipatti,Cricket Ball*1.2,Dhola Diwani,Baramasi
Custard apple|f|X|v|V|scales r=.45 h=.75 rows=6 soft=1|#9ab060|#f4efdc|5000000|Balanagar,Arka Sahan,Cherimoya,Red Sitaphal#a85a68,Atemoya
Jamun|f|XA|v|V|pile el=bean s=.2 n=14 gloss=1|#2a1838|#8a4a80|2310000|Ram,Konkan Bahadoli,White#d8d8c8,Paras
Mulberry|f|X|v|V|drupe n=9 long=1|#3a1430|#8a3060|4100000|Black,White#e8e0c8,Red#a02a40,Pakistan*1.3,Shahtoot
Cranberry|f|XA|v|V|pile el=sphere s=.13 n=32 gloss=1|#b8182c|#f0c0c0|1410000|Stevens,Early Black#6a1024,Howes,Ben Lear,Pilgrim
Blackcurrant|f|XA|v|V|pile el=sphere s=.11 n=40 gloss=1|#1c1424|#5a2050|2420000|Ben Connan,Titania,Ben Sarek,Consort
Saskatoon berry|f|X|v|V|pile el=sphere s=.12 n=36 crown=1|#4a2a5a|#8a5a80|3110000|Smoky,Thiessen*1.2,Northline,Honeywood,JB30
Raisin|f|XS|v|V|pile el=bean s=.14 n=30 wrinkle=1|#4a2820|#6a3a2a|5000010|Black Manukka#241618,Sultana#c08a3a,Zante currant*.6#2a1820,Golden#d8a040,Munakka*1.3
Star fruit|f|XA|v|V|star5|#d8c838|#f0e070|2300000|Arkin,Fwang Tung,Kary,Golden Star,Maha
Quince|f|X|v|V|pear fuzz=1|#e0c038|#f4e0a0|2310000|Smyrna,Champion,Pineapple,Vranja,Aromatnaya
Rhubarb|f|XA|v|V|stalks n=6 r=.08 len=1.2|#c83a50|#e8a0a0|0510000|Victoria,Timperley Early,Crimson Red#b02038,Glaskins Perpetual#a8b060
Mandarin|b|XA|v|V|round r=.4 sy=.85 dimT=.1 pores=1 n=2 leafT=1|#f0851e|#f59a2c|4300000|Nagpur,Satsuma,Clementine,Tangerine#e8661a,Dekopon,Coorg,Page
Orange|b|XAL|v|V|round r=.48 pores=1 dimT=.06|#f28a1c|#f7a030|4300000|Valencia,Navel,Blood#d8481f,Cara Cara#ee7a34,Seville#e87818,Jaffa,Hamlin
Lemon|b|XA|v|V|round r=.36 sy=1.25 pores=1 nip=1 n=2|#f2d432|#f6e78a|1510000|Eureka,Lisbon,Meyer#f0b82c,Assam*1.2,Femminello,Ponderosa*1.4,Pink Variegated
Lime|b|XA|v|V|round r=.32 sy=1.05 pores=1 nip=.5 n=3|#5f9c34|#c4dc82|0510000|Persian,Key*.75#a0b44a,Kagzi*.8#c8c850,Makrut#3f7a34,Finger*.7,Sweet Mosambi#b8c04a
Grapefruit|b|XA|v|V|round r=.55 sy=.94 pores=1|#f0a84a|#ee7a60|2320000|Ruby Red#ee8a50,Oro Blanco#e0d070,Marsh#f0d060,Rio Star,Flame
Yuzu|b|XA|v|V|round r=.38 sy=.88 bump=.02 pores=1 n=2|#eac23a|#f0dc80|1520000|Hana,Yamane,Kito,Tadanishiki
Pomelo|b|XA|v|V|round r=.6 sy=1.08 pores=1 tip=.1|#c8cc58|#f4c8b8|3210000|Chandler,Honey,Nakhon Chaisi,Hirado Buntan,Devanahalli
Kumquat|b|XA|v|V|pile el=bean s=.2 n=13 gloss=1|#f0921e|#f6b850|3400000|Nagami,Meiwa,Marumi,Fukushu
Tamarind|b|XA|v|V|pod n=4 knob=1|#7a4a28|#5a2c18|2510000|Urigam,Manila#b8605a,Sweet Thai,PKM-1
Kokum|b|XA|v|V|round r=.3 sy=.9 n=5|#6a1430|#a02848|1510000|Konkan Amruta,Konkan Hatis,Ratnagiri,Goan sun-cured#2a1018
Amla|b|XA|v|V|round r=.32 lobes=6 dep=.04 n=4 trans=1|#b0c458|#d8e098|0530000|Banarasi,Chakaiya,Krishna,Kanchan,NA-7
Raw mango|b|XA|v|V|round r=.44 sy=1.15 sx=.82 tilt=.5 skew=.2|#5a9a3c|#e4e8b0|1510000|Totapuri,Rajapuri*1.2,Ramkela,Neelam,Mankurad
Hibiscus|b|HA|v|L|flower pet=5 big=1 pist=1|#c81e3c|#a01830|1510000|Roselle,Hawaiian yellow#f0c030,Kerala red,Sudan#7a1028
Rose petal|b|H|v|L|flower pet=22 cup=1|#d8486e|#e88aa0|2110000|Damask,Gulab Kaneer#c82a50,Rugosa#c03a7a,Apothecary#b02848,Kashmiri#e8a0b0
Lavender|b|H|v|L|sprig sp=1|#8a72b8|#a894cc|1020000|Hidcote#5a4a9a,Munstead,Provence,Grosso,Kashmiri
Elderflower|b|H|v|L|umbel|#f2efd8|#f2efd8|2110000|Haschberg,Wild hedgerow,Black Lace#e8b8c0,Sampo
Jasmine|b|H|v|L|flower pet=6 n=7 small=1|#f6f4ea|#f6f4ea|1010000|Arabian,Madurai Malli,Royal,Star
Marigold|b|H|v|L|flower pet=34 cup=1 ruf=1|#f0941c|#f0941c|0120000|French#d8581c,African,Signet#f0b82c,Calendula
Chamomile|b|H|v|L|flower pet=14 n=6 daisy=1|#f4f2e8|#e8b820|2010000|German,Roman,Zloty Lan,Bodegold
Lime leaf|b|H|v|L|leaf n=7 l=.6 w=.24 stiff=1|#2f7038|#5a9a50|0220000|Makrut,Thai double,Gondhoraj,Indonesian
Orange blossom water|b|L|v|Q|bottle|#f4e6c8|#f4e6c8|1120000|Moroccan,Lebanese,Sicilian,Tunisian
Rose water|b|L|v|Q|bottle|#f4c8d0|#f4c8d0|1110000|Kannauj,Taif,Kashan,Bulgarian,Pushkar
Cider vinegar|b|A|v|Q|bottle|#d8923a|#d8923a|1510000|Raw apple,Oak-aged,Kentish,Himachali
Rice vinegar|b|A|v|Q|bottle|#ecdfa8|#ecdfa8|1410000|Japanese,Black Chinkiang#2a1814,Red Zhejiang#b04a2c,Seasoned
Balsamic vinegar|b|AS|v|Q|bottle|#2e1512|#2e1512|3410010|Modena,Reggio Emilia,White#e8d090,Fig-aged
Wine vinegar|b|A|v|Q|bottle|#a02838|#a02838|0510000|Red Bordeaux,Champagne#ecdca0,Sherry#a8683a,Malbec
White wine|b|LAZ|v|Q|wine|#e8d88a|#e8d88a|1410000|Riesling,Sauvignon Blanc,Chardonnay#e4c870,Chenin Blanc,Gewürztraminer
Kombucha|b|LA|v|Q|jar|#d0883c|#d0883c|2410000|Green tea#c8b850,Hibiscus#c03048,Ginger,Black tea#a8582c
Dried mango powder|b|PA|v|P|powder|#c8a468|#c8a468|1510000|=Amchur,Banarasi amchur,Coarse amchur,Dark amchur#a87c48
Sumac|b|PA|v|P|powder|#8a2434|#8a2434|0510000|Sicilian,Gaziantep,Staghorn,Aleppo
Cucumber|g|X|v|V|long len=1.35 r=.17 n=2 ribs=1|#3f7a34|#d8e8b0|1000000|Persian*.8,English,Kirby*.8,Armenian#a8c070,Lemon#e8d050,Khira,Pune Khira
Zucchini|g|X|v|V|long len=1.25 r=.17 n=2 cap=1|#3a6a2e|#eef0c8|1000000|Black Beauty,Costata Romanesco,Golden#e8bc30,Eight Ball,Tatume#8aa858
Spinach|g|HX|v|L|leaf n=11 l=.75 w=.34 stem=1|#2f7a30|#4a9a40|0102100|Bloomsdale,Savoy,Baby*.7,Malabar,New Zealand,All Green
Lettuce|g|HXW|v|L|head ruf=1 open=1|#7ab83c|#c8e08a|1001000|Romaine,Butterhead#a4cc60,Iceberg#b8d88a,Lollo Rosso#8a3040,Oak Leaf#8a9a3c,Little Gem*.8
Kale|g|HX|v|L|leaf n=9 l=.9 w=.36 ruf=1 stem=1|#2e6240|#4f8a58|0002100|Lacinato#244a3a,Curly,Red Russian#6a5a6a,Siberian,Redbor#5a2a4a
Green pea|g|XG|v|G|pile el=sphere s=.12 n=38|#74b83a|#8cc850|3000100|Lincoln,Wando,Petit pois*.7,Arkel,Green Arrow,Matar
Green bean|g|X|v|V|sticks n=14 len=1.1 r=.05 bend=.3|#4f9a34|#8cc060|1001000|Haricot vert*.8,Blue Lake,Romano*1.3,Yellow Wax#e8d058,Dragon Tongue#d8c890,Farasbi
Okra|g|X|v|V|long len=.85 r=.1 n=5 ribs=5 taperT=1 cap=1|#5a9a3c|#a8c878|1000000|Clemson Spineless,Burgundy#7a2438,Pusa Sawani,Cow Horn*1.3,Bhindi
Asparagus|g|X|v|V|stalks n=9 r=.05 len=1.3 tipS=1|#6aa03c|#a8c878|1001200|Mary Washington,Purple Passion#6a3a5a,White Argenteuil#f0ead0,Jersey Knight
Celery|g|X|v|V|stalks n=6 r=.09 len=1.2 leafy=1|#9cc458|#c8dc90|0011100|Pascal,Utah,Golden Self-Blanching#d8d880,Chinese*.7,Red Venture#b05a50
Bell pepper|g|X|v|V|round r=.46 sy=1.12 lobes=4 dep=.12 dimT=.2 stem=1.6 gloss=1|#cc2a22|#e8604a|3000000|Red,Green#3f8a30,Yellow#f0c028,Orange#f08a20,Purple Beauty#4a2448,Chocolate#5a2a20,Shimla#4a9a3c
Broccoli|g|X|v|V|floret|#3f7f3c|#a8c878|0002100|Calabrese,Romanesco#a8c850,Purple Sprouting#5a3a6a,Broccolini*.8,Belstar
Swiss chard|g|HX|v|L|leaf n=8 l=.95 w=.36 stem=1 stemC=#e83a5a ruf=.5|#2f7a3a|#e83a5a|0012000|Rainbow,Fordhook#3a8a40,Ruby,Bright Yellow#4a8a3a
Fenugreek leaf|g|H|v|L|sprig lf=.1 round=1|#4a8a34|#6aa84a|0003100|Kasuri,Pusa Early Bunching,Champa,Samudra Methi*.7
Bottle gourd|g|X|v|V|pear long=1.3|#a8cc78|#eef4d8|1000000|Pusa Naveen,Lauki,Calabash,Long Opo,Snake Dudhi
Ridge gourd|g|X|v|V|long len=1.4 r=.15 ribs=9 ribd=.2|#4f8a3a|#e0ecc0|1001000|Turai,Satputia*.6,Pusa Nasdar,Arka Sumeet
Bitter gourd|g|X|v|V|long len=1.1 r=.17 warts=1 taper=1 n=2|#5aa040|#d8e8b8|0005000|Karela,Chinese#a8d080,Green Long,White Pearl#e8f0d8,Uchhe*.6
Edamame|g|XG|v|G|pod n=9 beans=3|#7ab848|#a0d068|2000200|Midori Giant,Envy,Chiba Green,Tankuro
Broad bean|g|XG|v|G|pile el=bean s=.22 n=15|#8cbc5a|#b0d080|2001100|Aquadulce,Windsor,Karmazyn#c88a90,Express,Crimson-flowered
Artichoke|g|X|v|V|scales r=.44 h=.85 rows=7 globe=1|#7a9a5a|#d8dca8|1002100|Green Globe,Violetto#6a4a6a,Romanesco#7a6a70,Imperial Star
Avocado|g|XF|v|V|pear dark=1 pit=1|#2f4a28|#d4dc7a|0000150|Hass#2a2a24,Fuerte#4a7a38,Reed,Bacon,Pinkerton,Zutano
Basil|g|H|v|L|sprig lf=.26 round=1 puff=1|#3f9a34|#5cb048|1011100|Genovese,Thai#4a7a40,Holy,Lemon#8cc050,Purple Ruffles#4a2040,Cinnamon
Coriander leaf|g|H|v|L|sprig lf=.18 lobed=1|#4a9c38|#6ab84c|0101000|Santo,Cilantro lento,Vietnamese,Culantro,Dhania
Mint|g|H|v|L|sprig lf=.22 tooth=1|#3f9a50|#5cb468|1001001|Spearmint,Peppermint,Moroccan,Chocolate#4a5a3a,Pudina,Apple#7ab070
Parsley|g|H|v|L|sprig lf=.18 lobed=1 dense=1|#357f2e|#549a44|0011000|Flat Italian,Curly,Hamburg,Giant of Naples
Dill|g|H|v|L|sprig feath=1|#5a9a4a|#78b060|0101000|Bouquet,Fernleaf,Shepu,Mammoth
Tarragon|g|H|v|L|sprig lf=.24 thin=1|#4f8a40|#6aa450|1001000|French,Russian,Mexican#6a9a34
Thyme|g|H|v|L|sprig lf=.07 dense=1|#6a8a58|#86a070|0002100|English,Lemon#9ab058,Caraway,French,Silver#a8b8a0
Rosemary|g|H|v|L|sprig needle=1|#4a6e4c|#6a8c64|0002100|Tuscan Blue,Arp,Gorizia,Prostrate
Sage|g|H|v|L|leaf n=8 l=.5 w=.18 fuzz=1|#8aa084|#a4b898|0002100|Common,Pineapple#6aa040,Purple#6a5a70,Tricolor
Oregano|g|H|v|L|sprig lf=.11 round=1|#5a8a48|#78a460|0002100|Greek,Italian,Syrian,Mexican
Curry leaf|g|H|v|L|frond|#2f7a34|#4a9a48|0002100|Senkambu,Regular,Gamthi*.7,Dwarf*.8
Bay leaf|g|H|v|L|leaf n=6 l=.7 w=.24 stiff=1|#5a7a48|#7a9660|0002000|Turkish,Californian,Tej Patta#7a8a58,Indonesian
Lemongrass|g|HX|v|L|stalks n=7 r=.05 len=1.4 taper=1|#b8cc78|#e0e4b0|0201000|East Indian,West Indian,Cochin,Gavati Chaha
Pandan|g|H|v|L|leaf n=8 l=1.3 w=.12 stiff=1|#3a8a3a|#5aa850|2000000|Thai,Keralan,Sri Lankan,Malay
Banana leaf|g|W|v|L|sheet leafy=1|#4a9a3c|#6ab04c|0001000|Monthan,Nendran,Poovan,Cavendish
Vine leaf|g|W|v|L|leaf n=6 l=.7 w=.6 lobed=1|#5a8a3c|#7aa454|0201000|Sultana,Narince,Assyrtiko,Concord
Moringa leaf|g|H|v|L|sprig lf=.1 round=1 dense=1|#4a8f3e|#68aa54|0002100|PKM-1,Shevga,Jaffna,Dhanraj
Amaranth leaf|g|HX|v|L|leaf n=9 l=.7 w=.34 stem=1|#6a3a4a|#4a8a3c|0002100|Red#8a2a48,Green#4a8a34,Tricolor,Callaloo#4a8a3c,Math
Bok choy|g|XH|v|L|choy|#3f8a3c|#f0f4e0|0001100|Shanghai,Joi,Red#6a3a50,Baby*.7,Tatsoi
Rocket|g|H|v|L|leaf n=11 l=.7 w=.2 lobed=1|#4a8a38|#68a850|0003001|Garden,Wild Sylvetta,Wasabi,Dragon's Tongue#6a4a50
Watercress|g|H|v|L|sprig lf=.15 round=1|#3f8a3e|#5ca854|0002002|Hampshire,Aqua,Upland,Persian
Bamboo shoot|g|X|v|V|scales r=.32 h=1.05 rows=8 cone=1|#c8a868|#f2ecc8|0002200|Moso,Madake,Winter,Hachiku,Khasi
Snow pea|g|X|v|V|pod n=11 flat=1|#7cc050|#a4d878|3000000|Oregon Sugar,Mammoth Melting,Golden Sweet#d8d060,Sugar Snap
Cluster bean|g|X|v|V|sticks n=16 len=.8 r=.045 bend=.2|#5c9444|#88b468|0003000|Gavar,Pusa Navbahar,Goma Manjari,Sharad Bahar
Matcha|g|P|v|P|powder|#86a83a|#86a83a|0013200|Uji,Nishio,Kagoshima,Yame,Ceremonial
Green tea|g|LH|v|Q|teacup|#c8c868|#c8c868|0012100|Sencha,Longjing,Gyokuro,Darjeeling,Kashmiri Kahwa#d8a848,Genmaicha
Potato|e|X|v|V|round r=.42 sy=.8 sx=1.25 lump=.08 eyes=1 n=2|#b8904e|#f0dc9c|1000100|Russet#9a6a3c,Yukon Gold#d0ac5c,Kufri Jyoti,Fingerling*.7,Purple Majesty#3e2a4c,Red Bliss#a8424a,Maris Piper,Charlotte
Sweet potato|e|X|v|V|round r=.36 sy=.85 sx=1.7 lump=.08 taperX=1|#a8503a|#ee8a3c|4000000|Beauregard,Okinawan#8a6a8a,Garnet#8a2c34,Japanese Murasaki#7a2a50,Ratalu,Jersey#c08a48
Beetroot|e|X|v|V|round r=.42 sy=.95 tail=.5 leafT=3|#6a1430|#8c1238|4002000|Detroit Dark Red,Chioggia#b83a50,Golden#dc9028,Cylindra,Bull's Blood#4a0c24
Carrot|e|X|v|V|long len=1.4 r=.16 taper=1 tops=1 n=3 rings=1|#ee7420|#f28a34|4000000|Nantes,Imperator,Delhi Red#d83a28,Purple Haze#4a2050,White Satin#f0e8d0,Chantenay*.8,Solar Yellow#ecc040
Parsnip|e|X|v|V|long len=1.3 r=.18 taper=1 n=2 rings=1|#e8d4a0|#f4e8c4|3001000|Hollow Crown,Gladiator,Javelin,Tender and True
Turnip|e|X|v|V|round r=.44 sy=.85 tail=.5 leafT=2 topC=#a04a7a|#f2ecdc|#f6f2e4|2002001|Purple Top,Hakurei#f6f2e6,Golden Ball#e8c868,Scarlet Queen#c03a5a,Shalgam
Celeriac|e|X|v|V|round r=.5 lump=.12 roots=1|#c4b080|#f0ead0|1001200|Giant Prague,Brilliant,Monarch,Mars
Yam|e|X|v|V|round r=.4 sy=.85 sx=1.5 lump=.1 rough=1|#6a4a34|#f0e4d0|2000000|White Guinea,Elephant Foot*1.2#7a5a40,Purple Ube#5a3a58,Chinese,Suran
Cassava|e|X|v|V|long len=1.35 r=.16 taper=.7 bark=1 n=2|#6a4028|#f6f0e0|2000000|Sweet Manioc,Valenca,Sree Jaya,MCol 22
Taro|e|X|v|V|round r=.4 sy=1.05 rings=1 bark=1|#6a4a38|#ece0e4|2000000|Bun Long,Eddoe*.7,Lehua#7a4a58,Arbi*.6
Lotus root|e|X|v|V|long len=1.2 r=.22 links=2 holes=1|#e0c8a0|#f4ead0|2001000|Zhejiang,Kaga,Nadru,Red-flowered
Button mushroom|e|XM|v|V|mush cap=round n=4|#f0e6d4|#f6efe2|1000400|White,Cremini#a87a50,Portobello*1.4#7a5238,Chestnut#9a6a44
Oyster mushroom|e|XM|v|V|mush cap=fan n=6|#c8bca8|#f0e8d8|1000400|Pearl,Pink#e89098,Golden#e8c048,Blue#7a808c,King*1.3
Chanterelle|e|XM|v|V|mush cap=funnel n=5|#eaa42c|#f4d080|1001400|Golden,Black Trumpet#2e2824,Yellowfoot#c89038,Pacific,Winter
Morel|e|XM|v|V|mush cap=morel n=4|#8a6a44|#e0d0b0|0001500|Black#3e3024,Yellow#c09a58,Gucchi,Half-free
Enoki|e|XM|v|V|mush cap=enoki n=26|#f6f0dc|#f6f0dc|1000300|White,Wild Amber#c08038,Gold#e8c470
Porcini|e|XM|v|V|mush cap=fat n=3|#8a5230|#f2e6cc|1001500|Borgotaro,King Bolete,Summer,Pine
Black truffle|e|XM|v|V|round r=.36 lump=.1 bump=.05 n=3 rough=1|#241c1a|#4a3c34|0002500|Périgord,Burgundy,White Alba#d0b078,Winter,Bianchetto#c8a878
Pumpkin|e|X|v|V|round r=.56 sy=.78 lobes=11 dep=.11 dimT=.2 stem=2.2|#e07a20|#f2a238|3000000|Sugar Pie*.85,Kabocha#3f6040,Butternut#dcb070,Musquée de Provence#a8643c,Hokkaido Red#d84c22,Bhopla#c0a058,Jarrahdale#8fa49a
Sweetcorn|e|XG|v|V|corn|#f2cc3c|#f6da60|4000100|Silver Queen#f4ecc4,Bicolour,Golden Bantam,Glass Gem#8a5a90,Hopi Blue#3a3a5c,Peruvian*1.1#f0e4c0
Aubergine|e|X|v|V|long len=1.15 r=.27 bulb=1 cap=1 gloss=1|#33163c|#eee6c4|1002100|Globe,Japanese*.85,Thai Green#8ab060,Listada#8a4a80,White Casper#f2eee0,Bharit,Fairy Tale#7a4488,Manjarigota#6a3a70
Split pigeon pea|e|G|v|G|pile el=disc s=.1 n=60|#e4a830|#e4a830|1001300|=Toor dal,Latur toor,Oily toor,Unpolished toor
Lentil|e|G|v|G|pile el=disc s=.1 n=60|#a87a4a|#c09060|1001300|French Green#4a5a40,Red Masoor#e8743c,Beluga#1e1c1e,Brown,Castelluccio,Ivory#ecdcb0
Mung bean|e|G|v|G|pile el=bean s=.1 n=55|#5c8038|#e0cc60|1001200|Whole Green,Split Yellow#ecd05c,Matki#8a6a3c,Berken
Black gram|e|G|v|G|pile el=bean s=.1 n=55|#262224|#f0ead8|1001300|Whole Urad,Split White#f2ecdc,Chilka,Gola*1.2
Chickpea|e|GX|v|G|pile el=chick s=.16 n=32|#dcb878|#e8c890|1001200|Kabuli,Desi*.8#7a5030,Black Umbrian#2a2420,Green Harbara#8aac50,Garbanzo
Kidney bean|e|GX|v|G|pile el=bean s=.18 n=26 gloss=1|#7a2028|#d8a8a0|1001300|Dark Red,Jammu Rajma#8a3a34,Chitra#c8a088,White Cannellini#f2ead4,Light Red#b05050
Black bean|e|GX|v|G|pile el=bean s=.14 n=36 gloss=1|#1c181c|#6a5a60|1001300|Black Turtle,Midnight,Preto,Tolosa
Soybean|e|GX|v|G|pile el=sphere s=.13 n=38|#e0c878|#ecd898|1001420|Yellow,Black#262024,Fukuyutaka,Bhat,Tamahomare
Quinoa|e|G|v|G|pile el=sphere s=.055 n=150|#e8d8a8|#f0e4bc|1001200|White,Red#8a3a30,Black#342c2c,Tricolour#b88a68
Pearl millet|e|G|v|G|pile el=sphere s=.06 n=130|#a8a488|#c4bea0|1001100|Bajra,Dhanshakti,Shradha,Giant Bajra*1.2
Sorghum|e|G|v|G|pile el=sphere s=.075 n=100|#ecdcb8|#f2e8cc|1001100|Maldandi,Red#a04a34,Black#3c2c2c,Dagadi
Finger millet|e|G|v|G|pile el=sphere s=.05 n=160|#7c2e24|#a0584a|1001100|Ragi,GPU-28,Dapoli-1,White#ecdcc4
Barley|e|G|v|G|pile el=grain s=.11 n=70|#dcc088|#ecd8ac|1001100|Pearl,Hulled#b89058,Purple#6a4a5a,Tibetan Highland,Black#38302c
Buckwheat|e|G|v|G|pile el=tetra s=.09 n=80|#b8925c|#d4b88c|1002200|Kasha#8a5a34,Tartary,Kuttu,Hokkaido
Oat|e|G|v|G|pile el=flake s=.12 n=70|#e4cc9c|#ecdab4|1001110|Rolled,Steel-cut,Jumbo*1.2,Naked,Black#5a4a3c
Garlic|p|X|v|V|garlic|#f2ecdf|#f6f0dc|1001202|Softneck,Rocambole#d8c0b8,Purple Stripe#b890a8,Elephant*1.3,Ooty,Creole Red#b0607a
Black garlic|u|X|v|V|garlic|#2c2020|#1c1214|4201500|Aomori,Sancheong,Isle of Wight,Single-clove
Onion|p|X|v|V|round r=.46 sy=.95 tip=.35 roots=.5 veins=1 gloss=.6|#b8743c|#f4ecdc|3001103|Yellow,Red#8a2850,Vidalia#dcb068,White#f2eee2,Cipollini*.7,Nashik Red#a03a54,Walla Walla#d8b478,Bellary*.7#98304e
Shallot|p|X|v|V|round r=.28 sy=1.2 tip=.35 veins=1 n=4|#b87058|#ecd4dc|3101103|French Grey#a89080,Banana*1.2,Jersey,Sambar*.8#a83a5c,Zebrune
Leek|p|X|v|V|leek|#e8eed0|#eef2dc|2001102|King Richard,Musselburgh,Bleu de Solaise#5a7a78,Baby*.7
Spring onion|p|XH|v|L|stalks n=10 r=.04 len=1.35 bulbB=1|#5ca048|#f4f4e4|1001102|White Lisbon,Tokyo Long,Purplette#a04a78,Negi*1.2
Chive|p|H|v|L|stalks n=26 r=.018 len=1.2|#4a9038|#68a850|0001101|Common,Garlic,Siberian,Chinese Yellow#d8d070
Ginger|p|XH|v|V|knob|#d4ac6c|#f0dc90|1101003|Rio de Janeiro,Hawaiian Blue,Mahim,Young Pink#f0c8b8,Maran,Kudumbashree
Galangal|p|XH|v|V|knob rings=1|#d8a084|#f4e8cc|0202003|Greater,Lesser,Kencur,Thai
Radish|p|X|v|V|round r=.3 sy=.95 tail=.5 leafT=2 n=4|#c81e4c|#f8f4ee|1001003|Cherry Belle,French Breakfast,Black Spanish#2a2628,Watermelon#d8e4b8,Easter Egg#9a4a9a,Pusa Chetki#f4f0e4
Daikon|p|X|v|V|long len=1.4 r=.22 taper=.6 tops=1|#f6f2e6|#faf8f0|1001002|Miyashige,Aokubi#e4ecc4,Red Heart#dce4b8,Korean Mu*.8,Mooli
Cabbage|p|XW|v|L|head r=.55|#9cc070|#e4eec0|2001101|Savoy,Red#5a2454,Napa#d0dc90,Pointed Hispi,January King#7a7090,Golden Acre
Cauliflower|p|X|v|V|floret white=1 leaves=1|#f2ead0|#f6f0dc|1002100|Snowball,Graffiti#7a3a80,Cheddar#e8a43c,Pusa Deepali,Fioretto*.8
Brussels sprout|p|X|v|L|head r=.24 n=6|#86ac48|#d4e09c|1003101|Long Island,Jade Cross,Red Bull#7a3a5c,Churchill
Kohlrabi|p|X|v|V|round r=.45 sy=.85 leafT=5 nubs=1|#b0cc84|#f0f4dc|2001001|Early White Vienna,Purple Vienna#7a3a70,Superschmelz*1.2,Kashmiri Monj
Horseradish|p|XP|v|V|long len=1.2 r=.13 taper=.4 bark=1|#c8a878|#f6f2e4|0102004|Bohemian,Common Maliner,Big Top,Variegata
Wasabi|p|XP|v|V|long len=.9 r=.15 warts=1 leafs=1|#7a9458|#a4c070|1002004|Daruma,Mazuma,Shizuoka,Azumino
Mustard green|p|H|v|L|leaf n=8 l=.85 w=.42 ruf=1 stem=1|#5c9a38|#7cb450|0002003|Southern Giant,Red Giant#6a2c44,Mizuna*.8,Sarson
Mustard|p|PN|v|C|bowl|#d8a824|#d8a824|0212003|Dijon,Wholegrain#b8883c,English#e4b820,Bavarian sweet#a8743c,Kasundi#c89c20
Mustard oil|p|F|v|Q|bottle|#d49a1c|#d49a1c|0002053|Kachi Ghani,Bengali cold-pressed,Yellow seed#e4b434,Kashmiri
Asafoetida|p|P|v|P|powder|#dcb060|#dcb060|0002301|Hathras,Kabuli Hing,White Hing#f0e8cc,Red Hing#b06a3a
Caper|p|XN|v|G|pile el=sphere s=.09 n=60|#6e7c3c|#8c9858|0341100|Nonpareil*.7,Capote,Pantelleria,Caperberry*1.4
Tomato|u|XA|v|V|round r=.5 sy=.82 lobes=5 dep=.05 dimT=.16 calyx=1 gloss=1|#d42a1e|#e85a44|3301400|Roma*.85,San Marzano#c8261c,Cherry*.6,Green Zebra#8cac3c,Brandywine#c84c5c,Black Krim#5c2a2c,Sungold*.6#f2a22c,Beefsteak*1.15,Campari*.8,Pusa Ruby,Yellow Pear*.65#ecca3c
Tomato paste|u|XN|v|C|bowl|#a8281a|#a8281a|3311500|Classic,Sicilian strattu#7a1c14,Double-concentrated,Slow-roast#8c2418
Soy sauce|u|NL|v|Q|bottle|#2c140e|#2c140e|1051500|Koikuchi,Usukuchi#6a3418,Tamari,Kecap Manis#1c0c08,Shiro#b87838,Guangdong Light
Miso|u|NC|v|C|bowl|#b8783c|#b8783c|2141500|White Shiro#e4c484,Red Aka#8a3c20,Hatcho#4a2414,Barley#a06430,Chickpea#d8b060
Olive|u|XN|v|V|pile el=bean s=.19 n=18 gloss=1|#5c6430|#a8a860|0132230|Kalamata#3c1c30,Castelvetrano#8cb048,Picholine,Manzanilla,Niçoise*.7#3a2428,Cerignola*1.3#7ca044
Shiitake|u|XM|v|V|mush cap=shii n=4|#7c4e30|#f0e4cc|1001500|Donko,Koshin,Hana*1.1#a87c54,Koko
Tempeh|u|XG|v|M|block w=1 h=.32 d=.7 nubs=1|#e4d0a4|#d8b878|1002420|Soy,Black Bean#8a7468,Chickpea,Malang,Five-grain
Seitan|u|X|v|M|block w=.95 h=.4 d=.65 lump=1|#a8744c|#c49468|1011400|Classic,Smoked#7c4a30,Chick'n#d8b088,Mock duck#9a6440
Nutritional yeast|u|PN|v|P|powder flake=1|#e8bc3c|#e8bc3c|1021500|Fortified,Unfortified,Smoked#b88430,Large-flake
Vegetable stock|u|L|v|Q|pot|#c88c3c|#c88c3c|1021300|Roasted root#8a5024,Mushroom#5c3c24,Corn-cob#e0bc58,Summer green#a8b050
Olive tapenade|u|XN|v|C|bowl|#3c2c2c|#3c2c2c|0142340|Provençal,Green#7c8438,Ligurian,Fig-and-olive#4c2434
Yeast extract|u|N|v|C|bowl|#24120c|#24120c|0052500|British,Australian,New Zealand,Swiss
Chicken|u|X|a|M|drum n=2|#e8b48c|#f2d4c0|0001420|Free-range,Kadaknath#3c3438,Bresse,Cornish hen*.8,Jidori,Giriraja
Duck|u|X|a|M|drum n=2 fat=1|#d8946c|#a84c48|0001440|Pekin,Muscovy,Moulard,Barbary,Kuttanad
Turkey|u|X|a|M|drum n=1 big=1|#dcac84|#e8c4b0|0001420|Bourbon Red,Bronze,Narragansett,Broad-breasted White
Lamb|u|X|a|M|chop n=3|#b84c44|#b84c44|0001540|Spring,Merino,Icelandic,Deccani,Salt-marsh
Goat|u|X|a|M|chop n=3|#a84440|#a84440|0001530|Osmanabadi,Boer,Jamunapari,Kiko,Black Bengal
Beef|u|X|a|M|steak|#a02c2c|#a02c2c|0001540|Angus,Wagyu#c0605c,Hereford,Alberta,Charolais,Highland
Pork|u|X|a|M|steak light=1|#dc9c8c|#dc9c8c|1000440|Berkshire,Ibérico#a84c48,Duroc,Mangalica#b85c58,Tamworth
Bacon|u|XF|a|M|rashers n=5|#b04840|#f0d0b8|0041551|Streaky,Back,Pancetta,Applewood,Guanciale
Sausage|u|X|a|M|saus n=4|#a85c44|#c07c60|0031541|Chorizo#a83020,Bratwurst#e0c4a4,Merguez#8c2c20,Goan#8a241c,Boudin blanc#ece0cc,Kielbasa
Venison|u|X|a|M|steak lean=1|#6c1c24|#6c1c24|0001520|Red Deer,Elk,Fallow,Roe,Mule Deer
Nori|s|WH|v|L|sheet sq=1|#1c2c22|#1c2c22|0021400|Ariake,Roasted Yaki,Korean Gim#24382a,Laver#3a1c30,Aonori#3c6c2c
Kombu|s|HN|v|L|ribbon n=4 w=.24|#3c4424|#4c5830|0031500|Ma,Rishiri,Rausu,Hidaka,Sugar Kelp#6c6830
Wakame|s|HX|v|L|leaf n=10 l=.8 w=.26 ruf=1 wet=1|#2c5434|#3c6c44|1021300|Naruto,Sanriku,Atlantic,Mekabu
Dulse|s|HN|v|L|leaf n=8 l=.7 w=.22 lobed=1 wet=1|#6c1c34|#8c2c48|0031300|Icelandic,Grand Manan,Irish,Applewood-smoked#4c1424
Samphire|s|XN|v|L|stalks n=18 r=.03 len=.9 nodes=1|#5c9c44|#78b45c|0131100|Marsh,Rock,Golden#b8b048,Norfolk
Dashi|s|L|v|Q|pot|#dcc078|#dcc078|0021500|Kombu,Shiitake#a87c44,Awase,Cold-brewed
Seaweed caviar|s|XN|v|P|pile el=sphere s=.06 n=140 gloss=1|#1c2024|#1c2024|0041300|Black kelp,Red#b83020,Golden#dc9c2c,Green#6c9c38
Salmon|s|X|f|M|fish back=#5c6c78|#d8d8d4|#f08860|0011430|Sockeye#c84c38,Atlantic,King,Coho,Arctic Char
Tuna|s|X|f|M|fish back=#24344c fat=1|#b8c0c8|#a82c3c|0011420|Bluefin,Yellowfin,Albacore#e0b4a4,Skipjack,Bigeye
Cod|s|X|f|M|fish back=#8c8458|#dcd8bc|#f8f4ec|0011200|Atlantic,Pacific,Black#4c4848,Skrei,Ling
Mackerel|s|X|f|M|fish back=#2c5c64 slim=1|#ccd4d4|#dcb4a0|0021440|Atlantic,Spanish,Bangda,King Surmai*1.2,Saba
Sardine|s|X|f|M|fish back=#3c5c74 slim=1 n=3|#d0d8dc|#d8b0a0|0031440|Pacific,Mathi,Portuguese,Pilchard
Pomfret|s|X|f|M|fish back=#8c98a4 deep=1|#dce0e4|#f6f2ec|0011310|Silver,Black#4c5058,Chinese,Golden#dcc064
Prawn|s|X|f|M|shrimp n=4|#f08c60|#f8d0bc|1021300|Tiger#6c6460,Spot,Banana,Kolambi*.8,Argentine Red#e04430,King*1.2
Crab|s|X|f|M|crab|#c84428|#f6ece4|2021400|Dungeness,Blue#4c6c88,Mud#5c6448,Snow,King*1.2,Soft-shell#8c9c7c
Squid|s|X|f|M|squid|#ecdce0|#f8f4f0|0011200|Humboldt*1.3,Firefly*.6#a85c5c,Arrow,Baby*.7,Calamari
Mussel|s|X|f|M|shell n=5 mus=1|#24283c|#f0a044|1031400|Blue,Mediterranean,Green-lipped#2c6c54,Bouchot*.8
Clam|s|X|f|M|shell n=5|#dccca8|#f4e4cc|1031400|Littleneck*.8,Manila,Razor,Geoduck*1.3,Tisrya
Scallop|s|X|f|M|shell n=3 fan=1|#e8a88c|#f8f0e4|3021300|Diver,Bay*.7,Hokkaido,Qualicum,Queen*.8
Fish sauce|s|NL|f|Q|bottle|#a8582c|#a8582c|0051500|Phu Quoc,Red Boat,Colatura,Nam Pla,Patis
Salmon roe|s|X|f|P|pile el=sphere s=.09 n=70 gloss=1|#f0641c|#f0641c|0041420|Ikura,Trout*.7,Tobiko*.45#e84c1c,Sturgeon*.6#24242a
Cinnamon|w|PH|v|P|sticks n=6 len=1.1 r=.08 curl=1|#a4602c|#a4602c|2001001|Ceylon,Cassia#8c4420,Saigon,Korintje,Malabar
Cardamom|w|P|v|P|pile el=pod s=.16 n=20|#9cb068|#3c2c24|1001001|Green,Black*1.4#4c3428,Alleppey,Mysore,White#e8e4c8
Clove|w|P|v|P|clove|#5c3020|#5c3020|0002002|Zanzibar,Madagascar,Malabar,Penang
Nutmeg|w|P|v|P|pile el=bean s=.24 n=8 wrinkle=1|#9c6c44|#c49c70|1002001|Banda,Grenada,Kerala,Papua*1.15
Mace|w|P|v|P|flower pet=7 lace=1 n=3|#d0602c|#d0602c|1002001|Banda,Grenada#dc9c4c,Malabar,Siau
Cumin|w|P|v|P|pile el=grain s=.09 n=110|#9c7444|#9c7444|0002201|Rajasthani,Iranian,Black Shahi#3c2c24,Unjha
Coriander seed|w|P|v|P|pile el=sphere s=.085 n=70|#c8a060|#c8a060|1101000|Moroccan,Indian*1.1,Guntur,Bulgarian*.8
Fennel seed|w|P|v|P|pile el=grain s=.11 n=80|#a4b068|#a4b068|2001000|Lucknowi*.8,Florence,Egyptian,Unjha
Star anise|w|P|v|P|star8 n=5|#7c3c1c|#9c5c34|2001001|Guangxi,Lang Son,Yunnan,Arunachal
Turmeric|w|PX|v|P|knob small=1|#d08c24|#ec8c14|0002001|Lakadong,Alleppey,Erode,Rajapore,Salem,White Ambe Halad#ecd8a4
Saffron|w|P|v|P|threads|#b81c14|#b81c14|1002100|Kashmiri Mongra,Iranian Sargol,La Mancha,Krokos,Herati
Fenugreek seed|w|P|v|P|pile el=tetra s=.08 n=90|#c89838|#c89838|0004100|Rajasthani,Ethiopian,Kasuri,French
Nigella seed|w|P|v|P|pile el=tetra s=.06 n=130|#1c1a1c|#1c1a1c|0003001|Kalonji,Egyptian,Turkish,Ethiopian
Caraway|w|P|v|P|pile el=grain s=.085 n=110|#6c4c30|#6c4c30|0002001|Dutch,Finnish,Tunisian,German
Ajwain|w|P|v|P|pile el=grain s=.065 n=140|#a08858|#a08858|0003002|Gujarati,Persian,Egyptian,Nandyal
Allspice|w|P|v|P|pile el=sphere s=.1 n=55|#6c3c24|#6c3c24|1001001|Jamaican,Mexican*1.1,Guatemalan,Honduran
Vanilla|w|P|v|P|sticks n=5 len=1.4 r=.035 bend=.4 gloss=1|#2c1810|#2c1810|2001000|Madagascar Bourbon,Tahitian,Mexican,Pollachi,Ugandan
Garam masala|w|P|v|P|powder|#8c5a30|#8c5a30|1002102|Punjabi,Kashmiri#8c3a24,Bengali,Parsi Dhansak,Black#5a3a24
Goda masala|w|P|v|P|powder|#4c2c1c|#4c2c1c|1002202|Puneri,Kolhapuri Kanda Lasun#8c2418,Nagpuri Saoji#3c1c14,Malvani#9c3c20
Five-spice|w|P|v|P|powder|#9c5c30|#9c5c30|2001001|Cantonese,Sichuan,Taiwanese,Bengali Panch Phoron
Ras el hanout|w|P|v|P|powder|#a8703c|#a8703c|1001102|Fez,Marrakech,Tunisian,Rose#a4544c
Paprika|w|P|v|P|powder|#b4301c|#b4301c|2001101|Hungarian sweet,Smoked Pimentón#8c2818,Kashmiri,Spanish Agridulce
Almond|t|G|v|G|pile el=almond s=.17 n=26|#a8683c|#f4e8cc|1001120|Marcona#e4c490,Nonpareil,Mamra,Carmel,Gurbandi*.8
Walnut|t|G|v|G|pile el=brain s=.22 n=12|#a87c4c|#dcb880|1003130|Chandler,Black#5c4030,Kashmiri Kagzi,Hartley,Franquette
Cashew|t|G|v|G|pile el=cashew s=.17 n=22|#ecd8a8|#f2e4c0|2000130|Goan,Vengurla,Kollam,Mozambique,Bolivian
Pistachio|t|G|v|G|pile el=pist s=.15 n=26|#dcc89c|#9cb450|2001130|Kerman,Bronte,Antep,Sirora,Akbari*1.2
Peanut|t|G|v|G|pile el=peanut s=.2 n=16|#d0a468|#c87c4c|1001230|Virginia,Spanish*.8,Valencia,Runner,Karad
Hazelnut|t|G|v|G|pile el=sphere s=.17 n=22 cap2=1|#a4602c|#f0dcb4|1001130|Tonda Gentile,Barcelona,Yamhill,Giresun,Ferndale
Pecan|t|G|v|G|pile el=brain s=.2 n=14|#8c4c24|#c88c54|2002140|Stuart,Desirable,Elliott,Pawnee
Pine nut|t|G|v|G|pile el=almond s=.09 n=70|#f2e0b0|#f2e0b0|1001140|Italian Stone,Chilgoza,Korean,Pinyon
Chestnut|t|GX|v|G|pile el=chest s=.26 n=8 gloss=1|#6c3018|#ecd098|4000100|Marrone,American,Chinese,Tamba
Sesame|t|G|v|G|pile el=drop s=.055 n=170|#f0e2bc|#f0e2bc|1001130|White,Black#1c1a1c,Brown#a87c4c,Golden Turkish#dcb068
Pumpkin seed|t|G|v|G|pile el=almond s=.13 n=40 flat=1|#5c7c3c|#a8b878|1001130|Styrian,Lady Godiva,Mexican Pepita,White-shell#f0e8d4
Flaxseed|t|G|v|G|pile el=drop s=.07 n=130 gloss=1|#6c3c1c|#6c3c1c|0001120|Brown,Golden#d0a040,Prairie,Jawas
Poppy seed|t|G|v|G|pile el=sphere s=.035 n=240|#34343e|#34343e|0001120|Blue Breadseed,White Khus Khus#f0e8d4,Dutch,Turkish
Coconut|t|X|v|V|coco|#6c4428|#fcfaf4|3000040|Tall West Coast,Malayan Dwarf,King#d89c3c,Maypan,Banawali
Cocoa|t|P|v|P|powder|#4c2818|#4c2818|0004230|Dutch-process,Natural#7c4828,Black#221614,Idukki,Criollo
Chocolate|t|QXS|v|D|block w=1 h=.16 d=.7 choc=1 gloss=1|#3c1c10|#3c1c10|3003140|70% dark,Milk#7c4828,White#f0e0b8,Ruby#b86070,Tabasco,Kerala single-origin
Coffee|t|LP|v|G|pile el=coffee s=.13 n=40 gloss=1|#3c1f12|#3c1f12|0104200|Arabica,Robusta,Monsooned Malabar#a88448,Yirgacheffe,Chikmagalur,Sumatra
Peanut butter|t|QF|v|C|bowl|#b8783c|#b8783c|2011240|Smooth,Crunchy,Dark-roast#8c5024,Salted
Tahini|t|QF|v|C|bowl|#dcc08c|#dcc08c|0013140|Hulled,Unhulled#a88858,Black#302c2c,Ethiopian Humera
Sesame oil|t|F|v|Q|bottle|#a85c1c|#a85c1c|0001250|Toasted,Gingelly#d8a43c,Cold-pressed,Black sesame#5c3010
Black tea|t|LK|v|Q|teacup|#9c4c1c|#9c4c1c|0103100|Assam,Darjeeling#c87c34,Lapsang Souchong,Nilgiri,Keemun,Ceylon
Whisky|t|Z|v|Q|bottle|#b86c24|#b86c24|1002100|Islay,Speyside,Bourbon,Rye,Canadian,Amrut Bangalore
Maple caramel|t|QS|m|C|bowl|#b06824|#b06824|5011130|Salted,Smoked,Bourbon,Dark#7c3c14
Milk|d|LU|m|Q|milk|#f8f5ea|#f8f5ea|2000020|Whole Jersey,A2 Gir,Buffalo,Goat,Sheep,Barista skim
Cream|d|LUF|m|Q|milk|#f8f0d4|#f8f0d4|1000050|Double,Clotted#f4e4b0,Whipping,Crème fraîche,Malai
Butter|d|F|m|D|block w=.9 h=.42 d=.55|#f4da78|#f4da78|1010150|Cultured,Normandy,White Makhan#f8f2dc,Brown#b87c34,Jersey,Salted Irish
Ghee|d|F|m|Q|jar|#ecb93c|#ecb93c|1000150|Bilona,A2 Gir,Buffalo#f4e8b8,Smoked,Sattvic
Yoghurt|d|LAC|m|C|bowl|#f8f6ee|#f8f6ee|1300130|Greek,Bulgarian,Mishti Doi#dca868,Skyr,Hung Chakka,Coconut-set
Paneer|d|XD|m|D|block w=.85 h=.45 d=.6 pore=1|#f8f4e4|#f8f4e4|1000130|Malai,Low-moisture,Smoked#dcb884,Herbed#e4e8c8,Kalari
Mozzarella|d|XD|m|D|round r=.42 sy=.85 soft=1 n=2|#fbf8ee|#fbf8ee|1010130|Buffalo,Fior di latte,Bocconcini*.6,Burrata,Low-moisture
Cheddar|d|XD|m|D|wedge|#ecA83c|#eca83c|0121440|Somerset,Vintage#e09c30,White Vermont#f4e8c0,Clothbound,Orkney
Feta|d|XDN|m|D|block w=.9 h=.38 d=.6 pore=1|#fbf9f2|#fbf9f2|0230230|Greek,Bulgarian,French,Barrel-aged
Parmesan|d|XDN|m|D|wedge hard=1|#e4c478|#ecd498|1041540|24-month,36-month,Pecorino Romano#f0e4c0,Grana Padano,Vegetarian Gran
Gouda|d|XD|m|D|wedge wax=1|#ecb858|#f0c870|2021340|Young,Aged#c87c34,Smoked#b87038,Cumin,Goat#f4ecd4
Brie|d|XD|m|D|wedge rind=1|#f6f2e4|#f4e4a8|0021340|de Meaux,de Melun,Triple-cream,Camembert,Saint André
Blue cheese|d|XDN|m|D|wedge blue=1|#f2ecd4|#f2ecd4|0142440|Roquefort,Stilton,Gorgonzola,Danablu,Kodaikanal
Ricotta|d|XD|m|C|bowl lumpy=1|#fbf9f0|#fbf9f0|2000130|Sheep,Cow,Salata,Smoked#e4ccA4,Whey
Goat cheese|d|XD|m|D|log|#fbf9f2|#fbf9f2|0210230|Fresh chèvre,Ash-coated#5c5c5c,Crottin,Humboldt
Halloumi|d|XD|m|D|block w=.9 h=.3 d=.6|#f6f0d8|#f6f0d8|0041230|Cypriot,Mint-folded,Chilli#ecc4a4,Aged
Mascarpone|d|DQ|m|C|bowl|#fbf6e4|#fbf6e4|2000050|Lombardy,Buffalo,Coffee#d0a878,Honeyed
Khoya|d|DS|m|D|block w=.8 h=.4 d=.6 lump=.5|#ecd8ac|#ecd8ac|3000140|Batti,Chikna,Daanedar,Pindi
Condensed milk|d|LS|m|Q|milk|#f4e0a8|#f4e0a8|5000030|Classic,Dulce de leche#b06c2c,Evaporated,Coconut
Buttermilk|d|LA|m|Q|milk|#f8f6e8|#f8f6e8|0400010|Cultured,Taak,Masala Chaas#e8ecd0,Churned
Kefir|d|LAC|m|Q|milk|#f8f6ec|#f8f6ec|0400120|Milk,Goat,Caucasian,Raspberry#f0b8c4
Labneh|d|DAC|m|C|bowl|#fcfaf2|#fcfaf2|0310130|Lebanese,Goat,Za'atar#e4e0c0,Bekaa
Chilli|h|XH|v|V|long len=.95 r=.085 taper=1 bend=.35 cap=1 n=6 gloss=1|#cc1e16|#e8543c|1001005|Jalapeño*1.1#3c8430,=Scotch bonnet chilli#f0a01c,Serrano#4c9434,Bird's eye*.7,Bhut Jolokia,Guntur,Byadgi#8c1c18,Habanero#f07c1c,Poblano*1.3#2c4c28,Lavangi*.7
Dried chilli|h|HP|v|V|long len=1 r=.08 taper=1 bend=.5 cap=1 n=6 wrinkle=1|#7c1814|#7c1814|1002204|Ancho#3c1814,Guajillo,Pasilla#2c1814,Kashmiri#a41c1c,Chipotle#5c3020,Sankeshwari
Chilli powder|h|P|v|P|powder|#b8241a|#b8241a|0001105|Kashmiri,Cayenne,Reshampatti,Gochugaru#c8301c,Aleppo#9c2c1c,Urfa#3c1c1c
Black pepper|h|P|v|P|pile el=sphere s=.075 n=90 wrinkle=1|#2c2420|#2c2420|0002003|Tellicherry,Malabar,Kampot,Lampong,Phu Quoc,Sarawak
White pepper|h|P|v|P|pile el=sphere s=.075 n=90|#e4d8bc|#e4d8bc|0002003|Muntok,Penja,Sarawak,Wayanad
Long pepper|h|P|v|P|sticks n=14 len=.4 r=.05 bumpy=1|#4c3c34|#4c3c34|1002003|Pippali,Java,Assam,Cambodian
Sichuan pepper|h|P|v|P|pile el=sphere s=.085 n=70|#8c2c24|#8c2c24|0102003|Red Hanyuan,Green#6c8440,Sansho#8ca048,Tirphal#5c4c34
Harissa|h|NX|v|C|bowl|#a42414|#a42414|1111114|Rose,Tunisian,Smoked#7c1c10,Green#5c8c34
Gochujang|h|NS|v|C|bowl|#a81c10|#a81c10|3031304|Sunchang,Brown rice,Extra hot#c42010,Aged 3-year#7c1810
Sambal|h|NX|v|C|bowl|#c42c14|#c42c14|1121104|Oelek,Matah#c89c4c,Badjak#8c2410,Ijo#6c9c34
Hot sauce|h|NA|v|Q|bottle|#d43c14|#d43c14|0321004|Louisiana,Sriracha,Peri-peri,Scotch bonnet#ec9c1c,Green#7ca434
Chilli oil|h|F|v|Q|jar|#c42c0c|#c42c0c|0011154|Guizhou,Calabrian,La-yu,Crispy shallot
Thecha|h|NX|v|C|bowl|#6c9434|#6c9434|0021105|Kolhapuri green,Red Lavangi#b4281c,Khandeshi,Peanut#a89444
Schezwan sauce|h|NX|v|C|bowl|#b42818|#b42818|1131304|Mumbai,Chengdu,Kolkata,Garlic-heavy
Water|n|L|v|Q|glass|#d8ecf0|#d8ecf0|0000000|Spring,Glacial,Rain,Sparkling,Mineral,Tender coconut
Sea salt|n|N|v|P|powder cry=1|#fbfbf8|#fbfbf8|0050000|Fleur de sel,Maldon,Himalayan Pink#f0b8a8,Kala Namak#8c5c60,Hawaiian Alaea#b85c3c,Vancouver Island
Cane sugar|n|SP|v|P|powder cry=1|#f8f4e8|#f8f4e8|5000000|White,Demerara#c89858,Muscovado#7c4c28,Mishri,Turbinado#d0a468,Khandsari#e4d0a0
Jaggery|n|SX|v|D|block w=.75 h=.5 d=.6 lump=.8|#b87430|#b87430|5011000|Kolhapuri#dca048,Nolen Gur#7c4420,Palm#5c3018,Karupatti#3c2014,Organic
Honey|n|SL|m|Q|honey|#e0941c|#e0941c|5110000|Acacia#f0cc6c,Manuka#b06c20,Buckwheat#5c2c10,Clover,Jamun#8c4c1c,Alberta wildflower,Sundarbans
Maple syrup|n|SL|v|Q|bottle|#a4541c|#a4541c|5001000|Golden#dc9c3c,Amber,Dark,Very Dark#5c2810,Birch
Rice|n|GX|v|G|pile el=grain s=.1 n=110|#faf6ec|#faf6ec|1000000|Basmati,Jasmine,Arborio*1.1,Ambemohar*.8,Indrayani*.8,Black Forbidden#28202c,Red Matta#a85c48,Koshihikari,Bomba,Kolam*.8
Wheat flour|n|BP|v|P|powder|#f4ecd8|#f4ecd8|1000000|Bread,Tipo 00,Whole Atta#dcc49c,Khapli#d0b088,Spelt#e4d0ac,Cake,Durum#f0dca0
Semolina|n|BPG|v|P|powder grain=1|#f0dc9c|#f0dc9c|1000000|Fine,Coarse,Bansi#dcb868,Rimacinata,Khapli Rava
Gram flour|n|BPQ|v|P|powder|#ecd07c|#ecd07c|1001100|Besan,Roasted#d4a854,Ladu coarse,Farinata
Rice flour|n|BPQ|v|P|powder|#fcfaf4|#fcfaf4|0000000|White,Brown#e4d4b4,Glutinous Mochiko,Roasted,Idiyappam
Cornflour|n|BPJ|v|P|powder|#fcf6dc|#fcf6dc|0000000|Fine white,Blue masa#8c94a8,Yellow polenta#f0c848,Masa harina#ecd89c
Tempura batter|n|Q|e|Q|bowl|#f8ecc4|#f8ecc4|0000010|Ice-cold,Beer,Sparkling,Turmeric#ecc44c
Breadcrumb|n|PG|v|P|powder grain=1|#dcb070|#dcb070|1010100|Panko#f0dcb0,Sourdough,Italian,Rye#8c5c38,Brioche
Bread|n|EX|v|B|loaf|#b8743c|#f4e4c0|1010010|Sourdough,Rye#6c4024,Ciabatta#dcb884,Focaccia,Pumpernickel#3c2418,Laadi Pav,Baguette,Bannock
Flatbread|n|EW|v|B|disc|#e4c48c|#f0dcb0|1010010|Naan,Pita,Corn Tortilla#ecc864,Lavash,Bhakri#c8b49c,Injera#a88c78,Roomali,Phulka
Pasta|n|OG|v|G|nest t=.028|#f0d48c|#f0d48c|1000000|Spaghetti,Tagliatelle*1.1,Squid-ink-style Charcoal#28282c,Spinach#8ca45c,Beet#b84c64,Capellini*.8,Bucatini
Wheat noodle|n|OG|e|G|nest t=.036|#f0dca4|#f0dca4|1000000|Ramen#f0cc6c,Udon*1.4,Hakka,Lamian,Yakisoba
Buckwheat noodle|n|OG|v|G|nest t=.034|#8c7460|#8c7460|1001100|Soba,Naengmyeon,Juwari,Pizzoccheri*1.4
Rice noodle|n|OG|v|G|nest t=.026|#fbf8f0|#fbf8f0|0000000|Vermicelli,Pho,Pad Thai,Idiyappam,Glass mung#e4ece8
Pastry|n|WB|m|B|sheet fold=1|#f4e4bc|#f4e4bc|1010040|Puff,Filo,Shortcrust,Choux-style,Khari
Rice paper|n|W|v|B|disc thin=1|#f6f6f2|#f6f6f2|0000000|Bánh tráng,Black sesame#c8c4bc,Brown rice#dccca8,Lentil papad#ecd48c
Dumpling wrapper|n|W|v|B|sheet stack=1|#f8f0d8|#f8f0d8|0000000|Wonton,Gyoza,Momo,Modak rice#fcfcf8,Spinach#a8c078
Olive oil|n|F|v|Q|bottle|#b8a428|#b8a428|0001050|Arbequina,Koroneiki,Picual,Frantoio,Taggiasca,Lucques
Sunflower oil|n|F|v|Q|bottle|#f0cc4c|#f0cc4c|0000050|Cold-pressed,High-oleic,Refined,Wood-pressed
Groundnut oil|n|F|v|Q|bottle|#e8b848|#e8b848|0000150|Kachi ghani,Filtered,Roasted#b87c2c,Gujarati
Coconut oil|n|F|v|Q|jar|#fcfcf8|#fcfcf8|1000050|Virgin,Keralan roasted#ecdca4,Fractionated,Copra
Avocado oil|n|F|v|Q|bottle|#7c9c34|#7c9c34|0001050|Hass,Michoacán,Kenyan,Lime-pressed
Egg|n|XBJU|e|M|egg n=3|#dca47c|#f4b42c|0010230|Hen,Duck#c8d8d0,Quail*.65#dccca8,Araucana#a0c4c4,Marans#7c3c24,Desi#e8cca4
Egg white|n|UJ|e|Q|bowl|#fbfbf6|#fbfbf6|0010100|Hen,Duck,Aged 3-day,Pasteurised
Aquafaba|n|UL|v|Q|jar|#e4d4a4|#e4d4a4|0010100|Chickpea,White bean,Reduced,Rajma#c49488
Tofu|n|XU|v|D|block w=.85 h=.45 d=.6|#fbf7e8|#fbf7e8|0000210|Silken,Firm,Smoked#c89c64,Momen,Puffed Aburaage#dca44c,Black soy#a8a098
Soy milk|n|LU|v|Q|milk|#f6eed4|#f6eed4|1000210|Unsweetened,Black soy#b8aca4,Fresh Taiwanese,Barista
Oat milk|n|LU|v|Q|milk|#ecdcb8|#ecdcb8|2000010|Barista,Toasted,Prairie,Vanilla
Almond milk|n|LU|v|Q|milk|#f6eedc|#f6eedc|1000010|Unsweetened,Badam#ecd48c,Roasted,Orgeat
Coconut milk|n|LU|v|Q|milk|#fdfcf8|#fdfcf8|2000040|Thick,Thin,Toasted#e4d0a4,Kerala first-press,Thai
Agar|n|J|v|P|powder flake=1|#f8f6ec|#f8f6ec|0000000|Kanten,Flake,Powder,China Grass
Pectin|n|J|v|P|powder|#f4e4c4|#f4e4c4|0100000|Apple,Citrus,Low-sugar,NH
Gelatine|n|J|a|P|powder cry=1|#f0dcA0|#f0dca0|0000000|Leaf,Powdered,Bovine,Fish
Tapioca pearl|n|GJ|v|G|pile el=sphere s=.1 n=60 trans=1|#fbf9f2|#fbf9f2|1000000|Sabudana,Black Boba*1.4#2c1c18,Mini*.6,Green Pandan#8cc06c
Yeast|n|C|v|P|powder grain=1|#c8a878|#c8a878|0001200|Baker's,Champagne,Ale,Osmotolerant
Koji|n|CG|v|P|pile el=grain s=.1 n=90 fuzz=1|#f4f2dc|#f4f2dc|3000400|White rice,Barley,Yellow,Black Awamori#4c4c44
Sourdough starter|n|CB|v|Q|jar|#ecdcb4|#ecdcb4|0300100|Wheat,Rye#a88c68,San Francisco,Hundred-year
Bacterial culture|n|C|v|P|powder|#fbf8ec|#fbf8ec|0200000|Lacto brine,Kombucha SCOBY#c8985c,Tempeh Rhizopus,Water kefir#ecdcb4,Kanji
Flattened rice|n|G|v|G|pile el=flake s=.12 n=70|#fbf8f0|#fbf8f0|1000000|Thick Poha,Thin Poha,Red#b8705c,Nylon
Couscous|n|G|v|G|pile el=sphere s=.05 n=170|#ecd498|#ecd498|1000000|Fine,Pearl*1.7,Whole wheat#c8a468,Maftoul*1.5#a88050
Bulgur|n|G|v|G|pile el=tetra s=.075 n=110|#c8984c|#c8984c|1000100|Fine,Coarse*1.3,Freekeh#8c8448,Red
Rum|n|Z|v|Q|bottle|#a8541c|#a8541c|2001000|Jamaican,Agricole#ecdc9c,Old Monk,Demerara,White#f0f0ec
Vodka|n|Z|v|Q|bottle|#e8f0f4|#e8f0f4|0001000|Rye,Potato,Wheat,Prairie Grain
Brandy|n|Z|v|Q|bottle|#b05c1c|#b05c1c|2101000|Cognac,Armagnac,Calvados,Pisco#f0ecd8,Nashik
Apple wood|n|K|v|K|wood|#a4683c|#d8a470|0001000|Orchard,Bark-on,Green,Barrel
Hickory|n|K|v|K|wood|#7c5030|#b88454|0002000|Shagbark,Pignut,Southern,Double-smoked
Oak|n|K|v|K|wood|#8c6440|#c49c6c|0002000|Post,White,Whisky-barrel#5c3820,Wine-barrel#6c3034
Mango wood|n|K|v|K|wood|#9c6c3c|#d0a468|1001000|Konkan,Deccan,Bark-on,Seasoned
Charcoal|n|K|v|K|coal|#28262a|#28262a|0002000|Binchotan,Coconut-shell,Lump hardwood,Bamboo
Hay|n|K|v|K|hay|#d0b458|#d0b458|1001000|Alpine meadow,Alfalfa#8c9c4c,Wheat straw,Clover
Coconut husk|n|K|v|K|hay|#8c5c34|#8c5c34|1001000|Konkan,Kerala,Goan,Sri Lankan
`;

// Which places in PLACES are open at a given step (step 0 is the first pick).
export const PLACES_OPEN = [36, 3, 2, 1];

function parseShape(s) {
  const [kind, ...rest] = s.trim().split(/\s+/);
  const o = { kind };
  for (const r of rest) {
    const [k, v] = r.split('=');
    o[k] = v === undefined ? 1 : (/^-?\.?\d/.test(v) ? parseFloat(v) : v);
  }
  return o;
}

export const FOODS = RAW.trim().split('\n').map((line, id) => {
  const c = line.split('|');
  if (c.length !== 10) throw new Error('Pantry line has ' + c.length + ' columns: ' + line);
  const [name, fam, kinds, diet, group, shape, skin, flesh, taste, vars] = c;
  const varieties = vars.split(',').map(v => {
    const m = v.match(/^(=?)([^#*]+?)(\*[\d.]+)?(#[0-9a-fA-F]{6})?(\*[\d.]+)?$/);
    if (!m) throw new Error('Bad variety: ' + v + ' in ' + name);
    const sc = m[3] || m[5];
    return { name: m[2].trim(), solo: !!m[1] || m[2].toLowerCase().includes(name.toLowerCase()), color: m[4] || null, scale: sc ? parseFloat(sc.slice(1)) : 1 };
  });
  const g = GROUPS[group];
  return {
    id, name, fam: FAMILIES.findIndex(f => f.id === fam), kinds, diet, group,
    shape: parseShape(shape), skin, flesh,
    taste: [...taste].map(Number), varieties,
    // forms of this food before "place" is chosen
    forms: varieties.length * g.cond.length * g.cut.length,
  };
});

export const TASTES = ['Sweet', 'Sour', 'Salty', 'Bitter', 'Savoury', 'Rich', 'Hot'];
