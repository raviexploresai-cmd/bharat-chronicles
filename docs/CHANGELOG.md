# Changelog

## First edition, 24 December 2026

**Content.** 558 entries and about 112,000 words. 482 pictures with their licences. 480 registered sources. 2,334 relationships. Atlas data from 10,000 BCE to 1947.

**Site.** Front page in 21 parts. Thirteen ages. Atlas with time machine, layers, regions and a list for reading. Timeline in ten streams. Web of connections with a path finder. Comparison of nine states and civilisations. Eight family charts. The road to 1947. Relief model of the land. Six activities. Object, monument, document and people lists with filters. Picture archive. Regional histories. Open questions. Search. Light and dark themes.

**Found and put right during testing.**

- On screens about 1,280 pixels wide, the last of the "eight things, true to size" on the front page ran off the edge.
- Family names ran off the edge on tablets.
- The atlas loaded two relief pictures on a phone where one would do. Its pictures are now 60 per cent smaller.
- The map in the atlas ended in a hard line. It now fades out.
- The list beside the atlas used article titles where the state had another name at the time: "Mysore under Haidar and Tipu" in 1690. It now uses the names on the map.
- Calicut was tied to the article on Muziris. It now leads to Kerala.
- 26 picture descriptions did not match their pictures.

## Published, 24 December 2026

The site went online at <https://bharat-chronicles.bharat-equity-intelligence.workers.dev>. A settings file for Cloudflare Workers was added, and the address was set in `site.config.mjs`.

## The 13 ages in full, 24 December 2026

- Each of the 13 ages grew from about 280 words to between 950 and 1,300, with sections, more pictures, comparison tables where they help, and five or six statements marked by the kind of evidence behind them.
- Twelve sources were added, among them Clarkson 2020 on people in India before and after the Toba eruption, Wedage 2019 and Langley 2020 on the Fa-Hien Lena cave, Green 2021 on the Indus cities without kings, and Solanki 2025 on the river droughts.
- Three pictures were added: Robert Bruce Foote, a wall of animals at Bhimbetka, and the dolmens of Hirebenkal.
- The page of an age now has its main facts and a list of its sections beside the text.

## Ten large subjects in full, 24 December 2026

- The Indus civilisation, the Mauryas, the Guptas, the Cholas, Vijayanagara, the Delhi Sultanate, the Mughals, the Marathas, the East India Company and the Raj grew from about 270 to 550 words each to between 1,150 and 1,450. Each has sections on how people lived and how we know, tables of rulers or offices, more pictures and maps, and four to six statements marked by the kind of evidence behind them.
- 77 sources were added. Among them are the Damodarpur copper plates (Basak 1919), South Indian Inscriptions II (Hultzsch 1891), the *Tarikh-i Firuz Shahi* of Barani, Gangaram's *Maharashta Purana*, Mill's petition of 1858 and answers from Hansard.
- Seven pictures were added, among them an English officer's plan of Angre's island fort, James Wales's portrait of Madhavrao II with Nana Phadnavis, and the stacking room of the Patna opium factory.
- The key under a map inside an article names a state by its entry when the map draws it in several parts, and the build stops if a state in the list is not drawn in that year.
- A table or a broad picture no longer slides beside another picture, on any page.

## Ten people in full, 24 December 2026

- Ashoka, the Buddha, Mahavira, Akbar, Shivaji, Rabindranath Tagore, Gandhi, Jinnah, Nehru and Ambedkar grew from between 200 and 490 words each to between 1,080 and 1,480. Each tells a life in sections, keeps what the documents say apart from what later tradition says, ends with how the person has been judged since, and marks three to eight statements by the kind of evidence behind them.
- 97 sources were added. Among them are discourses of the Pali Canon in translation, Jacobi's *Jaina Sutras* (1884), Akbar's sayings in the *Ain-i Akbari*, the letters of Tagore and Gandhi, Ambedkar's *Waiting for a Visa* and the texts of the Communal Award and the Poona Pact, Nehru's attack on himself of 1937, and Jinnah's speech of 11 August 1947.
- 23 pictures were added, among them the relief from Kanaganahalli with Ashoka's name, two pages of the *Akbarnama*, a page of Tagore's manuscripts, and the leaflet that called people to Mahad in 1927.
- The title of an entry now fits into the sentence that links to it. "The The Chola Empire" and slips like it stood on 56 pages. The test that reads every page now looks for doubled words and for marks of the text format that were never turned into HTML; it found two of those as well.
- Links inside a table can have words of their own. In a table whose first column has no heading, screen readers now hear the first cell as the name of the row.

## Corrections

Mistakes of fact found after publication are recorded here: date, page, what was wrong, what is right, source.

| Date | Page | It said | Correct | Source |
| --- | --- | --- | --- | --- |
| 24 December 2026 | The Indus Civilisation | The discovery was announced in January 1924 | September 1924, in the *Illustrated London News* | Lahiri, *Finding Forgotten Cities* |
| 24 December 2026 | The Maurya Empire | The Mauryas were the first in the region to use dressed stone on a large scale | Builders at Dholavira had dressed and polished stone two thousand years earlier. What was new under the Mauryas was the size: single blocks of up to fifty tonnes | Bisht, *Excavations at Dholavira 1989–2005* |
| 24 December 2026 | Akbar, the Marathas, the East India Company, Vijayanagara | The keys of four maps named a state after one of its parts: "Bidar" for all the Deccan sultanates, "Thanjavur Marathas" for the Marathas in 1760, "Danish" for the Company in 1805, "Raichur Doab" for the Bahmani sultanate | The names of the states | The outlines of the atlas |
| 24 December 2026 | Gautama Buddha | Early texts say only that his family was well off | One early discourse has him speak of lotus ponds, cloth from Varanasi and a house for each of the three seasons | Anguttara Nikaya 3.38 |
| 24 December 2026 | The Constitution of India | The notes to two remarks by Ambedkar led to the debate of 14 August 1947 | He spoke about borrowing from the Act of 1935 on 4 November 1948, and about a "life of contradictions" on 25 November 1949 | *Constituent Assembly Debates*, vols. VII and XI |
| 24 December 2026 | 26 articles, among them the Kalinga War, Coinage, Sufism and the Rigveda | In the box of main facts, two facts had run together on one line, the second under the name of the first | One line for each. The build now stops at such a line | The records of the entries |
