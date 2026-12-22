# Design rules

**Choose in the water, read on the plate.** In Persona 3 Reload the item you pick turns into a white plate. Here the plate opens and becomes the page. Blue is where you choose, white is where you read.

Every screen follows these rules, from the boot screen to the 404 page. A page is a `PlateHero`, a deep field with things to pick, and a white `PlateSheet` to read.

## Colour

Tokens are in `src/styles/theme.css`. The hidden Dark Hour only swaps the two blues for greens (`menu.css`).

| Token | Use | Text on it |
|---|---|---|
| `--field-sky` | Key-art blue: header, hero | `--ink` only (8.1:1). White fails at 2.4:1 |
| `--field-deep` | Under the water: lists to pick from, page end | White (6.2:1) |
| `--plate` | The picked item and every reading surface | `--ink`, `--ink-soft`, `--field-deep`, `--mark` |
| `--mark` | The selected thing and the primary button's edge | White (5.5:1). Never on blue as text |

## Type

- Anton (`--font-display`): the name, project names, navigation and one title per page.
- Montserrat (`--font-body`): everything else. Sentence case, 17px or larger, lines up to about 65 characters. Form labels and facts may go down to 15px.
- No small tracked capitals, codes, or labels above headings.

## Shape

- A slant (`--slant`, 14°) means "you can pick this". Buttons, navigation and rows slant.
- Anything you read sits straight.
- No cards inside cards, and no borders to separate text. Use space.

## Motion

- One big move per page: `PlateSheet` opens from a slanted plate into the white page.
- Selections snap (about 200ms). `Waterline` drifts behind them.
- No typewriter text and no fade on every block.
- Reduced motion shows the finished state.

## Navigation

- `PlateLayout` carries the header: back arrow, sections, music, settings. No tabs inside a page.
- A small ink mark beside a section means it has not been opened yet. No popups.
- Every page ends with one button to the next unopened section.

## Content

- Facts come from `src/data`. Never invent dates, results or employment.
- Project status ("Verified implemented", "Research prototype") stays visible beside the project.
- No photo of the site's owner. The name is the picture.
