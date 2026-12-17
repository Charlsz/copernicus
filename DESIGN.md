---
name: Copernicus
description: A daily NASA paper in black ink on near-white, set in Inter, with a feature rail and full-width evidence.
colors:
  paper: "#FDFDFC"
  ink: "#111111"
  muted: "#666663"
  faint: "rgba(17, 17, 17, 0.06)"
  rule: "rgba(17, 17, 17, 0.14)"
  focus: "#2458C6"
  spaceBlack: "#000000"
  darkMuted: "#A6A6A3"
  flairPurple: "#A5A6F6"
  flairGreen: "#7BD88F"
  flairYellow: "#FFD36E"
  flairCoral: "#FF9BB3"
typography:
  lead: { fontFamily: "Inter", fontSize: "clamp(2rem, 4vw, 3.5rem)" }
  page: { fontFamily: "Inter", fontSize: "clamp(1.75rem, 3vw, 2.25rem)" }
  title: { fontFamily: "Inter", fontSize: "1.5rem" }
  lede: { fontFamily: "Inter", fontSize: "1.125rem" }
  body: { fontFamily: "Inter", fontSize: "1rem" }
  small: { fontFamily: "Inter", fontSize: "0.875rem" }
rounded:
  media: "8px"
  pill: "999px"
---

# Design System: Copernicus

## Overview

**Creative North Star: "The Ephemeris Ledger"**

A daily paper made of NASA evidence. Photographs run large, measurements are drawn to scale, and the interface stays quiet around them. The tokens live at the top of `app/globals.css`.

## Colors

Ink on paper, with a dark theme that swaps the two. Muted text meets 4.5:1 contrast in both themes.

- **The Ink-Only Rule.** No decorative accent colours. Colour comes from the photographs.
- **The Focus Exception.** Focus Blue appears only as a keyboard outline.
- **The Download Flair Exception.** The four flair colours appear only in the APOD download hover.
- **The Space Rule.** Photographs of Earth sit on true black in both themes, because that is the colour of the frame NASA took.

## Typography

- **The Single-Type Rule.** Inter carries every surface. Hierarchy comes from size and weight.
- **The Tabular Evidence Rule.** Times and quantities use tabular numerals.
- **The No Deck Rule.** No kickers, eyebrows or uppercase labels above headings.

## Layout

A sticky left rail sits beside content that uses the full width of the window. The rail shrinks to icons on medium screens and becomes a fixed bottom bar at `48rem` and below. The crescent mark leads home.

The front page runs: picture of the day, Earth with active natural events, asteroid passes, Mars, new planets, latest photographs.

## Evidence

- **Asteroid table:** every pass shares one ruler, from Earth to 20 times the Moon's distance. Dots are placed to scale and grow with size.
- **Planet discs:** all discs on a page share one scale, with Earth for comparison. A dashed circle marks a planet whose size is unknown.
- **Earth viewer:** one slider turns through a full day of photographs.
- **Photo grid:** justified rows that keep each photograph's shape. Frames of one event are stacked with a count. A click opens the native dialog viewer.
- **Missing data:** say what is unavailable in place. Never invent a value.

## Shape, depth and motion

Media uses an `8px` radius. Structure comes from rules and spacing, with no shadows, gradients, glass or cards. Motion is limited to the Near Earth icon, the download flair and the calendar reveal, and all three respect reduced-motion settings.

## Don'ts

- Don't add marketing copy, slogans or dashboard chrome.
- Don't add 3D or decorative illustrations where a to-scale diagram says more.
- Don't load original NASA files in a page when a smaller rendition exists.
