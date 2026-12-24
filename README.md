# सनातन ज्ञान कोष (GFG-Style Structured Knowledge Platform)

## Quick Start
```bash
npm install
npm run dev
```
Open `http://localhost:5173` in your browser.

## Architecture
- **15 Main Parts** are pre-structured in `src/data/curriculum.js`.
- **Part 1 (सनातन धर्म का परिचय)** is fully written in `src/data/part1Content.js` (all 6 subparts with Sanskrit shlokas, tables, citations, and takeaways).
- **LocalStorage Features:** Reading Progress (Mark as Read), Bookmarks, Personal Notes per topic, Font Size (`A- / A+`), and Light (Warm Parchment) / Dark (Museum Slate) theme.
- **Easy Expansion:** To add Part 2, Part 3, etc., simply create `src/data/part2Content.js` and register it in `src/data/contentRegistry.js`.
