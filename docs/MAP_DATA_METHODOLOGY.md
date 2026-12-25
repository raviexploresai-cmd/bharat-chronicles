# Map data: where it comes from and how far to trust it

## The short version

The atlas shows about where a state's power was felt, not where a line ran. Most of its outlines come from one published dataset, simplified and corrected for this site. Treat every one of them as an estimate unless it is marked "Documented".

## Sources

| Data | Source | Licence |
| --- | --- | --- |
| Outlines of states | **Cliopatria**: James S. Bennett and others, "Cliopatria: a geospatial database of world-wide political entities", *Scientific Data*, 2025, [doi:10.1038/s41597-025-04516-9](https://doi.org/10.1038/s41597-025-04516-9); data at Zenodo, 10.5281/zenodo.13363121 | CC BY 4.0; changes were made |
| Coasts, lakes, rivers | [Natural Earth](https://www.naturalearthdata.com/) | Public domain |
| Heights | [Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/), by Mapzen and Tilezen, from SRTM, GMTED2010 and ETOPO1 | Open data with attribution |
| Sites, towns, battles | The `place` field of each entry | This site |
| Ashokan edicts | `data/atlas/edicts.yaml`, from Hultzsch 1925 and Dhammika 1993 | This site |
| Old maps in "Two maps, one place" | William Faden 1793 and 1800; Charles Joppen, *Historical Atlas of India*, 1907 | Public domain |

## Projection

Lambert conformal conic, standard parallels 12° N and 32° N, centred on 22° N 79° E. The map is 1,000 units wide and one unit is 4.3 km. `src/lib/projection.ts` and `tools/map/proj.py` hold the same formula; change both or neither. The wide map of the Indian Ocean uses a plain grid of latitude and longitude, true to scale at 20°.

## Outlines

The file `public/atlas/extents.json` has 1,379 outlines. Each has a name, first and last year, a class and a shape. Several outlines in a row show one state as it grew and shrank.

| Class | Outlines | Meaning |
| --- | ---: | --- |
| Documented | 208 | Borders fixed by treaties, surveys or administrative records, such as the provinces listed for the Mughal empire |
| Approximate | 619 | Core known from inscriptions, coins or chronicles; the edge is an estimate |
| Scholarly reconstruction | 134 | Inferred from later texts, finds or the spread of inscriptions |
| Core area only | 27 | A sketch of the heartland, made for this site from published descriptions |
| Tributary or dependent | 18 | Rulers who kept their thrones under another power |
| Contested ground | 2 | Changed hands, or was claimed by more than one state |
| Neighbouring state | 371 | States outside the subcontinent, drawn pale for orientation |

`data/atlas/polity-map.yaml` lists every record that is used, with its class and the reason. Its first lines explain how part of a record can be cut out, and how the outline of one year can stand for others. `data/atlas/editorial-zones.yaml` holds the 38 sketches made for this site.

## What was changed

- **Mughal rule ends in 1757 on the map.** The dataset runs on to 1857. By then the emperor held a palace.
- **The early great states and the Indus cities** are zones and points. The dataset drew crosses round each city, which looked like knowledge that nobody has.
- **Kashmir.** The shapes of the Karkota, Utpala and Lohara dynasties reached the Pamirs, on the word of a chronicle written centuries later. They are replaced by one outline of the valley and its surroundings.
- **Delhi.** The five dynasties share the dataset's outline for the Sultanate and one article.
- **The Huns.** Hephthalites and Alchon Huns are one record in the dataset and are shown as one.
- **Princely states.** About 565 existed in 1947. Ten have outlines: Hyderabad, Kashmir, Mysore, Travancore, Manipur, Tripura, Cooch Behar, the Khasi states (as one), Sikkim and Kalat. The rest lie inside British India, and the notes say so. In the dataset Hyderabad, Mysore and Awadh vanish into the Company's land about 1800, and Kashmir into the Raj from 1885 to 1946. Here Kashmir keeps the outline of 1947. The other three, and Travancore, are sketches.
- **Sketches of Awadh (1802 to 1856), Hyderabad (1799 to 1947) and Mysore (1800 to 1947)** follow the boundaries, limits and areas in the *Imperial Gazetteer of India* and the *Encyclopaedia Britannica*. Their areas come within 3 per cent of the printed ones, and all 84 towns tested, 44 inside and 40 outside, lie on the right side of the line. Berar, which was under the Nizam until 1853, is left out.
- **Hill and border states.** The dataset leaves out Manipur, the Koch kingdom, Tripura, the Kachari kingdom, Jaintia and the Khasi states, Sikkim, Ladakh, Kalat and Coorg. They are sketches made for this site from the limits and areas printed in the *Imperial Gazetteer of India* and the *Encyclopaedia Britannica*, and where an area is printed, the sketch comes within 7 per cent of it. The printed figures are of the nineteenth century or later. For the time before that an outline shows the heart of the state, and its note says what is doubtful.
- **Ceylon** is cut out of the Company's land and of the Raj. It was a colony of its own from 1802. The records named Portuguese, Dutch and British Ceylon show the interior, which was the kingdom of Kandy until 1815, and bear its name here. Before 1595 the island is shown under its own kings, since the Portuguese had a fort and an ally there, not a province. Jaffna is drawn until Portugal annexed it in 1619.
- **Burma** is cut out of the Raj from 1937, when it was given a government of its own.
- **1947.** The dataset already has India and Pakistan in that year. The atlas keeps the outline of 1946, so that no border of today appears.
- **Goa.** From 1582 to 1639 the dataset files it under Spain, whose king also ruled Portugal. It stays Portuguese here. For 1706 to 1708 it is ten times too large in the dataset; the outline of 1705 is used.
- **Left out:** Sindh under the Talpurs (1820 to 1894 in the dataset, which conflicts with its conquest in 1843) and records of European home countries.
- **Modern reservoirs** were removed from the lakes.

## Known weaknesses

- **1857 and 1858.** The dataset leaves out the districts in revolt, and so they are blank on the map. Their edge is a guess, like every line drawn through a war.
- Awadh, Mysore, Hyderabad and Travancore are sketches with a few dozen corners. They leave out scattered pieces of land that belonged to them.

- The outlines were made for the whole world and are coarse. Many small states are missing, and so are all the peoples who lived without a king, such as the Nagas. An empty area on the map is not empty land.
- Nine capitals fall outside their own state's outline and are therefore not drawn: Belur, Aurangabad, Raigad, Senji, Keladi, Thanesar, Jaipur, Dhanyakataka and Chandragiri. A test keeps this list honest.
- The Kushan state is cut by the northern edge of the map.
- **Rivers follow their present beds.** The Brahmaputra moved after 1787, the Tista in the same flood, the lower Indus many times, and the Ghaggar-Hakra is now mostly dry.
- **Routes are schematic.** They join places named in a source. They do not trace a road. The stages of the route to Ladakh have no source of their own and are marked as schematic like the others.
- Places are given to about two decimals of a degree, roughly one kilometre. Ancient sites whose position is argued over say so in their article.
- The relief model shows heights sixteen times too tall. At true scale the subcontinent would look flat.
- The old maps were fitted over each other by matching visible features. The mean error is one to two pixels at the size shown.

## Modern borders

No international border of today is drawn on any map of this site. Present country names appear in the text only. This was a choice: several of those borders are disputed, and none of them helps to explain the past.

## Making the data again

The programs are in `tools/map/`. They need Python 3 with numpy, scipy, shapely, PyYAML and Pillow, and the source files, which are too large for the repository.

```bash
python tools/map/build_atlas.py  <natural-earth dir> <cliopatria.geojson> data/atlas public/atlas
python tools/map/build_relief.py <terrarium tiles, zoom 7> public/atlas
python tools/map/build_ocean.py  <terrarium tiles, zoom 5> <natural-earth dir> public/atlas
node   tools/map/build_base_svg.mjs
```

To change what is drawn or its dates, edit the YAML files and run the first command again. To add a capital, an edict, a moment or a route, edit the YAML file; the build reads those directly.
