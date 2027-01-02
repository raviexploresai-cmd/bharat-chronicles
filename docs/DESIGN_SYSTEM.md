# Design system

## The idea

The page behaves like a good museum room: plain walls, strong objects, and a label that tells you what you are looking at and how anyone knows. Three things carry the look.

1. **Each age has the colour of a material of its time.** Terracotta for the Indus cities, polished sandstone for the Mauryas, a Persian tile blue-green for the sultanates, indigo for the Company's century. An article takes the colour of its age, so a reader feels the move from one century to another.
2. **The forms come from the subject.** The front page opens with an arcade whose arches change from age to age. The journey is written on palm leaves, the discoveries lie in the side of a trench, and eight objects stand at one true scale.
3. **Doubt is visible.** Uncertain dates fade at the ends. Uncertain outlines are dashed. Evidence has seven named marks.

## Colour

All values are in `src/styles/tokens.css`.

| Name | Light | Use |
| --- | --- | --- |
| `--paper` | `#f7f3e9` | The page |
| `--card`, `--leaf` | `#fcfaf4`, `#ece2cd` | Raised and tinted surfaces |
| `--ink`, `--ink-2`, `--ink-3` | `#1b1a24`, `#47424f`, `#655f6b` | Text, second text, notes |
| `--night`, `--night-2` | `#121839`, `#1c2450` | Dark rooms, and the ground of the dark theme |
| `--gold`, `--gold-line`, `--gold-hi` | `#8a6420`, `#b48f45`, `#dcbf7e` | Rules, marks, buttons on dark |
| `--link` | `#27397a` | Links |

Each age has three tones: `--age` draws shapes, `--age-field` lies under ivory text, `--age-text` is dark enough for words on paper. They are set by `data-age` on any element.

| Age | `--age` | Age | `--age` |
| --- | --- | --- | --- |
| Stone Age | `#7c766c` | Kingdoms and Temples | `#66753f` |
| First Farmers | `#b0764d` | Sultanates and Vijayanagara | `#1f757e` |
| Indus Age | `#b8472b` | Mughal Age | `#923436` |
| Vedic Hymns and Iron | `#56666f` | The Company's Century | `#2f4390` |
| Magadha and the Mauryas | `#ab8a58` | The Raj and Freedom | `#55504a` |
| Kushans and Satavahanas | `#4f6c7f` | After 1947 | `#2f5b45` |
| The Guptas | `#bc8f2c` | | |

The dark theme is drawn separately, not inverted. It follows the reader's system and can be switched by hand.

## Type

| Face | Job |
| --- | --- |
| **Eczar** | Titles. Designed for Latin and Devanagari together, with strong, carved shapes. |
| **Tiro Devanagari Sanskrit** | Running text. A calm book face with all the marks that Sanskrit names need. |
| **Anek Latin** | Labels, menus, tables, captions. It has sister faces for nine Indian scripts, ready for later languages. |
| **Noto Sans Brahmi** | Ashoka's own letters |

All four are open fonts served from this site. Sizes run from `--s0` (13 px) to `--s7` (up to 99 px) and grow with the window. System fonts stretched to the same measure stand in while the real ones load, so lines hardly move.

## Layout

`.wrap` centres the content at 84 rem. `.lead` is the opening sentence. `.sec-head` is a heading with a short text beside it. On the page of an age the text runs down the left; the right column holds the main facts, a list of the sections and the map, and the map stays in view while the text is read. On a phone the facts come first and the map follows the text. `.flush` lets a last section touch the footer. `.night` and `.fieldage` turn a section into a dark room or a field of the age's colour. Vertical space between sections is `--band`.

The site is checked at 390, 820, 1280 and 1440 pixels.

## Movement

Movement explains or it is left out: the arches of the opening rise once, the atlas glides to a state, the relief model turns to the place described. All of it stops when the reader's system asks for reduced motion.

## Access

- Text meets WCAG AA contrast in both themes. Targets are at least 24 pixels wide and high, or have a larger equivalent beside them.
- Everything works by keyboard, with a visible focus ring and a link to skip the menu.
- The atlas has a list beside it that names all it shows. The web of connections and the family charts have a list or a table.
- Colour never carries a meaning alone. Lines also differ in dash, and marks in shape.
- Pictures have descriptions. All 1,046 were compared with the pictures by eye.

## Pictures

No generated pictures, no invented portraits, no pictures without a known licence. A picture is never tinted or cut in a way that changes what it shows. Its credit stands beside it.

At the top of a biography the picture is cut to an upright arch. The field `focus` of its record says which part must stay in view: the head of an animal, the painter at the edge of the scene, one whole face of a coin.

In a long article an upright or square picture stands beside the text, a third of the column wide, and a broad one fills the column. Tables, maps and broad pictures start below whatever stands beside the text, and a heading wraps next to it. On a phone everything stands in one column.
