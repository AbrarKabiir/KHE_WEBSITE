# KHE design system

## Identity

The KHE mark pairs a house with two trees. Use the signet and wordmark together in the header and footer, and the signet alone where space is limited. Leave clear space around the canopy and roofline. The public pages use original estate photography, including the playing field, the surrounding buildings and shaded lanes.

## Colour and type

| CSS token | Value | Use |
| --- | --- | --- |
| `--paper` | `#F7F6EF` | Page canvas |
| `--ink` | `#183C30` | Primary text |
| `--forest` | `#143D2D` | Primary actions and selected controls |
| `--muted` | `#52655A` | Supporting text on light surfaces |
| `--line` | `#D6D9CC` | Dividers and secondary boundaries |
| `--gold` | `#C4A365` | Short ornamental rules |

Baskervville sets editorial headings and large estate statistics. Italics emphasise part of a heading. DM Sans sets controls, captions, forms and body text. Both fonts ship with the application. Body copy starts at 16 pixels. Use text and shape alongside colour for selected, unavailable and office states.

## Layout and photography

Use the shared shell for consistent page margins. At desktop widths, a single row contains the navigation and the home page opens with a full-width photograph. The three-column gallery becomes two columns on small screens. Album controls wrap across rows, keeping each category visible.

Keep the camera's original lighting and the subject's proportions. Grid thumbnails use a consistent crop. The full photograph fits inside the gallery viewer. All public derivatives have a source entry in the asset manifest. Estate models use the labelled schematic plan and front-view flat convention.

## Interaction

The hero photograph advances on request. Keep both direction controls labelled and announce the current view. The gallery supports arrow keys, a visible close button and Escape. After closing the viewer, restore focus to the opening thumbnail. Provide a visible keyboard focus indicator, a skip link and descriptive route titles. Honour reduced-motion preferences for transitions and the explorer.

Resident and office workflows use short labels, visible field names and explicit feedback. Keep building, flat and staircase side visible together wherever a user selects or verifies a unit.
