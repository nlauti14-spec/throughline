# Through Line

A daily chain of seven trivia clues, where each answer leads to the next.
Works offline and can be added to a phone's Home Screen.

## Files

- `index.html` - the app, including all 7 chains
- `sw.js` - offline support. **Bump `VERSION` in this file whenever any file changes**, or phones keep the old copy.
- `manifest.webmanifest`, `icons/` - Home Screen name and icon (`icons/source/icon.svg` is the drawing)
- `fonts/` - Fraunces and Inter (SIL Open Font License), bundled so the app looks right offline

Progress (which days are finished) is stored on each device (`localStorage`, key `throughline-v1`).

Originally built as a Claude artifact.

## Feature ideas

**Suggest a feature** in the app saves ideas on the device and submits them as GitHub issues on this repo
(filled in, then confirmed on GitHub). The code is `ideas.js`, the same file in every app.
