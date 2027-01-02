# Historical research standards

## Rules

1. **Nothing is invented.** No made-up quotation, number, date, source, catalogue number, portrait or border. If something is not known, the page says so.
2. **Every published article has at least one source**, and the sentence that needs support carries the note.
3. **Evidence and interpretation are kept apart.** The ledger "How we know" at the end of an article takes its main statements and says what each one rests on.
4. **Disagreements are shown.** The nine largest have pages of their own under Open questions.
5. **Belief is described as belief.** What a community holds about its past is reported as such, with respect, and is neither proved nor mocked.
6. **Violence is reported without praise or excuse.** Numbers of the dead come with their source and their doubt.
7. **The past is not given modern borders or nations.** Today's countries are named only to help readers find a place.

## The seven marks

| Mark | Use it when | Do not use it when |
| --- | --- | --- |
| Directly documented | A record of the time says so and survives | Only a later copy or chronicle says so |
| Archaeologically supported | Dated or excavated remains show it | The find is known only from a report nobody can check |
| Broad scholarly agreement | Most specialists infer it from several kinds of evidence | One famous author argued it |
| Traditionally recorded | Later texts or a community say so | A contemporary record also exists |
| Disputed | Specialists disagree and the evidence allows it | The dispute is only outside scholarship |
| Approximate | A date, number or size is an estimate | The exact figure is in a source |
| Unknown | The evidence does not answer | Nobody has looked yet; say that instead |

949 statements are marked in this edition: 195 documented, 26 archaeological, 66 agreed, 159 traditional, 415 disputed, 62 approximate and 26 unknown.

## Which sources come first

1. Records of the time: inscriptions, coins, letters, official papers, dated manuscripts, in published editions.
2. Excavation reports, museum records, archives.
3. Books and articles from university presses and peer-reviewed journals.
4. Reference works by museums, UNESCO and archaeological services.

Encyclopaedias open to anyone and social media may help to find a source. They are never cited as one. A blog is cited only if it belongs to a library, a museum or a named historian. One article, on Komaram Bheem, cites a local website for stories about his youth, and calls them stories.

## Dates and names

- Years are BCE and CE. There is no year 0. In the files, BCE is a negative number.
- "About" is used whenever a date is an estimate, and the timeline then fades the ends of the bar.
- Names follow common use in English-language scholarship. Other names are listed under `alt`.
- Inscriptions and texts are quoted only from published translations, with the translator named.

## Sensitive subjects

For the Aryan question, conversions, temple destruction, caste, famines, 1857 and Partition, an article must give the evidence, name the main positions, avoid motives that no source states, and use no word that belongs to one side of a present quarrel.

## What has and has not been done

This matters, so it is stated plainly.

- The articles were **drafted by an AI system** from published scholarship. The About page tells readers so.
- **Each source was confirmed to exist.** [SOURCES_AND_BIBLIOGRAPHY](SOURCES_AND_BIBLIOGRAPHY.md) says how. That is not the same as reading each cited book again beside each sentence, which was not done. For the 34 biographies of 25 December 2026 and the 60 regional articles of 26 December every sentence was compared with what had been read of its sources. Often that was an extract, a review or a reference article and not the whole book. The register says which. For the 26 articles on everyday life and work of 26 December the quotations, figures, names and dates that carry a note were compared in the same way. Statements without a note, such as how a weekly market or a school day went, are common knowledge in the literature and were not each traced to a page.
- **No historian, archaeologist or community has reviewed the text.** This is the most valuable next step for the quality of the site.
- Museum objects follow the museums' own records.
- Software checks that dates are in order and fit the age an entry is filed under, and that links and notes lead somewhere. It cannot check whether a sentence is right.

## Correcting a mistake

1. Find a source that settles the matter and confirm that it exists.
2. Correct the article and, if needed, the statement in its ledger. Set `reviewed` to today.
3. Write one line in [CHANGELOG](CHANGELOG.md) under "Corrections": page, what was wrong, what is right, source.
4. Run `npm run build`.
